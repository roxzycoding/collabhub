-- Channels, messages, unread state and files.
-- Same rule as for teams: signed-in users may only READ, every change goes through a function.

create table public.channels (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  name text not null check (name ~ '^[a-z0-9äöüß][a-z0-9äöüß-]{0,39}$'),
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  unique (workspace_id, name)
);

create table public.messages (
  id bigint generated always as identity primary key, -- also the order in a channel
  channel_id uuid not null references public.channels on delete cascade,
  author_id uuid references public.profiles on delete set null,
  body text not null check (char_length(body) <= 4000),
  file_path text unique,
  file_name text check (char_length(file_name) <= 200),
  file_size bigint,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);
create index on public.messages (channel_id, id desc);
create index on public.messages (author_id, created_at desc);

create table public.channel_reads (
  channel_id uuid not null references public.channels on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  last_read_id bigint not null default 0,
  primary key (channel_id, user_id)
);

-- The one place that decides who is in a channel. Private channels would change only this.
create function private.can_access_channel(ch uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.channels c
    join public.workspace_members m on m.workspace_id = c.workspace_id
    where c.id = ch and m.user_id = (select auth.uid())
  )
$$;

-- Every workspace has a #general channel, old ones too.
create function private.add_general_channel() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.channels (workspace_id, name, created_by) values (new.id, 'general', new.created_by);
  return new;
end $$;

create trigger on_workspace_created after insert on public.workspaces
  for each row execute function private.add_general_channel();

insert into public.channels (workspace_id, name, created_by)
select id, 'general', created_by from public.workspaces;

alter table public.channels enable row level security;
alter table public.messages enable row level security;
alter table public.channel_reads enable row level security;

create policy "members read channels" on public.channels for select to authenticated
  using (private.my_role(workspace_id) is not null);
create policy "members read messages" on public.messages for select to authenticated
  using (private.can_access_channel(channel_id));
create policy "own read state" on public.channel_reads for select to authenticated
  using (user_id = (select auth.uid()) and private.can_access_channel(channel_id));

revoke all on public.channels, public.messages, public.channel_reads from anon, authenticated;
grant select on public.channels, public.messages, public.channel_reads to authenticated;

create function public.create_channel(ws uuid, channel_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  ch uuid;
begin
  if private.my_role(ws) is null then raise exception 'not_allowed'; end if;
  perform 1 from public.workspaces where id = ws for update;
  if (select count(*) from public.channels where workspace_id = ws) >= 50 then raise exception 'channel_limit'; end if;
  insert into public.channels (workspace_id, name, created_by)
  values (ws, channel_name, auth.uid()) returning id into ch;
  return ch;
exception
  when unique_violation then raise exception 'channel_exists';
  when check_violation then raise exception 'channel_name';
end $$;

create function public.send_message(channel uuid, message_body text, attachment_path text default null, attachment_name text default null)
returns public.messages
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  clean text := trim(both E' \t\r\n' from coalesce(message_body, ''));
  size bigint;
  result public.messages;
begin
  if not private.can_access_channel(channel) then raise exception 'not_allowed'; end if;
  if clean = '' and attachment_path is null then raise exception 'empty_message'; end if;
  if char_length(clean) > 4000 then raise exception 'too_long'; end if;

  if attachment_path is not null then
    -- Only your own upload into this channel. The size comes from storage, not from the browser.
    select (o.metadata ->> 'size')::bigint into size from storage.objects o
    where o.bucket_id = 'files' and o.name = attachment_path and o.owner_id = me::text
      and split_part(o.name, '/', 1) = channel::text;
    if not found then raise exception 'invalid_file'; end if;
  end if;

  -- One sender at a time per channel, so ids appear in order and no client skips a message.
  perform 1 from public.channels where id = channel for no key update;
  if (select count(*) from public.messages where author_id = me and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'slow_down';
  end if;

  insert into public.messages (channel_id, author_id, body, file_path, file_name, file_size)
  values (channel, me, clean, attachment_path,
          case when attachment_path is not null then left(coalesce(attachment_name, 'file'), 200) end, size)
  returning * into result;
  return result;
end $$;

create function public.edit_message(message bigint, message_body text) returns public.messages
language plpgsql security definer set search_path = '' as $$
declare
  clean text := trim(both E' \t\r\n' from coalesce(message_body, ''));
  result public.messages;
begin
  if char_length(clean) > 4000 then raise exception 'too_long'; end if;
  update public.messages set body = clean, edited_at = now()
  where id = message and author_id = auth.uid() and deleted_at is null
    and private.can_access_channel(channel_id) and (clean <> '' or file_path is not null)
  returning * into result;
  if not found then raise exception 'not_allowed'; end if;
  return result;
end $$;

-- The row stays as a placeholder, its content is gone. Authors, owners and admins may delete.
create function public.delete_message(message bigint) returns public.messages
language plpgsql security definer set search_path = '' as $$
declare
  result public.messages;
begin
  update public.messages m set body = '', file_path = null, file_name = null, file_size = null, deleted_at = now()
  from public.channels c
  where m.id = message and c.id = m.channel_id and m.deleted_at is null
    and private.can_access_channel(m.channel_id)
    and (m.author_id = auth.uid() or private.my_role(c.workspace_id) in ('owner', 'admin'))
  returning m.* into result;
  if not found then raise exception 'not_allowed'; end if;
  return result;
end $$;

create function public.mark_read(channel uuid, up_to bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_access_channel(channel) then raise exception 'not_allowed'; end if;
  insert into public.channel_reads (channel_id, user_id, last_read_id)
  values (channel, auth.uid(),
          least(up_to, coalesce((select max(id) from public.messages where channel_id = channel), 0)))
  on conflict (channel_id, user_id) do update
    set last_read_id = greatest(public.channel_reads.last_read_id, excluded.last_read_id);
end $$;

-- Runs with the caller's rights, so row level security limits it. Counts stop at 100.
create function public.unread_counts(ws uuid) returns table (channel_id uuid, unread int)
language sql stable set search_path = '' as $$
  select c.id, (
    select count(*)::int from (
      select 1 from public.messages m
      where m.channel_id = c.id and m.deleted_at is null and m.author_id is distinct from auth.uid()
        and m.id > coalesce((select r.last_read_id from public.channel_reads r
                             where r.channel_id = c.id and r.user_id = auth.uid()), 0)
      limit 100
    ) newer
  )
  from public.channels c where c.workspace_id = ws
$$;

revoke execute on function
  public.create_channel(uuid, text), public.send_message(uuid, text, text, text),
  public.edit_message(bigint, text), public.delete_message(bigint),
  public.mark_read(uuid, bigint), public.unread_counts(uuid)
  from public, anon;
grant execute on function
  public.create_channel(uuid, text), public.send_message(uuid, text, text, text),
  public.edit_message(bigint, text), public.delete_message(bigint),
  public.mark_read(uuid, bigint), public.unread_counts(uuid)
  to authenticated;
revoke execute on function private.can_access_channel(uuid), private.add_general_channel() from public;
grant execute on function private.can_access_channel(uuid) to authenticated;

-- Files: private bucket, 10 MB per file, 500 MB per workspace. Path: <channel id>/<random id>
insert into storage.buckets (id, name, public, file_size_limit)
values ('files', 'files', false, 10485760);

create function private.channel_from_path(path text) returns uuid
language sql immutable set search_path = '' as $$
  select case when path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[^/]+$'
              then split_part(path, '/', 1)::uuid end
$$;

create function private.has_storage_left(ch uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((o.metadata ->> 'size')::bigint), 0) < 524288000
  from public.channels mine
  join public.channels c on c.workspace_id = mine.workspace_id
  join storage.objects o on o.bucket_id = 'files' and split_part(o.name, '/', 1) = c.id::text
  where mine.id = ch
$$;

create function private.can_remove_file(path text, owner text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.can_access_channel(private.channel_from_path(path)) and (
    owner = (select auth.uid())::text
    or exists (select 1 from public.channels c
               where c.id = private.channel_from_path(path)
                 and private.my_role(c.workspace_id) in ('owner', 'admin'))
  )
$$;

grant execute on function
  private.channel_from_path(text), private.has_storage_left(uuid), private.can_remove_file(text, text)
  to authenticated;

create policy "members read channel files" on storage.objects for select to authenticated
  using (bucket_id = 'files' and private.can_access_channel(private.channel_from_path(name)));
create policy "members upload channel files" on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and private.can_access_channel(private.channel_from_path(name))
              and private.has_storage_left(private.channel_from_path(name)));
create policy "uploader or admin removes channel files" on storage.objects for delete to authenticated
  using (bucket_id = 'files' and private.can_remove_file(name, owner_id));

-- Live updates. Row level security decides who receives which row.
alter publication supabase_realtime add table public.messages;

-- Accounts, workspaces, roles and invitations.
-- Rule: signed-in users may only READ their own teams' rows.
-- Every change goes through a function below, which checks the role first.

create schema if not exists private;
grant usage on schema private to authenticated;

create type public.workspace_role as enum ('owner', 'admin', 'member');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  display_name text not null check (char_length(display_name) between 1 and 80)
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  role public.workspace_role not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index on public.workspace_members (user_id);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  email text not null check (email = lower(email) and char_length(email) <= 254),
  role public.workspace_role not null default 'member' check (role <> 'owner'),
  token_hash bytea not null unique,
  invited_by uuid references public.profiles on delete set null,
  sent_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  closed_at timestamptz, -- accepted or revoked
  unique (workspace_id, email)
);

-- A new account gets a profile.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    lower(new.email),
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)), 80)
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.handle_email_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = lower(new.email) where id = new.id;
  return new;
end $$;

create trigger on_auth_user_email_changed after update of email on auth.users
  for each row execute function private.handle_email_change();

-- Helpers. security definer avoids policies that query their own table.
create function private.my_role(ws uuid) returns public.workspace_role
language sql stable security definer set search_path = '' as $$
  select role from public.workspace_members where workspace_id = ws and user_id = (select auth.uid())
$$;

create function private.shares_workspace(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members a
    join public.workspace_members b using (workspace_id)
    where a.user_id = (select auth.uid()) and b.user_id = other
  )
$$;

-- Row level security
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.invitations enable row level security;

create policy "own profile and teammates" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.shares_workspace(id));

create policy "members read their workspace" on public.workspaces for select to authenticated
  using (private.my_role(id) is not null);

create policy "members read the member list" on public.workspace_members for select to authenticated
  using (private.my_role(workspace_id) is not null);

create policy "owners and admins read invitations" on public.invitations for select to authenticated
  using (private.my_role(workspace_id) in ('owner', 'admin'));

revoke all on public.profiles, public.workspaces, public.workspace_members, public.invitations from anon, authenticated;
grant select on public.profiles, public.workspaces, public.workspace_members to authenticated;
grant select (id, workspace_id, email, role, sent_at, expires_at, closed_at) on public.invitations to authenticated;

-- Changes
create function public.create_workspace(workspace_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  ws uuid;
begin
  if me is null then raise exception 'not_signed_in'; end if;
  -- Lock the profile so parallel requests can't get around the limit.
  perform 1 from public.profiles where id = me for update;
  if (select count(*) from public.workspaces where created_by = me) >= 5 then
    raise exception 'workspace_limit';
  end if;
  insert into public.workspaces (name, created_by) values (trim(workspace_name), me) returning id into ws;
  insert into public.workspace_members (workspace_id, user_id, role) values (ws, me, 'owner');
  return ws;
end $$;

-- Returns the secret for the invite link. Only its hash is stored.
create function public.create_invitation(ws uuid, invite_email text, invite_role public.workspace_role default 'member')
returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  clean text := lower(trim(invite_email));
  token text := gen_random_uuid()::text;
begin
  if coalesce(private.my_role(ws) not in ('owner', 'admin'), true) then raise exception 'not_allowed'; end if;
  if invite_role = 'owner' then raise exception 'not_allowed'; end if;
  if clean !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then raise exception 'invalid_email'; end if;
  perform 1 from public.workspaces where id = ws for update;

  if exists (select 1 from public.workspace_members m join public.profiles p on p.id = m.user_id
             where m.workspace_id = ws and p.email = clean) then
    raise exception 'already_member';
  end if;
  -- Against email spam: 10 minutes per address, 20 addresses per team and day.
  if exists (select 1 from public.invitations
             where workspace_id = ws and email = clean and sent_at > now() - interval '10 minutes') then
    raise exception 'too_soon';
  end if;
  if (select count(*) from public.invitations
      where workspace_id = ws and sent_at > now() - interval '24 hours') >= 20 then
    raise exception 'invite_limit';
  end if;

  insert into public.invitations (workspace_id, email, role, token_hash, invited_by)
  values (ws, clean, invite_role, sha256(convert_to(token, 'utf8')), me)
  on conflict (workspace_id, email) do update
    set role = excluded.role, token_hash = excluded.token_hash, invited_by = excluded.invited_by,
        sent_at = now(), expires_at = now() + interval '7 days', closed_at = null;
  return token;
end $$;

-- What the invite page shows. Only for the invited address.
create function public.get_invitation(token text) returns table (workspace_name text, role public.workspace_role)
language sql stable security definer set search_path = '' as $$
  select w.name, i.role
  from public.invitations i
  join public.workspaces w on w.id = i.workspace_id
  join public.profiles p on p.email = i.email and p.id = auth.uid()
  where i.token_hash = sha256(convert_to(token, 'utf8')) and i.closed_at is null and i.expires_at > now()
$$;

create function public.accept_invitation(token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  inv public.invitations;
begin
  select i.* into inv from public.invitations i
  join public.profiles p on p.email = i.email and p.id = me
  where i.token_hash = sha256(convert_to(token, 'utf8')) and i.closed_at is null and i.expires_at > now()
  for update of i;
  if inv.id is null then raise exception 'invalid_invitation'; end if;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (inv.workspace_id, me, inv.role)
  on conflict do nothing;
  update public.invitations set closed_at = now() where id = inv.id;
  return inv.workspace_id;
end $$;

create function public.revoke_invitation(invitation uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.invitations set closed_at = now()
  where id = invitation and private.my_role(workspace_id) in ('owner', 'admin');
  if not found then raise exception 'not_allowed'; end if;
end $$;

-- Owners may remove anyone, admins only members, everyone may leave.
create function public.remove_member(ws uuid, member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  mine public.workspace_role;
  theirs public.workspace_role;
begin
  perform 1 from public.workspaces where id = ws for update;
  mine := private.my_role(ws);
  select role into theirs from public.workspace_members where workspace_id = ws and user_id = member;
  if mine is null or theirs is null then raise exception 'not_allowed'; end if;
  if member <> me and not (mine = 'owner' or (mine = 'admin' and theirs = 'member')) then
    raise exception 'not_allowed';
  end if;
  if theirs = 'owner' and (select count(*) from public.workspace_members where workspace_id = ws and role = 'owner') = 1 then
    raise exception 'last_owner';
  end if;
  delete from public.workspace_members where workspace_id = ws and user_id = member;
  -- Their open invitations to others stop working too.
  update public.invitations set closed_at = now()
  where workspace_id = ws and invited_by = member and closed_at is null;
end $$;

create function public.set_member_role(ws uuid, member uuid, new_role public.workspace_role) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.workspaces where id = ws for update;
  if private.my_role(ws) is distinct from 'owner' then raise exception 'not_allowed'; end if;
  if new_role <> 'owner'
     and exists (select 1 from public.workspace_members where workspace_id = ws and user_id = member and role = 'owner')
     and (select count(*) from public.workspace_members where workspace_id = ws and role = 'owner') = 1 then
    raise exception 'last_owner';
  end if;
  update public.workspace_members set role = new_role where workspace_id = ws and user_id = member;
  if not found then raise exception 'not_allowed'; end if;
end $$;

revoke execute on function
  public.create_workspace(text), public.create_invitation(uuid, text, public.workspace_role),
  public.get_invitation(text), public.accept_invitation(text), public.revoke_invitation(uuid),
  public.remove_member(uuid, uuid), public.set_member_role(uuid, uuid, public.workspace_role)
  from public, anon;
grant execute on function
  public.create_workspace(text), public.create_invitation(uuid, text, public.workspace_role),
  public.get_invitation(text), public.accept_invitation(text), public.revoke_invitation(uuid),
  public.remove_member(uuid, uuid), public.set_member_role(uuid, uuid, public.workspace_role)
  to authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.my_role(uuid), private.shares_workspace(uuid) to authenticated;

-- Run with: npm run test:db
begin;
create extension if not exists pgtap with schema extensions;
select plan(22);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'anna@chat-a.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'ben@chat-b.test'),
  ('00000000-0000-0000-0000-0000000000c1', 'carl@chat-a.test');

create function pg_temp.sign_in(user_id uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true)
$$;
create temp table ids (key text primary key, value text);
grant all on ids to authenticated;
create function pg_temp.id(k text) returns text language sql as $$ select value from ids where key = k $$;
set local role authenticated;

select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a1');
insert into ids values ('ws', public.create_workspace('Chat A'));
insert into ids select 'general', id from public.channels where workspace_id = pg_temp.id('ws')::uuid;
insert into ids values ('invite', public.create_invitation(pg_temp.id('ws')::uuid, 'carl@chat-a.test'));
select ok(pg_temp.id('general') is not null, 'new workspace has a channel');
insert into ids select 'msg', id from public.send_message(pg_temp.id('general')::uuid, '  Hallo  ');
select results_eq('select body from public.messages', array['Hallo'], 'message is stored trimmed');
select throws_ok($$ select public.send_message(pg_temp.id('general')::uuid, '   ') $$, 'empty_message');
select throws_ok($$ select public.create_channel(pg_temp.id('ws')::uuid, 'general') $$, 'channel_exists');
select throws_ok($$ select public.create_channel(pg_temp.id('ws')::uuid, 'Bad Name') $$, 'channel_name');

-- Another team sees and changes nothing.
select pg_temp.sign_in('00000000-0000-0000-0000-0000000000b1');
select is((select count(*)::int from public.messages), 0, 'outsider reads no messages');
select is((select count(*)::int from public.channels), 0, 'outsider reads no channels');
select throws_ok($$ select public.send_message(pg_temp.id('general')::uuid, 'x') $$, 'not_allowed');
select throws_ok($$ select public.edit_message(pg_temp.id('msg')::bigint, 'x') $$, 'not_allowed');
select throws_ok($$ select public.delete_message(pg_temp.id('msg')::bigint) $$, 'not_allowed');
select throws_ok($$ select public.mark_read(pg_temp.id('general')::uuid, 1) $$, 'not_allowed');
select is((select count(*)::int from public.unread_counts(pg_temp.id('ws')::uuid)), 0, 'outsider gets no counts');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('files', pg_temp.id('general') || '/x') $$,
  '42501', null, 'outsider cannot upload');

-- A member reads, but only edits and deletes their own messages.
select pg_temp.sign_in('00000000-0000-0000-0000-0000000000c1');
select lives_ok($$ select public.accept_invitation(pg_temp.id('invite')) $$, 'Carl joins');
select results_eq('select unread from public.unread_counts(pg_temp.id(''ws'')::uuid)', array[1], 'one unread');
select public.mark_read(pg_temp.id('general')::uuid, pg_temp.id('msg')::bigint);
select results_eq('select unread from public.unread_counts(pg_temp.id(''ws'')::uuid)', array[0], 'read');
select throws_ok($$ select public.edit_message(pg_temp.id('msg')::bigint, 'x') $$, 'not_allowed');
select throws_ok($$ select public.delete_message(pg_temp.id('msg')::bigint) $$, 'not_allowed');
select throws_ok($$ select public.send_message(pg_temp.id('general')::uuid, '', pg_temp.id('general') || '/none', 'a.txt') $$,
  'invalid_file');
select throws_ok($$ update public.messages set body = 'x' $$, '42501');

-- The author deletes: content is gone, the placeholder stays.
select pg_temp.sign_in('00000000-0000-0000-0000-0000000000a1');
select lives_ok($$ select public.delete_message(pg_temp.id('msg')::bigint) $$, 'author deletes');
select results_eq('select body, deleted_at is not null from public.messages', $$ values (''::text, true) $$, 'content removed');

select * from finish();
rollback;

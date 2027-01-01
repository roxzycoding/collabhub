-- Run with: npm run test:db
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

-- Every table in public must have row level security, also future ones.
select is(
  (select count(*)::int from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity),
  0, 'every public table has row level security');

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'anna@rls-a.test'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@rls-b.test'),
  ('00000000-0000-0000-0000-00000000000c', 'carl@rls-a.test');

create function pg_temp.sign_in(user_id uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true)
$$;
create temp table ids (key text primary key, value text);
grant all on ids to authenticated;
set local role authenticated;

select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
insert into ids values ('a', public.create_workspace('Team A'));
insert into ids values ('invite', public.create_invitation((select value::uuid from ids where key = 'a'), 'carl@rls-a.test'));

select pg_temp.sign_in('00000000-0000-0000-0000-00000000000b');
insert into ids values ('b', public.create_workspace('Team B'));

-- Team B sees nothing of Team A.
select results_eq('select name from public.workspaces', array['Team B'], 'B sees only its workspace');
select is((select count(*)::int from public.workspace_members), 1, 'B sees only its members');
select is((select count(*)::int from public.profiles), 1, 'B sees no profiles of A');
select is((select count(id)::int from public.invitations), 0, 'B sees no invitations of A');
select is((select count(*)::int from public.get_invitation((select value from ids where key = 'invite'))), 0,
  'B cannot read an invitation for someone else');

-- Team B changes nothing in Team A.
select throws_ok($$ select public.accept_invitation((select value from ids where key = 'invite')) $$,
  'invalid_invitation');
select throws_ok($$ select public.create_invitation((select value::uuid from ids where key = 'a'), 'ben@rls-b.test') $$,
  'not_allowed');
select throws_ok($$ select public.remove_member((select value::uuid from ids where key = 'a'), '00000000-0000-0000-0000-00000000000a') $$,
  'not_allowed');
select throws_ok($$ select public.set_member_role((select value::uuid from ids where key = 'a'), '00000000-0000-0000-0000-00000000000b', 'owner') $$,
  'not_allowed');
select throws_ok($$ insert into public.workspace_members values ((select value::uuid from ids where key = 'a'), '00000000-0000-0000-0000-00000000000b', 'owner') $$,
  '42501');
select throws_ok($$ update public.workspaces set name = 'x' $$, '42501');

-- The invited person joins as member and has member rights only.
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000c');
select lives_ok($$ select public.accept_invitation((select value from ids where key = 'invite')) $$, 'Carl joins');
select results_eq('select name from public.workspaces', array['Team A'], 'Carl sees Team A only');
select throws_ok($$ select public.create_invitation((select value::uuid from ids where key = 'a'), 'x@x.test') $$,
  'not_allowed');

-- The last owner stays.
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
select throws_ok($$ select public.remove_member((select value::uuid from ids where key = 'a'), '00000000-0000-0000-0000-00000000000a') $$,
  'last_owner');

-- Visitors without an account get nothing.
set local role anon;
select throws_ok('select * from public.workspaces', '42501');

select * from finish();
rollback;

begin;

create extension if not exists pgtap with schema extensions;

select extensions.plan(8);

insert into auth.users (id, email, raw_user_meta_data)
values
  (
    '00000000-0000-0000-0000-000000000001',
    'admin@example.test',
    '{"display_name":"Test Admin","role":"admin"}'::jsonb
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    'worker@example.test',
    '{"display_name":"Test Worker","role":"admin"}'::jsonb
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'unassigned@example.test',
    '{}'::jsonb
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    'second-worker@example.test',
    '{}'::jsonb
  );

update public.profiles
set role = 'admin'
where id = '00000000-0000-0000-0000-000000000001';

insert into public.clients (id, name)
values ('00000000-0000-0000-0000-000000000010', 'Test Client');

insert into public.projects (id, project_code, client_id, name, created_by)
values (
  '00000000-0000-0000-0000-000000000020',
  'TEST-001',
  '00000000-0000-0000-0000-000000000010',
  'Test Project',
  '00000000-0000-0000-0000-000000000001'
);

insert into public.project_members (project_id, user_id, assigned_by)
values
  (
    '00000000-0000-0000-0000-000000000020',
    '00000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    '00000000-0000-0000-0000-000000000020',
    '00000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000001'
  );

select extensions.is(
  (select count(*)::integer from public.project_members where project_id = '00000000-0000-0000-0000-000000000020'),
  2,
  'one project can have multiple Workers'
);

select extensions.is(
  (select role::text from public.profiles where id = '00000000-0000-0000-0000-000000000002'),
  'worker',
  'self-signup creates a Worker even if metadata requests Admin'
);
select extensions.is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-000000000002'),
  'Test Worker',
  'display name is taken from signup metadata'
);
select extensions.ok(
  not has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE'),
  'authenticated users cannot change their role'
);
select extensions.ok(
  has_column_privilege('authenticated', 'public.profiles', 'display_name', 'UPDATE'),
  'authenticated users can update their display name'
);

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
set local role authenticated;
select extensions.is(
  (select count(*)::integer from public.profiles),
  1,
  'a Worker can read only their own profile'
);
select extensions.is(
  (select count(*)::integer from public.projects),
  1,
  'an assigned Worker can read their project'
);
reset role;

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', true);
set local role authenticated;
select extensions.is(
  (select count(*)::integer from public.projects),
  0,
  'an unassigned Worker cannot read projects'
);
reset role;

select * from extensions.finish();
rollback;

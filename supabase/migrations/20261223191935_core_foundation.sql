create type public.app_role as enum ('admin', 'worker');

create type public.project_status as enum (
  'new',
  'survey',
  'quotation',
  'approval',
  'po_received',
  'production',
  'ready_for_installation',
  'installation_in_progress',
  'installation_completed',
  'final_billing',
  'payment_pending',
  'closed',
  'on_hold',
  'cancelled',
  'partially_completed'
);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Worker'
    check (char_length(btrim(display_name)) between 1 and 120),
  role public.app_role not null default 'worker',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(
      nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 120), ''),
      'Worker'
    ),
    'worker'
  );
  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_auth_user();

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'::public.app_role
  );
$$;

revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  contact_name text,
  email text,
  phone text,
  gstin text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create trigger clients_set_updated_at
before update on public.clients
for each row execute function private.set_updated_at();

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  project_code text not null unique
    check (char_length(btrim(project_code)) between 1 and 40),
  client_id uuid not null references public.clients (id) on delete restrict,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  description text not null default '',
  status public.project_status not null default 'new',
  start_date date,
  end_date date,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint projects_dates_are_ordered
    check (start_date is null or end_date is null or end_date >= start_date)
);

create index projects_client_id_idx on public.projects (client_id);

create trigger projects_set_updated_at
before update on public.projects
for each row execute function private.set_updated_at();

create table public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  assigned_by uuid references public.profiles (id) on delete set null,
  assigned_at timestamptz not null default pg_catalog.now(),
  primary key (project_id, user_id)
);

create index project_members_user_id_idx
  on public.project_members (user_id, project_id);

create function private.has_project_access(project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin()
    or exists (
      select 1
      from public.project_members pm
      where pm.project_id = $1
        and pm.user_id = (select auth.uid())
    );
$$;

revoke all on function private.has_project_access(uuid) from public, anon, authenticated;
grant execute on function private.has_project_access(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;

revoke all on public.profiles, public.clients, public.projects, public.project_members
  from public, anon, authenticated, service_role;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "Users can read their own profile and admins can read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.is_admin());

create policy "Users can update their own display name"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select, insert, update, delete on public.clients to authenticated;

create policy "Admins can manage clients"
  on public.clients for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

grant select, insert, update, delete on public.projects to authenticated;

create policy "Admins can manage projects"
  on public.projects for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "Workers can read assigned projects"
  on public.projects for select to authenticated
  using (private.has_project_access(id));

grant select, insert, update, delete on public.project_members to authenticated;

create policy "Users can read their own project memberships and admins can read all"
  on public.project_members for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

create policy "Admins can manage project memberships"
  on public.project_members for all to authenticated
  using (private.is_admin())
  with check (private.is_admin());

grant all on public.profiles, public.clients, public.projects, public.project_members
  to service_role;
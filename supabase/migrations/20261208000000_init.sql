-- Revora core schema. Every table is private to its owner (row-level security).
-- Plan limits (Starter: 50 leads, 100 drafts per month) and the do-not-contact list are enforced by
-- triggers, so they hold no matter which client talks to the database.
-- shortcut: everyone is on the Starter plan, add a profiles/plan table when billing is built.

create table public.icps (
  user_id uuid primary key references auth.users on delete cascade,
  industry text not null default '',
  keywords text[] not null default '{}',
  offer text not null default '',
  sender_name text not null default '',
  sender_address text not null default '',
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company text not null,
  domain text not null,
  contact_name text not null default '',
  contact_role text not null default '',
  contact_email text not null default '',
  research jsonb,
  score int check (score between 0 and 100),
  reasons jsonb not null default '[]',
  researched_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, domain, contact_email)
);
create index leads_user_idx on public.leads (user_id, score desc nulls last);

create table public.drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  lead_id uuid not null references public.leads on delete cascade,
  subject text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);
create index drafts_user_idx on public.drafts (user_id, created_at desc);
create index drafts_lead_idx on public.drafts (lead_id);

-- Entries are lowercase emails or whole domains.
create table public.suppression (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  value text not null check (value = lower(value) and length(value) between 3 and 254),
  created_at timestamptz not null default now(),
  primary key (user_id, value)
);

-- Monthly usage. Counts only go up, so deleting rows does not give quota back.
create table public.usage (
  user_id uuid not null references auth.users on delete cascade,
  month date not null,
  leads int not null default 0,
  drafts int not null default 0,
  primary key (user_id, month)
);

alter table public.icps enable row level security;
alter table public.leads enable row level security;
alter table public.drafts enable row level security;
alter table public.suppression enable row level security;
alter table public.usage enable row level security;

create policy "own icp" on public.icps for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own leads" on public.leads for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own drafts" on public.drafts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own suppression" on public.suppression for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "read own usage" on public.usage for select to authenticated
  using (user_id = (select auth.uid()));

-- Quota + suppression guards ---------------------------------------------------------------

create function public.bump_usage(p_user uuid, p_col text, p_limit int)
returns void language plpgsql security definer set search_path = '' as $$
declare m date := date_trunc('month', now())::date; used int;
begin
  insert into public.usage (user_id, month) values (p_user, m) on conflict do nothing;
  if p_col = 'leads' then
    update public.usage set leads = leads + 1 where user_id = p_user and month = m returning leads into used;
  else
    update public.usage set drafts = drafts + 1 where user_id = p_user and month = m returning drafts into used;
  end if;
  if used > p_limit then
    raise exception 'Monthly % limit reached (Starter plan: %).', p_col, p_limit using errcode = 'P0001';
  end if;
end $$;
revoke all on function public.bump_usage(uuid, text, int) from public, anon, authenticated;

create function public.guard_lead() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.domain := lower(new.domain);
  new.contact_email := lower(new.contact_email);
  perform public.bump_usage(new.user_id, 'leads', 50);
  return new;
end $$;
create trigger guard_lead before insert on public.leads for each row execute function public.guard_lead();

create function public.guard_draft() returns trigger language plpgsql security definer set search_path = '' as $$
declare l public.leads;
begin
  select * into l from public.leads where id = new.lead_id and user_id = new.user_id;
  if not found then
    raise exception 'Lead not found.' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from public.suppression s
    where s.user_id = new.user_id and s.value in (l.contact_email, l.domain, split_part(l.contact_email, '@', 2))
  ) then
    raise exception '% is on your do-not-contact list.', coalesce(nullif(l.contact_email, ''), l.domain) using errcode = 'P0001';
  end if;
  perform public.bump_usage(new.user_id, 'drafts', 100);
  return new;
end $$;
create trigger guard_draft before insert on public.drafts for each row execute function public.guard_draft();

-- A draft that was already approved must not be sent to someone added to the list afterwards.
create function public.suppress_open_drafts() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.drafts d set status = 'rejected'
  from public.leads l
  where d.lead_id = l.id and d.user_id = new.user_id and d.status <> 'rejected'
    and new.value in (l.contact_email, l.domain, split_part(l.contact_email, '@', 2));
  return new;
end $$;
create trigger suppress_open_drafts after insert on public.suppression for each row execute function public.suppress_open_drafts();

-- Trigger helpers are not meant to be called through the public API.
revoke all on function public.guard_lead() from public, anon, authenticated;
revoke all on function public.guard_draft() from public, anon, authenticated;
revoke all on function public.suppress_open_drafts() from public, anon, authenticated;

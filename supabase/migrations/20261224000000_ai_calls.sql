-- Spending guard for paid AI calls. The server function asks for one call at a time; no approval, no AI.
-- GUESS: 200 calls a month per user (50 leads researched twice + 100 drafts), 3000 for all users together.
alter table public.usage add column ai_calls int not null default 0;

create function public.take_ai_call() returns boolean language plpgsql security definer set search_path = '' as $$
declare m date := date_trunc('month', now())::date;
begin
  if auth.uid() is null then return false; end if;
  -- One at a time, so parallel requests cannot slip past the shared limit.
  perform pg_advisory_xact_lock(hashtext('take_ai_call'));
  if (select coalesce(sum(ai_calls), 0) from public.usage where month = m) >= 3000 then return false; end if;
  insert into public.usage (user_id, month) values (auth.uid(), m) on conflict do nothing;
  update public.usage set ai_calls = ai_calls + 1 where user_id = auth.uid() and month = m and ai_calls < 200;
  return found;
end $$;
revoke all on function public.take_ai_call() from public, anon;
grant execute on function public.take_ai_call() to authenticated;

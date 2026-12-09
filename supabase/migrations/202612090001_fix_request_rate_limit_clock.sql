begin;

-- PostgreSQL treats CURRENT_TIME as a time-of-day expression in SQL statements.
-- Use a distinct timestamp variable for the rate-limit window.
create or replace function public.consume_request_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer,
  p_block_seconds integer default 3600
)
returns table (
  allowed boolean,
  remaining integer,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_row public.request_rate_limits%rowtype;
  observed_at timestamptz := clock_timestamp();
  window_interval interval;
  block_interval interval;
begin
  if p_key_hash is null or length(p_key_hash) < 16 then
    raise exception 'Invalid rate-limit key';
  end if;

  if p_limit < 1 or p_window_seconds < 1 or p_block_seconds < 1 then
    raise exception 'Invalid rate-limit configuration';
  end if;

  window_interval := make_interval(secs => p_window_seconds);
  block_interval := make_interval(secs => p_block_seconds);

  insert into public.request_rate_limits (
    key_hash,
    window_started_at,
    request_count,
    blocked_until,
    updated_at
  )
  values (
    p_key_hash,
    observed_at,
    0,
    null,
    observed_at
  )
  on conflict (key_hash) do nothing;

  select *
  into current_row
  from public.request_rate_limits
  where key_hash = p_key_hash
  for update;

  if current_row.blocked_until is not null
     and current_row.blocked_until > observed_at then
    return query select
      false,
      0,
      greatest(
        1,
        ceil(extract(epoch from current_row.blocked_until - observed_at))::integer
      );
    return;
  end if;

  if current_row.window_started_at <= observed_at - window_interval then
    update public.request_rate_limits
    set
      window_started_at = observed_at,
      request_count = 1,
      blocked_until = null,
      updated_at = observed_at
    where key_hash = p_key_hash;

    return query select true, greatest(0, p_limit - 1), 0;
    return;
  end if;

  if current_row.request_count >= p_limit then
    update public.request_rate_limits
    set
      blocked_until = observed_at + block_interval,
      updated_at = observed_at
    where key_hash = p_key_hash;

    return query select false, 0, p_block_seconds;
    return;
  end if;

  update public.request_rate_limits
  set
    request_count = request_count + 1,
    blocked_until = null,
    updated_at = observed_at
  where key_hash = p_key_hash;

  return query select
    true,
    greatest(0, p_limit - current_row.request_count - 1),
    0;
end;
$$;

commit;

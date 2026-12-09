begin;

alter table public.leads
  add column organization_id uuid references public.organizations(id) on delete set null,
  add column requested_by uuid references public.profiles(id) on delete set null,
  add column request_key uuid,
  add column guest_claim_hash text,
  add column converted_project_id uuid references public.projects(id) on delete set null,
  add constraint leads_workspace_request_key unique (requested_by, request_key);

create index leads_workspace_requests_idx
  on public.leads (organization_id, created_at desc) where organization_id is not null;
create index leads_guest_claim_idx
  on public.leads (guest_claim_hash) where guest_claim_hash is not null;
create index leads_created_at_idx on public.leads (created_at);
create index proposals_linked_request_idx on public.proposals (lead_id, updated_at desc) where lead_id is not null;

create table public.request_messages (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_role text not null check (sender_role in ('studio', 'client')),
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default clock_timestamp()
);

create index request_messages_lead_idx
  on public.request_messages (lead_id, created_at desc, id desc);

alter table public.request_messages enable row level security;
revoke all on public.request_messages from public, anon, authenticated;
grant select on public.request_messages to authenticated;

create policy request_messages_read_studio
  on public.request_messages for select to authenticated
  using (public.is_app_admin());

-- Creation runs only for a confirmed account, and concurrent first visits
-- serialize on that account's row before inspecting its memberships.
create function public.ensure_client_workspace()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  account auth.users%rowtype;
  workspace_id uuid;
  workspace_name text;
begin
  select * into account from auth.users where id = (select auth.uid()) for update;
  if account.id is null or account.email_confirmed_at is null or account.email is null then
    raise exception using errcode = '42501', message = 'Verify your email to open a workspace.';
  end if;

  if public.is_staff_member() then
    return null;
  end if;

  select organization_id into workspace_id
  from public.organization_members
  where user_id = account.id
  order by (role = 'client') desc, created_at, organization_id
  limit 1;

  if workspace_id is not null then
    return workspace_id;
  end if;

  workspace_name := coalesce(
    nullif(left(btrim(account.raw_user_meta_data ->> 'workspace_name'), 120), ''),
    nullif(left(btrim(account.raw_user_meta_data ->> 'full_name'), 100), ''),
    'My workspace'
  );

  workspace_id := gen_random_uuid();

  insert into public.organizations (id, name, slug, primary_contact_id)
  values (workspace_id, workspace_name, 'workspace-' || workspace_id, account.id);

  insert into public.organization_members (organization_id, user_id, role)
  values (workspace_id, account.id, 'client');

  return workspace_id;
end;
$$;

create function public.claim_guest_requests(p_claim_hash text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid := (select auth.uid());
  workspace_id uuid;
  claimed_count integer;
begin
  if p_claim_hash is null or p_claim_hash !~ '^[0-9a-f]{64}$' then
    return 0;
  end if;

  workspace_id := public.ensure_client_workspace();

  update public.leads l
  set organization_id = workspace_id, requested_by = account_id, guest_claim_hash = null
  from auth.users u
  where u.id = account_id
    and l.guest_claim_hash = p_claim_hash
    and l.organization_id is null
    and l.created_at >= now() - interval '7 days'
    and lower(l.email) = lower(u.email)
    and exists (
      select 1 from public.organization_members m
      where m.organization_id = workspace_id and m.user_id = account_id and m.role = 'client'
    );

  get diagnostics claimed_count = row_count;
  return claimed_count;
end;
$$;

create function public.submit_workspace_request(
  p_organization_id uuid,
  p_request_key uuid,
  p_project_type text,
  p_budget_range text,
  p_timeline text,
  p_message text,
  p_estimated_value numeric
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  account auth.users%rowtype;
  request_id uuid;
  contact_name text;
  company_name text;
  rate_allowed boolean;
begin
  select * into account from auth.users where id = (select auth.uid()) for update;

  select o.name into company_name
  from public.organization_members m
  join public.organizations o on o.id = m.organization_id
  where m.organization_id = p_organization_id and m.user_id = account.id and m.role = 'client'
  for share of m;

  if account.email_confirmed_at is null or account.email is null or company_name is null then
    raise exception using errcode = '42501', message = 'This account cannot submit requests for that workspace.';
  end if;

  if p_request_key is null
    or coalesce(char_length(btrim(p_project_type)), 0) not between 2 and 100
    or coalesce(char_length(btrim(p_budget_range)), 0) not between 2 and 120
    or char_length(p_timeline) > 100
    or coalesce(char_length(btrim(p_message)), 0) not between 20 and 9500
    or p_estimated_value not between 0 and 9999999999.99 then
    raise exception using errcode = '22023', message = 'Review the project details and try again.';
  end if;

  select id into request_id from public.leads
  where requested_by = account.id and request_key = p_request_key
    and organization_id = p_organization_id;

  if request_id is not null then
    return request_id;
  end if;

  select allowed into rate_allowed
  from public.consume_request_rate_limit(
    encode(sha256(convert_to('workspace-request:' || account.id, 'UTF8')), 'hex'),
    10, 3600, 3600
  );

  if not rate_allowed then
    raise exception using errcode = 'PT429', message = 'Too many requests. Please try again later.';
  end if;

  select nullif(left(btrim(full_name), 100), '') into contact_name
  from public.profiles where id = account.id;

  insert into public.leads (
    name, email, company, project_type, budget_range, timeline, message, estimated_value,
    source, organization_id, requested_by, request_key
  ) values (
    coalesce(contact_name, split_part(account.email, '@', 1)), account.email,
    company_name, btrim(p_project_type), btrim(p_budget_range), nullif(btrim(p_timeline), ''),
    btrim(p_message), p_estimated_value, 'portal', p_organization_id, account.id, p_request_key
  ) returning id into request_id;

  return request_id;
end;
$$;

-- Keep sales notes, assignments, and guest claim tokens out of client responses.
create function public.workspace_requests(
  p_request_id uuid default null,
  p_limit integer default 100,
  p_scope text default 'all',
  p_offset integer default 0
)
returns table (
  id uuid,
  organization_id uuid,
  workspace_name text,
  project_type text,
  budget_range text,
  timeline text,
  brief text,
  status public.lead_status,
  created_at timestamptz,
  last_activity_at timestamptz,
  last_reply_from text,
  project_slug text,
  proposal_status text
)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.organization_id, o.name, l.project_type, l.budget_range, l.timeline,
    case when p_request_id is not null then l.message end, l.status, l.created_at,
    greatest(l.created_at, reply.created_at, quote.updated_at), reply.sender_role, p.slug,
    case when quote.status = 'sent' and quote.expires_at <= now() then 'expired' else quote.status end
  from public.leads l
  join public.organizations o on o.id = l.organization_id
  left join public.projects p on p.id = l.converted_project_id and p.organization_id = l.organization_id
  left join lateral (
    select m.created_at, m.sender_role
    from public.request_messages m where m.lead_id = l.id
    order by m.created_at desc, m.id desc limit 1
  ) reply on true
  left join lateral (
    select status, expires_at, updated_at from public.proposals q
    where q.lead_id = l.id and q.organization_id = l.organization_id and q.status <> 'draft'
    order by q.updated_at desc, q.id limit 1
  ) quote on true
  where (p_request_id is null or l.id = p_request_id)
    and case p_scope
      when 'active' then l.status not in ('won', 'lost')
      when 'closed' then l.status in ('won', 'lost')
      when 'awaiting_reply' then l.status not in ('won', 'lost') and coalesce(reply.sender_role, 'client') = 'client'
      else true
    end
    and (public.is_app_admin() or exists (
      select 1 from public.organization_members m
      where m.organization_id = l.organization_id and m.user_id = (select auth.uid())
    ))
  order by greatest(l.created_at, reply.created_at, quote.updated_at) desc, l.id
  limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
$$;

create function public.workspace_open_request_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) from public.leads l
  where l.status not in ('won', 'lost')
    and exists (
      select 1 from public.organization_members m
      where m.organization_id = l.organization_id and m.user_id = (select auth.uid())
    )
$$;

create function public.workspace_request_thread(p_request_id uuid)
returns table (id uuid, sender_id uuid, sender_name text, sender_role text, body text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select m.id, m.sender_id, p.full_name, m.sender_role, m.body, m.created_at
  from (
    select message.*
    from public.request_messages message
    where message.lead_id = p_request_id
      and exists (select 1 from public.workspace_requests(p_request_id, 1))
    order by message.created_at desc, message.id desc
    limit 100
  ) m
  left join public.profiles p on p.id = m.sender_id
  order by m.created_at, m.id
$$;

create function public.post_workspace_request_reply(p_request_id uuid, p_body text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid := (select auth.uid());
  studio_reply boolean := public.is_app_admin();
  message_id uuid;
begin
  if coalesce(char_length(btrim(p_body)), 0) not between 1 and 4000 then
    raise exception using errcode = '22023', message = 'Enter a message between 1 and 4,000 characters.';
  end if;

  insert into public.request_messages (lead_id, sender_id, sender_role, body)
  select l.id, account_id, case when studio_reply then 'studio' else 'client' end, btrim(p_body)
  from public.leads l
  where l.id = p_request_id and l.organization_id is not null
    and (studio_reply or exists (
      select 1 from public.organization_members m
      where m.organization_id = l.organization_id and m.user_id = account_id and m.role = 'client'
    ))
  returning id into message_id;

  if message_id is null then
    raise exception using errcode = '42501', message = 'This account cannot reply to that request.';
  end if;

  return message_id;
end;
$$;

create function public.convert_workspace_request(p_request_id uuid, p_project_name text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  request public.leads%rowtype;
  new_project_id uuid;
  project_slug text;
  project_budget numeric;
begin
  if not public.is_app_admin() then
    raise exception using errcode = '42501', message = 'Owner or admin access is required.';
  end if;

  if coalesce(char_length(btrim(p_project_name)), 0) not between 2 and 160 then
    raise exception using errcode = '22023', message = 'Enter a project name.';
  end if;

  select * into request from public.leads where id = p_request_id for update;

  if request.organization_id is null then
    raise exception using errcode = '22023', message = 'This request is not linked to a client workspace.';
  end if;

  if request.converted_project_id is not null then
    select slug into project_slug from public.projects where id = request.converted_project_id;
    return project_slug;
  end if;

  select total into project_budget
  from public.proposals
  where lead_id = request.id and organization_id = request.organization_id
    and status = 'accepted' and currency = 'CAD'
  order by accepted_at desc nulls last, created_at desc
  limit 1;

  project_slug := coalesce(
    nullif(btrim(left(regexp_replace(lower(btrim(p_project_name)), '[^a-z0-9]+', '-', 'g'), 60), '-'), ''),
    'project'
  ) || '-' || request.id;

  insert into public.projects (
    organization_id, name, slug, description, budget, created_by
  ) values (
    request.organization_id, btrim(p_project_name), project_slug, request.message,
    project_budget, (select auth.uid())
  ) returning id into new_project_id;

  insert into public.project_members (project_id, user_id, role)
  select new_project_id, user_id, role
  from public.organization_members where organization_id = request.organization_id;

  update public.leads set status = 'won', converted_project_id = new_project_id
  where id = request.id;

  insert into public.activity_logs (actor_id, organization_id, project_id, action, entity_type, entity_id)
  values ((select auth.uid()), request.organization_id, new_project_id, 'request_converted', 'lead', request.id);

  update public.proposals p
  set project_id = new_project_id
  where p.lead_id = request.id and p.organization_id = request.organization_id and p.project_id is null;

  return project_slug;
end;
$$;

-- Workspace members see published proposals through the existing relation.
drop policy proposals_read on public.proposals;
create policy proposals_read
  on public.proposals for select to authenticated
  using (public.is_app_admin() or (status <> 'draft' and organization_id is not null
    and public.is_org_member(organization_id)));

drop policy proposal_items_read on public.proposal_items;
create policy proposal_items_read
  on public.proposal_items for select to authenticated
  using (exists (select 1 from public.proposals p where p.id = proposal_id));

alter table public.proposals
  add column client_decided_by uuid references public.profiles(id) on delete set null,
  add column client_decided_at timestamptz;

create function public.decide_workspace_proposal(p_proposal_id uuid, p_accept boolean, p_revision timestamptz)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  quote public.proposals%rowtype;
  account_id uuid := (select auth.uid());
  decision text := case when p_accept then 'accepted' else 'declined' end;
begin
  select * into quote from public.proposals p
  where p.id = p_proposal_id and exists (
    select 1 from public.organization_members m
    where m.organization_id = p.organization_id and m.user_id = account_id and m.role = 'client'
  ) for update;

  if quote.id is null or p_accept is null then
    raise exception using errcode = '42501', message = 'This account cannot decide that proposal.';
  end if;

  if quote.status = decision and quote.client_decided_by = account_id then
    return;
  end if;

  if quote.status <> 'sent' or quote.updated_at is distinct from p_revision then
    raise exception using errcode = '22023', message = 'The proposal changed. Review the current version.';
  end if;

  if p_accept and not exists (select 1 from public.proposal_items where proposal_id = quote.id and selected) then
    raise exception using errcode = '22023', message = 'Ask GridSpell to add the agreed scope before you accept.';
  end if;

  if quote.expires_at <= now() then
    raise exception using errcode = '22023', message = 'This proposal has expired.';
  end if;

  update public.proposals
  set status = decision, accepted_at = case when p_accept then now() end, client_decided_by = account_id, client_decided_at = now()
  where id = quote.id;

  insert into public.activity_logs (actor_id, organization_id, project_id, action, entity_type, entity_id)
  values (account_id, quote.organization_id, quote.project_id, 'proposal_' || decision, 'proposal', quote.id);
end;
$$;

-- Preserve the scope of proposals decided in the client workspace.
create function private.protect_client_proposal_decision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.client_decided_at is not null
    and row(new.title, new.status, new.tax, new.subtotal, new.total, new.currency, new.expires_at, new.accepted_at, new.client_decided_at)
      is distinct from row(old.title, old.status, old.tax, old.subtotal, old.total, old.currency, old.expires_at, old.accepted_at, old.client_decided_at)
  then
    raise exception using errcode = '22023', message = 'Create a new proposal to revise client-decided scope.';
  end if;
  return new;
end;
$$;

create trigger proposals_protect_client_decision
before update on public.proposals
for each row execute function private.protect_client_proposal_decision();

create function private.protect_client_proposal_items()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  parent_id uuid := case when tg_op = 'DELETE' then old.proposal_id else new.proposal_id end;
  decided_at timestamptz;
begin
  select client_decided_at into decided_at from public.proposals where id = parent_id for update;
  if decided_at is not null then
    raise exception using errcode = '22023', message = 'Create a new proposal to revise client-decided scope.';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger proposal_items_protect_client_decision
before insert or update or delete on public.proposal_items
for each row execute function private.protect_client_proposal_items();

create function public.studio_dashboard_metrics()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with weeks as (
    select date_trunc('week', now() at time zone 'UTC')::date - (w * 7) as week
    from generate_series(0, 7) w
  ), intake as (
    select date_trunc('week', created_at at time zone 'UTC')::date as week, count(*) as total
    from public.leads
    where created_at >= ((select min(week) from weeks)::timestamp at time zone 'UTC')
      and public.is_app_admin()
    group by 1
  ), pipeline as (
    select status, count(*) as total
    from public.leads where public.is_app_admin()
    group by status
  ), balances as (
    select currency, sum(greatest(amount_due - amount_paid, 0)) as total
    from public.invoices where status in ('open','overdue') and public.is_app_admin()
    group by currency
  )
  select jsonb_build_object(
    'activeProjects', (select count(*) from public.projects where status in ('planning','active','review')),
    'pipelineValue', (select coalesce(sum(estimated_value), 0) from public.leads where status not in ('won','lost') and public.is_app_admin()),
    'proposalsOpen', (select count(*) from public.proposals where status in ('draft','sent') and public.is_app_admin()),
    'awaitingReply', (
      select count(*) from public.leads l
      where l.organization_id is not null and l.status not in ('won', 'lost') and public.is_app_admin()
        and coalesce((select m.sender_role from public.request_messages m
          where m.lead_id = l.id order by m.created_at desc, m.id desc limit 1), 'client') = 'client'
    ),
    'balances', (select coalesce(jsonb_agg(to_jsonb(balances) order by currency), '[]'::jsonb) from balances),
    'pipeline', (select coalesce(jsonb_object_agg(status, total), '{}'::jsonb) from pipeline),
    'intake', (select jsonb_agg(jsonb_build_object('week', weeks.week, 'total', coalesce(intake.total, 0))
      order by weeks.week) from weeks left join intake using (week))
  )
  where public.is_staff_member()
$$;

revoke execute on function
  public.ensure_client_workspace(),
  public.claim_guest_requests(text),
  public.submit_workspace_request(uuid, uuid, text, text, text, text, numeric),
  public.workspace_requests(uuid, integer, text, integer),
  public.workspace_open_request_count(),
  public.workspace_request_thread(uuid),
  public.post_workspace_request_reply(uuid, text),
  public.convert_workspace_request(uuid, text),
  public.decide_workspace_proposal(uuid, boolean, timestamptz),
  public.studio_dashboard_metrics()
from public, anon, authenticated;

grant execute on function
  public.ensure_client_workspace(),
  public.claim_guest_requests(text),
  public.submit_workspace_request(uuid, uuid, text, text, text, text, numeric),
  public.workspace_requests(uuid, integer, text, integer),
  public.workspace_open_request_count(),
  public.workspace_request_thread(uuid),
  public.post_workspace_request_reply(uuid, text),
  public.convert_workspace_request(uuid, text),
  public.decide_workspace_proposal(uuid, boolean, timestamptz),
  public.studio_dashboard_metrics()
to authenticated;

commit;

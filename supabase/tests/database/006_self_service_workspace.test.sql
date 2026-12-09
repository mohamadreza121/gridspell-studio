begin;

create extension if not exists pgtap with schema extensions;
select plan(25);

create temporary table scenario (key text primary key, value text not null);
grant select, insert on scenario to authenticated;

insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data)
values
  ('61209000-0000-4000-8000-000000000001', 'self-service@gridspell.test', now(), '{"full_name":"Self Serve","workspace_name":"Self Service Co"}'),
  ('61209000-0000-4000-8000-000000000002', 'other-workspace@gridspell.test', now(), '{"full_name":"Other"}'),
  ('61209000-0000-4000-8000-000000000003', 'unverified@gridspell.test', null, '{"full_name":"Unverified"}'),
  ('61209000-0000-4000-8000-000000000004', 'self-serve-admin@gridspell.test', now(), '{"full_name":"Studio"}'),
  ('61209000-0000-4000-8000-000000000005', 'self-serve-viewer@gridspell.test', now(), '{"full_name":"Viewer"}');

insert into public.app_user_roles (user_id, role)
values ('61209000-0000-4000-8000-000000000004', 'owner');

insert into public.leads (name, email, project_type, budget_range, message, guest_claim_hash, internal_notes)
values
  ('Guest prospect', 'SELF-SERVICE@gridspell.test', 'Landing page', 'Not sure', 'An existing guest brief submitted through the website.', repeat('a', 64), 'Internal qualification'),
  ('Separate prospect', 'other-workspace@gridspell.test', 'Redesign', 'Not sure', 'Another guest brief from the same browser.', repeat('a', 64), null);

select is((select allowed from public.consume_request_rate_limit(repeat('c', 64), 1, 900, 900)), true, 'the first request opens a rate-limit window');
select is((select allowed from public.consume_request_rate_limit(repeat('c', 64), 1, 900, 900)), false, 'the rate limit rejects requests beyond the window budget');

select ok(not has_function_privilege('anon', 'public.ensure_client_workspace()', 'execute'), 'anonymous visitors cannot provision workspaces');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"61209000-0000-4000-8000-000000000003","role":"authenticated","email":"unverified@gridspell.test"}', true);
select throws_ok($$select public.ensure_client_workspace()$$, '42501', null, 'unverified accounts cannot open a workspace');

select set_config('request.jwt.claims', '{"sub":"61209000-0000-4000-8000-000000000001","role":"authenticated","email":"self-service@gridspell.test"}', true);
insert into scenario (key, value) values ('workspace', public.ensure_client_workspace()::text);
select is(public.ensure_client_workspace()::text, (select value from scenario where key = 'workspace'), 'provisioning is idempotent');
select is(
  (select role::text from public.organization_members
    where organization_id::text = (select value from scenario where key = 'workspace')),
  'client', 'provisioning grants client permissions only'
);
select is(public.claim_guest_requests(repeat('b', 64)), 0, 'a different browser claim cannot attach a request');
select is(public.claim_guest_requests(repeat('a', 64)), 1, 'a verified account claims only its own guest brief');
select is(public.claim_guest_requests(repeat('a', 64)), 0, 'claim processing is idempotent');

insert into scenario (key, value) values (
  'request',
  public.submit_workspace_request(
    (select value::uuid from scenario where key = 'workspace'),
    '61209000-1000-4000-8000-000000000001',
    'Business website', 'CAD $1,800–$3,000', '6 weeks', 'We need to share service details and receive project inquiries.', 3000
  )::text
);

select is(
  public.submit_workspace_request(
    (select value::uuid from scenario where key = 'workspace'),
    '61209000-1000-4000-8000-000000000001',
    'Business website', 'CAD $1,800–$3,000', '6 weeks', 'We need to share service details and receive project inquiries.', 3000
  )::text,
  (select value from scenario where key = 'request'), 'retry returns the existing request'
);
select is((select count(*) from public.leads), 0::bigint, 'client access to the brief never grants access to the raw sales record');
select is(public.workspace_open_request_count(), 2::bigint, 'the workspace counts active website and portal requests');
select is(public.studio_dashboard_metrics(), null::jsonb, 'clients cannot read studio metrics');
select lives_ok(
  $$select public.post_workspace_request_reply((select value::uuid from scenario where key = 'request'), 'Does the scope include a CMS?')$$,
  'client contributors can reply before delivery starts'
);

reset role;
insert into public.organization_members(organization_id, user_id, role)
select value::uuid, '61209000-0000-4000-8000-000000000005', 'client_viewer' from scenario where key = 'workspace';

insert into public.proposals (id, organization_id, lead_id, title)
select '61209000-2000-4000-8000-000000000001',
  (select value::uuid from scenario where key = 'workspace'),
  (select value::uuid from scenario where key = 'request'),
  'Website scope';

insert into public.proposal_items (proposal_id, title, quantity, unit_price)
values ('61209000-2000-4000-8000-000000000001', 'Website build', 1, 2100);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"61209000-0000-4000-8000-000000000005","role":"authenticated","email":"self-serve-viewer@gridspell.test"}', true);
select is((select count(*) from public.workspace_request_thread((select value::uuid from scenario where key = 'request'))), 1::bigint, 'read-only viewers can read their organization thread');
select throws_ok(
  $$select public.post_workspace_request_reply((select value::uuid from scenario where key = 'request'), 'Reply from viewer')$$,
  '42501', null, 'read-only viewers cannot reply'
);
select is((select count(*) from public.proposal_items where proposal_id = '61209000-2000-4000-8000-000000000001'), 0::bigint, 'draft line items are private to the studio');

select set_config('request.jwt.claims', '{"sub":"61209000-0000-4000-8000-000000000002","role":"authenticated","email":"other-workspace@gridspell.test"}', true);
select is((select count(*) from public.workspace_requests((select value::uuid from scenario where key = 'request'))), 0::bigint, 'other clients cannot open the request');
select is((select count(*) from public.workspace_request_thread((select value::uuid from scenario where key = 'request'))), 0::bigint, 'other clients cannot read its replies');
select throws_ok(
  $$select public.convert_workspace_request((select value::uuid from scenario where key = 'request'), 'Unauthorized conversion')$$,
  '42501', null, 'only the studio can create a delivery project from a request'
);

select set_config('request.jwt.claims', '{"sub":"61209000-0000-4000-8000-000000000004","role":"authenticated","email":"self-serve-admin@gridspell.test"}', true);
select ok((public.studio_dashboard_metrics()->>'awaitingReply')::integer >= 2, 'the studio can count open requests awaiting a reply');
update public.proposals set status = 'sent' where id = '61209000-2000-4000-8000-000000000001';

select set_config('request.jwt.claims', '{"sub":"61209000-0000-4000-8000-000000000001","role":"authenticated","email":"self-service@gridspell.test"}', true);
select throws_ok(
  $$select public.decide_workspace_proposal('61209000-2000-4000-8000-000000000001', true, '2000-01-01')$$,
  '22023', null, 'clients cannot accept a stale proposal revision'
);
select lives_ok(
  $$select public.decide_workspace_proposal('61209000-2000-4000-8000-000000000001', true,
    (select updated_at from public.proposals where id = '61209000-2000-4000-8000-000000000001'))$$,
  'a workspace contributor can accept the current proposal'
);

select set_config('request.jwt.claims', '{"sub":"61209000-0000-4000-8000-000000000004","role":"authenticated","email":"self-serve-admin@gridspell.test"}', true);
select throws_ok(
  $$update public.proposal_items set unit_price = 3500 where proposal_id = '61209000-2000-4000-8000-000000000001'$$,
  '22023', null, 'the accepted scope cannot be rewritten'
);
insert into scenario (key, value)
select 'project', public.convert_workspace_request((select value::uuid from scenario where key = 'request'), 'Public site');
select is(
  public.convert_workspace_request((select value::uuid from scenario where key = 'request'), 'An attempted duplicate project'),
  (select value from scenario where key = 'project'), 'converting a request a second time returns the same project'
);

select * from finish();
rollback;

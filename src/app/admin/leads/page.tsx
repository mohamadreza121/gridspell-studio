import Link from "next/link";
import { briefDashboard, dashboardTitle } from "@/config/dashboards";
import { ActionButton } from "@/components/ui/ActionControl";
import { AdminHeader, AdminNotice, AdminPanel, EmptyState, StatusBadge, formatDate, formatMoney } from "@/components/admin/AdminUi";
import { addLeadActivityAction, updateLeadAction } from "@/features/admin/actions";
import { getAdminLeads } from "@/features/admin/data";
import { getWorkspaceRequests } from "@/features/requests/data";
import { RequestList } from "@/components/workspace/RequestList";
import { secondaryButton, WorkspaceEmpty, WorkspaceHeading, WorkspaceLink, WorkspacePanel } from "@/components/workspace/WorkspaceUi";

const statuses = ["all", "new", "qualified", "discovery_booked", "proposal_sent", "negotiating", "won", "lost"] as const;
const intakeDetailsMarker = "--- Project intake details ---";

type Props = { searchParams: Promise<{ status?: string; error?: string; message?: string; view?: string; page?: string }> };

function splitLeadMessage(message: string) {
  const marker = `\n\n${intakeDetailsMarker}\n`;
  const [body, detailsAndRest] = message.split(marker);

  if (!detailsAndRest) {
    return { body: message, details: [] as Array<[string, string]>, extraContext: "" };
  }

  const [detailsBlock, ...extraBlocks] = detailsAndRest.split("\n\n");
  const details = detailsBlock
    .split("\n")
    .map((line) => {
      const [label, ...valueParts] = line.split(":");
      const value = valueParts.join(":").trim();
      return [label.trim(), value] as [string, string];
    })
    .filter(([label, value]) => label && value);

  return {
    body,
    details,
    extraContext: extraBlocks.join("\n\n").trim()
  };
}

export default async function LeadsPage({ searchParams }: Props) {
  const params = await searchParams;
  if (params.view === "workspace") {
    const scope = params.status === "awaiting_reply" ? "awaiting_reply" : "all";
    const pageSize = 16;
    const requestedPage = Number(params.page);
    const page = Number.isSafeInteger(requestedPage) && requestedPage >= 1 && requestedPage <= 100_000 ? requestedPage : 1;
    const requests = await getWorkspaceRequests({ studio: true, scope, limit: pageSize + 1, offset: (page - 1) * pageSize });
    const listHref = `/admin/leads?view=workspace&status=${scope}`;
    return (
      <>
        <WorkspaceHeading title="Client request inbox" description="Reply to briefs and move agreed work into delivery.">
          <Link href="/admin/leads" className={secondaryButton}>All leads</Link>
        </WorkspaceHeading>
        <WorkspacePanel title="Workspace requests" className="mt-6">
          <nav className="mt-4 flex flex-wrap gap-2" aria-label="Filter client requests">
            <Link href="/admin/leads?view=workspace" aria-current={scope === "all" ? "page" : undefined} className={`${secondaryButton} ${scope === "all" ? "bg-[#292240]" : ""}`}>All requests</Link>
            <Link href="/admin/leads?view=workspace&status=awaiting_reply" aria-current={scope === "awaiting_reply" ? "page" : undefined} className={`${secondaryButton} ${scope === "awaiting_reply" ? "bg-[#292240]" : ""}`}>Awaiting reply</Link>
          </nav>
          {requests.length ? <RequestList requests={requests.slice(0, pageSize)} studio /> : (
            <WorkspaceEmpty title="No matching workspace requests" description="New briefs and client replies will appear here." />
          )}
          {page > 1 || requests.length > pageSize ? (
            <nav className="mt-4 flex flex-wrap items-center justify-end gap-2" aria-label="Inbox pages">
              {page > 1 ? <Link href={`${listHref}&page=${page - 1}`} className={secondaryButton}>Previous</Link> : null}
              <span className="px-2 text-sm text-[#a4aac0]">Page {page}</span>
              {requests.length > pageSize ? <Link href={`${listHref}&page=${page + 1}`} className={secondaryButton}>Next</Link> : null}
            </nav>
          ) : null}
        </WorkspacePanel>
      </>
    );
  }

  const selectedStatus = statuses.includes((params.status ?? "all") as (typeof statuses)[number]) ? params.status ?? "all" : "all";
  const { leads, staff, activities } = await getAdminLeads(selectedStatus);
  const activityByLead = new Map<string, typeof activities>();
  for (const item of activities) {
    const current = activityByLead.get(item.lead_id) ?? [];
    current.push(item);
    activityByLead.set(item.lead_id, current);
  }

  return (
    <section>
      <AdminHeader title="Lead management" text="Qualify inquiries, set follow-ups, and record internal notes." action={<Link href="/admin/leads?view=workspace" className={secondaryButton}>Client request inbox</Link>} />
      <AdminNotice error={params.error} message={params.message} />
      <div className="mt-7 flex flex-wrap gap-2">
        {statuses.map((status) => (
          <Link key={status} href={status === "all" ? "/admin/leads" : `/admin/leads?status=${status}`} className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[.16em] transition ${selectedStatus === status ? "border-[#8be9ff]/50 bg-[#8be9ff]/10 text-[#8be9ff]" : "border-white/10 text-white/36 hover:border-white/25 hover:text-white"}`}>{status.replaceAll("_", " ")}</Link>
        ))}
      </div>

      <div className="mt-7 grid gap-5">
        {leads.length ? leads.map((lead) => {
          const assigned = Array.isArray(lead.assignee) ? lead.assignee[0] : lead.assignee;
          const leadActivities = activityByLead.get(lead.id) ?? [];
          const parsedMessage = splitLeadMessage(lead.message);
          const dashboard = briefDashboard(lead.project_type, parsedMessage.details.find(([label]) => label === "Selected additions")?.[1] ?? "");

          return (
            <AdminPanel key={lead.id}>
              <div id={`lead-${lead.id}`} className="scroll-mt-20" />
              <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="font-display text-2xl font-semibold text-white">{lead.name}</h2><p className="mt-1 text-sm text-white/36">{lead.company || "Independent client"} · {lead.email}</p></div><StatusBadge value={lead.status} /></div>
                  <div className="mt-5 grid gap-3 text-sm text-[#c7cadd] sm:grid-cols-2"><p><span className="text-[#a4aac0]">Project:</span> {dashboard ? <Link href={`/dashboards/${dashboard.slug}`} className="text-[#8be9ff] underline underline-offset-4">{dashboardTitle(dashboard)}</Link> : lead.project_type}</p><p><span className="text-[#a4aac0]">Budget:</span> {lead.budget_range}</p><p><span className="text-[#a4aac0]">Timeline:</span> {lead.timeline || "Not stated"}</p><p><span className="text-[#a4aac0]">Estimate:</span> {formatMoney(lead.estimated_value)}</p><p><span className="text-[#a4aac0]">Assigned:</span> {assigned?.full_name || "Unassigned"}</p><p><span className="text-[#a4aac0]">Created:</span> {formatDate(lead.created_at)}</p></div>

                  {lead.organization_id ? <div className="mt-3"><WorkspaceLink href={`/admin/leads/${lead.id}`}>Open request conversation</WorkspaceLink></div> : null}

                  {parsedMessage.details.length ? (
                    <div className="mt-5 rounded-2xl border border-[#8be9ff]/12 bg-[#8be9ff]/5 p-4">
                      <p className="text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-[#8be9ff]">Project intake</p>
                      <div className="mt-4 grid gap-3 text-sm text-[#c7cadd] sm:grid-cols-2">
                        {parsedMessage.details.map(([label, value]) => (
                          <p key={label}><span className="text-[#a4aac0]">{label}:</span> {value}</p>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <p className="mt-5 rounded-2xl border border-white/[.07] bg-black/10 p-4 text-sm leading-7 text-white/45 whitespace-pre-wrap">{parsedMessage.body}</p>

                  {parsedMessage.extraContext ? (
                    <p className="mt-3 rounded-2xl border border-white/[.07] bg-white/[.02] p-4 text-xs leading-6 text-white/32 whitespace-pre-wrap">{parsedMessage.extraContext}</p>
                  ) : null}

                  <div className="mt-5 grid gap-2">
                    {leadActivities.slice(0, 4).map((activity) => {
                      const actor = Array.isArray(activity.profiles) ? activity.profiles[0] : activity.profiles;
                      return <div key={activity.id} className="border-l border-[#7c5cff]/35 pl-4 text-sm"><p className="text-white/48">{activity.body || activity.activity_type.replaceAll("_", " ")}</p><p className="mt-1 text-xs text-white/22">{actor?.full_name || "System"} · {formatDate(activity.created_at)}</p></div>;
                    })}
                  </div>
                </div>

                <div className="grid gap-4">
                  <form action={updateLeadAction} className="grid gap-4 rounded-2xl border border-white/[.07] bg-black/10 p-4">
                    <input type="hidden" name="leadId" value={lead.id} /><input type="hidden" name="returnTo" value={selectedStatus === "all" ? "/admin/leads" : `/admin/leads?status=${selectedStatus}`} />
                    <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm text-white/55">Status<select name="status" defaultValue={lead.status} className="form-field">{statuses.filter((item) => item !== "all").map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></label><label className="grid gap-2 text-sm text-white/55">Assigned to<select name="assignedTo" defaultValue={lead.assigned_to ?? ""} className="form-field"><option value="">Unassigned</option>{staff.map((person) => <option key={person.id} value={person.id}>{person.full_name || "Staff member"}</option>)}</select></label></div>
                    <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm text-white/55">Estimated value<input name="estimatedValue" type="number" step="0.01" defaultValue={lead.estimated_value ?? ""} className="form-field" /></label><label className="grid gap-2 text-sm text-white/55">Next follow-up<input name="nextFollowUpAt" type="datetime-local" defaultValue={lead.next_follow_up_at ? lead.next_follow_up_at.slice(0,16) : ""} className="form-field" /></label></div>
                    <label className="grid gap-2 text-sm text-white/55">Internal notes<textarea name="internalNotes" defaultValue={lead.internal_notes ?? ""} rows={4} className="form-field resize-y" /></label>
                    <ActionButton type="submit">Save lead</ActionButton>
                  </form>
                  <form action={addLeadActivityAction} className="grid gap-3 rounded-2xl border border-white/[.07] bg-black/10 p-4"><input type="hidden" name="leadId" value={lead.id} /><input type="hidden" name="returnTo" value={selectedStatus === "all" ? "/admin/leads" : `/admin/leads?status=${selectedStatus}`} /><label className="grid gap-2 text-sm text-white/55">Add activity note<textarea name="body" required rows={3} className="form-field resize-y" /></label><button className="justify-self-start text-sm font-medium text-[#8be9ff] hover:text-white" type="submit">Add note →</button></form>
                </div>
              </div>
            </AdminPanel>
          );
        }) : <EmptyState>No leads match this filter.</EmptyState>}
      </div>
    </section>
  );
}

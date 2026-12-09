import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  ClipboardList,
  FolderKanban,
  Inbox,
  Plus
} from "lucide-react";
import { RequestList } from "@/components/workspace/RequestList";
import {
  displayDate,
  primaryButton,
  secondaryButton,
  surface,
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspaceLink,
  WorkspaceMetric,
  WorkspacePanel,
  WorkspaceStatus
} from "@/components/workspace/WorkspaceUi";
import { cn } from "@/lib/utils";
import { getPortalOverview } from "@/features/portal/data";

export default async function PortalOverviewPage() {
  const data = await getPortalOverview();
  const firstName = data.viewer.fullName?.trim().split(/\s+/)[0];
  const canSubmit = data.viewer.organizationMemberships.some(
    (membership) => membership.role === "client"
  );
  const project = data.project;
  const phase =
    data.phases.find((item) => item.status === "in_progress") ??
    data.phases.find((item) => item.status === "not_started");

  return (
    <>
      <WorkspaceHeading
        title={firstName ? `Welcome, ${firstName}` : "Client overview"}
        description="Follow your requests, project work, and decisions from one workspace."
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <WorkspaceMetric
          label="Open requests"
          value={data.metrics.requests}
          href="/portal/requests?status=active"
          icon={Inbox}
        />
        <WorkspaceMetric
          label="Active projects"
          value={data.metrics.projects}
          href="/portal/projects"
          icon={FolderKanban}
          tone="blue"
        />
        <WorkspaceMetric
          label="Proposals to review"
          value={data.metrics.proposals}
          href="/portal/proposals"
          icon={ClipboardList}
          tone="amber"
        />
        <WorkspaceMetric
          label="Pending approvals"
          value={data.metrics.approvals}
          href="/portal/approvals"
          icon={ClipboardCheck}
          tone="green"
        />
      </div>

      {!project && !data.requests.length && canSubmit ? (
        <section
          className={cn(
            surface,
            "relative mt-5 overflow-hidden bg-[radial-gradient(ellipse_at_92%_0%,#342853,transparent_70%),linear-gradient(110deg,#201a33,#181a2c)] p-5 sm:p-7"
          )}
        >
          <span className="grid size-10 place-items-center rounded-xl border border-[#a78bfa]/25 bg-[#a78bfa]/12 text-[#d2c5ff]">
            <Inbox className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Start your first project request
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-[#c3bdd7]">
            Choose a package or tell us what you want to build. You’ll get a dedicated
            thread to discuss the scope and review your proposal.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/portal/requests/new" className={primaryButton}>
              <Plus className="size-4" aria-hidden="true" /> Start a request
            </Link>
            <Link href="/pricing" className={secondaryButton}>
              Explore packages
            </Link>
          </div>
        </section>
      ) : null}

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.23fr)_minmax(0,1fr)]">
        <WorkspacePanel
          title="Recent requests"
          detail="Your most recently updated briefs"
          action={<WorkspaceLink href="/portal/requests">All requests</WorkspaceLink>}
        >
          {data.requests.length ? (
            <RequestList requests={data.requests} />
          ) : (
            <WorkspaceEmpty
              title="No recent requests"
              description="Submitted briefs and studio replies will appear here."
            />
          )}
        </WorkspacePanel>

        <WorkspacePanel
          title="Project progress"
          action={<WorkspaceLink href="/portal/projects">All projects</WorkspaceLink>}
        >
          {project ? (
            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/portal/projects/${project.slug}`}
                  className="min-w-0 break-words text-sm font-semibold text-[#eeeafa] hover:underline"
                >
                  {project.name}
                </Link>
                <WorkspaceStatus tone="blue">
                  {project.status.replaceAll("_", " ")}
                </WorkspaceStatus>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#a4aac0]">
                <span>{phase?.name ?? "Overall progress"}</span>
                <span className="font-semibold text-[#e5dfff]">{project.progress}%</span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-[#303348]"
                role="progressbar"
                aria-label={`${project.name} progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={project.progress}
              >
                <div
                  className="h-full rounded-full bg-linear-to-r from-[#8570e0] to-[#9dc4ff]"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              {data.phases.length ? (
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                  {data.phases.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-1.5 text-xs text-[#bdc1d3]"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-2 rounded-full",
                          ["completed", "approved"].includes(item.status)
                            ? "bg-[#97e5c7]"
                            : item.status === "in_progress"
                              ? "bg-[#b8a7ff]"
                              : "bg-[#666b84]"
                        )}
                      />
                      {item.name}
                      <span className="sr-only">
                        , {item.status.replaceAll("_", " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {data.milestone ? (
                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-[#282c3f] pt-4 text-sm">
                  <span className="text-[#a4aac0]">Next milestone</span>
                  <span className="font-semibold">
                    {data.milestone.title}
                    {data.milestone.due_date
                      ? ` · ${displayDate(data.milestone.due_date)}`
                      : ""}
                  </span>
                </div>
              ) : null}
              <Link
                href={`/portal/projects/${project.slug}`}
                className={`mt-4 ${secondaryButton}`}
              >
                Open project <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <WorkspaceEmpty
              title="No delivery projects yet"
              description="Once the scope is agreed and GridSpell opens your project, you’ll see progress and milestones here."
            />
          )}
        </WorkspacePanel>
      </div>

      {(project && data.latestMessage) || data.openInvoices > 0 ? (
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          {project && data.latestMessage ? (
            <WorkspacePanel
              title="Latest project message"
              action={
                <WorkspaceLink href={`/portal/messages?project=${project.id}`}>
                  Open messages
                </WorkspaceLink>
              }
            >
              <p className="mt-3 line-clamp-2 break-words text-sm leading-6 text-[#d7d9e7]">
                {data.latestMessage.body}
              </p>
              <p className="mt-2 text-xs text-[#a4aac0]">
                {displayDate(data.latestMessage.created_at)}
              </p>
            </WorkspacePanel>
          ) : null}
          {data.openInvoices > 0 ? (
            <WorkspacePanel
              title="Billing"
              action={<WorkspaceLink href="/portal/billing">View invoices</WorkspaceLink>}
            >
              <p className="mt-3 text-sm text-[#d7d9e7]">
                {data.openInvoices} open{" "}
                {data.openInvoices === 1 ? "invoice" : "invoices"}
              </p>
            </WorkspacePanel>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

import Link from "next/link";
import {
  ArrowUpRight,
  CircleDollarSign,
  ClipboardList,
  FolderKanban,
  Inbox,
  ReceiptText
} from "lucide-react";
import { ActivityChart } from "@/components/workspace/ActivityChart";
import { RequestList } from "@/components/workspace/RequestList";
import {
  displayDate,
  displayMoney,
  primaryButton,
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspaceLink,
  WorkspaceMetric,
  WorkspacePanel,
  WorkspaceStatus
} from "@/components/workspace/WorkspaceUi";
import { getAdminDashboard } from "@/features/admin/data";
import { requestStages, type RequestStatus } from "@/features/requests/model";

export default async function AdminDashboardPage() {
  const data = await getAdminDashboard();
  const { metrics } = data;
  const stages = Object.keys(requestStages) as RequestStatus[];
  const largestStage = Math.max(1, ...Object.values(metrics.pipeline));

  return (
    <>
      <WorkspaceHeading
        title="Studio overview"
        description={
          data.managesSales
            ? "Track project requests, sales activity, and work in delivery."
            : "Track delivery projects and recent workspace activity."
        }
      >
        <Link
          href={data.managesSales ? "/admin/leads?view=workspace" : "/admin/projects"}
          className={primaryButton}
        >
          {data.managesSales ? "Open request inbox" : "Open projects"}{" "}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </WorkspaceHeading>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {data.managesSales ? (
          <>
            <WorkspaceMetric
              href="/admin/leads?view=workspace&status=awaiting_reply"
              label="Requests awaiting reply"
              value={metrics.awaitingReply}
              icon={Inbox}
              detail="Open client conversations"
              tone="amber"
            />
            <WorkspaceMetric
              href="/admin/leads"
              label="Pipeline value"
              value={displayMoney(metrics.pipelineValue)}
              icon={CircleDollarSign}
              detail="Estimated value in CAD"
            />
          </>
        ) : null}
        <WorkspaceMetric
          href="/admin/projects"
          label="Active projects"
          value={metrics.activeProjects}
          icon={FolderKanban}
          detail="Planning, active, or in review"
          tone="blue"
        />
        {data.managesSales ? (
          <>
            <WorkspaceMetric
              href="/admin/proposals"
              label="Open proposals"
              value={metrics.proposalsOpen}
              icon={ClipboardList}
              detail="Draft or sent"
            />
            <WorkspaceMetric
              href="/admin/invoices"
              label="Outstanding invoices"
              value={
                metrics.balances.length > 1
                  ? "Multiple currencies"
                  : displayMoney(
                      metrics.balances[0]?.total ?? 0,
                      metrics.balances[0]?.currency,
                      true
                    )
              }
              icon={ReceiptText}
              detail={
                metrics.balances.length > 1
                  ? metrics.balances
                      .map(
                        (balance) =>
                          `${displayMoney(balance.total, balance.currency)} ${balance.currency}`
                      )
                      .join(" · ")
                  : "Open and overdue balances"
              }
              tone="green"
            />
          </>
        ) : null}
      </div>

      {data.managesSales ? (
        <div className="mt-5 grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)]">
          <WorkspacePanel
            title="Incoming inquiries"
            detail="Website and portal submissions by week"
          >
            <ActivityChart points={metrics.intake} />
          </WorkspacePanel>
          <WorkspacePanel
            title="Sales pipeline"
            detail="Lead counts by stage"
            action={<WorkspaceLink href="/admin/leads">All leads</WorkspaceLink>}
          >
            <ul className="mt-4 grid gap-2">
              {stages.map((stage) => {
                const value = metrics.pipeline[stage] ?? 0;
                return (
                  <li key={stage}>
                    <Link
                      href={`/admin/leads?status=${stage}`}
                      className="grid min-h-7 grid-cols-[minmax(5.25rem,1.3fr)_minmax(0,1fr)_2ch] items-center gap-2 rounded px-1 text-xs text-[#d3d4e3] hover:bg-[#23223a] hover:text-white"
                    >
                      <span>{requestStages[stage].studio}</span>
                      <span
                        aria-hidden="true"
                        className="h-1.5 overflow-hidden rounded-full bg-[#303348]"
                      >
                        <span
                          className="block h-full rounded-full bg-[#b09bf7]"
                          style={{ width: `${(value / largestStage) * 100}%` }}
                        />
                      </span>
                      <span className="text-right font-semibold tabular-nums">
                        {value}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </WorkspacePanel>
        </div>
      ) : null}

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)]">
        {data.managesSales ? (
          <WorkspacePanel
            title="Needs a studio reply"
            detail="New requests and the latest client replies"
            action={
              <WorkspaceLink href="/admin/leads?view=workspace&status=awaiting_reply">
                Open queue
              </WorkspaceLink>
            }
          >
            {data.requests.length ? (
              <RequestList requests={data.requests} studio />
            ) : (
              <WorkspaceEmpty
                title="You’re caught up"
                description="Open requests awaiting a studio response will appear here."
              />
            )}
          </WorkspacePanel>
        ) : null}
        <WorkspacePanel
          title="Active delivery"
          action={<WorkspaceLink href="/admin/projects">All projects</WorkspaceLink>}
        >
          {data.projects.length ? (
            <ul className="mt-4 divide-y divide-[#282c3f] border-t border-[#282c3f]">
              {data.projects.map((project) => {
                const organization = Array.isArray(project.organizations)
                  ? project.organizations[0]
                  : project.organizations;
                return (
                  <li key={project.id}>
                    <Link
                      className="block rounded-lg px-2 py-3 hover:bg-[#1c1d30]"
                      href={`/admin/projects/${project.slug}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="break-words text-sm font-semibold">
                            {project.name}
                          </p>
                          {organization?.name ? (
                            <p className="mt-1 text-xs text-[#a4aac0]">
                              {organization.name}
                            </p>
                          ) : null}
                        </div>
                        <WorkspaceStatus tone="blue">
                          {project.status.replaceAll("_", " ")}
                        </WorkspaceStatus>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div
                          className="h-1.5 grow overflow-hidden rounded-full bg-[#303348]"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full bg-[#a4cffa]"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-[#cacee0]">
                          {project.progress}%
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <WorkspaceEmpty
              title="No active projects"
              description="Delivery projects will appear here when they are created."
            />
          )}
        </WorkspacePanel>
        <WorkspacePanel
          title="Recent activity"
          action={<WorkspaceLink href="/admin/activity">View activity</WorkspaceLink>}
        >
          {data.activities.length ? (
            <ul className="mt-4 divide-y divide-[#282c3f] border-t border-[#282c3f]">
              {data.activities.map((activity) => {
                const actor = Array.isArray(activity.profiles)
                  ? activity.profiles[0]
                  : activity.profiles;
                const project = Array.isArray(activity.projects)
                  ? activity.projects[0]
                  : activity.projects;
                const organization = Array.isArray(activity.organizations)
                  ? activity.organizations[0]
                  : activity.organizations;
                return (
                  <li
                    key={activity.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 py-3 text-xs"
                  >
                    <div>
                      <p className="text-sm font-semibold capitalize text-[#ddd9ee]">
                        {activity.action.replaceAll("_", " ")}
                      </p>
                      <p className="mt-1 text-[#a4aac0]">
                        {actor?.full_name || "System"}
                        {project?.name || organization?.name
                          ? ` · ${project?.name || organization?.name}`
                          : ""}
                      </p>
                    </div>
                    <span className="text-[#a4aac0]">
                      {displayDate(activity.created_at)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <WorkspaceEmpty
              title="No recent activity"
              description="Updates to projects and proposals will appear here."
            />
          )}
        </WorkspacePanel>
      </div>
    </>
  );
}

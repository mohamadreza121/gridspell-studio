import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  FolderKanban,
  Inbox,
  ReceiptText,
  UsersRound
} from "lucide-react";
import { ActivityChart } from "@/components/workspace/ActivityChart";
import { RequestList } from "@/components/workspace/RequestList";
import {
  displayDate,
  displayMoney,
  secondaryButton,
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspaceLink,
  WorkspaceMetric,
  WorkspacePanel,
  WorkspaceStatus
} from "@/components/workspace/WorkspaceUi";
import { getAdminDashboard } from "@/features/admin/data";
import { requestStages, type RequestStatus } from "@/features/requests/model";

const dueDate = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Toronto"
});

export default async function AdminDashboardPage() {
  const { managesSales, metrics, requests, projects, activities } = await getAdminDashboard();
  const stages = Object.keys(requestStages) as RequestStatus[];
  const largestStage = Math.max(1, ...Object.values(metrics.pipeline));
  const today = dueDate.format(new Date());
  const requestInbox = "/admin/leads?view=workspace&status=awaiting_reply";

  return (
    <>
      <div className="rounded-2xl border border-[#283b4c] bg-[radial-gradient(ellipse_at_90%_0%,#1b3b4b,transparent_68%),linear-gradient(115deg,#181e2d,#101a26)] p-5 sm:p-7">
        <WorkspaceHeading title="Studio dashboard">
          <Link href={managesSales ? "/admin/clients" : "/admin/projects"} className={secondaryButton}>
            {managesSales ? (
              <><UsersRound className="size-4" aria-hidden="true" /> Clients</>
            ) : (
              <><FolderKanban className="size-4" aria-hidden="true" /> All projects</>
            )}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </WorkspaceHeading>
      </div>

      <div className={managesSales ? "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5" : "mt-4 grid max-w-sm"}>
        <WorkspaceMetric
          href="/admin/projects"
          label="Active projects"
          value={metrics.activeProjects}
          icon={FolderKanban}
          tone="blue"
        />
        {managesSales ? (
          <>
            <WorkspaceMetric
              href={requestInbox}
              label="Requests to reply to"
              value={metrics.awaitingReply}
              icon={Inbox}
              tone="amber"
            />
            <WorkspaceMetric
              href="/admin/proposals"
              label="Open proposals"
              value={metrics.proposalsOpen}
              icon={ClipboardList}
            />
            <WorkspaceMetric
              href="/admin/leads"
              label="Pipeline value"
              value={displayMoney(metrics.pipelineValue)}
              icon={CircleDollarSign}
              detail="Estimated · CAD"
            />
            <WorkspaceMetric
              href="/admin/invoices"
              label="Outstanding invoices"
              value={metrics.balances.length > 1
                ? metrics.balances.length + " currencies"
                : displayMoney(metrics.balances[0]?.total ?? 0, metrics.balances[0]?.currency, true)}
              detail={metrics.balances.length > 1
                ? metrics.balances.map(({ total, currency }) => `${displayMoney(total, currency, true)} ${currency}`).join(" · ")
                : undefined}
              icon={ReceiptText}
              tone="green"
            />
          </>
        ) : null}
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        {managesSales ? (
          <WorkspacePanel
            title="Requests needing a reply"
            action={<WorkspaceLink href={requestInbox}>Open inbox</WorkspaceLink>}
            className="border-[#344052]"
          >
            {requests.length ? (
              <RequestList requests={requests} studio />
            ) : (
              <WorkspaceEmpty title="Inbox is caught up" description="New requests and client replies that need an answer will appear here." />
            )}
          </WorkspacePanel>
        ) : null}

        <WorkspacePanel
          title="Delivery schedule"
          action={<WorkspaceLink href="/admin/projects">All projects</WorkspaceLink>}
          className="border-[#344052]"
        >
          {projects.length ? (
            <ul className="mt-3 divide-y divide-[#2d3344]">
              {projects.map((project) => {
                const organization = Array.isArray(project.organizations)
                  ? project.organizations[0]
                  : project.organizations;
                const target = project.target_launch_date;
                const pastTarget = target && target < today;
                return (
                  <li key={project.id}>
                    <Link
                      className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg p-2.5 hover:bg-[#1b2434]"
                      href={`/admin/projects/${project.slug}`}
                    >
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold">{project.name}</p>
                        <p className="mt-1 break-words text-xs text-[#b2b9cb]">
                          {[organization?.name, project.status.replaceAll("_", " "), `${project.progress}% complete`].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {pastTarget ? (
                        <span className="grid justify-items-end gap-1 text-xs text-[#b2b9cb]">
                          <WorkspaceStatus tone="amber">Past target</WorkspaceStatus>
                          {displayDate(target)}
                        </span>
                      ) : target ? (
                        <span className="flex items-center gap-1.5 text-right text-xs font-semibold text-[#bfe9fa]">
                          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                          {displayDate(target)}
                        </span>
                      ) : (
                        <span className="text-xs text-[#b2b9cb]">No target date</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <WorkspaceEmpty title="No active projects" description="Scheduled and in-progress projects will appear here." />
          )}
        </WorkspacePanel>

        {managesSales ? (
          <>
            <WorkspacePanel title="Incoming inquiries" detail="Website and portal submissions by week">
              <ActivityChart points={metrics.intake} />
            </WorkspacePanel>
            <WorkspacePanel
              title="Sales pipeline"
              action={<WorkspaceLink href="/admin/leads">All leads</WorkspaceLink>}
            >
              <ul className="mt-3 grid gap-1.5">
                {stages.map((stage) => {
                  const value = metrics.pipeline[stage] ?? 0;
                  return (
                    <li key={stage}>
                      <Link
                        href={`/admin/leads?status=${stage}`}
                        className="grid min-h-7 grid-cols-[minmax(6.5rem,1fr)_minmax(0,1.25fr)_3ch] items-center gap-2 rounded-md px-1.5 text-xs text-[#d3daea] hover:bg-[#1b2434]"
                      >
                        <span>{requestStages[stage].studio}</span>
                        <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-[#2a3444]">
                          <span className="block h-full rounded-full bg-[#83cbe7]" style={{ width: `${value / largestStage * 100}%` }} />
                        </span>
                        <span className="text-right font-semibold tabular-nums">{value}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </WorkspacePanel>
          </>
        ) : null}

        <WorkspacePanel
          title="Recent activity"
          action={<WorkspaceLink href="/admin/activity">View activity</WorkspaceLink>}
          className={managesSales ? "xl:col-span-2" : undefined}
        >
          {activities.length ? (
            <ul className="mt-3 divide-y divide-[#2d3344]">
              {activities.map((activity) => {
                const actor = Array.isArray(activity.profiles) ? activity.profiles[0] : activity.profiles;
                const project = Array.isArray(activity.projects) ? activity.projects[0] : activity.projects;
                const organization = Array.isArray(activity.organizations) ? activity.organizations[0] : activity.organizations;
                return (
                  <li key={activity.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5">
                    <div>
                      <p className="text-sm font-semibold capitalize text-[#e0e4f0]">{activity.action.replaceAll("_", " ")}</p>
                      <p className="mt-1 text-xs text-[#b2b9cb]">
                        {[actor?.full_name || "System", project?.name || organization?.name].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <span className="text-xs text-[#b2b9cb]">{displayDate(activity.created_at)}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <WorkspaceEmpty title="No recent activity" description="Project and account updates will appear here." />
          )}
        </WorkspacePanel>
      </div>
    </>
  );
}

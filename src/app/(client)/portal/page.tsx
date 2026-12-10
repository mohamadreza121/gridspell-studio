import Link from "next/link";
import { ArrowRight, Check, ClipboardCheck, Inbox, MessageSquareText, Plus } from "lucide-react";
import { ClientProjectCard } from "@/components/portal/ClientProjectCard";
import { RequestList } from "@/components/workspace/RequestList";
import {
  primaryButton,
  secondaryButton,
  WorkspaceHeading,
  WorkspaceLink,
  WorkspacePanel
} from "@/components/workspace/WorkspaceUi";
import { getPortalOverview } from "@/features/portal/data";

export default async function PortalOverviewPage() {
  const { viewer, project, requests, actionItems } = await getPortalOverview();
  const firstName = viewer.fullName?.trim().split(/\s+/)[0];
  const canSubmit = viewer.organizationMemberships.some((membership) => membership.role === "client");
  const gettingStarted = !project && requests.length === 0 && actionItems.length === 0 && canSubmit;

  return (
    <div className="mx-auto max-w-6xl">
      <WorkspaceHeading title={firstName ? `Welcome, ${firstName}` : "Your workspace"}>
        {canSubmit && !gettingStarted ? (
          <Link href="/portal/requests/new" className={primaryButton}>
            <Plus className="size-4" aria-hidden="true" /> New request
          </Link>
        ) : null}
      </WorkspaceHeading>

      {gettingStarted ? (
        <section className="mt-6 rounded-2xl border border-[#4b3e67] bg-[radial-gradient(ellipse_at_top_right,#38285b,transparent_70%),linear-gradient(110deg,#211c35,#181d30)] p-6 sm:p-9">
          <Inbox className="size-9 rounded-xl bg-[#3b3057] p-2 text-[#dfd2ff]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            What would you like to build?
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#ccc5dc]">
            Send us a short brief. We’ll reply in your workspace so you can discuss the project in one place.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/portal/requests/new" className={primaryButton}>
              <Plus className="size-4" aria-hidden="true" /> Start a project request
            </Link>
            <Link href="/pricing" className={secondaryButton}>See packages</Link>
          </div>
        </section>
      ) : (
        <>
          {project || actionItems.length > 0 ? (
            <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
              {project ? (
                <section aria-labelledby="current-project-heading">
                  <h2 id="current-project-heading" className="mb-2 text-sm font-semibold text-[#bfc3d7]">
                    Current project
                  </h2>
                  <ClientProjectCard project={project} featured />
                </section>
              ) : null}

              <WorkspacePanel
                title="To do"
                action={<WorkspaceLink href="/portal/tasks">View to do</WorkspaceLink>}
                className={project ? "lg:mt-7" : undefined}
              >
                {actionItems.length ? (
                  <ul className="mt-3 divide-y divide-[#2c3041]">
                    {actionItems.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="group flex min-h-14 items-center gap-3 rounded-lg p-2 hover:bg-[#222437]"
                        >
                          <ClipboardCheck className="size-4 shrink-0 text-[#c8b4ff]" aria-hidden="true" />
                          <span className="min-w-0 grow">
                            <span className="block break-words text-sm font-semibold">{item.title}</span>
                            <span className="mt-0.5 block text-xs text-[#b9bdd2]">
                              {item.label}{item.description ? ` · ${item.description}` : ""}
                            </span>
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-[#b9bdd2] group-hover:text-white" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 flex items-center gap-2 py-2 text-sm text-[#c9cddf]">
                    <Check className="size-4 text-[#a8e7cc]" aria-hidden="true" /> You’re all caught up.
                  </p>
                )}
              </WorkspacePanel>
            </div>
          ) : null}

          {requests.length ? (
            <WorkspacePanel
              title="Recent requests"
              action={<WorkspaceLink href="/portal/requests">All requests</WorkspaceLink>}
              className="mt-5"
            >
              <RequestList requests={requests} />
            </WorkspacePanel>
          ) : null}

          {!canSubmit && !project && !requests.length && !actionItems.length ? (
            <WorkspacePanel title="No projects yet" className="mt-6">
              <p className="mt-2 text-sm text-[#b9bdd2]">Projects shared with you will appear here.</p>
            </WorkspacePanel>
          ) : null}
        </>
      )}

      <Link
        href={gettingStarted ? "/portal/support" : "/portal/messages"}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#303349] px-4 text-sm font-medium text-[#d7d1ec] hover:border-[#8d78c2] hover:text-white"
      >
        <MessageSquareText className="size-4" aria-hidden="true" />
        {gettingStarted ? "Get help" : "Message GridSpell"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

import { bookingType } from "@/config/packages";
import Link from "next/link";
import { briefDashboard, dashboardTitle } from "@/config/dashboards";
import { ArrowLeft, ArrowRight, MessageSquareText, Send } from "lucide-react";
import { PendingButton } from "@/components/ui/PendingButton";
import {
  displayDate,
  primaryButton,
  secondaryButton,
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspaceLink,
  WorkspaceNotice,
  WorkspacePanel
} from "./WorkspaceUi";
import { RequestStatus } from "./RequestList";
import { ProposalList } from "./ProposalList";
import { getWorkspaceRequest } from "@/features/requests/data";
import {
  convertWorkspaceRequest,
  replyToWorkspaceRequest
} from "@/features/requests/actions";

export type RequestDetailSearch = { submitted?: string; sent?: string; error?: string };

const timeFormat = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Toronto"
});
const briefSeparator = "\n\n--- Project intake details ---\n";

export async function RequestDetail({
  id,
  studio,
  state
}: {
  id: string;
  studio: boolean;
  state: RequestDetailSearch;
}) {
  const { request, proposals, messages, canReply, viewer } = await getWorkspaceRequest(
    id,
    studio
  );
  const [brief, ...detailBlocks] = (request.brief ?? "").split(briefSeparator);
  const details = detailBlocks.join(briefSeparator);
  const dashboard = briefDashboard(request.project_type, details);
  const basePath = studio ? "/admin" : "/portal";

  return (
    <>
      <Link
        href={studio ? "/admin/leads?view=workspace" : "/portal/requests"}
        className="mb-4 inline-flex min-h-8 items-center gap-2 text-sm text-[#c9bdff] hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />{" "}
        {studio ? "Request inbox" : "All requests"}
      </Link>
      <WorkspaceHeading
        title={dashboard ? dashboardTitle(dashboard) : request.project_type}
        description={`${request.workspace_name} · Submitted ${displayDate(request.created_at)}`}
      >
        <RequestStatus request={request} studio={studio} />
      </WorkspaceHeading>
      {state.submitted === "1" ? (
        <WorkspaceNotice message="Your request is in. GridSpell will reply in this conversation." />
      ) : null}
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <WorkspacePanel
          title="Conversation"
          detail="Keep scope questions and decisions with this request."
          id="conversation"
        >
          {messages.length ? (
            <ol className="mt-4 grid gap-3">
              {messages.map((message) => {
                const own = message.sender_id === viewer.userId;
                const sender = own
                  ? "You"
                  : message.sender_role === "studio" && !studio
                    ? "GridSpell Studio"
                    : message.sender_name ||
                      (message.sender_role === "studio" ? "Studio team" : "Client");
                return (
                  <li
                    key={message.id}
                    className={`w-full min-w-0 rounded-xl border p-3.5 sm:max-w-[90%] ${own ? "ml-auto border-[#463963] bg-[#242039]" : "border-[#2c3042] bg-[#101420]"}`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className="text-sm font-semibold text-[#ece5fc]">{sender}</p>
                      <time
                        dateTime={message.created_at}
                        className="text-xs text-[#a4aac0]"
                      >
                        {timeFormat.format(new Date(message.created_at))}
                      </time>
                    </div>
                    <p className="mt-2 break-words whitespace-pre-wrap text-sm leading-6 text-[#d3d5e5]">
                      {message.body}
                    </p>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="mt-4 flex gap-3 rounded-xl border border-dashed border-[#3b3e53] bg-[#111420] p-4">
              <MessageSquareText
                className="mt-0.5 size-5 shrink-0 text-[#c9bdff]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold">No replies yet</p>
                <p className="mt-1 text-sm leading-6 text-[#a4aac0]">
                  {studio
                    ? "Send the first reply to follow up on the brief."
                    : "You can add a question or share more context here."}
                </p>
              </div>
            </div>
          )}
          <WorkspaceNotice
            error={state.error}
            message={state.sent === "1" ? "Reply sent." : undefined}
          />
          {canReply ? (
            <form action={replyToWorkspaceRequest} className="mt-5 grid gap-3">
              <input type="hidden" name="requestId" value={request.id} />
              <input type="hidden" name="view" value={studio ? "studio" : "client"} />
              <label className="grid gap-2 text-sm font-medium text-[#d7d9e7]">
                Write a reply
                <textarea
                  name="body"
                  required
                  maxLength={4000}
                  rows={3}
                  className="form-field resize-y"
                  placeholder="Write your message…"
                />
              </label>
              <PendingButton
                className={`justify-self-end ${primaryButton}`}
                pendingLabel="Sending…"
              >
                <Send className="size-4" aria-hidden="true" /> Send reply
              </PendingButton>
            </form>
          ) : null}
        </WorkspacePanel>

        <div className="grid gap-5">
          <WorkspacePanel title="Project brief">
            {dashboard && (
              <Link href={`/dashboards/${dashboard.slug}`} className="mt-3 inline-block text-sm text-[#c9bdff] underline underline-offset-4">
                View {dashboard.name} dashboard
              </Link>
            )}
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#a4aac0]">Investment range</dt>
                <dd className="mt-1 font-medium">{request.budget_range}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#a4aac0]">Preferred timeline</dt>
                <dd className="mt-1 break-words font-medium">
                  {request.timeline || "Flexible"}
                </dd>
              </div>
            </dl>
            <p className="mt-4 break-words whitespace-pre-wrap border-t border-[#282c3f] pt-4 text-sm leading-6 text-[#c7cadd]">
              {brief}
            </p>
            {details ? (
              <details open={Boolean(dashboard) || details.includes("Monthly total:") || request.project_type === bookingType} className="mt-3 text-sm text-[#a4aac0]">
                <summary className="min-h-9 cursor-pointer py-2 text-[#c9bdff]">
                  Package and service details
                </summary>
                <p className="break-words whitespace-pre-wrap text-xs leading-6">
                  {details}
                </p>
              </details>
            ) : null}
          </WorkspacePanel>

          <WorkspacePanel
            title="Proposals"
            action={
              studio ? (
                <WorkspaceLink href={`/admin/proposals?lead=${request.id}`}>
                  Create proposal
                </WorkspaceLink>
              ) : undefined
            }
          >
            {proposals.length ? (
              <ProposalList proposals={proposals} studio={studio} />
            ) : (
              <WorkspaceEmpty
                title="No proposal yet"
                description={
                  studio
                    ? "Create a draft using this request when the scope is ready."
                    : "Your studio proposal will appear here when it’s ready to review."
                }
              />
            )}
          </WorkspacePanel>

          {request.project_slug ? (
            <WorkspacePanel title="Delivery project">
              <Link
                href={`${basePath}/projects/${request.project_slug}`}
                className={`mt-3 ${secondaryButton}`}
              >
                Open project <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </WorkspacePanel>
          ) : studio && request.status !== "lost" ? (
            <WorkspacePanel
              title="Start delivery"
              detail="Create the project in this client’s workspace once the scope is agreed."
            >
              <form action={convertWorkspaceRequest} className="mt-4 grid gap-3">
                <input type="hidden" name="requestId" value={request.id} />
                <label className="grid gap-2 text-sm font-medium text-[#d7d9e7]">
                  Project name
                  <input
                    name="projectName"
                    defaultValue={`${request.workspace_name} · ${request.project_type}`.slice(
                      0,
                      160
                    )}
                    required
                    minLength={2}
                    maxLength={160}
                    className="form-field"
                  />
                </label>
                <PendingButton
                  className="justify-self-start"
                  pendingLabel="Creating project…"
                >
                  Create delivery project
                </PendingButton>
              </form>
              <div className="mt-3">
                <WorkspaceLink href={`/admin/leads#lead-${request.id}`}>
                  Manage lead status and notes
                </WorkspaceLink>
              </div>
            </WorkspacePanel>
          ) : null}
        </div>
      </div>
    </>
  );
}

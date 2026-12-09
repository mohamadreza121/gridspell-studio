import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requestStages, type WorkspaceRequest } from "@/features/requests/model";
import { displayDate, WorkspaceStatus } from "./WorkspaceUi";

export function RequestStatus({
  request,
  studio
}: {
  request: WorkspaceRequest;
  studio?: boolean;
}) {
  const stage = requestStages[request.status];
  if (!studio && !["won", "lost"].includes(request.status) && request.proposal_status) {
    const state = {
      draft: { label: stage.client, tone: stage.tone },
      sent: { label: "Proposal ready", tone: "amber" },
      accepted: { label: "Proposal accepted", tone: "green" },
      declined: { label: "Proposal declined", tone: "neutral" },
      expired: { label: "Proposal expired", tone: "neutral" }
    } as const;
    const proposal = state[request.proposal_status];
    return <WorkspaceStatus tone={proposal.tone}>{proposal.label}</WorkspaceStatus>;
  }
  const label =
    request.status === "won" && !request.project_slug && !studio
      ? "Approved"
      : studio
        ? stage.studio
        : stage.client;
  return <WorkspaceStatus tone={stage.tone}>{label}</WorkspaceStatus>;
}

export function RequestList({
  requests,
  studio = false
}: {
  requests: WorkspaceRequest[];
  studio?: boolean;
}) {
  const path = studio ? "/admin/leads" : "/portal/requests";

  return (
    <ul className="mt-4 divide-y divide-[#282c3f] border-t border-[#282c3f]">
      {requests.map((request) => (
        <li key={request.id}>
          <Link
            href={`${path}/${request.id}`}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-lg px-2 py-3.5 hover:bg-[#1c1d30] sm:grid-cols-[minmax(0,1fr)_minmax(8.5rem,.45fr)_auto] sm:px-3"
          >
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold text-[#eeeafa]">
                {request.project_type}
              </p>
              <p className="mt-1 break-words text-xs text-[#a4aac0]">
                {request.workspace_name} <span aria-hidden="true">·</span>{" "}
                {displayDate(request.last_activity_at)}
              </p>
            </div>
            <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-2 sm:col-span-1 sm:row-start-auto">
              <RequestStatus request={request} studio={studio} />
              {studio &&
              !["won", "lost"].includes(request.status) &&
              request.last_reply_from !== "studio" ? (
                <span className="text-xs text-[#f5cf98]">Awaiting studio reply</span>
              ) : !studio && request.last_reply_from === "studio" ? (
                <span className="text-xs text-[#a4cffa]">Studio replied</span>
              ) : null}
            </div>
            <ArrowUpRight
              className="col-start-2 row-start-1 size-4 shrink-0 text-[#a4aac0] group-hover:text-[#c9bdff] sm:col-start-3"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

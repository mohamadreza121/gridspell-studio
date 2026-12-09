import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { proposalStates, type WorkspaceProposal } from "@/features/requests/model";
import { displayDate, displayMoney, WorkspaceStatus } from "./WorkspaceUi";

export function proposalState(proposal: WorkspaceProposal) {
  if (
    proposal.status === "sent" &&
    proposal.expires_at &&
    Date.parse(proposal.expires_at) <= Date.now()
  ) {
    return proposalStates.expired;
  }
  return proposalStates[proposal.status];
}

export function ProposalList({
  proposals,
  studio = false
}: {
  proposals: WorkspaceProposal[];
  studio?: boolean;
}) {
  return (
    <ul className="mt-4 divide-y divide-[#282c3f] border-t border-[#282c3f]">
      {proposals.map((proposal) => {
        const state = proposalState(proposal);
        return (
          <li key={proposal.id}>
            <Link
              href={`${studio ? "/admin" : "/portal"}/proposals/${proposal.id}`}
              className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-2 py-3.5 hover:bg-[#1c1d30] sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:px-3"
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-[#eeeafa]">
                  {proposal.title}
                </p>
                <p className="mt-1 text-xs text-[#a4aac0]">
                  {displayMoney(proposal.total, proposal.currency, true)}{" "}
                  {proposal.currency}
                  {proposal.expires_at && proposal.status === "sent"
                    ? ` · Expires ${displayDate(proposal.expires_at)}`
                    : ""}
                </p>
              </div>
              <div className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
                <WorkspaceStatus tone={state.tone}>{state.label}</WorkspaceStatus>
              </div>
              <ArrowUpRight
                className="col-start-2 row-start-1 size-4 shrink-0 text-[#a4aac0] group-hover:text-[#c9bdff] sm:col-start-3"
                aria-hidden="true"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

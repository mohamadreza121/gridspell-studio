import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { PendingButton } from "@/components/ui/PendingButton";
import { proposalState } from "@/components/workspace/ProposalList";
import {
  displayDate,
  displayMoney,
  primaryButton,
  secondaryButton,
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspaceLink,
  WorkspaceNotice,
  WorkspacePanel,
  WorkspaceStatus
} from "@/components/workspace/WorkspaceUi";
import { decideWorkspaceProposal } from "@/features/requests/actions";
import { getWorkspaceProposal } from "@/features/requests/data";
import { proposalStates } from "@/features/requests/model";

export default async function ClientProposalPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [{ id }, state] = await Promise.all([params, searchParams]);
  const { proposal, items, canDecide } = await getWorkspaceProposal(id);
  const status = proposalState(proposal);
  const expires = proposal.expires_at ? displayDate(proposal.expires_at) : null;
  const awaitingDecision = status === proposalStates.sent;
  const money = (value: number) => displayMoney(value, proposal.currency, true);

  return (
    <>
      <Link
        href="/portal/proposals"
        className="mb-4 inline-flex min-h-8 items-center gap-2 text-sm text-[#c9bdff] hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All proposals
      </Link>
      <WorkspaceHeading
        title={proposal.title}
        description={
          proposal.status === "accepted" && proposal.accepted_at
            ? `Accepted ${displayDate(proposal.accepted_at)}`
            : expires
              ? `Decision deadline ${expires}`
              : undefined
        }
      >
        <WorkspaceStatus tone={status.tone}>{status.label}</WorkspaceStatus>
      </WorkspaceHeading>
      <WorkspaceNotice
        error={state.error}
        message={
          state.saved === "1"
            ? "Your decision was saved and is visible to GridSpell."
            : undefined
        }
      />

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <WorkspacePanel title="Scope of work">
          {items.length ? (
            <ul className="mt-4 divide-y divide-[#282c3f] border-t border-[#282c3f]">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="grid gap-2 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold">{item.title}</p>
                    {item.description ? (
                      <p className="mt-1 break-words whitespace-pre-wrap text-sm leading-6 text-[#a4aac0]">
                        {item.description}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-[#a4aac0]">
                      {item.quantity} × {money(item.unit_price)}
                      {item.optional
                        ? item.selected
                          ? " · Included option"
                          : " · Optional, outside the quoted total"
                        : ""}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">
                    {money(Number(item.quantity) * Number(item.unit_price))}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <WorkspaceEmpty
              title="No line items"
              description="Ask GridSpell about the scope before making a decision."
            />
          )}
          {proposal.lead_id ? (
            <div className="mt-3">
              <WorkspaceLink href={`/portal/requests/${proposal.lead_id}`}>
                Discuss in the request thread
              </WorkspaceLink>
            </div>
          ) : null}
        </WorkspacePanel>

        <WorkspacePanel title="Proposal total" detail={proposal.currency}>
          <dl className="mt-4 grid gap-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-[#a4aac0]">Subtotal</dt>
              <dd className="font-medium">{money(proposal.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#a4aac0]">Tax</dt>
              <dd className="font-medium">{money(proposal.tax)}</dd>
            </div>
            <div className="mt-1 flex items-center justify-between gap-3 border-t border-[#282c3f] pt-3.5">
              <dt className="font-semibold">Total</dt>
              <dd className="font-display text-2xl font-semibold text-[#e7dfff]">
                {money(proposal.total)}
              </dd>
            </div>
          </dl>

          {canDecide && awaitingDecision ? (
            <form action={decideWorkspaceProposal} className="mt-5 grid gap-3">
              <input type="hidden" name="proposalId" value={proposal.id} />
              <input type="hidden" name="revision" value={proposal.updated_at} />
              <p className="text-sm leading-6 text-[#a4aac0]">
                Accepting confirms the quoted scope and price. GridSpell will issue any
                invoices in Billing.
              </p>
              <div className="flex flex-wrap gap-2">
                <PendingButton name="decision" value="accept" className={primaryButton}>
                  <Check className="size-4" aria-hidden="true" /> Accept proposal
                </PendingButton>
                <PendingButton
                  name="decision"
                  value="decline"
                  className={secondaryButton}
                >
                  Decline
                </PendingButton>
              </div>
            </form>
          ) : proposal.status === "accepted" ? (
            <div className="mt-4">
              <WorkspaceLink href="/portal/billing">Open billing</WorkspaceLink>
            </div>
          ) : null}
        </WorkspacePanel>
      </div>
    </>
  );
}

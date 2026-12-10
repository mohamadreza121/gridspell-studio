import { ClientWorkNavigation } from "@/components/portal/ClientWorkNavigation";
import { ProposalList } from "@/components/workspace/ProposalList";
import {
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspaceLink,
  WorkspacePanel
} from "@/components/workspace/WorkspaceUi";
import { getWorkspaceProposals } from "@/features/requests/data";

export default async function ClientProposalsPage() {
  const proposals = await getWorkspaceProposals();

  return (
    <>
      <WorkspaceHeading title="To do" />
      <ClientWorkNavigation current="Proposals" />
      <WorkspacePanel title="Your proposals" className="mt-6 max-w-5xl">
        {proposals.length ? (
          <ProposalList proposals={proposals} />
        ) : (
          <WorkspaceEmpty
            title="No proposals yet"
            description="When the studio sends a proposal, you’ll find its scope, price, and any decision deadline here."
          >
            <WorkspaceLink href="/portal/requests">View your requests</WorkspaceLink>
          </WorkspaceEmpty>
        )}
      </WorkspacePanel>
    </>
  );
}

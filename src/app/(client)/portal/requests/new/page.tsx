import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectBriefForm } from "@/components/forms/ProjectBriefForm";
import {
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspaceLink
} from "@/components/workspace/WorkspaceUi";
import { getPortalContext } from "@/features/portal/data";
import styles from "./RequestForm.module.css";

export default async function NewRequestPage() {
  const { viewer, organizations } = await getPortalContext();
  const available = organizations.filter((organization) =>
    viewer.organizationMemberships.some(
      (membership) =>
        membership.organizationId === organization.id && membership.role === "client"
    )
  );

  return (
    <>
      <Link
        href="/portal/requests"
        className="mb-4 inline-flex min-h-8 items-center gap-2 text-sm text-[#c9bdff] hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All requests
      </Link>
      <WorkspaceHeading
        title="New project request"
        description="Tell GridSpell what you’re building, what you need, and when you’d like to launch."
      />
      {available.length && viewer.email ? (
        <div className={`mt-6 max-w-[900px] ${styles.form}`}>
          <Suspense
            fallback={
              <p role="status" className="p-4 text-sm text-[#a4aac0]">
                Opening your project brief…
              </p>
            }
          >
            <ProjectBriefForm
              workspace={{
                organizations: available,
                email: viewer.email,
                name: viewer.fullName?.trim() || viewer.email
              }}
            />
          </Suspense>
        </div>
      ) : (
        <WorkspaceEmpty
          title="Request access"
          description="A member with edit access can submit a request for this workspace."
        >
          <WorkspaceLink href="/portal/requests">View requests</WorkspaceLink>
        </WorkspaceEmpty>
      )}
    </>
  );
}

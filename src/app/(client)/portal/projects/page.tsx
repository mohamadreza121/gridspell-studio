import Link from "next/link";
import { ClientProjectCard } from "@/components/portal/ClientProjectCard";
import { primaryButton, WorkspaceHeading, WorkspacePanel } from "@/components/workspace/WorkspaceUi";
import { getPortalProjects } from "@/features/portal/data";

export default async function PortalProjectsPage() {
  const { projects, organizations, viewer } = await getPortalProjects();
  const canSubmit = viewer.organizationMemberships.some((membership) => membership.role === "client");

  return (
    <>
      <WorkspaceHeading title="Projects" />
      {projects.length ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {projects.map((project) => (
            <ClientProjectCard
              key={project.id}
              project={project}
              organization={organizations.length > 1
                ? organizations.find((organization) => organization.id === project.organization_id)?.name
                : undefined}
            />
          ))}
        </div>
      ) : (
        <WorkspacePanel title="No projects yet" className="mt-6 max-w-xl">
          <p className="mt-2 text-sm leading-6 text-[#b9bdd2]">
            You’ll see project progress and launch dates here once work starts.
          </p>
          <Link href={canSubmit ? "/portal/requests" : "/portal/support"} className={`mt-4 ${primaryButton}`}>
            {canSubmit ? "View your requests" : "Get help"}
          </Link>
        </WorkspacePanel>
      )}
    </>
  );
}

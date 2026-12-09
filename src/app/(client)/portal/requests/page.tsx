import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { RequestList } from "@/components/workspace/RequestList";
import {
  primaryButton,
  secondaryButton,
  WorkspaceEmpty,
  WorkspaceHeading,
  WorkspacePanel
} from "@/components/workspace/WorkspaceUi";
import { requirePortalUser } from "@/lib/supabase/auth";
import { getWorkspaceRequests } from "@/features/requests/data";

const pageSize = 12;
const scopes = [
  { value: "all", label: "All requests" },
  { value: "active", label: "In progress" },
  { value: "closed", label: "Closed" }
] as const;

export default async function RequestsPage({
  searchParams
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const [params, viewer] = await Promise.all([searchParams, requirePortalUser()]);
  const scope = scopes.find((item) => item.value === params.status)?.value ?? "all";
  const number = Number(params.page);
  const page =
    Number.isSafeInteger(number) && number >= 1 && number <= 100_000 ? number : 1;
  const requests = await getWorkspaceRequests({
    scope,
    limit: pageSize + 1,
    offset: (page - 1) * pageSize
  });
  const canSubmit = viewer.organizationMemberships.some(
    (membership) => membership.role === "client"
  );

  function pageHref(next: number) {
    return `/portal/requests?status=${scope}&page=${next}`;
  }

  return (
    <>
      <WorkspaceHeading
        title="Requests"
        description="Track your briefs, talk through scope, and review responses from GridSpell."
      />
      <WorkspacePanel title="Request history" className="mt-6">
        <nav aria-label="Filter requests" className="mt-4 flex flex-wrap gap-2">
          {scopes.map((item) => (
            <Link
              key={item.value}
              href={`/portal/requests?status=${item.value}`}
              aria-current={scope === item.value ? "page" : undefined}
              className={`${secondaryButton} ${scope === item.value ? "border-[#8b76c5] bg-[#292240]" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {requests.length ? (
          <RequestList requests={requests.slice(0, pageSize)} />
        ) : (
          <WorkspaceEmpty
            title={
              scope === "all" && page === 1
                ? "No requests yet"
                : "No requests on this page"
            }
            description={
              scope === "all" && page === 1
                ? "Start with a short brief about the website or application you need."
                : "Try another filter or return to the first page."
            }
          >
            {scope === "all" && page === 1 && canSubmit ? (
              <Link href="/portal/requests/new" className={primaryButton}>
                <Plus className="size-4" aria-hidden="true" /> Start a request
              </Link>
            ) : null}
          </WorkspaceEmpty>
        )}
        {page > 1 || requests.length > pageSize ? (
          <nav
            aria-label="Request pages"
            className="mt-4 flex flex-wrap items-center justify-end gap-2"
          >
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className={secondaryButton}>
                <ChevronLeft className="size-4" aria-hidden="true" /> Previous
              </Link>
            ) : null}
            <span className="px-2 text-sm text-[#a4aac0]">Page {page}</span>
            {requests.length > pageSize ? (
              <Link href={pageHref(page + 1)} className={secondaryButton}>
                Next <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </nav>
        ) : null}
      </WorkspacePanel>
    </>
  );
}

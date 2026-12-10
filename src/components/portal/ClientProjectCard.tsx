import Link from "next/link";
import { ArrowRight, CalendarDays, FolderKanban } from "lucide-react";
import { displayDate, WorkspaceStatus } from "@/components/workspace/WorkspaceUi";
import { cn } from "@/lib/utils";

type ProjectSummary = {
  name: string;
  slug: string;
  status: string;
  progress: number;
  target_launch_date: string | null;
};

const statuses: Record<string, { label: string; tone: "blue" | "amber" | "green" | "neutral" }> = {
  planning: { label: "Planning", tone: "blue" },
  active: { label: "In progress", tone: "blue" },
  review: { label: "In review", tone: "amber" },
  paused: { label: "On hold", tone: "neutral" },
  launched: { label: "Launched", tone: "green" },
  archived: { label: "Archived", tone: "neutral" }
};

export function ClientProjectCard({
  project,
  organization,
  featured = false
}: {
  project: ProjectSummary;
  organization?: string;
  featured?: boolean;
}) {
  const status = statuses[project.status] ?? { label: project.status, tone: "neutral" };
  const percent = Math.max(0, Math.min(100, project.progress));
  const Heading = featured ? "h3" : "h2";

  return (
    <Link
      href={`/portal/projects/${project.slug}`}
      className={cn(
        "group block rounded-2xl border border-[#34304a] bg-[#181a29] p-5 hover:border-[#8d78c2] sm:p-6",
        featured && "bg-linear-to-br from-[#25213b] to-[#171d2d]"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-[#362d50] text-[#d8caff]">
          <FolderKanban className="size-5" aria-hidden="true" />
        </span>
        <WorkspaceStatus tone={status.tone}>{status.label}</WorkspaceStatus>
      </div>
      <Heading className="mt-4 break-words font-display text-xl font-semibold tracking-tight sm:text-2xl">
        {project.name}
      </Heading>
      {organization ? <p className="mt-1 text-sm text-[#adb3c8]">{organization}</p> : null}
      <div className="mt-5 flex justify-between gap-2 text-sm text-[#c8cbe0]">
        <span>Progress</span>
        <span className="font-semibold tabular-nums text-white">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${project.name} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-2 overflow-hidden rounded-full bg-[#35354b]"
      >
        <div className="h-full rounded-full bg-linear-to-r from-[#957aeb] to-[#b9adff]" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#373449] pt-4 text-sm">
        {project.target_launch_date ? (
          <span className="flex items-center gap-2 text-[#bfc3d7]">
            <CalendarDays className="size-4" aria-hidden="true" />
            Target {displayDate(project.target_launch_date)}
          </span>
        ) : null}
        <span className="ml-auto flex items-center gap-2 font-semibold text-[#ded2ff] group-hover:text-white">
          Open project <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

"use client";

import Link from "next/link";
import { PencilLine } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { goals, layouts, palettes, presets } from "@/config/experience-lab";
import { describeDirection, directionParams, readDirection } from "@/lib/experience-lab";

export function ExperienceSelectionSummary() {
  const search = useSearchParams();
  const d = readDirection(search);
  if (!d) return null;

  return (
    <div className="rounded-2xl border border-white/15 bg-white/5 p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#9ce8ff]">
          Design Lab · Included in your brief
        </p>
        <Link
          href={`/work?${directionParams(d)}`}
          prefetch={false}
          className="inline-flex items-center gap-2 text-sm"
        >
          <PencilLine size={15} /> Edit design
        </Link>
      </div>
      <p className="mt-3 text-xl font-semibold">
        {presets[d.scene].label} · {layouts[d.layout]} · {palettes[d.palette].label}
      </p>
      <p className="mt-1 text-sm text-white/75">{goals[d.goal]}</p>
      <details className="mt-3 text-sm text-white/75">
        <summary className="cursor-pointer">Review settings and text</summary>
        <p className="mt-2 whitespace-pre-line break-words leading-6">
          {describeDirection(d)}
        </p>
      </details>
    </div>
  );
}

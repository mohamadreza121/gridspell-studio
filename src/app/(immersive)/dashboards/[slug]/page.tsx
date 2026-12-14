import { notFound } from "next/navigation";

import { dashboards } from "@/config/dashboards";
import { createPageMetadata } from "@/lib/metadata";
import { DashboardDemo } from "@/components/dashboards/DashboardDemo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return dashboards.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

async function getDashboard({ params }: Props) {
  const { slug } = await params;
  return dashboards.find((entry) => entry.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const entry = await getDashboard(props);
  return createPageMetadata({
    title: `${entry.name} — ${entry.title} dashboard demo`,
    description: entry.description,
    path: `/dashboards/${entry.slug}`
  });
}

export default async function DemoPage(props: Props) {
  return <DashboardDemo entry={await getDashboard(props)} />;
}

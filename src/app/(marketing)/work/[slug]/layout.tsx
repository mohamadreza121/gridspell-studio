import type { Metadata } from "next";
import { featuredProjects } from "@/config/work";

type Props = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params
}: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params;
  const project = featuredProjects.find((item) => item.slug === slug);

  if (!project) return {};

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "website",
      title: project.title,
      description: project.description,
      url: `/work/${project.slug}`
    }
  };
}

export default function Layout({ children }: Props) {
  return children;
}

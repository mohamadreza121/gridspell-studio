import Link from "next/link";
import { ArrowUpRight, MessagesSquare, SearchCheck, Smartphone } from "lucide-react";
import { HomeDesignAnatomySection } from "@/components/home/HomeDesignAnatomySection";
import { HomeStackPanel } from "@/components/home/HomePageStack";
import { Container } from "@/components/ui/Container";

const foundations = [
  {
    icon: MessagesSquare,
    title: "A clear path to contact",
    text: "We organize your services around what customers need to know, then make the next step easy to find."
  },
  {
    icon: Smartphone,
    title: "Designed for real screens",
    text: "We check how the layout, navigation, and forms work on phones, tablets, and desktops."
  },
  {
    icon: SearchCheck,
    title: "Ready for launch",
    text: "We check metadata, sitemaps, forms, and analytics against the needs of your project before it goes live."
  }
];

export function HomeProofSections() {
  return (
    <>
      <HomeStackPanel name="design-anatomy">
        <HomeDesignAnatomySection />
      </HomeStackPanel>
      <HomeStackPanel name="build-proof">
        <section className="home-proof-sections home-story-section relative z-[3] border-t border-white/[.08] bg-[#07080c] py-16 text-white sm:py-22">
          <Container className="max-w-[1500px]">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <h2 className="max-w-md text-balance font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-none tracking-[-.055em]">
                More than a pretty homepage.
              </h2>
              <Link href="/start-project" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#8be9ff] hover:text-white hover:underline">
                Start a project <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-7 grid gap-x-8 md:grid-cols-3">
              {foundations.map(({ icon: Icon, title, text }) => (
                <article key={title} className="border-t border-dotted border-white/30 py-5 sm:py-6">
                  <Icon className="size-5 text-[#8be9ff]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/70">{text}</p>
                </article>
              ))}
            </div>
          </Container>
        </section>
      </HomeStackPanel>
    </>
  );
}

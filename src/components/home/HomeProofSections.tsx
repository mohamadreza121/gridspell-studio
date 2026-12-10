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
        <section className="home-proof-sections home-story-section relative z-[3] border-t border-white/[.08] bg-[#0c0e17] py-16 text-white sm:py-22">
          <Container className="max-w-[1500px]">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <h2 className="max-w-md text-balance font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-none tracking-[-.055em]">
                More than a pretty homepage.
              </h2>
              <Link href="/start-project" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#d9cbff] hover:text-white hover:underline">
                Start a project <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-7 grid gap-3 md:grid-cols-3">
              {foundations.map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-2xl border border-[#38394d] bg-[#141624] p-5 sm:p-6">
                  <Icon className="size-5 text-[#c8b6ff]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#c1c5d6]">{text}</p>
                </article>
              ))}
            </div>
          </Container>
        </section>
      </HomeStackPanel>
    </>
  );
}

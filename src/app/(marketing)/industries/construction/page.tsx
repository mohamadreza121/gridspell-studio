import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { contractorBrief, contractorPlans } from "@/config/construction";
import { monthlyServices, packages } from "@/config/packages";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Contractor Websites & Estimate Tools in Toronto",
  description:
    "See a Toronto insulation website, try a renovation calculator and dispatch a crew. Compare Canadian pricing for contractor websites, quote forms and dashboards.",
  path: "/industries/construction",
  image: "/images/contractor/addition.webp",
  imageAlt: "Cedar and brick home renovation"
});

const examples = [
  {
    name: "TrueNorth",
    label: "Interactive demo",
    title: "Show what changed.",
    text: "A finished room tells half the story. Let a homeowner slide back to the framing, choose a similar project and try a budget based on square footage and finishes.",
    action: "Try the contractor website",
    href: "/demo/contractor-pro",
    image: "/landing-page-screenshots/contractor-pro.jpg",
    alt: "TrueNorth contractor website preview"
  },
  {
    name: "Relay",
    label: "Dashboard demo",
    title: "Put a crew on the job.",
    text: "A site visit runs long. Which customer needs a call? Assign work, advance the clock and spot late arrivals on a dispatch map before the next appointment.",
    action: "Dispatch a crew",
    href: "/dashboards/field-service",
    image: "/images/dashboards/field-service.webp",
    alt: "Relay job map and crew dispatch board"
  }
];

const linkStyle =
  "inline-flex min-h-12 items-center gap-3 text-base font-semibold !text-[#8ad4ff] hover:underline underline-offset-4";
const labelStyle =
  "flex items-center gap-3 font-mono text-xs uppercase tracking-[.13em] text-[#bce7ff] before:size-2.5 before:bg-[#eb2f33]";
const headingStyle =
  "mt-6 max-w-[15ch] text-balance font-display text-[clamp(2.8rem,5vw,6rem)] font-semibold leading-[.97] tracking-[-.065em]";

export default function ConstructionPage() {
  return (
    <main className="overflow-clip bg-[#071727] text-[#f8fafc]">
      <section className="border-b border-white/20 bg-[linear-gradient(#2c99d612_1px,transparent_1px),linear-gradient(90deg,#2c99d612_1px,transparent_1px)] bg-[size:48px_48px] pb-16 pt-32 lg:py-40">
        <Container className="grid items-center gap-10 lg:grid-cols-[1.06fr_.94fr] lg:gap-[5vw]">
          <div>
            <p className={labelStyle}>Industries / Construction</p>
            <h1 className="mt-7 font-display text-[clamp(3rem,6.25vw,7.6rem)] font-semibold leading-[.95] tracking-[-.065em]">
              Contractor websites that{" "}
              <em className="font-serif font-normal text-[#83d4ff]">qualify the job.</em>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-8 text-[#c5d6e4]">
              Know what needs building, where it is and what the customer has in mind
              before you drive out. We build websites and dispatch tools for Toronto and
              GTA trades.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link
                className="inline-flex min-h-14 items-center gap-3 rounded-sm bg-[#f8fafc] px-5 font-bold !text-[#071727]"
                href="/demo/contractor-pro"
              >
                Try the demo <ArrowUpRight size={18} />
              </Link>
              <a href="#pricing" className={linkStyle}>
                Compare prices <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <figure className="relative border border-[#2c99d6]/60 p-2">
            <Image
              priority
              unoptimized
              width={623}
              height={623}
              src="/images/contractor/addition.webp"
              alt="Timber and glass addition to a brick home"
              className="w-full"
            />
            <figcaption className="flex justify-between gap-4 px-1 pb-1 pt-3 font-mono text-[.66rem] uppercase tracking-widest text-[#bddef1]">
              <span>TrueNorth / Concept</span>
              <span>Garden addition</span>
            </figcaption>
          </figure>
        </Container>
      </section>
      <Container>
        <section className="grid items-center gap-10 py-20 lg:grid-cols-[1.12fr_.88fr] lg:gap-[6vw] lg:py-32">
          <div className="lg:order-last">
            <p className={labelStyle}>Client work / DESA Foam Insulation</p>
            <h2 className={headingStyle}>What’s behind “I need a quote”?</h2>
            <p className="mt-6 max-w-lg text-lg leading-8 text-[#c5d6e4]">
              An attic top-up and a commercial spray foam job need different
              conversations. On DESA’s site, property owners compare services, browse
              completed jobs and send site photos with an assessment request.
            </p>
            <Link href="/work/desa-foam-insulation" className={linkStyle + " mt-5"}>
              Explore the DESA project <ArrowUpRight size={18} />
            </Link>
          </div>
          <Image
            src="/images/work/selected-work/desa-foam-insulation-project-assessment.jpg"
            alt="Project assessment on the DESA Foam Insulation website"
            width={1440}
            height={960}
            sizes="(min-width:1024px) 50vw,100vw"
            className="h-auto w-full border border-white/20"
          />
        </section>
        <section className="grid gap-14 border-y border-white/20 py-16 lg:grid-cols-2 lg:gap-[5vw] lg:py-24">
          {examples.map((example) => (
            <article key={example.name} className="flex flex-col items-start">
              <p className={labelStyle}>
                {example.label} / {example.name}
              </p>
              <Link
                className="relative my-7 block aspect-[3/2] w-full overflow-hidden border border-white/20"
                href={example.href}
              >
                <Image
                  fill
                  className="object-cover object-top"
                  sizes="(min-width:1024px) 46vw,100vw"
                  src={example.image}
                  alt={example.alt}
                />
              </Link>
              <h2 className="font-display text-4xl font-semibold tracking-[-.05em] sm:text-5xl">
                {example.title}
              </h2>
              <p className="mb-4 mt-5 max-w-xl flex-1 leading-7 text-[#c5d6e4]">
                {example.text}
              </p>
              <Link href={example.href} className={linkStyle}>
                {example.action} <ArrowUpRight size={18} />
              </Link>
            </article>
          ))}
        </section>
        <section id="pricing" className="scroll-mt-20 py-16 lg:py-28">
          <p className={labelStyle}>Build options / CAD</p>
          <h2 className={headingStyle}>Start with the work you need.</h2>
          <p className="mb-10 mt-5 max-w-xl leading-7 text-[#c5d6e4]">
            Choose a starting point to open an editable brief. We’ll confirm the price
            after reviewing your workflow, software and integration needs.
          </p>
          {packages.map((pkg) => {
            const plan = contractorPlans[pkg.id];
            return (
              <Link
                key={pkg.id}
                href={contractorBrief(pkg.id)}
                className="grid items-center gap-4 border-t border-white/20 py-7 transition-colors hover:bg-[#2c99d6]/10 lg:grid-cols-[1.1fr_1.45fr_auto] lg:gap-[4vw]"
              >
                <div>
                  <p className="mb-2 font-mono text-xs uppercase tracking-widest text-[#9cdfff]">
                    {pkg.name}
                  </p>
                  <h3 className="text-3xl font-semibold tracking-[-.045em]">
                    {plan.title}
                  </h3>
                </div>
                <p className="max-w-lg leading-7 text-[#c5d6e4]">{plan.description}</p>
                <span className="flex min-w-52 items-center justify-between gap-4 font-semibold">
                  {pkg.price} <ArrowUpRight size={19} color="#82d1ff" />
                </span>
              </Link>
            );
          })}
          <div className="mt-8 border-l-2 border-[#2c99d6] pl-6">
            <h3 className="text-2xl font-semibold tracking-tight">After launch</h3>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-[#c5d6e4]">
              {monthlyServices
                .filter((item) =>
                  ["maintenance", "local-seo", "content"].includes(item.id)
                )
                .map((item) => (
                  <li key={item.id} className="flex items-center gap-2">
                    <Check size={17} color="#82d1ff" />
                    {item.name} · CAD ${item.rate}/mo
                  </li>
                ))}
            </ul>
            <Link
              href="/services/care-plans#monthly-services"
              className={linkStyle + " mt-3"}
            >
              See all monthly services <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </Container>
    </main>
  );
}

import { Container } from "@/components/ui/Container";

type PageIntroProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <section className={`relative overflow-hidden border-b border-white/[.08] pb-20 lg:pb-28 ${eyebrow ? "pt-36 lg:pt-48" : "pt-35 lg:pt-47"}`}>
      <div className="page-grid absolute inset-0 -z-20 opacity-40" />
      <div className="absolute left-[58%] top-0 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#7c5cff]/12 blur-[130px]" />
      <Container>
        {eyebrow && (
          <p className="mb-8 text-[.68rem] font-semibold uppercase tracking-[.42em] text-[#8be9ff]">{eyebrow}</p>
        )}
        <h1 className="max-w-[12ch] font-display text-[clamp(4rem,10vw,10rem)] font-semibold leading-[.82] tracking-[-.075em] text-white">{title}</h1>
        <p className="mt-10 max-w-2xl text-lg leading-9 text-white/48">{description}</p>
      </Container>
    </section>
  );
}

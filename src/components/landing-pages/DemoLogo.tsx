import Image from "next/image";

const logos = {
  "sora": { alt: "Sora", width: 306, max: 140 },
  "nora-vale": { alt: "Nora Vale", width: 338, max: 159 },
  "luma": { alt: "Luma Dental", width: 282, max: 127 },
  "pulse-drip": { alt: "Pulse Drip", width: 272, max: 123 },
  "signal-live": { alt: "Signal Live", width: 319, max: 151 },
  "volt": { alt: "Volt", width: 312, max: 131 },
  "alder-finch": { alt: "Alder & Finch", width: 283, max: 140 },
  "morrow": { alt: "Morrow Private Realty", width: 373, max: 175 },
  "casa-ember": { alt: "Casa Ember", width: 247, max: 132 },
  "flowpilot": { alt: "FlowPilot AI", width: 355, max: 154 },
  "veyrn": { alt: "Veyrn", width: 336, max: 155 },
};

type DemoLogoProps = {
  name: keyof typeof logos;
  reverse?: boolean;
};

export function DemoLogo({ name, reverse }: DemoLogoProps) {
  const { alt, width, max } = logos[name];

  return (
    <Image
      src={`/images/brands/${name}.svg${reverse ? "#reverse" : ""}`}
      alt={alt}
      width={width}
      height={100}
      style={{ width: `clamp(104px, 34vw, ${max}px)`, height: "auto" }}
      unoptimized
    />
  );
}

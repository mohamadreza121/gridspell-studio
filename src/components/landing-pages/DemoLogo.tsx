import Image from "next/image";

const logos = {
  "sora": { alt: "Sora", width: 348, max: 144 },
  "nora-vale": { alt: "Nora Vale", width: 338, max: 157 },
  "luma": { alt: "Luma Dental", width: 314, max: 155 },
  "pulse-drip": { alt: "Pulse Drip", width: 272, max: 123 },
  "signal-live": { alt: "Signal Live", width: 370, max: 162 },
  "volt": { alt: "Volt", width: 290, max: 134 },
  "alder-finch": { alt: "Alder & Finch", width: 520, max: 207 },
  "morrow": { alt: "Morrow Private Realty", width: 425, max: 194 },
  "casa-ember": { alt: "Casa Ember", width: 247, max: 132 },
  "flowpilot": { alt: "FlowPilot AI", width: 443, max: 174 },
  "veyrn": { alt: "Veyrn", width: 340, max: 158 },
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
      style={{ width: `clamp(110px, 39vw, ${max}px)`, height: "auto" }}
      unoptimized
    />
  );
}

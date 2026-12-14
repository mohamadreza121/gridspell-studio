import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import styles from "./Gallery.module.css";

type Props = {
  items: readonly { slug: string; name: string }[];
  index: number;
  onChange: (index: number) => void;
  href: string;
  caption: string;
};

export function PreviewControls({ items, index, onChange, href, caption }: Props) {
  return (
    <div className={styles.controls}>
      <Link href={href} aria-live="polite">
        {caption} <ArrowUpRight size={16} />
      </Link>
      <div className={styles.steps}>
        {items.map((item, i) => (
          <button
            key={item.slug}
            aria-label={`Show ${item.name}`}
            aria-pressed={i === index}
            onClick={() => onChange(i)}
          />
        ))}
      </div>
      <button
        onClick={() => onChange((index + items.length - 1) % items.length)}
        aria-label="Previous preview"
      >
        <ArrowLeft size={18} />
      </button>
      <button onClick={() => onChange((index + 1) % items.length)} aria-label="Next preview">
        <ArrowRight size={18} />
      </button>
    </div>
  );
}

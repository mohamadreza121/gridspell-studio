import type { ReactNode } from "react";
import styles from "./Demo.module.css";

export function Switcher({
  label,
  options,
  current,
  onSelect
}: {
  label: string;
  options: readonly string[];
  current: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className={styles.switcher}>
      {options.map((option, index) => (
        <button type="button" key={option} aria-pressed={current === index} onClick={() => onSelect(index)}>
          {option}
        </button>
      ))}
    </div>
  );
}

export function Brand({
  icon,
  name,
  label,
  children
}: {
  icon: ReactNode;
  name: string;
  label: string;
  children?: ReactNode;
}) {
  return (
    <div className={styles.brand}>
      <strong>
        {icon}
        {name}
      </strong>
      <span>{label}</span>
      {children}
    </div>
  );
}

export function Metrics({ values }: { values: [string, string | number][] }) {
  return (
    <dl className={styles.metrics}>
      {values.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

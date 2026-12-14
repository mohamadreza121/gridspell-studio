"use client";

import { type CSSProperties, useId, useState } from "react";
import { ArrowUpRight, Boxes, BriefcaseBusiness, TrendingUp } from "lucide-react";
import Link from "next/link";

import { dashboardExamples } from "./dashboardExamples";
import styles from "./HomeStory.module.css";

const icons = {
  "field-service": BriefcaseBusiness,
  sales: TrendingUp,
  inventory: Boxes
} as const;

function ExampleChart({ chart }: { chart: (typeof dashboardExamples)[number]["chart"] }) {
  const max = Math.max(...chart.points.map(({ value }) => value));

  return (
    <figure className={styles.chart}>
      <figcaption>{chart.title}</figcaption>
      <ul className={chart.type === "bars" ? styles.bars : styles.distribution}>
        {chart.points.map(({ label, value }) => (
          <li key={label} aria-label={`${label}, ${value}`}>
            <span className={styles.chartLabel}>{label}</span>
            <span className={styles.chartTrack} aria-hidden="true">
              <span style={{ "--amount": `${value / max * 100}%` } as CSSProperties} />
            </span>
            <span className={styles.chartValue}>{value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function DashboardPreview({ example }: { example: (typeof dashboardExamples)[number] }) {
  const [attentionOnly, setAttentionOnly] = useState(false);
  const rows = attentionOnly ? example.rows.filter(({ attention }) => attention) : example.rows;

  return (
    <div className={styles.dashboardFrame}>
      <div className={styles.dashboardTitle}>
        <h3>{example.title}</h3>
        <span>Sample data</span>
      </div>
      <dl className={styles.metrics}>
        {example.metrics.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.dashboardBody}>
        <ExampleChart chart={example.chart} />
        <div className={styles.queue}>
          <div className={styles.queueHeader}>
            <h4>{example.queue}</h4>
            <div role="group" aria-label="Filter example records" className={styles.queueControls}>
              <button type="button" aria-pressed={!attentionOnly} onClick={() => setAttentionOnly(false)}>All</button>
              <button type="button" aria-pressed={attentionOnly} onClick={() => setAttentionOnly(true)}>{example.focusLabel}</button>
            </div>
          </div>
          <table aria-label={example.queue}>
            <thead><tr><th scope="col">Record</th><th scope="col">{example.column}</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {rows.map(({ name, detail, value, status, attention }) => (
                <tr key={name}>
                  <th scope="row">{name}<span>{detail}</span></th>
                  <td>{value}</td>
                  <td><span className={styles.recordStatus} data-attention={Boolean(attention)}>{status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="sr-only" role="status">{rows.length} example records shown</p>
        </div>
      </div>
    </div>
  );
}

export function HomeDashboardGallery() {
  const [selected, setSelected] = useState(0);
  const previewId = useId();
  const example = dashboardExamples[selected];

  return (
    <div className={styles.dashboardGallery}>
      <div role="group" aria-label="Dashboard examples" className={styles.dashboardTabs}>
        {dashboardExamples.map(({ id, label }, index) => {
          const Icon = icons[id];
          return (
            <button
              key={id}
              type="button"
              aria-pressed={index === selected}
              aria-controls={previewId}
              onClick={() => setSelected(index)}
            >
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          );
        })}
      </div>
      <div id={previewId}>
        <DashboardPreview key={example.id} example={example} />
        <div className={styles.exampleCaption}>
          <p aria-live="polite">{example.description}</p>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/dashboards" className={styles.textLink}>
              Explore all dashboards <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/start-project" className={styles.textLink}>
              Discuss a dashboard <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

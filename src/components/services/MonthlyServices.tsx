"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowUpRight, ChartNoAxesCombined, Check, FilePenLine, MapPin, Megaphone, Plus, ShieldCheck, Wrench } from "lucide-react";
import { monthlyBrief, monthlySelection, monthlyServices, type MonthlyId } from "@/config/packages";
import styles from "./MonthlyServices.module.css";

const icons = {
  maintenance: ShieldCheck, "local-seo": MapPin, content: FilePenLine,
  ads: Megaphone, analytics: ChartNoAxesCombined, support: Wrench
};
const colors = {
  maintenance: "#b29cff", "local-seo": "#71deff", content: "#ffbe80",
  ads: "#ff93c3", analytics: "#65e4bd", support: "#93adff"
};

export function MonthlyServices({ compact = false }: { compact?: boolean }) {
  const [ids, setIds] = useState<MonthlyId[]>(["maintenance"]);
  const { items, total, price } = monthlySelection(ids);
  function toggle(id: MonthlyId) {
    setIds(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
  }

  return (
    <div className={styles.picker} role="group" aria-label="Monthly service planner">
      <div className={styles.list}>
        {monthlyServices.map(({ id, name, rate, detail }) => {
          const Icon = icons[id];
          const active = ids.includes(id);
          return (
            <button key={id} type="button" aria-pressed={active} onClick={() => toggle(id)}
              style={{ "--tone": colors[id] } as CSSProperties}>
              <Icon size={20} aria-hidden="true" />
              <span>{name}{!compact && <small>{detail}</small>}</span>
              <span className={styles.price}>${rate}<small>/mo</small></span>
              {active ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <div className={styles.summary}>
        <p className={styles.kicker}>Monthly estimate</p>
        <div role="status">
          <strong>{price}</strong>
          <div className={styles.bar} aria-hidden="true">
            {items.map(item => <span key={item.id} style={{ backgroundColor: colors[item.id], flex: item.rate }} />)}
          </div>
          {total ? (
            <>
              <p className={styles.caption}>Sample tasks for your plan</p>
              <ul>
                {items.map(item => (
                  <li key={item.id}><i style={{ backgroundColor: colors[item.id] }} />{item.sample}</li>
                ))}
              </ul>
            </>
          ) : <p className={styles.caption}>Select a service to see a sample month.</p>}
        </div>
        <p className={styles.note}>Starting rates in CAD. We’ll confirm the scope before you commit. Ad spend and software fees are separate.</p>
        {total > 0 && (
          <Link className={styles.cta} href={monthlyBrief(ids)} prefetch={false}>
            Request this plan <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function MonthlySection({ id = "monthly-services" }: { id?: string }) {
  return (
    <section id={id} className={styles.section} aria-label="Monthly services">
      <p className={styles.kicker}>Ongoing support</p>
      <h2>Monthly services</h2>
      <p className={styles.intro}>Choose one service or combine several. See a sample month and carry your estimate into a project brief.</p>
      <MonthlyServices />
    </section>
  );
}

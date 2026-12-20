import { useRef, useState } from "react";
import { WorkBar, Sheet, Search, useWorkspace } from "./Workspace";
import w from "./Workspace.module.css";
import {
  ArrowUpRight,
  SlidersHorizontal,
  ChevronRight,
  Check,
  Orbit as OrbitIcon,
  Package,
  PackageCheck,
  Plus,
  Truck,
  Waves
} from "lucide-react";
import { Brand, Switcher } from "./Controls";
import s from "./Demo.module.css";
import c from "./Sales.module.css";

const money = (n: number) => "$" + n.toLocaleString("en-CA");
// Closed ledger in CAD. December excludes every editable opportunity, including Forma.
const ledger = [
  22000, 36000, 29000, 46000, 40000, 55000, 38000, 57000, 49000, 74000, 62000, 74400
];
const prior = [10, 24, 16, 31, 27, 42, 24, 32, 28, 45, 40, 52];
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

function curve(values: number[]) {
  const step = 700 / (values.length - 1);
  return values.reduce((path, value, i) => {
    const mid = (i - 0.5) * step;
    return i
      ? `${path} C${mid} ${100 - values[i - 1]} ${mid} ${100 - value} ${i * step} ${100 - value}`
      : `M0 ${100 - value}`;
  }, "");
}

function Revenue({
  won,
  forecast,
  explain
}: {
  won: number;
  forecast: number;
  explain: () => void;
}) {
  const [period, setPeriod] = useState(1);
  const count = period ? 12 : 6;
  const current = ledger.slice(-count);
  current[current.length - 1] += won;
  const booked = current[current.length - 1];
  const projection = booked + forecast;
  const ceiling = Math.ceil(Math.max(...current, projection) / 20000) * 20000;
  const height = (n: number) => (n / ceiling) * 100;
  const amount = sum(current);
  const previous = prior.slice(-count).map((n) => n * 1000);
  const [month, setMonth] = useState(11);
  const active = Math.max(month, 12 - count);
  const percent = ((active - (12 - count)) / (count - 1)) * 100;
  const path = curve(current.map(height));
  const position = active - (12 - count);
  return (
    <section className={s.panel}>
      <div className={c.between}>
        <h2>Booked revenue</h2>
        <Switcher
          label="Revenue period"
          options={["6 months", "12 months"]}
          current={period}
          onSelect={setPeriod}
        />
      </div>
      <div className={c.amount}>
        <b style={{ fontWeight: "inherit" }}>{money(amount)}</b>
        <span>
          <ArrowUpRight size={16} />
          {Math.round(100 * (amount / sum(previous) - 1))}% YoY
        </span>
      </div>
      <div className={c.plot}>
        <div>
          {[4, 3, 2, 1, 0]
            .map((i) => (i ? "$" + (i * ceiling) / 4000 + "k" : "$0"))
            .map((v) => (
              <span key={v}>{v}</span>
            ))}
        </div>
        <svg viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="violet" x2="0" y2="1">
              <stop stopColor="#ab87ff" stopOpacity=".67" />
              <stop offset="1" stopColor="#7442ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${path} L700 100 H0 Z`} fill="url(#violet)" />
          <path
            d={curve(previous.map(height))}
            stroke="#57e5ff"
            strokeWidth="2"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={path}
            stroke="#bc9cff"
            strokeWidth="4"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`M700 ${100 - height(booked)} V${100 - height(projection)}`}
            stroke="#6affc3"
            strokeWidth="3"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <i className={c.dot} style={{ bottom: height(booked) + "%" }} />
        {forecast > 0 && (
          <i className={c.projected} style={{ bottom: height(projection) + "%" }} />
        )}
        <input
          className={c.scrubber}
          type="range"
          min={12 - count}
          max={11}
          value={active}
          aria-label="Inspect monthly revenue"
          aria-valuetext={`${months[active]} · ${money(current[position])} this year, ${money(previous[position])} last year`}
          onChange={(e) => setMonth(Number(e.target.value))}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const bounds = event.currentTarget.getBoundingClientRect();
            const position = Math.max(
              0,
              Math.min(1, (event.clientX - bounds.left) / bounds.width)
            );
            setMonth(12 - count + Math.round(position * (count - 1)));
          }}
        />
        <div aria-hidden="true" className={c.guide} style={{ left: percent + "%" }}>
          <i style={{ top: 100 - height(current[position]) + "%" }} />
          <i style={{ top: 100 - height(previous[position]) + "%" }} />
          <span style={percent > 50 ? { right: 9 } : { left: 9 }}>
            {months[active]} · {money(current[position])} vs {money(previous[position])}
          </span>
        </div>
        <div className={c.months}>
          {months.slice(-count).map((month, i) => (
            <span key={month}>
              {month}
              <span className="sr-only">
                {" "}
                This year {money(current[i])}, last year {money(previous[i])}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className={c.legend}>
        <span>This year</span>
        <span className={c.future}>Forecast</span>
        <span>Last year</span>
      </div>
      <button
        className={c.monthReadout}
        aria-live="polite"
        aria-label="December breakdown"
        onClick={explain}
      >
        <span>
          Dec booked <b>{money(booked)}</b>
        </span>
        <span>
          Projected <b>{money(projection)}</b>{" "}
          <ArrowUpRight style={{ display: "inline" }} size={15} />
        </span>
      </button>
    </section>
  );
}

const stages = ["Qualified", "Proposal", "Won", "Lost"];
const colors = ["#ad89ff", "#57e5ff", "#6affc3", "#ff99af"];
const owners = ["Maya Chen", "Theo Ward", "Iris Kim"];
const deals = [
  {
    name: "Arc Studios",
    owner: owners[0],
    value: 24800,
    stage: 1,
    due: "2026-12-07",
    note: "Confirm the rollout date and send revised terms."
  },
  {
    name: "Northline",
    owner: owners[1],
    value: 18200,
    stage: 0,
    due: "2026-12-09",
    note: "Book a discovery call with the operations lead."
  },
  {
    name: "Forma Lab",
    owner: owners[0],
    value: 11600,
    stage: 2,
    due: "2026-12-02",
    note: "Signed. Hand off to delivery."
  },
  {
    name: "Stack & Co.",
    owner: owners[2],
    value: 8400,
    stage: 0,
    due: "2026-12-15",
    note: "Review integration scope with their team."
  }
];
const today = "2026-12-08";
type Deal = (typeof deals)[number];
function DealEditor({
  deal,
  save,
  close
}: {
  deal?: Deal;
  save: (d: Deal) => void;
  close: () => void;
}) {
  return (
    <Sheet title={deal ? "Edit opportunity" : "New opportunity"} onDismiss={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const field = (key: string) => String(form.get(key)).trim();
          save({
            name: field("company"),
            owner: field("owner"),
            value: Number(form.get("value")),
            stage: Number(form.get("stage")),
            due: field("due"),
            note: field("note")
          });
        }}
      >
        <label>
          Company
          <input
            name="company"
            required
            pattern=".*\S.*"
            maxLength={48}
            defaultValue={deal?.name}
          />
        </label>
        <label>
          Deal value (CAD)
          <input
            name="value"
            inputMode="numeric"
            type="number"
            required
            min={1}
            max={9999999}
            defaultValue={deal?.value}
          />
        </label>
        <label>
          Owner
          <select name="owner" defaultValue={deal?.owner}>
            {owners.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label>
          Stage
          <select name="stage" defaultValue={deal?.stage}>
            {stages.map((o, i) => (
              <option key={o} value={i}>
                {o}
              </option>
            ))}
          </select>
        </label>
        <label>
          Follow-up date
          <input name="due" type="date" required defaultValue={deal?.due ?? today} />
        </label>
        <label>
          Next step or outcome
          <textarea name="note" rows={2} maxLength={220} defaultValue={deal?.note} />
        </label>
        <button className={s.action}>Save opportunity</button>
      </form>
    </Sheet>
  );
}
const defaults = { target: 120000, qualified: 30, proposal: 70 };
type Model = typeof defaults;
const estimate = (totals: number[], model: Model) =>
  Math.round((totals[0] * model.qualified + totals[1] * model.proposal) / 100);

function Scenario({
  model,
  totals,
  close,
  apply
}: {
  model: Model;
  totals: number[];
  close: () => void;
  apply: (m: Model) => void;
}) {
  const [draft, setDraft] = useState(model);
  const booked = ledger[11] + totals[2];
  const projected = booked + estimate(totals, draft);
  const change = estimate(totals, draft) - estimate(totals, model);
  return (
    <Sheet title="Model December sales" onDismiss={close}>
      <p>
        Set the monthly target and the share of open deals you expect to win. Booked sales
        stay fixed.
      </p>
      <div className={c.scenario}>
        <small>Projected close</small>
        <b>{money(projected)}</b>
        <span>
          {change > 0 ? "+" : ""}
          {money(change)} vs current plan · {money(Math.abs(draft.target - projected))}{" "}
          {draft.target > projected ? "short" : "above target"}
        </span>
      </div>
      {(["target", "qualified", "proposal"] as const).map((key) => (
        <label key={key}>
          <span className={c.between}>
            {key === "target"
              ? "December goal"
              : key === "qualified"
                ? "Qualified win rate"
                : "Proposal win rate"}{" "}
            <b>{key === "target" ? money(draft[key]) : draft[key] + "%"}</b>
          </span>
          <input
            type="range"
            aria-label={
              key === "target"
                ? "December goal"
                : key === "qualified"
                  ? "Qualified win rate"
                  : "Proposal win rate"
            }
            min={key === "target" ? 50000 : 0}
            max={key === "target" ? 300000 : 100}
            step={key === "target" ? 5000 : 5}
            value={draft[key]}
            onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
          />
        </label>
      ))}
      <div className={w.actions}>
        <button className={w.subtle} onClick={() => setDraft(defaults)}>
          Defaults
        </button>
        <button className={s.action} onClick={() => apply(draft)}>
          Apply forecast
        </button>
      </div>
    </Sheet>
  );
}

export function Orbit() {
  const workspace = useWorkspace({ deals, model: defaults });
  const {
    data: { deals: data, model },
    commit
  } = workspace;
  const [breakdown, setBreakdown] = useState(false);
  const [simulate, setSimulate] = useState(false);
  const queue = useRef<HTMLElement>(null);
  const [edit, setEdit] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All stages");
  const totals = stages.map((_, i) =>
    sum(data.filter((d) => d.stage === i).map((d) => d.value))
  );
  const total = sum(totals);
  const forecast = estimate(totals, model);
  const booked = ledger[11] + totals[2];
  const expected = booked + forecast;
  const gap = model.target - expected;
  const best = data
    .map((d, i) => ({
      i,
      name: d.name,
      uplift:
        d.stage < 2
          ? Math.round(
              (d.value * (100 - (d.stage ? model.proposal : model.qualified))) / 100
            )
          : 0
    }))
    .sort((a, b) => b.uplift - a.uplift)[0];
  function drill(stage: string) {
    setQuery("");
    setFilter(stage === filter ? "All stages" : stage);
    requestAnimationFrame(() =>
      queue.current?.scrollIntoView({ block: "start", behavior: "instant" })
    );
  }
  const due = (d: Deal) => d.stage < 2 && d.due <= today;
  const urgent = data.filter(due);
  const shown = data
    .map((d, i) => ({ ...d, i }))
    .filter(
      (d) =>
        [d.name, d.owner, d.note]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()) &&
        (filter === "All stages" ||
          (filter === "Due now" ? due(d) : stages[d.stage] === filter))
    );
  function save(i: number, deal: Deal) {
    const next = [...data];
    next[i] = deal;
    commit(
      { deals: next, model },
      `${deal.name} · ${stages[deal.stage]} · ${money(deal.value)} · ${deal.owner}`
    );
  }
  return (
    <>
      <Brand icon={<OrbitIcon />} name="Orbit" label="Sales workspace">
        <small>North America · CAD</small>
      </Brand>
      <div className={s.heading}>
        <h1>Sales overview</h1>
        <small>Pipeline as of Dec 8, 2026</small>
      </div>
      <WorkBar
        workspace={workspace}
        report="orbit-deals"
        rows={[
          ["Company", "Owner", "CAD", "Stage", "Follow-up", "Notes"],
          ...shown.map((d) => [d.name, d.owner, d.value, stages[d.stage], d.due, d.note])
        ]}
        title={money(forecast) + " weighted forecast"}
        detail={`${model.qualified}% of qualified + ${model.proposal}% of proposals · ${urgent.length} follow-up${urgent.length === 1 ? "" : "s"} due`}
      >
        <button className={w.subtle} onClick={() => setSimulate(true)}>
          <SlidersHorizontal size={16} /> Model forecast
        </button>
        <button className={s.action} onClick={() => setEdit(data.length)}>
          <Plus size={16} /> Add deal
        </button>
      </WorkBar>
      <div className={s.split}>
        <Revenue won={totals[2]} forecast={forecast} explain={() => setBreakdown(true)} />
        {breakdown && (
          <Sheet title="December breakdown" onDismiss={() => setBreakdown(false)}>
            <p>
              Booked revenue includes earlier sales and won deals. The projection adds
              open deals at your selected win rates.
            </p>
            <div>
              <div className={w.line}>
                <b>Earlier December sales</b>
                <b>{money(ledger[11])}</b>
              </div>
              {data.map(
                (deal, i) =>
                  deal.stage === 2 && (
                    <button
                      className={w.line + " " + c.detail}
                      key={i}
                      onClick={() => {
                        setBreakdown(false);
                        setEdit(i);
                      }}
                    >
                      <b>{deal.name} ↗</b>
                      <span>{money(deal.value)}</span>
                      <small>Won · {deal.owner}</small>
                    </button>
                  )
              )}
              <div className={w.line}>
                <b>Booked</b>
                <b>{money(booked)}</b>
              </div>
            </div>
            <div>
              {data.map((deal, i) => {
                if (deal.stage >= 2) return null;
                const rate = deal.stage === 1 ? model.proposal : model.qualified;
                return (
                  <button
                    className={w.line + " " + c.detail}
                    key={i}
                    onClick={() => {
                      setBreakdown(false);
                      setEdit(i);
                    }}
                  >
                    <b>{deal.name} ↗</b>
                    <span>{money((deal.value * rate) / 100)}</span>
                    <small>
                      {stages[deal.stage]} · {money(deal.value)} × {rate}%
                    </small>
                  </button>
                );
              })}
              <div className={w.line}>
                <b>Projected total</b>
                <b>{money(expected)}</b>
              </div>
            </div>
            <button
              className={s.action}
              onClick={() => {
                setBreakdown(false);
                setSimulate(true);
              }}
            >
              Adjust win rates
            </button>
          </Sheet>
        )}
        <section className={s.panel}>
          <h2>Deal value by stage</h2>
          <div className={c.donut}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              {totals.map((v, i) => (
                <circle
                  key={i}
                  cx="60"
                  cy="60"
                  r="49"
                  pathLength="100"
                  stroke={colors[i]}
                  onClick={() => drill(stages[i])}
                  opacity={stages.includes(filter) && filter !== stages[i] ? 0.4 : 1}
                  fill="none"
                  strokeWidth="13"
                  strokeDasharray={`${Math.max(0, (v / total) * 100 - 1)} 100`}
                  strokeDashoffset={(-sum(totals.slice(0, i)) / total) * 100}
                />
              ))}
            </svg>
            <small>Open deals</small>
            <strong aria-live="polite">{money(totals[0] + totals[1])}</strong>
          </div>
          {stages.map((stage, i) => (
            <button
              className={c.stage}
              key={stage}
              aria-pressed={filter === stage}
              aria-label={`Show ${stage} deals`}
              onClick={() => drill(stage)}
            >
              <i style={{ background: colors[i] }} />
              {stage}
              <strong>{money(totals[i])}</strong>
              <ChevronRight size={14} />
            </button>
          ))}
        </section>
      </div>
      <section className={s.panel + " " + c.goal}>
        <div>
          <div className={c.between}>
            <h2>December goal · {money(model.target)}</h2>
            <b>{Math.round((100 * booked) / model.target)}% booked</b>
          </div>
          <div className={c.track}>
            <i style={{ width: (100 * booked) / model.target + "%" }} />
            <i style={{ width: (100 * forecast) / model.target + "%" }} />
          </div>
          <small>
            {money(Math.abs(gap))} {gap > 0 ? "short of" : "above"} target at current win
            rates
          </small>
        </div>
        {best.uplift > 0 && (
          <button className={c.lever} onClick={() => setEdit(best.i)}>
            <small>Biggest upside · {best.name}</small>
            <b>
              +{money(best.uplift)} vs forecast if won <ArrowUpRight size={16} />
            </b>
          </button>
        )}
      </section>
      {simulate && (
        <Scenario
          model={model}
          totals={totals}
          close={() => setSimulate(false)}
          apply={(draft) => {
            commit(
              { deals: data, model: draft },
              `Forecast · ${money(estimate(totals, draft))} open · ${money(draft.target)} goal`
            );
            setSimulate(false);
          }}
        />
      )}
      <section ref={queue} className={`${s.panel} ${c.queue}`}>
        <div className={c.between}>
          <h2>Opportunities · {shown.length}</h2>
          <small>
            {money(sum(shown.map((d) => d.value)))} shown · select a company to edit
          </small>
        </div>
        <div className={w.actions}>
          <button
            className={filter === "Due now" ? s.action : w.subtle}
            onClick={() => drill("Due now")}
          >
            Due now · {urgent.length}
          </button>
          <Search label="Search deals or owners" value={query} onChange={setQuery} />
          <select
            aria-label="Filter pipeline"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["All stages", "Due now", ...stages].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
        {!!workspace.log.length && (
          <div className={c.change} aria-live="polite">
            <span>
              Dec booked <b>{money(booked)}</b>
            </span>
            <span>
              Open <b>{money(totals[0] + totals[1])}</b>
            </span>
            <span>
              Projected <b>{money(expected)}</b>
            </span>
            <button className={w.subtle} onClick={workspace.undo}>
              Undo edit
            </button>
          </div>
        )}
        {!shown.length && (
          <p className={w.line}>
            No matching opportunities. Try a different stage or name.
          </p>
        )}
        {shown.map((d) => (
          <div key={d.i} className={c.row}>
            <button className={w.record} onClick={() => setEdit(d.i)}>
              <b>
                <i>{d.name[0]}</i>
                {d.name}
              </b>
              <ArrowUpRight size={15} />
            </button>
            <small>
              {d.owner}
              <br />
              {d.stage < 2 ? (
                <span className={c.when} data-due={due(d)}>
                  {due(d) ? "Due now" : "Follow up"} · {d.due.slice(5).replace("-", "/")}
                </span>
              ) : (
                "Closed"
              )}
            </small>
            <strong>{money(d.value)}</strong>
            <select
              aria-label={`Stage for ${d.name}`}
              style={{ color: colors[d.stage] }}
              value={d.stage}
              onChange={(e) => save(d.i, { ...data[d.i], stage: Number(e.target.value) })}
            >
              {stages.map((stage, j) => (
                <option key={stage} value={j}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        ))}
      </section>
      {edit !== null && (
        <DealEditor
          deal={data[edit]}
          close={() => setEdit(null)}
          save={(deal) => {
            save(edit, deal);
            setEdit(null);
            setQuery("");
            setFilter("All stages");
          }}
        />
      )}
    </>
  );
}
const channels = ["All channels", "Online", "Retail"];
const days = "Mon Tue Wed Thu Fri Sat Sun".split(" ");
const orders = [
  {
    id: "TS-9024",
    day: 6,
    item: "Ribbed cotton tee",
    city: "Toronto",
    source: 1,
    qty: 3,
    unit: 36,
    customer: "Olivia T.",
    variant: "Sand · M",
    carrier: "Canada Post",
    state: "Ready"
  },
  {
    id: "TS-9023",
    day: 5,
    item: "Canvas daypack",
    city: "Montreal",
    source: 1,
    qty: 1,
    unit: 124,
    customer: "Luis M.",
    variant: "Olive · 18 L",
    carrier: "Purolator",
    state: "Hold"
  },
  {
    id: "TS-9022",
    day: 6,
    item: "Oversized hoodie",
    city: "Ottawa",
    source: 2,
    qty: 2,
    unit: 85,
    customer: "Leila R.",
    variant: "Ink · L",
    carrier: "Canada Post",
    state: "Ready"
  },
  {
    id: "TS-9021",
    day: 4,
    item: "Classic crewneck",
    city: "Calgary",
    source: 1,
    qty: 1,
    unit: 72,
    customer: "James F.",
    variant: "Sage · S",
    carrier: "UPS",
    state: "Packed"
  }
];
const carriers = ["Canada Post", "Purolator", "UPS"];
const tracking = (id: string) => "DEMO-" + id.slice(3) + "-CA";
type Order = (typeof orders)[number];
const paid = (list: Order[]) => sum(list.map((o) => o.qty * o.unit));
const shippedOrders = [2, 4, 1, 3, 5, 2, 3].map((qty, i) => {
  const item = orders[i % orders.length];
  return { ...item, id: "TS-" + (9014 + i), qty, day: i, state: "Shipped" };
});
function NewOrder({
  channel,
  save,
  close
}: {
  channel: number;
  save: (o: Omit<Order, "id">) => void;
  close: () => void;
}) {
  const [product, setProduct] = useState(0);
  const [count, setCount] = useState("1");
  const { item, unit, variant } = orders[product];
  return (
    <Sheet title="New paid order" onDismiss={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          save({
            item,
            unit,
            variant,
            qty: Number(count),
            city: String(fields.get("city")).trim(),
            customer: String(fields.get("customer")).trim(),
            source: Number(fields.get("channel")),
            day: 6,
            state: "Ready",
            carrier: carriers[0]
          });
        }}
      >
        <label>
          Customer
          <input
            required
            maxLength={36}
            name="customer"
            pattern=".*\S.*"
            defaultValue="Casey D."
          />
        </label>
        <label>
          Destination city
          <input
            required
            maxLength={30}
            name="city"
            pattern=".*\S.*"
            defaultValue="Toronto"
          />
        </label>
        <label>
          Channel
          <select name="channel" defaultValue={channel || 1}>
            {channels.slice(1).map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Product
          <select value={product} onChange={(e) => setProduct(Number(e.target.value))}>
            {orders.map((o, i) => (
              <option key={o.item} value={i}>
                {o.item} · {o.variant}
              </option>
            ))}
          </select>
        </label>
        <label>
          Units
          <input
            type="number"
            required
            min="1"
            max="99"
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
        </label>
        <p>Sunday · {money(unit)} per unit · Sample payment</p>
        <button className={s.action}>Add order · {money(unit * Number(count))}</button>
      </form>
    </Sheet>
  );
}
export function Tide() {
  const [channel, setChannel] = useState(0);
  const [focus, setFocus] = useState("");
  const [filter, setFilter] = useState("All orders");
  const [query, setQuery] = useState("");
  const workspace = useWorkspace([...orders, ...shippedOrders]);
  const [creating, setCreating] = useState(false);
  const [day, setDay] = useState<number | null>(null);
  const list = useRef<HTMLElement>(null);
  function resetList() {
    setQuery("");
    setFilter("All orders");
    setDay(null);
  }
  const filtered = workspace.data.filter((o) => !channel || o.source === channel);
  const queue = filtered.filter((o) => o.state !== "Shipped");
  const pending = queue.length;
  const held = queue.filter((o) => o.state === "Hold");
  const shown = filtered.filter(
    (o) =>
      (day === null || o.day === day) &&
      (filter === "All orders" || filter === o.state) &&
      [o.id, o.city, o.item, o.customer]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );
  const order = filtered.find((o) => o.id === focus);
  const sales = days.map((_, i) => paid(filtered.filter((o) => o.day === i)));
  const waiting = days.map((_, i) => paid(queue.filter((o) => o.day === i)));
  const peak = Math.max(...sales, 1);
  const mix = channels
    .slice(1)
    .map((_, i) => paid(workspace.data.filter((o) => o.source === i + 1)));
  function update(id: string, state: string, carrier?: string) {
    workspace.commit(
      workspace.data.map((o) =>
        o.id === id ? { ...o, state, carrier: carrier ?? o.carrier } : o
      ),
      `${id} · ${state}${carrier ? " via " + carrier : ""}`
    );
  }
  return (
    <>
      <Brand name="Tide" icon={<Waves />} label="Commerce">
        <small>West Coast Supply · CAD</small>
      </Brand>
      <div className={s.heading}>
        <h1>Store overview</h1>
        <Switcher
          label="Sales channel"
          options={channels}
          current={channel}
          onSelect={(i) => {
            setChannel(i);
            resetList();
          }}
        />
      </div>
      <WorkBar
        workspace={workspace}
        report="tide-orders"
        title={
          pending
            ? money(sum(queue.map((o) => o.unit * o.qty))) + " to fulfil"
            : "All orders shipped"
        }
        detail={`${sum(queue.map((o) => o.qty))} items waiting · ${held.length} on hold · ${filtered.length - pending} shipped`}
        rows={[
          [
            "Order",
            "Customer",
            "Channel",
            "Item",
            "Variant",
            "Quantity",
            "CAD",
            "Destination",
            "Carrier",
            "Status",
            "Tracking",
            "Day"
          ],
          ...shown.map((o) => [
            o.id,
            o.customer,
            channels[o.source],
            o.item,
            o.variant,
            o.qty,
            o.qty * o.unit,
            o.city,
            o.carrier,
            o.state,
            o.state === "Shipped" ? tracking(o.id) : "",
            days[o.day]
          ])
        ]}
      >
        <button className={w.subtle} onClick={() => setCreating(true)}>
          <Plus size={16} /> New order
        </button>
        {pending > 0 && (
          <button className={s.action} onClick={() => setFocus((held[0] ?? queue[0]).id)}>
            <PackageCheck size={17} />
            {held.length ? "Review hold" : "Next shipment"}
          </button>
        )}
      </WorkBar>
      <div className={s.split}>
        <section className={c.blue}>
          <div className={c.between}>
            <h2>Weekly sales</h2>
            <span>Nov 2 – 8</span>
          </div>
          <div className={c.amount}>{money(sum(sales))}</div>
          <div className={c.bars}>
            {sales.map((amount, i) => (
              <button
                key={i}
                aria-label={
                  days[i] +
                  " orders · " +
                  money(amount) +
                  " paid · " +
                  money(waiting[i]) +
                  " waiting"
                }
                aria-pressed={i === day}
                onClick={() => {
                  resetList();
                  setDay(day === i ? null : i);
                  requestAnimationFrame(() =>
                    list.current?.scrollIntoView({ block: "start", behavior: "instant" })
                  );
                }}
              >
                <strong>{money(amount)}</strong>
                <i style={{ height: (amount / peak) * 72 + "%" }}>
                  <i
                    style={{ height: (amount ? (waiting[i] / amount) * 100 : 0) + "%" }}
                  />
                </i>
                {days[i]}
              </button>
            ))}
          </div>
          <div className={c.shipKey}>
            <span>Shipped · {money(paid(filtered) - paid(queue))}</span>
            <span>Waiting · {money(paid(queue))}</span>
          </div>
        </section>
        <section className={`${s.panel} ${c.mix}`}>
          <h2>Channel mix</h2>
          <small>All sales this week</small>
          <div className={c.strip}>
            {mix.map((value, i) => (
              <i key={i} style={{ flex: value }} />
            ))}
          </div>
          {mix.map((value, i) => (
            <div className={c.stage} key={i}>
              <i />
              {channels[i + 1]}
              <strong>{money(value)}</strong>
            </div>
          ))}
          <div className={c.pending} role="status">
            <Package size={32} />
            <strong>{pending}</strong> awaiting shipment
          </div>
        </section>
      </div>
      {creating && (
        <NewOrder
          channel={channel}
          close={() => setCreating(false)}
          save={(order) => {
            const id =
              "TS-" +
              (9025 + workspace.data.length - orders.length - shippedOrders.length);
            workspace.commit(
              [{ ...order, id }, ...workspace.data],
              id + " · Paid " + money(order.unit * order.qty) + " · " + order.city
            );
            resetList();
            if (channel) setChannel(order.source);
            setCreating(false);
          }}
        />
      )}
      <section ref={list} className={`${s.panel} ${c.queue}`}>
        <div className={c.between}>
          <h2>Fulfilment · {shown.length}</h2>
          <small>{channels[channel]} · Paid orders</small>
        </div>
        <div className={w.actions}>
          {day !== null && (
            <button className={s.action} onClick={() => setDay(null)}>
              {days[day]} · Clear day ×
            </button>
          )}
          <Search label="Find order, item or city" value={query} onChange={setQuery} />
          <select
            aria-label="Fulfilment status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["All orders", "Hold", "Ready", "Packed", "Shipped"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        {!shown.length && <p className={w.line}>No orders match these filters.</p>}
        {shown.map((o) => (
          <div className={c.row} key={o.id}>
            <button className={w.record} onClick={() => setFocus(o.id)}>
              {o.qty} × {o.item}
              <ArrowUpRight size={15} />
            </button>
            <small>
              #{o.id} · {o.city} · {days[o.day]}
              <br />
              {channels[o.source]} · {o.state}
            </small>
            <strong>{money(o.qty * o.unit)}</strong>
            {o.state === "Shipped" ? (
              <button className={w.record} onClick={() => setFocus(o.id)}>
                <Check size={16} /> Shipped
              </button>
            ) : o.state === "Hold" ? (
              <button className={w.subtle} onClick={() => setFocus(o.id)}>
                Review address
              </button>
            ) : (
              <button
                className={s.action}
                aria-label={`Ship order ${o.id}`}
                onClick={() => update(o.id, "Shipped", o.carrier)}
              >
                <Truck size={16} /> Ship order
              </button>
            )}
          </div>
        ))}
      </section>
      {order && (
        <Sheet title={"Order #" + order.id} onDismiss={() => setFocus("")}>
          <p>
            {order.customer} · {order.city} · {channels[order.source]}
          </p>
          <div className={w.line}>
            <b>
              {order.qty} × {order.item}
            </b>
            <strong>{money(order.qty * order.unit)}</strong>
            <small>
              {order.variant} · Paid · {order.state}
            </small>
          </div>
          {order.state === "Shipped" ? (
            <p>
              Shipped via {order.carrier} · Tracking {tracking(order.id)}
            </p>
          ) : (
            <>
              <label>
                Carrier
                <select
                  value={order.carrier}
                  onChange={(e) => update(order.id, order.state, e.target.value)}
                >
                  {carriers.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              {order.state === "Hold" ? (
                <>
                  <p>
                    Address check required. The customer confirmed delivery to the
                    building reception in {order.city}.
                  </p>
                  <button className={s.action} onClick={() => update(order.id, "Ready")}>
                    Confirm address &amp; release
                  </button>
                </>
              ) : (
                <>
                  <p>
                    {order.state === "Packed"
                      ? "Packing complete. Ready for carrier pickup."
                      : "Check the variant and quantity before sealing the parcel."}
                  </p>
                  <div className={w.actions}>
                    {order.state === "Ready" && (
                      <button
                        className={w.subtle}
                        onClick={() => update(order.id, "Packed")}
                      >
                        Mark packed
                      </button>
                    )}
                    <button
                      className={s.action}
                      onClick={() => update(order.id, "Shipped", order.carrier)}
                    >
                      Ship with {order.carrier}
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </Sheet>
      )}
    </>
  );
}

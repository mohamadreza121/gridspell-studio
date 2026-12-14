import { useState } from "react";
import { ArrowUpRight, Check, Orbit as OrbitIcon, Package, Truck, Waves } from "lucide-react";
import { Brand, Switcher } from "./Controls";
import s from "./Demo.module.css";
import c from "./Sales.module.css";

const money = (n: number) => "$" + n.toLocaleString("en-CA");
const history = [22, 36, 29, 46, 40, 55, 38, 57, 49, 74, 62, 86];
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

function Revenue() {
  const [period, setPeriod] = useState(1);
  const count = period ? 12 : 6;
  const current = history.slice(-count);
  const previous = prior.slice(-count);
  const [month, setMonth] = useState(9);
  const active = Math.max(month, 12 - count);
  const percent = ((active - (12 - count)) / (count - 1)) * 100;
  const path = curve(current);
  return (
    <section className={s.panel}>
      <div className={c.between}>
        <h2>Revenue</h2>
        <Switcher
          label="Revenue period"
          options={["6 months", "12 months"]}
          current={period}
          onSelect={setPeriod}
        />
      </div>
      <div className={c.amount}>
        {money(sum(current) * 1000)}
        <span>
          <ArrowUpRight size={16} />
          {Math.round(100 * (sum(current) / sum(previous) - 1))}% YoY
        </span>
      </div>
      <div className={c.plot}>
        <div>
          {["$100k", "$75k", "$50k", "$25k", "$0"].map((v) => (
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
            d={curve(previous)}
            stroke="#57e5ff"
            strokeWidth="2"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          <path d={path} stroke="#bc9cff" strokeWidth="4" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
        <input
          className={c.scrubber}
          type="range"
          min={12 - count}
          max={11}
          value={active}
          aria-label="Inspect monthly revenue"
          aria-valuetext={`${months[active]} · ${money(history[active] * 1000)} this year, ${money(prior[active] * 1000)} last year`}
          onChange={(e) => setMonth(Number(e.target.value))}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const bounds = event.currentTarget.getBoundingClientRect();
            const position = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
            setMonth(12 - count + Math.round(position * (count - 1)));
          }}
        />
        <div aria-hidden="true" className={c.guide} style={{ left: percent + "%" }}>
          <i style={{ top: 100 - history[active] + "%" }} />
          <i style={{ top: 100 - prior[active] + "%" }} />
          <span style={percent > 50 ? { right: 9 } : { left: 9 }}>
            {months[active]} · $${history[active]}k vs $${prior[active]}k
          </span>
        </div>
        <div className={c.months}>
          {months.slice(-count).map((month, i) => (
            <span key={month}>
              {month}
              <span className="sr-only">
                {" "}
                This year {money(current[i] * 1000)}, last year {money(previous[i] * 1000)}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className={c.legend}>
        <span>This year</span>
        <span>Last year</span>
      </div>
    </section>
  );
}

const stages = ["Qualified", "Proposal", "Won"];
const deals = [
  ["Arc Studios", "Maya Chen", 24800, 1],
  ["Northline", "Theo Ward", 18200, 0],
  ["Forma Lab", "Maya Chen", 11600, 2],
  ["Stack & Co.", "Iris Kim", 8400, 0]
] as const;
const colors = ["#ad89ff", "#57e5ff", "#6affc3"];

export function Orbit() {
  const [pipeline, setPipeline] = useState<number[]>(deals.map((d) => d[3]));
  const totals = stages.map((_, i) => sum(deals.map((deal, j) => (pipeline[j] === i ? deal[2] : 0))));
  const total = sum(totals);
  return (
    <>
      <Brand icon={<OrbitIcon />} name="Orbit" label="Sales workspace">
        <small>North America · CAD</small>
      </Brand>
      <div className={s.heading}>
        <h1>Sales overview</h1>
        <small>Annual report · December 2026</small>
      </div>
      <div className={s.split}>
        <Revenue />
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
                  fill="none"
                  strokeWidth="13"
                  strokeDasharray={`${Math.max(0, (v / total) * 100 - 1)} 100`}
                  strokeDashoffset={(-sum(totals.slice(0, i)) / total) * 100}
                />
              ))}
            </svg>
            <small>Open deals</small>
            <strong aria-live="polite">{money(total - totals[2])}</strong>
          </div>
          {stages.map((stage, i) => (
            <div className={c.stage} key={stage}>
              <i style={{ background: colors[i] }} />
              {stage}
              <strong>{money(totals[i])}</strong>
            </div>
          ))}
        </section>
      </div>
      <section className={`${s.panel} ${c.queue}`}>
        <div className={c.between}>
          <h2>Opportunities</h2>
          <small>Change a stage to update the breakdown</small>
        </div>
        {deals.map(([name, owner, value], i) => (
          <div key={name} className={c.row}>
            <b>
              <i>{name[0]}</i>
              {name}
            </b>
            <small>{owner}</small>
            <strong>{money(value)}</strong>
            <select
              aria-label={`Stage for ${name}`}
              style={{ color: colors[pipeline[i]] }}
              value={pipeline[i]}
              onChange={(e) =>
                setPipeline(pipeline.map((stage, j) => (i === j ? Number(e.target.value) : stage)))
              }
            >
              {stages.map((stage, j) => (
                <option value={j} key={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        ))}
      </section>
    </>
  );
}

const channels = ["All channels", "Online", "Retail"];
const daily = [
  [420, 650, 310, 740, 920, 610, 810],
  [230, 110, 365, 280, 520, 460, 290]
];
const orders = [
  ["TS-9024", "Ribbed cotton tee", "Toronto", 1],
  ["TS-9023", "Canvas daypack", "Montreal", 1],
  ["TS-9022", "Oversized hoodie", "Ottawa", 2],
  ["TS-9021", "Classic crewneck", "Calgary", 1]
] as const;

export function Tide() {
  const [channel, setChannel] = useState(0);
  const [shipped, setShipped] = useState<string[]>([]);
  const filtered = orders.filter((order) => !channel || order[3] === channel);
  const pending = filtered.filter(([id]) => !shipped.includes(id)).length;
  const sales = channel ? daily[channel - 1] : daily[0].map((v, i) => v + daily[1][i]);
  return (
    <>
      <Brand name="Tide" icon={<Waves />} label="Commerce">
        <small>West Coast Supply · CAD</small>
      </Brand>
      <div className={s.heading}>
        <h1>Store overview</h1>
        <Switcher label="Sales channel" options={channels} current={channel} onSelect={setChannel} />
      </div>
      <div className={s.split}>
        <section className={c.blue}>
          <div className={c.between}>
            <h2>Weekly sales</h2>
            <span>Nov 2 – 8</span>
          </div>
          <div className={c.amount}>{money(sum(sales))}</div>
          <div className={c.bars}>
            {sales.map((day, i) => (
              <div key={i}>
                <strong>{money(day)}</strong>
                <i style={{ height: `${(day / 1500) * 80}%` }} />
                {"Mon Tue Wed Thu Fri Sat Sun".split(" ")[i]}
              </div>
            ))}
          </div>
        </section>
        <section className={`${s.panel} ${c.mix}`}>
          <h2>Channel mix</h2>
          <small>All sales this week</small>
          <div className={c.strip}>
            {daily.map((values, i) => (
              <i key={i} style={{ flex: sum(values) }} />
            ))}
          </div>
          {daily.map((values, i) => (
            <div className={c.stage} key={i}>
              <i />
              {channels[i + 1]}
              <strong>{money(sum(values))}</strong>
            </div>
          ))}
          <div className={c.pending} role="status">
            <Package size={32} />
            <strong>{pending}</strong> awaiting shipment
          </div>
        </section>
      </div>
      <section className={`${s.panel} ${c.queue}`}>
        <div className={c.between}>
          <h2>Fulfilment</h2>
          <small>{channels[channel]}</small>
        </div>
        {filtered.map(([id, item, city, source]) => (
          <div key={id} className={c.row}>
            <b>{item}</b>
            <small>
              #{id} · {channels[source]}
            </small>
            <strong>{city}</strong>
            {shipped.includes(id) ? (
              <span>
                <Check size={16} /> Shipped
              </span>
            ) : (
              <button
                className={s.action}
                aria-label={`Ship order ${id}`}
                onClick={() => setShipped([...shipped, id])}
              >
                <Truck size={16} /> Ship order
              </button>
            )}
          </div>
        ))}
      </section>
    </>
  );
}

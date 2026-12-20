import { useState } from "react";
import { WorkBar, Sheet, Search, useWorkspace } from "./Workspace";
import w from "./Workspace.module.css";
import {
  ArrowUpRight,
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
        <h2>Revenue history</h2>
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
          <path
            d={path}
            stroke="#bc9cff"
            strokeWidth="4"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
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
            const position = Math.max(
              0,
              Math.min(1, (event.clientX - bounds.left) / bounds.width)
            );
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
                This year {money(current[i] * 1000)}, last year{" "}
                {money(previous[i] * 1000)}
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
export function Orbit() {
  const workspace = useWorkspace(deals);
  const { data, commit } = workspace;
  const [edit, setEdit] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All stages");
  const totals = stages.map((_, i) =>
    sum(data.filter((d) => d.stage === i).map((d) => d.value))
  );
  const total = sum(totals);
  const forecast = Math.round(totals[0] * 0.3 + totals[1] * 0.7);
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
      next,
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
        detail={`30% of qualified + 70% of proposals · ${urgent.length} follow-ups due`}
      >
        <button className={s.action} onClick={() => setEdit(data.length)}>
          <Plus size={16} /> Add deal
        </button>
      </WorkBar>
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
            <strong aria-live="polite">{money(totals[0] + totals[1])}</strong>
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
          <h2>Opportunities · {shown.length}</h2>
          <small>
            {money(sum(shown.map((d) => d.value)))} shown · select a company to edit
          </small>
        </div>
        <div className={w.actions}>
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
const daily = [
  [420, 650, 310, 740, 920, 610, 810],
  [230, 110, 365, 280, 520, 460, 290]
];
const orders = [
  {
    id: "TS-9024",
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
export function Tide() {
  const [channel, setChannel] = useState(0);
  const [focus, setFocus] = useState("");
  const [filter, setFilter] = useState("All orders");
  const [query, setQuery] = useState("");
  const workspace = useWorkspace(orders);
  const filtered = workspace.data.filter((o) => !channel || o.source === channel);
  const queue = filtered.filter((o) => o.state !== "Shipped");
  const pending = queue.length;
  const held = queue.filter((o) => o.state === "Hold");
  const shown = filtered.filter(
    (o) =>
      (filter === "All orders" || filter === o.state) &&
      [o.id, o.city, o.item, o.customer]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );
  const order = filtered.find((o) => o.id === focus);
  const sales = channel ? daily[channel - 1] : daily[0].map((v, i) => v + daily[1][i]);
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
          onSelect={setChannel}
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
            "Tracking"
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
            o.state === "Shipped" ? tracking(o.id) : ""
          ])
        ]}
      >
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
          <h2>Fulfilment · {shown.length}</h2>
          <small>{channels[channel]} · Paid orders</small>
        </div>
        <div className={w.actions}>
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
              #{o.id} · {o.city}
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

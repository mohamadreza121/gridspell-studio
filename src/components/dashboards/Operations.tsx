import { WorkBar, Sheet, Search, useWorkspace } from "./Workspace";
import w from "./Workspace.module.css";
import { useRef, useState } from "react";
import {
  Boxes,
  Check,
  Compass,
  Navigation,
  PackagePlus,
  RadioTower,
  Truck
} from "lucide-react";
import { Brand, Metrics } from "./Controls";
import s from "./Demo.module.css";
import c from "./Operations.module.css";

const calls = [
  {
    site: "Kingston Works",
    address: "240 Kingston Rd",
    minutes: 16,
    deadline: "09:30",
    task: "Power outage",
    priority: "Urgent",
    x: 69,
    y: 25,
    route: "M320 330 L425 300 404 214 551 125"
  },
  {
    site: "Willow Court",
    address: "80 Willow Ave",
    minutes: 12,
    deadline: "10:00",
    task: "Elevator repair",
    priority: "High",
    x: 21,
    y: 36,
    route: "M320 330 L224 353 168 180"
  },
  {
    site: "Harbour Lofts",
    address: "18 Queens Quay",
    minutes: 23,
    deadline: "11:00",
    task: "Heating service",
    priority: "Normal",
    x: 79,
    y: 74,
    route: "M320 330 L425 300 458 420 632 370"
  },
  {
    site: "Central Market",
    address: "45 Church St",
    minutes: 18,
    deadline: "12:30",
    task: "Lighting upgrade",
    priority: "Normal",
    x: 42,
    y: 19,
    route: "M320 330 L273 155 336 95"
  }
];
const crews = ["Crew 04", "Crew 12", "Crew 06", "Crew 08"];

function Streets({ route }: { route: string }) {
  return (
    <svg
      className={c.streets}
      aria-hidden="true"
      viewBox="0 0 800 500"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id="blocks"
          width="140"
          height="92"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-16)"
        >
          <path
            d="M0 0H140V92H0Z M70 0V92"
            fill="#242931"
            stroke="#434852"
            strokeWidth="3"
          />
          <path
            d="M0 25H70 M0 45H140 M70 69H140 M36 0V92 M112 0V45"
            stroke="#333944"
            strokeWidth="2"
          />
          <path d="M6 4H29V21H6Z M41 52H62V81H41Z M77 6H107V38H77Z" fill="#2a3039" />
        </pattern>
      </defs>
      <rect width="800" height="500" fill="url(#blocks)" />
      <path
        fill="#2c413b"
        d="M0 250L130 210 170 340 0 410Z M600 0L740 0 703 85 619 104Z M285 480L400 449 412 500H285Z"
      />
      <path
        fill="#11212e"
        stroke="#345064"
        strokeWidth="4"
        d="M-20 495 Q90 395 219 426 T460 483 Q635 465 690 250 T860 130 V550H-20Z"
      />
      <path
        fill="none"
        stroke="#59616b"
        strokeWidth="6"
        d="M0 418L810 190 M-20 105L510 0 M127 0L255 500 M525 0L664 500 M800 322L120 518 M233 0L369 500 M347 0L481 500 M388 223L780 0"
      />
      <path
        fill="none"
        stroke="#717074"
        strokeWidth="10"
        d="M-5 283Q174 216 300 259T537 267T815 90"
      />
      <path
        fill="none"
        stroke="#292d35"
        strokeWidth="5"
        d="M-5 283Q174 216 300 259T537 267T815 90"
      />
      <path
        fill="none"
        stroke="#ff763b"
        strokeWidth="7"
        strokeLinejoin="round"
        d={route}
      />
      <path
        className={c.route}
        fill="none"
        stroke="#ffe6c3"
        strokeWidth="3"
        strokeDasharray="8 16"
        d={route}
      />
    </svg>
  );
}

const phases = ["Queued", "En route", "On site", "Complete"];
const leads = ["M. Chen", "L. Patel", "A. Santos", "S. Walker"];
export function Relay() {
  const [focus, setFocus] = useState(0);
  const [choice, setChoice] = useState("");
  const workspace = useWorkspace(calls.map(() => ({ crew: "", phase: 0 })));
  const jobs = workspace.data;
  const free = crews.filter(
    (crew) => !jobs.some((j) => j.crew === crew && j.phase > 0 && j.phase < 3)
  );
  const next = free.includes(choice) ? choice : free[0];
  const job = jobs[focus],
    call = calls[focus];
  const queued = jobs.findIndex((j) => j.phase === 0);
  const completed = jobs.filter((j) => j.phase === 3).length;
  const eta = (crew: string, i: number) => calls[i].minutes + crews.indexOf(crew) * 3;
  const assignment = useRef<HTMLDivElement>(null);
  function focusJob(i: number) {
    assignment.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    setFocus(i);
    setChoice("");
  }
  function advance(phase: number) {
    const crew = phase === 0 ? "" : phase === 1 ? next : job.crew;
    workspace.commit(
      jobs.map((prev, i) => (i === focus ? { phase, crew } : prev)),
      `${call.site} · ${crew || "Assignment cancelled"} · ${phases[phase]}`
    );
    setChoice("");
  }
  return (
    <>
      <Brand name="Relay" icon={<RadioTower />} label="Field services">
        <small>Central district · Day shift</small>
      </Brand>
      <div className={s.heading}>
        <h1>Dispatch board</h1>
        <Metrics
          values={[
            ["Active jobs", jobs.filter((j) => j.phase === 1 || j.phase === 2).length],
            ["Crews available", free.length],
            ["Completed", completed + " / " + calls.length]
          ]}
        />
      </div>
      <WorkBar
        workspace={workspace}
        title={
          queued < 0
            ? completed === calls.length
              ? "Day shift cleared"
              : "All calls assigned"
            : `Next priority · ${calls[queued].site}`
        }
        detail={
          queued < 0
            ? `${completed} of ${calls.length} work orders complete`
            : `${calls[queued].task} · Respond by ${calls[queued].deadline} · ${jobs.filter((j) => !j.phase).length} unassigned`
        }
        report="relay-work-orders"
        rows={[
          ["Site", "Address", "Work", "Priority", "Respond by", "Crew", "Status"],
          ...calls.map((c, i) => [
            c.site,
            c.address,
            c.task,
            c.priority,
            c.deadline,
            jobs[i].crew,
            phases[jobs[i].phase]
          ])
        ]}
      >
        {queued >= 0 && queued !== focus && (
          <button className={s.action} onClick={() => focusJob(queued)}>
            Locate next call
          </button>
        )}
      </WorkBar>
      <div className={s.split}>
        <div className={c.map} role="group" aria-label="Service area map">
          <Streets route={job.phase >= 2 ? "" : call.route} />
          <span>West End</span>
          <span>Midtown</span>
          <span>Harbour</span>
          <Compass className={c.compass} />
          <div className={c.base}>
            <Truck size={18} /> Depot
          </div>
          {calls.map((item, i) => (
            <button
              key={item.site}
              style={{ left: item.x + "%", top: item.y + "%" }}
              className={c.pin}
              data-phase={jobs[i].phase}
              aria-pressed={focus === i}
              onClick={() => focusJob(i)}
              aria-label={`Locate ${item.site}`}
            >
              {i + 1}
            </button>
          ))}
          <div className={c.mapLabel}>
            <Navigation size={16} />{" "}
            {job.phase < 2
              ? "Depot to " + call.site + " · " + eta(job.crew || next, focus) + " min"
              : call.site + " · " + phases[job.phase]}
          </div>
        </div>
        <section className={`${s.panel} ${c.dispatch}`}>
          <h2>Work orders</h2>
          {calls.map((item, i) => (
            <button
              className={c.call}
              key={item.site}
              aria-pressed={focus === i}
              onClick={() => focusJob(i)}
            >
              <span>{i + 1}</span>
              <b>
                {item.site}
                <small>{item.task}</small>
              </b>
              <em>{jobs[i].phase ? phases[jobs[i].phase] : item.priority}</em>
            </button>
          ))}
          <div ref={assignment} className={c.assignment}>
            <small>
              {call.address} · {call.priority} · By {call.deadline}
            </small>
            {job.phase === 0 && (
              <label className={w.field}>
                Available crew
                <select value={next} onChange={(e) => setChoice(e.target.value)}>
                  {free.map((id) => (
                    <option key={id} value={id}>
                      {id} · {leads[crews.indexOf(id)]} · {eta(id, focus)} min
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div role="status">
              {job.phase > 0 && (
                <strong>
                  <Check size={16} />
                  {job.crew} {phases[job.phase].toLowerCase()}
                </strong>
              )}
            </div>
            {job.phase < 3 && (
              <button className={s.action} onClick={() => advance(job.phase + 1)}>
                <Navigation size={16} />
                {job.phase === 0
                  ? "Dispatch " + next
                  : job.phase === 1
                    ? "Mark on site"
                    : "Complete job"}
              </button>
            )}
            {job.phase === 1 && (
              <button className={w.subtle} onClick={() => advance(0)}>
                Recall crew
              </button>
            )}
          </div>
        </section>
      </div>
      <section className={s.panel + " " + c.roster}>
        <h2>Crew roster</h2>
        <div>
          {crews.map((id, i) => {
            const index = jobs.findIndex((j) => j.crew === id && j.phase !== 3);
            return (
              <div key={id}>
                <small>
                  {id} · {leads[i]}
                </small>
                {index < 0 ? (
                  <b>Available</b>
                ) : (
                  <button className={w.record} onClick={() => focusJob(index)}>
                    {calls[index].site} · {phases[jobs[index].phase]}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

const inventory = [
  ["Cable ties", 81],
  ["Hinges", 42],
  ["Clamps", 26],
  ["Wire clips", 73],
  ["Brackets", 36],
  ["Fasteners", 8],
  ["Washers", 57],
  ["Wing nuts", 46],
  ["Anchors", 90],
  ["Bolts", 68],
  ["Gaskets", 13],
  ["Hex keys", 38],
  ["Sanding discs", 15],
  ["Drill bits", 53],
  ["Reducers", 49],
  ["Sockets", 79]
] as const;
const bin = (i: number) => `${"ABCD"[Math.floor(i / 4)]}0${(i % 4) + 1}`;
const unitCosts = [2, 7, 13, 4, 15, 6, 1, 3, 11, 4, 9, 6, 12, 25, 18, 22];
const vendors = ["North Supply", "Forge Hardware", "Westline", "Summit Tools"];
const dollars = (n: number) => "$" + n.toLocaleString("en-CA");
export function Depot() {
  const [selected, setSelected] = useState(5);
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [movement, setMovement] = useState(false);
  const workspace = useWorkspace(
    inventory.map(([name, n], i) => ({
      name,
      qty: Number(n),
      cost: unitCosts[i],
      vendor: vendors[Math.floor(i / 4)],
      ordered: 0
    }))
  );
  const stock = workspace.data.map((item) => item.qty);
  const item = workspace.data[selected],
    qty = item.qty;
  const shipment = Math.min(item.ordered || 24, 100 - qty);
  const low = stock.map((_, i) => i).filter((i) => stock[i] < 20);
  const need = low.filter((i) => !workspace.data[i].ordered);
  const value = workspace.data.reduce((v, item) => v + item.cost * item.qty, 0);
  const shown = workspace.data
    .map((it, i) => ({ ...it, i }))
    .filter(
      (it) =>
        (!lowOnly || it.qty < 20) &&
        [it.name, it.vendor, bin(it.i)]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase())
    );
  function adjust(amount: number) {
    const next = {
      ...item,
      qty: qty + amount,
      ordered: Math.max(0, item.ordered - Math.max(amount, 0))
    };
    if (!Number.isInteger(amount) || !amount || next.qty > 100 || next.qty < 0) return;
    workspace.commit(
      workspace.data.map((it, i) => (i === selected ? next : it)),
      `${bin(selected)} · ${item.name} · ${amount > 0 ? "Received" : "Issued"} ${Math.abs(amount)} · ${next.qty} on hand`
    );
    setMovement(false);
  }
  function replenish() {
    workspace.commit(
      workspace.data.map((it, i) =>
        need.includes(i) ? { ...it, ordered: 60 - it.qty } : it
      ),
      `Reorder to 60 units · ${need.map(bin).join(", ")}`
    );
  }
  return (
    <>
      <Brand name="Depot" icon={<Boxes />} label="Warehouse 01">
        <small>Hardware / Zone A</small>
      </Brand>
      <div className={s.heading}>
        <h1>Stock control</h1>
        <Metrics
          values={[
            ["Total units", stock.reduce((a, b) => a + b, 0)],
            ["Storage bins", stock.length],
            ["Below minimum", stock.filter((v) => v < 20).length]
          ]}
        />
      </div>
      <WorkBar
        workspace={workspace}
        title={dollars(value) + " stock value"}
        detail={`CAD · ${need.length} bins need replenishment · ${workspace.data.reduce((n, it) => n + it.ordered, 0)} units on order`}
        report="depot-inventory"
        rows={[
          ["Bin", "Product", "Supplier", "Units", "Unit CAD", "Value CAD", "On order"],
          ...shown.map((it) => [
            bin(it.i),
            it.name,
            it.vendor,
            it.qty,
            it.cost,
            it.cost * it.qty,
            it.ordered
          ])
        ]}
      >
        {need.length > 0 && (
          <button className={s.action} onClick={replenish}>
            Reorder low stock ·{" "}
            {dollars(need.reduce((n, i) => n + (60 - stock[i]) * unitCosts[i], 0))}
          </button>
        )}
      </WorkBar>
      <div className={s.split}>
        <section className={s.panel}>
          <div className={c.key}>
            <h2>Bin map</h2>
            <small>Low · under 20</small>
            <small>In stock</small>
          </div>
          <div className={c.floor}>
            {stock.map((value, i) => (
              <button
                key={i}
                data-low={value < 20}
                aria-pressed={i === selected}
                onClick={() => setSelected(i)}
                aria-label={`Bin ${bin(i)}, ${inventory[i][0]}, ${value} units`}
              >
                {bin(i)}
                <strong>{value}</strong>
                <span>
                  <i style={{ width: value + "%" }} />
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className={c.bin}>
          <div className={c.key}>
            BIN {bin(selected)}
            <span>{qty < 20 ? "Low stock" : "In stock"}</span>
          </div>
          <svg viewBox="0 0 240 150" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => {
              const x = i % 3,
                y = Math.floor(i / 3);
              return (
                <g
                  key={i}
                  transform={`translate(${120 + (x - y) * 37} ${4 + (x + y) * 19})`}
                  opacity={i < Math.ceil(qty * 0.09) ? 1 : 0.2}
                >
                  <path fill="#bcffce" d="M0 0L34 17 0 34 -34 17Z" />
                  <path fill="#57ce95" d="M-34 17L0 34V66L-34 49Z" />
                  <path fill="#2a9b70" d="M34 17L0 34V66L34 49Z" />
                  <path stroke="#0e6042" strokeWidth="5" d="M-27 32L-13 39" />
                </g>
              );
            })}
          </svg>
          <h2>{inventory[selected][0]}</h2>
          <p role="status">
            {qty} of 100 units · Minimum 20
            {item.ordered > 0 ? " · " + item.ordered + " on order" : ""}
          </p>
          {shipment ? (
            <button className={s.action} onClick={() => adjust(shipment)}>
              <PackagePlus size={18} /> Receive {shipment} units
            </button>
          ) : (
            <p>Bin at capacity</p>
          )}

          <button className={w.subtle} onClick={() => setMovement(true)}>
            Receive or issue units
          </button>
        </section>
      </div>
      <section className={s.panel + " " + c.roster}>
        <h2>Stock ledger · {shown.length} bins</h2>
        <div className={w.actions}>
          <Search label="Find item, supplier or bin" value={query} onChange={setQuery} />
          <button
            className={lowOnly ? s.action : w.subtle}
            aria-pressed={lowOnly}
            onClick={() => setLowOnly(!lowOnly)}
          >
            Below minimum · {low.length}
          </button>
        </div>
        {!shown.length && <p>No matching bins.</p>}
        {shown.map((it) => (
          <div className={w.line} key={it.i}>
            <div>
              <b>
                {bin(it.i)} · {it.name}
              </b>
              <small>
                {it.vendor} · {dollars(it.cost)} per unit
              </small>
            </div>
            <span className={w.badge}>
              {it.qty} on hand{it.ordered > 0 ? " · " + it.ordered + " incoming" : ""}
            </span>
            <strong>{dollars(it.qty * it.cost)}</strong>
            <button
              className={w.subtle}
              aria-label={"Adjust " + it.name}
              onClick={() => {
                setSelected(it.i);
                setMovement(true);
              }}
            >
              Adjust
            </button>
          </div>
        ))}
      </section>
      {movement && (
        <Sheet
          title={bin(selected) + " · " + item.name}
          onDismiss={() => setMovement(false)}
        >
          <p>
            {item.vendor} · {dollars(item.cost)} per unit · {item.qty} on hand ·{" "}
            {item.ordered} incoming
          </p>
          <StockMovement qty={qty} adjust={adjust} />
        </Sheet>
      )}
    </>
  );
}

function StockMovement({ qty, adjust }: { qty: number; adjust: (n: number) => void }) {
  const [receive, setReceive] = useState(qty < 100);
  const limit = receive ? 100 - qty : qty;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        adjust(Number(new FormData(e.currentTarget).get("units")) * (receive ? 1 : -1));
      }}
    >
      <label>
        Movement
        <select
          value={receive ? "in" : "out"}
          onChange={(e) => setReceive(e.target.value === "in")}
        >
          <option value="in" disabled={qty === 100}>
            Receive stock
          </option>
          <option value="out" disabled={qty === 0}>
            Issue stock
          </option>
        </select>
      </label>
      <label>
        Units (max {limit})
        <input
          required
          name="units"
          type="number"
          inputMode="numeric"
          min={1}
          max={limit}
          defaultValue={1}
        />
      </label>
      <button className={s.action}>Record movement</button>
    </form>
  );
}

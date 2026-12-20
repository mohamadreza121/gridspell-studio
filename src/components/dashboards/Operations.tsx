import { WorkBar, Sheet, Search, useWorkspace } from "./Workspace";
import w from "./Workspace.module.css";
import { useRef, useState } from "react";
import {
  Boxes,
  FastForward,
  ClipboardList,
  Check,
  Compass,
  Navigation,
  PackagePlus,
  RadioTower,
  Truck
} from "lucide-react";
import { Brand, Metrics, Switcher } from "./Controls";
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

function Streets({ route, progress }: { route: string; progress: number | null }) {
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
      {progress !== null && (
        <>
          <path
            d={route}
            pathLength={100}
            stroke="#7ceaba"
            strokeWidth="9"
            fill="none"
            strokeDasharray={progress + " 101"}
          />
          <path
            d={route}
            pathLength={100}
            stroke="white"
            strokeWidth="19"
            strokeLinecap="round"
            fill="none"
            strokeDasharray="0 101"
            strokeDashoffset={-progress}
          />
        </>
      )}
    </svg>
  );
}

const phases = ["Queued", "En route", "On site", "Complete"];
const leads = ["M. Chen", "L. Patel", "A. Santos", "S. Walker"];
const clock = (minute: number) =>
  String(Math.floor(minute / 60)).padStart(2, "0") +
  ":" +
  String(minute % 60).padStart(2, "0");
const deadlines = calls.map((call) => {
  const [h, m] = call.deadline.split(":").map(Number);
  return h * 60 + m;
});
export function Relay() {
  const [focus, setFocus] = useState(0);
  const [choice, setChoice] = useState("");
  const workspace = useWorkspace({
    now: 550,
    jobs: calls.map(() => ({ crew: "", phase: 0, arrival: 0, start: 0 }))
  });
  const { jobs, now } = workspace.data;
  const free = crews.filter(
    (crew) => !jobs.some((j) => j.crew === crew && j.phase > 0 && j.phase < 3)
  );
  const next = free.includes(choice) ? choice : free[0];
  const job = jobs[focus],
    call = calls[focus];
  const queued = jobs.findIndex((j) => j.phase === 0);
  const completed = jobs.filter((j) => j.phase === 3).length;
  const eta = (crew: string, i: number) => calls[i].minutes + crews.indexOf(crew) * 3;
  function advanceClock() {
    const time = now + 10;
    const arrived = jobs.filter((j) => j.phase === 1 && j.arrival <= time);
    workspace.commit(
      {
        now: time,
        jobs: jobs.map((j) => (arrived.includes(j) ? { ...j, phase: 2 } : j))
      },
      clock(time) +
        " · " +
        (arrived.length
          ? arrived.map((j) => j.crew + " on site").join(", ")
          : "Shift advanced by 10 min")
    );
  }
  function arrival(i: number) {
    return jobs[i].phase ? jobs[i].arrival : now + eta(i === focus ? next : free[0], i);
  }
  const delayed = jobs.filter((_, i) => arrival(i) > deadlines[i]).length;
  const assignment = useRef<HTMLDivElement>(null);
  function focusJob(i: number) {
    assignment.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    setFocus(i);
    setChoice("");
  }
  function advance(phase: number) {
    const crew = phase === 0 ? "" : phase === 1 ? next : job.crew;
    workspace.commit(
      {
        now,
        jobs: jobs.map((prev, i) =>
          i === focus
            ? {
                phase,
                crew,
                start: phase === 1 ? now : prev.start,
                arrival:
                  phase === 1 ? now + eta(crew, i) : phase === 2 ? now : prev.arrival
              }
            : prev
        )
      },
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
          [
            "Site",
            "Address",
            "Work",
            "Priority",
            "Respond by",
            "Crew",
            "Status",
            "Arrival or ETA",
            "Deadline"
          ],
          ...calls.map((c, i) => [
            c.site,
            c.address,
            c.task,
            c.priority,
            c.deadline,
            jobs[i].crew,
            phases[jobs[i].phase],
            clock(arrival(i)),
            arrival(i) > deadlines[i] ? "Late" : "On time"
          ])
        ]}
      >
        <button className={w.subtle} disabled={now >= 17 * 60} onClick={advanceClock}>
          <FastForward size={15} /> Advance 10 min
        </button>
        {queued >= 0 && queued !== focus && (
          <button className={s.action} onClick={() => focusJob(queued)}>
            Locate next call
          </button>
        )}
      </WorkBar>
      <div className={s.split}>
        <div className={c.map} role="group" aria-label="Service area map">
          <Streets
            route={job.phase >= 2 ? "" : call.route}
            progress={
              job.phase === 1
                ? (100 * (now - job.start)) / (job.arrival - job.start)
                : null
            }
          />
          <div className={c.clock}>
            <b>{clock(now)}</b> · {delayed ? delayed + " late or at risk" : "All on time"}
          </div>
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
              {jobs[i].phase === 3 ? <Check size={17} /> : i + 1}
            </button>
          ))}
          <div className={c.mapLabel}>
            <Navigation size={16} />{" "}
            {job.phase < 2
              ? (job.phase ? job.crew : "Depot") +
                " to " +
                call.site +
                " · " +
                (arrival(focus) - now) +
                " min"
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
                <small>
                  {item.task} · {clock(arrival(i))}
                </small>
              </b>
              <em data-late={arrival(i) > deadlines[i]}>
                {jobs[i].phase ? phases[jobs[i].phase] : item.priority}
                {arrival(i) > deadlines[i] && (
                  <>
                    <br />
                    {jobs[i].phase >= 2 ? "Late" : "At risk"}
                  </>
                )}
              </em>
            </button>
          ))}
          <div ref={assignment} className={c.assignment}>
            <small>
              {call.address} · {call.priority} · By {call.deadline}
            </small>
            <div className={c.eta} data-late={arrival(focus) > deadlines[focus]}>
              {job.phase >= 2 ? "Arrived" : "ETA"} {clock(arrival(focus))} ·{" "}
              {Math.abs(deadlines[focus] - arrival(focus))} min{" "}
              {arrival(focus) > deadlines[focus] ? "late" : "to spare"}
            </div>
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
const dailyUse = [4, 3, 5, 2, 6, 4, 5, 2, 7, 5, 4, 2, 6, 4, 3, 5];
export function Depot() {
  const [mode, setMode] = useState(0);
  const [plan, setPlan] = useState(false);
  const [horizon, setHorizon] = useState(10);
  const [supplier, setSupplier] = useState("All suppliers");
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
  const proposed = workspace.data
    .map((it, i) => ({
      ...it,
      i,
      units: Math.max(0, Math.min(100, horizon * dailyUse[i]) - it.qty - it.ordered)
    }))
    .filter(
      (it) => it.units > 0 && (supplier === "All suppliers" || supplier === it.vendor)
    );
  const purchaseCost = proposed.reduce((n, it) => n + it.units * it.cost, 0);
  function purchase() {
    const next = [...workspace.data];
    for (const { i, units } of proposed)
      next[i] = { ...next[i], ordered: next[i].ordered + units };
    workspace.commit(
      next,
      `Ordered ${horizon} days of cover · ${supplier} · ${dollars(purchaseCost)}`
    );
    setPlan(false);
  }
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
        <button className={w.subtle} onClick={() => setPlan(true)}>
          <ClipboardList size={16} /> Plan purchase
        </button>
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
          <div className={c.mode}>
            <Switcher
              label="Bin metric"
              options={["Units", "Days left", "Value"]}
              current={mode}
              onSelect={setMode}
            />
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
                <strong>
                  {mode === 0
                    ? value
                    : mode === 1
                      ? Math.floor(value / dailyUse[i]) + "d"
                      : dollars(value * unitCosts[i])}
                </strong>
                <span>
                  <i
                    style={{
                      width:
                        (mode === 0
                          ? value
                          : mode === 1
                            ? Math.min(100, (value / dailyUse[i] / 30) * 100)
                            : (value * unitCosts[i]) / 25) + "%"
                    }}
                  />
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
          <p>
            {Math.floor(qty / dailyUse[selected])} full days left at {dailyUse[selected]}
            /day · {dollars(qty * item.cost)}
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
      {plan && (
        <Sheet title="Plan a purchase" onDismiss={() => setPlan(false)}>
          <p>
            Cover estimated daily use after stock on hand and incoming orders. Each bin
            holds up to 100 units.
          </p>
          <label>
            Supplier
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)}>
              {["All suppliers", ...vendors].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Days of supply · {horizon}
            <input
              type="range"
              aria-label="Days of supply"
              min={3}
              max={14}
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
            />
          </label>
          <button className={s.action} disabled={!proposed.length} onClick={purchase}>
            {proposed.length
              ? "Order " + proposed.length + " items · " + dollars(purchaseCost)
              : "Already covered"}
          </button>
          <div>
            {proposed.map((it) => (
              <div className={w.line} key={it.i}>
                <b>
                  {it.name} × {it.units}
                </b>
                <b>{dollars(it.units * it.cost)}</b>
                <small>
                  {it.vendor} · {dailyUse[it.i]}/day · {it.qty} available · {it.ordered}{" "}
                  incoming
                </small>
              </div>
            ))}
          </div>
        </Sheet>
      )}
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

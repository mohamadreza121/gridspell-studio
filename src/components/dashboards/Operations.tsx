import { useState } from "react";
import { Boxes, Check, Compass, Navigation, PackagePlus, RadioTower, Truck } from "lucide-react";
import { Brand, Metrics } from "./Controls";
import s from "./Demo.module.css";
import c from "./Operations.module.css";

const calls = [
  {
    site: "Kingston Works",
    task: "Power outage",
    priority: "Urgent",
    x: 69,
    y: 25,
    route: "M320 330 L425 300 404 214 551 125"
  },
  {
    site: "Willow Court",
    task: "Elevator repair",
    priority: "High",
    x: 21,
    y: 36,
    route: "M320 330 L224 353 168 180"
  },
  {
    site: "Harbour Lofts",
    task: "Heating service",
    priority: "Normal",
    x: 79,
    y: 74,
    route: "M320 330 L425 300 458 420 632 370"
  },
  {
    site: "Central Market",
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
    <svg className={c.streets} aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="none">
      <defs>
        <pattern
          id="blocks"
          width="140"
          height="92"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-16)"
        >
          <path d="M0 0H140V92H0Z M70 0V92" fill="#242931" stroke="#434852" strokeWidth="3" />
          <path d="M0 25H70 M0 45H140 M70 69H140 M36 0V92 M112 0V45" stroke="#333944" strokeWidth="2" />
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
      <path fill="none" stroke="#717074" strokeWidth="10" d="M-5 283Q174 216 300 259T537 267T815 90" />
      <path fill="none" stroke="#292d35" strokeWidth="5" d="M-5 283Q174 216 300 259T537 267T815 90" />
      <path fill="none" stroke="#ff763b" strokeWidth="7" strokeLinejoin="round" d={route} />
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

export function Relay() {
  const [focus, setFocus] = useState(0);
  const [assigned, setAssigned] = useState<Record<number, string>>({});
  const next = crews[Object.keys(assigned).length];
  const call = calls[focus];
  return (
    <>
      <Brand name="Relay" icon={<RadioTower />} label="Field services">
        <small>Central district · Day shift</small>
      </Brand>
      <div className={s.heading}>
        <h1>Dispatch board</h1>
        <Metrics
          values={[
            ["Work orders", calls.length],
            ["Crews available", crews.length - Object.keys(assigned).length],
            ["En route", Object.keys(assigned).length]
          ]}
        />
      </div>
      <div className={s.split}>
        <div className={c.map} role="group" aria-label="Service area map">
          <Streets route={call.route} />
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
              aria-pressed={focus === i}
              onClick={() => setFocus(i)}
              aria-label={`Locate ${item.site}`}
            >
              {i + 1}
            </button>
          ))}
          <div className={c.mapLabel}>
            <Navigation size={16} /> Depot to {call.site}
          </div>
        </div>
        <section className={`${s.panel} ${c.dispatch}`}>
          <h2>Work orders</h2>
          {calls.map((item, i) => (
            <button
              className={c.call}
              key={item.site}
              aria-pressed={focus === i}
              onClick={() => setFocus(i)}
            >
              <span>{i + 1}</span>
              <b>
                {item.site}
                <small>{item.task}</small>
              </b>
              <em>{assigned[i] || item.priority}</em>
            </button>
          ))}
          <div className={c.assignment} role="status">
            <small>
              {call.site} · {call.priority}
            </small>
            {assigned[focus] ? (
              <strong>
                <Check size={18} /> {assigned[focus]} en route
              </strong>
            ) : (
              <button className={s.action} onClick={() => setAssigned({ ...assigned, [focus]: next })}>
                <Navigation size={16} /> Dispatch {next}
              </button>
            )}
          </div>
        </section>
      </div>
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
export function Depot() {
  const [selected, setSelected] = useState(5);
  const [stock, setStock] = useState<number[]>(inventory.map((item) => item[1]));
  const qty = stock[selected];
  const shipment = Math.min(24, 100 - qty);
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
          <p role="status">{qty} of 100 units · Minimum 20</p>
          {shipment ? (
            <button
              className={s.action}
              onClick={() => setStock(stock.map((v, i) => (i === selected ? v + shipment : v)))}
            >
              <PackagePlus size={18} /> Receive {shipment} units
            </button>
          ) : (
            <p>Bin at capacity</p>
          )}
        </section>
      </div>
    </>
  );
}

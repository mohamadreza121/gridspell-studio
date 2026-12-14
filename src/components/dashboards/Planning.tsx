import { useState } from "react";
import { CalendarDays, Check, Flower2, Layers, Plus } from "lucide-react";
import { Brand, Metrics, Switcher } from "./Controls";
import s from "./Demo.module.css";
import c from "./Planning.module.css";

const weekdays = ["Mon 09", "Tue 10", "Wed 11", "Thu 12", "Fri 13"];
const team = ["Clara Bell", "Sofia Park", "Elise Roy"];
const services = ["Styling", "Colour", "Cut"];
const times = ["09:00", "10:00", "11:00", "12:00", "13:00"];
const clients = [
  "Nora S.",
  "Leah P.",
  "Ada V.",
  "Zoë C.",
  "Mira K.",
  "Ivy N.",
  "Rose H.",
  "June B.",
  "Ava T.",
  "Gia L.",
  "Ali F."
];
const slots = [0, 1, null, null, 2, 3, 4, null, 5, 6, 7, null, 8, 9, 10];

export function Maison() {
  const [day, setDay] = useState(0);
  const [booked, setBooked] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const free =
    slots.filter((v) => v === null).length - booked.filter((id) => id.startsWith(day + "-")).length;
  return (
    <div className={c.maison}>
      <Brand icon={<Flower2 />} name="Maison" label="Studio calendar">
        <small>Yorkville · November 2026</small>
      </Brand>
      <div className={s.heading}>
        <h1>Appointments</h1>
        <Switcher
          label="Appointment day"
          options={weekdays}
          current={day}
          onSelect={(i) => {
            setDay(i);
            setMessage("");
          }}
        />
      </div>
      <div className={c.summary}>
        <CalendarDays size={20} />
        <strong>{weekdays[day]} Nov</strong>
        <span>{slots.length - free} booked</span>
        <span>{free} open</span>
        <p role="status">{message || "Choose an opening to add a one-hour session."}</p>
      </div>
      <section className={c.calendar} aria-label="Studio schedule">
        <div className={c.times}>
          <small>Time</small>
          {times.map((t) => (
            <small key={t}>{t}</small>
          ))}
        </div>
        {team.map((name, member) => (
          <div key={name} className={c.specialist}>
            <h2>
              <i>{name[0]}</i>
              {name}
            </h2>
            {times.map((time, i) => {
              const slot = slots[(i * team.length + member + 2 * day) % slots.length];
              const key = day + "-" + time + "-" + member;
              const added = booked.includes(key);
              return slot !== null || added ? (
                <div key={key} className={c.session}>
                  <strong>{added ? "New guest" : clients[(Number(slot) + day) % clients.length]}</strong>
                  <span>{services[member]}</span>
                </div>
              ) : (
                <button
                  key={key}
                  aria-label={`Book ${name} at ${time}`}
                  onClick={() => {
                    setBooked([...booked, key]);
                    setMessage(`${services[member]} booked with ${name} at ${time}.`);
                  }}
                >
                  <Plus size={14} /> Book
                </button>
              );
            })}
          </div>
        ))}
      </section>
    </div>
  );
}

const schedule = [
  {
    team: "Brand",
    title: "Art direction",
    from: 1,
    to: 4,
    color: "#bcacff",
    tasks: ["Lock palette", "Approve typography", "Export logo kit"]
  },
  {
    team: "Design",
    title: "Product pages",
    from: 3,
    to: 7,
    color: "#d4fe54",
    tasks: ["Check mobile layout", "Review prototype", "Hand off designs"]
  },
  {
    team: "Studio",
    title: "Photography",
    from: 5,
    to: 8,
    color: "#ffae84",
    tasks: ["Confirm shot list", "Retouch stills", "Upload collection"]
  },
  {
    team: "Engineering",
    title: "Store build",
    from: 7,
    to: 12,
    color: "#75dafb",
    tasks: ["Import products", "Connect checkout", "Test shipping"]
  },
  {
    team: "Marketing",
    title: "Launch",
    from: 11,
    to: 14,
    color: "#ffa9dd",
    tasks: ["Schedule email", "Publish store", "Review traffic"]
  }
];
const days = Array.from({ length: 14 }, (_, i) => i + 1);

export function Phase() {
  const [focus, setFocus] = useState(1);
  const [done, setDone] = useState([
    "Lock palette",
    "Approve typography",
    "Export logo kit",
    "Check mobile layout",
    "Confirm shot list"
  ]);
  const current = schedule[focus];
  const total = schedule.flatMap((item) => item.tasks).length;
  return (
    <>
      <Brand icon={<Layers />} name="Phase" label="Delivery timeline">
        <small>01 – 14 June 2026</small>
      </Brand>
      <div className={s.heading}>
        <h1>Summer launch</h1>
        <Metrics
          values={[
            ["Teams", schedule.length],
            ["Tasks", `${done.length} / ${total}`],
            ["Complete", Math.round((100 * done.length) / total) + "%"]
          ]}
        />
      </div>
      <section aria-label="Team schedule" className={c.gantt}>
        <div>
          <strong>June</strong>
          {days.map((day) => (
            <small key={day}>{day}</small>
          ))}
        </div>
        {schedule.map((item, i) => (
          <button
            onClick={() => setFocus(i)}
            key={item.team}
            aria-pressed={focus === i}
            aria-label={`${item.team} · ${item.title}, June ${item.from} to ${item.to}`}
          >
            <strong>
              <i style={{ background: item.color }} />
              {item.team}
            </strong>
            <span style={{ gridColumn: `${item.from + 1} / ${item.to + 2}`, background: item.color }}>
              <b>{item.title}</b>
              <span>
                {item.tasks.filter((t) => done.includes(t)).length}/{item.tasks.length}
              </span>
            </span>
          </button>
        ))}
      </section>
      <section className={c.checklist}>
        <div>
          <small>
            {current.team} · Due June {current.to}
          </small>
          <h2>{current.title}</h2>
        </div>
        {current.tasks.map((task) => (
          <label key={task}>
            <input
              type="checkbox"
              checked={done.includes(task)}
              onChange={(e) => setDone(e.target.checked ? [...done, task] : done.filter((t) => t !== task))}
            />
            <span>
              <Check size={15} />
            </span>
            {task}
          </label>
        ))}
      </section>
    </>
  );
}

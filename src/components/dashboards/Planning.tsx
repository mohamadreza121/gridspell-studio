import { useRef, useState } from "react";
import { WorkBar, Sheet, useWorkspace } from "./Workspace";
import w from "./Workspace.module.css";
import { CalendarDays, Flower2, Layers, Plus } from "lucide-react";
import { Brand, Metrics } from "./Controls";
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

const fees = [85, 145, 65];
const calendar = weekdays.flatMap((day, d) =>
  times.flatMap((time, t) =>
    team.map((name, m) => {
      const index = slots[(t * team.length + m + 2 * d) % slots.length];
      return {
        day: d,
        time,
        member: m,
        label: `${day} · ${time} · ${name}`,
        guest: index === null ? "" : clients[(index + d) % clients.length],
        paid: false
      };
    })
  )
);
const waiting = ["Emma D.", "Noor B.", "Alex P."];
export function Maison() {
  const [day, setDay] = useState(0);
  const workspace = useWorkspace({ calendar, waiting });
  const { calendar: book, waiting: list } = workspace.data;
  const [edit, setEdit] = useState<number | null>(null);
  const [balances, setBalances] = useState(false);
  const [selectedGuest, setGuest] = useState("");
  const guest = list.includes(selectedGuest) ? selectedGuest : list[0];
  const appointments = book.filter((slot) => slot.day === day);
  const free = appointments.filter((slot) => !slot.guest).length;
  const current = edit === null ? null : book[edit];
  function totals(group: typeof book) {
    const visits = group.filter((slot) => slot.guest);
    const booked = visits.reduce((n, v) => n + fees[v.member], 0);
    const collected = visits.reduce((n, v) => n + (v.paid ? fees[v.member] : 0), 0);
    return { booked, collected, due: booked - collected, count: visits.length };
  }
  const week = totals(book);
  const { booked: revenue, collected: paid } = totals(appointments);
  const outstanding = appointments.filter((slot) => slot.guest && !slot.paid);
  function reserve(index: number, name: string) {
    const slot = book[index];
    if (slot.guest) return;
    workspace.commit(
      {
        calendar: book.map((v, i) => (i === index ? { ...v, guest: name } : v)),
        waiting: list.filter((v) => v !== name)
      },
      `${name} · ${services[slot.member]} booked with ${team[slot.member]} at ${slot.time} · ${weekdays[slot.day]}`
    );
  }
  function update(index: number, destination: number, name: string, paid: boolean) {
    const slot = book[index],
      target = book[destination];
    if (destination !== index && target.guest) return;
    const next = book.map((v, i) =>
      i === destination
        ? { ...v, guest: name, paid }
        : i === index
          ? { ...v, guest: "", paid: false }
          : v
    );
    const action = !name
      ? "Cancelled"
      : paid
        ? "Paid $" + fees[slot.member]
        : destination !== index
          ? "Rescheduled"
          : "Updated";
    workspace.commit(
      { calendar: next, waiting: list },
      `${action} · ${name || slot.guest} · ${target.label}`
    );
    setEdit(null);
    setDay(target.day);
  }
  return (
    <div className={c.maison}>
      <Brand icon={<Flower2 />} name="Maison" label="Studio calendar">
        <small>Yorkville · November 2026</small>
      </Brand>
      <div className={s.heading}>
        <h1>Appointments</h1>
        <button className={w.subtle} onClick={() => setBalances(true)}>
          Review balances · ${week.due} this week
        </button>
      </div>
      <div className={c.week} role="group" aria-label="Appointment day">
        {weekdays.map((label, d) => {
          const stats = totals(book.filter((v) => v.day === d));
          return (
            <button
              key={d}
              aria-label={label}
              aria-pressed={day === d}
              onClick={() => setDay(d)}
            >
              <b>{label}</b>
              <span>${stats.booked}</span>
              <i>
                <i style={{ width: (100 * stats.count) / slots.length + "%" }} />
              </i>
              <span>
                {stats.count}/{slots.length} <span>booked</span>
              </span>
            </button>
          );
        })}
      </div>
      <WorkBar
        workspace={workspace}
        title={`$${revenue} booked · $${paid} collected`}
        detail={`${Math.round((1 - free / slots.length) * 100)}% occupied · ${list.length} guests on the waitlist`}
        report={"maison-nov-" + (day + 9)}
        rows={[
          ["Day", "Time", "Specialist", "Client", "Service", "CAD", "Status"],
          ...appointments.map((slot) => [
            weekdays[day],
            slot.time,
            team[slot.member],
            slot.guest,
            services[slot.member],
            slot.guest ? fees[slot.member] : 0,
            !slot.guest ? "Open" : slot.paid ? "Paid" : "Booked"
          ])
        ]}
      >
        {!!free && guest && (
          <>
            <label className={w.field}>
              <select
                aria-label="Waiting guest"
                value={guest}
                onChange={(e) => setGuest(e.target.value)}
              >
                {list.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <button
              className={s.action}
              onClick={() =>
                reserve(
                  book.findIndex((v) => v.day === day && !v.guest),
                  guest
                )
              }
            >
              Fill first opening
            </button>
          </>
        )}
      </WorkBar>
      {balances && (
        <Sheet title="Weekly balances" onDismiss={() => setBalances(false)}>
          <p>
            ${week.booked} booked · ${week.collected} collected · ${week.due} outstanding
          </p>
          <div className={c.balances}>
            {weekdays.map((label, d) => {
              const stats = totals(book.filter((v) => v.day === d));
              return (
                <button key={label} aria-pressed={day === d} onClick={() => setDay(d)}>
                  <b>{label}</b>
                  <span>${stats.due}</span>
                </button>
              );
            })}
          </div>
          <h2>
            {weekdays[day]} · {outstanding.length} unpaid visits
          </h2>
          <div>
            {outstanding.map((v) => (
              <div className={w.line} key={v.label}>
                <b>{v.guest}</b>
                <button
                  className={w.subtle}
                  onClick={() => {
                    setBalances(false);
                    setEdit(book.indexOf(v));
                  }}
                >
                  Review ${fees[v.member]}
                </button>
                <small>
                  {v.time} · {team[v.member]} · {services[v.member]}
                </small>
              </div>
            ))}
            {!outstanding.length && <p>All booked visits for this day are paid.</p>}
          </div>
        </Sheet>
      )}
      <div className={c.summary}>
        <CalendarDays size={20} />
        <strong>{weekdays[day]} Nov</strong>
        <span>{slots.length - free} booked</span>
        <span>{free} open</span>
        <p role="status">
          {workspace.log.at(-1) ??
            "Book a slot or select a guest to move a visit or take payment."}
        </p>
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
              <span>
                {name}
                <small className={c.performance}>
                  ${totals(appointments.filter((v) => v.member === member)).booked} booked
                </small>
              </span>
            </h2>
            {times.map((time, i) => {
              const index = day * slots.length + i * team.length + member;
              const slot = book[index];
              return slot.guest ? (
                <button
                  key={time}
                  className={c.session}
                  aria-label={`Manage ${slot.guest} at ${time} with ${name}`}
                  onClick={() => setEdit(index)}
                >
                  <strong>{slot.guest}</strong>
                  <span>
                    {slot.paid ? "✓ Paid" : services[member]} · ${fees[member]}
                  </span>
                </button>
              ) : (
                <button
                  key={time}
                  aria-label={`Book ${name} at ${time}`}
                  onClick={() => reserve(index, "New guest")}
                >
                  <Plus size={14} /> Book
                </button>
              );
            })}
          </div>
        ))}
      </section>
      {current && edit !== null && (
        <Sheet
          title={current.guest + " · " + services[current.member]}
          onDismiss={() => setEdit(null)}
        >
          <p>
            {current.label} · 60 min · ${fees[current.member]}
          </p>
          {current.paid ? (
            <p>Paid in full. This visit is complete.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const pay =
                  (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
                  "pay";
                update(
                  edit,
                  Number(form.get("slot")),
                  String(form.get("guest")).trim(),
                  pay
                );
              }}
            >
              <label>
                Guest name
                <input
                  required
                  pattern=".*\S.*"
                  name="guest"
                  maxLength={32}
                  defaultValue={current.guest}
                />
              </label>
              <label>
                Appointment time
                <select name="slot" defaultValue={edit}>
                  {book.map((slot, i) =>
                    slot.member === current.member && (!slot.guest || i === edit) ? (
                      <option value={i} key={i}>
                        {slot.label}
                      </option>
                    ) : null
                  )}
                </select>
              </label>
              <p>
                Only open times with {team[current.member]} are listed for rescheduling.
              </p>
              <div className={w.actions}>
                <button className={s.action}>Save visit</button>
                <button value="pay" className={w.subtle}>
                  Record ${fees[current.member]} payment
                </button>
              </div>
              <button
                type="button"
                className={w.subtle}
                onClick={() => update(edit, edit, "", false)}
              >
                Cancel appointment
              </button>
            </form>
          )}
        </Sheet>
      )}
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
const owners = ["Ruby Li", "Elena Patel", "Jo Price", "Lucas Roy", "Kira Dean"];
const initialTasks = schedule.flatMap((row, team) =>
  row.tasks.map((title, i) => ({
    title,
    team,
    owner: owners[team],
    due: row.to - 2 + i,
    done: team === 0 || ((team === 1 || team === 2) && i === 0),
    blocker:
      title === "Review prototype" ? "Waiting on a mobile review from the client." : ""
  }))
);
type Task = (typeof initialTasks)[number];
const today = 7;
const late = (task: Task) => !task.done && task.due < today;
export function Phase() {
  const [focus, setFocus] = useState(1);
  const workspace = useWorkspace(initialTasks);
  const { data: tasks, commit } = workspace;
  const [edit, setEdit] = useState<number | null>(null);
  const current = schedule[focus];
  const done = tasks.filter((task) => task.done).length;
  const blocked = tasks.filter((t) => t.blocker);
  const overdue = tasks.filter(late);
  const risks = tasks.filter((t) => t.blocker || late(t));
  const item = edit !== null ? tasks[edit] : null;
  const [assignee, setAssignee] = useState("");
  const load = owners.map((name) => {
    const open = tasks.filter((t) => t.owner === name && !t.done);
    return { name, open: open.length, urgent: open.filter((t) => t.due <= today).length };
  });
  const [onlyRisk, setOnlyRisk] = useState(false);
  const visible = tasks
    .map((t, i) => ({ ...t, index: i }))
    .filter((t) =>
      assignee
        ? t.owner === assignee && !t.done
        : onlyRisk
          ? t.blocker || late(t)
          : t.team === focus
    );
  function save(i: number, task: Task, action: string) {
    const next = [...tasks];
    next[i] = task;
    commit(next, `${action} · ${task.title} · ${task.owner} · Jun ${task.due}`);
    setEdit(null);
  }
  const taskPanel = useRef<HTMLElement>(null);
  function showTasks() {
    requestAnimationFrame(() =>
      taskPanel.current?.scrollIntoView({ block: "nearest", behavior: "instant" })
    );
  }
  function select(i: number) {
    showTasks();
    setFocus(i);
    setOnlyRisk(false);
    setAssignee("");
  }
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
            ["Tasks", `${done} / ${tasks.length}`],
            ["Complete", Math.round((100 * done) / tasks.length) + "%"]
          ]}
        />
      </div>
      <WorkBar
        workspace={workspace}
        report="phase-launch"
        rows={[
          ["Team", "Task", "Owner", "Due in June", "Status", "Blocker"],
          ...tasks.map((t) => [
            schedule[t.team].team,
            t.title,
            t.owner,
            t.due,
            t.done ? "Done" : t.blocker ? "Blocked" : late(t) ? "Overdue" : "Open",
            t.blocker
          ])
        ]}
        title={
          risks.length
            ? `${blocked.length} blocked · ${overdue.length} overdue`
            : done === tasks.length
              ? "Ready for launch"
              : "No tasks at risk"
        }
        detail={`As of June 7 · ${tasks.filter((t) => !t.done && t.due === today).length} due today · ${tasks.length - done} remaining`}
      >
        <button
          className={s.action}
          onClick={() => {
            setAssignee("");
            setOnlyRisk(!onlyRisk);
            showTasks();
          }}
        >
          {onlyRisk ? "Back to " + current.team : "Review risks · " + risks.length}
        </button>
        <button className={w.subtle} onClick={() => setEdit(tasks.length)}>
          <Plus size={15} /> Add task
        </button>
      </WorkBar>
      <section aria-label="Team schedule" className={c.gantt}>
        <div>
          <strong>June</strong>
          {days.map((d) => (
            <small className={d === today ? c.today : undefined} key={d}>
              {d}
            </small>
          ))}
        </div>
        {schedule.map((row, i) => {
          const group = tasks.filter((t) => t.team === i);
          const end = Math.max(row.to, ...group.map((t) => t.due));
          return (
            <button
              key={row.team}
              onClick={() => select(i)}
              aria-pressed={!assignee && !onlyRisk && focus === i}
              aria-label={`${row.team} · ${row.title}, June ${row.from} to ${end}`}
            >
              <strong>
                <i style={{ background: row.color }} />
                {row.team}
              </strong>
              <span
                style={{
                  gridColumn: `${row.from + 1} / ${end + 2}`,
                  background: row.color
                }}
              >
                <b>{row.title}</b>
                <span>
                  {group.filter((t) => t.done).length}/{group.length}
                </span>
              </span>
            </button>
          );
        })}
      </section>
      <section className={s.panel + " " + c.workload}>
        <div>
          <h2>Team workload</h2>
          <small>Select a person to review and reassign open tasks.</small>
        </div>
        <div className={c.people}>
          {load.map(({ name, open, urgent }, i) => (
            <button
              key={name}
              aria-pressed={assignee === name}
              onClick={() => {
                setOnlyRisk(false);
                setAssignee(assignee === name ? "" : name);
                showTasks();
              }}
            >
              <b>{name}</b>
              <small>
                {open} open · {urgent} due now
              </small>
              <i>
                <i
                  style={{
                    width:
                      (open / Math.max(3, ...load.map((person) => person.open))) * 100 +
                      "%",
                    background: schedule[i].color
                  }}
                />
              </i>
            </button>
          ))}
        </div>
      </section>
      <section ref={taskPanel} className={s.panel + " " + c.tasks}>
        <div className={w.actions}>
          <h2>{assignee || (onlyRisk ? "Launch risks" : current.title)}</h2>
          <small>
            {onlyRisk || assignee ? "Across all teams" : current.team} · {visible.length}{" "}
            tasks
          </small>
        </div>
        {assignee && (
          <button className={w.subtle} onClick={() => setAssignee("")}>
            Back to {current.team}
          </button>
        )}
        {!visible.length && (
          <p>{assignee ? "No open tasks assigned." : "No blocked or overdue tasks."}</p>
        )}
        {visible.map((t) => (
          <div className={w.line} key={t.index}>
            <label>
              <input
                type="checkbox"
                checked={t.done}
                disabled={!!t.blocker}
                onChange={(e) =>
                  save(
                    t.index,
                    { ...tasks[t.index], done: e.target.checked },
                    e.target.checked ? "Completed" : "Reopened"
                  )
                }
              />
              {t.title}
            </label>
            <div>
              <small>
                {assignee ? schedule[t.team].team : t.owner} · June {t.due}
              </small>
              {t.blocker && <small>{t.blocker}</small>}
            </div>
            <span className={w.badge} data-alert={!!t.blocker || late(t)}>
              {t.done
                ? "Done"
                : t.blocker
                  ? "Blocked"
                  : late(t)
                    ? "Overdue"
                    : t.due === today
                      ? "Due today"
                      : "Open"}
            </span>
            <button
              className={w.subtle}
              aria-label={"Edit " + t.title}
              onClick={() => setEdit(t.index)}
            >
              {t.blocker ? "Resolve" : "Edit"}
            </button>
          </div>
        ))}
      </section>
      {edit !== null && (
        <Sheet title={item ? "Task details" : "New task"} onDismiss={() => setEdit(null)}>
          <p>
            {schedule[item?.team ?? focus].team} · {schedule[item?.team ?? focus].title}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const text = (field: string) => String(form.get(field)).trim();
              const blocker = text("blocker");
              save(
                edit,
                {
                  title: text("title"),
                  owner: text("owner"),
                  team: item?.team ?? focus,
                  due: Number(form.get("due")),
                  blocker,
                  done: !blocker && !!item?.done
                },
                item ? "Updated" : "Created"
              );
              if (!item) setOnlyRisk(false);
            }}
          >
            <label>
              Task title
              <input
                name="title"
                required
                maxLength={60}
                pattern=".*\S.*"
                defaultValue={item?.title}
              />
            </label>
            <label>
              Assignee
              <select
                name="owner"
                defaultValue={item?.owner ?? (assignee || owners[focus])}
              >
                {load.map(({ name, open, urgent }) => (
                  <option key={name} value={name}>
                    {name} · {open} open · {urgent} due now
                  </option>
                ))}
              </select>
            </label>
            <label>
              Due day in June
              <input
                name="due"
                type="number"
                required
                min={schedule[item?.team ?? focus].from}
                max={14}
                defaultValue={item?.due ?? current.to}
              />
            </label>
            <label>
              Blocker
              <textarea
                name="blocker"
                rows={2}
                placeholder="Leave blank when unblocked"
                maxLength={150}
                defaultValue={item?.blocker}
              />
            </label>
            <button className={s.action}>Save task</button>
            {item?.blocker && (
              <button
                className={w.subtle}
                type="button"
                onClick={() => save(edit, { ...item, blocker: "" }, "Unblocked")}
              >
                Clear blocker
              </button>
            )}
          </form>
        </Sheet>
      )}
    </>
  );
}

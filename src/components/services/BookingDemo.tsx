"use client";

import { useState } from "react";
import { ArrowRight, CalendarCheck, CalendarDays } from "lucide-react";

const visits = [
  { name: "Consultation", minutes: 30 },
  { name: "Studio session", minutes: 60 }
];
const days = [
  { name: "Mon", date: 8, slots: [9, 10, 13, 15] },
  { name: "Tue", date: 9, slots: [10, 11, 14] },
  { name: "Wed", date: 10, slots: [9, 11, 14, 16] },
  { name: "Thu", date: 11, slots: [10, 13, 16] },
  { name: "Fri", date: 12, slots: [9, 10, 11] }
];
const option = "min-h-12 rounded-xl border border-white/15 bg-white/[.035] px-1 py-2 text-sm font-semibold hover:border-[#abccff] aria-pressed:border-[#ad9bff] aria-pressed:bg-[#bbaaff]/20 aria-pressed:!text-[#dad4ff]";
const label = "mb-3 text-sm font-medium text-[#bdc1d5]";
const action = "mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#c4b2ff] to-[#89e5ff] px-4 py-3.5 font-bold !text-[#090c15]";

function time(hour: number) {
  return `${hour % 12 || 12}:00 ${hour < 12 ? "am" : "pm"}`;
}

export function BookingDemo() {
  const [visit, setVisit] = useState(visits[0]);
  const [day, setDay] = useState(days[0]);
  const [hour, setHour] = useState(day.slots[0]);
  const [confirmed, setConfirmed] = useState(false);
  const summary = `${visit.name} · ${day.name}, March ${day.date} · ${time(hour)}`;
  return (
    <section aria-label="Booking demo" className="min-w-0 rounded-[1.8rem] border border-[#adafff]/25 bg-[linear-gradient(140deg,#22203e,#0d101c_72%)] p-5 shadow-2xl sm:p-9">
      <div className="flex items-center gap-3 border-b border-white/15 pb-5">
        <CalendarDays className="text-[#91e9ff]" />
        <h2 className="font-display text-2xl font-semibold tracking-tight">Maison Studio</h2>
        <span className="ml-auto text-xs font-bold uppercase tracking-widest text-[#91e9ff]">Demo</span>
      </div>
      {confirmed ? (
        <div className="py-10">
          <CalendarCheck size={42} className="text-[#6de5c6]" />
          <h3 className="mt-6 text-3xl font-semibold" role="status">Sample booking confirmed</h3>
          <p className="mt-3 text-[#dedaff]">{summary} · {visit.minutes} min</p>
          <p className="mt-5 leading-7 text-[#bdc1d5]">With a connected calendar, this slot would be reserved and your customer would receive a confirmation by email.</p>
          <button className={action} type="button" onClick={() => setConfirmed(false)}>Change appointment</button>
        </div>
      ) : (
        <>
          <fieldset className="mt-6">
            <legend className={label}>Choose a service</legend>
            <div className="grid grid-cols-2 gap-2">
              {visits.map(v => <button type="button" key={v.name} className={option} aria-pressed={visit === v}
                onClick={() => setVisit(v)}>{v.name}<span className="block text-xs font-normal">{v.minutes} min</span></button>)}
            </div>
          </fieldset>
          <fieldset className="mt-6">
            <legend className={label}>March 2027 · Sample week</legend>
            <div className="grid grid-cols-5 gap-1.5">
              {days.map(d => <button key={d.name} type="button" className={option} aria-pressed={day === d}
                onClick={() => { setDay(d); setHour(d.slots[0]); }}>
                <span className="block text-xs font-normal">{d.name}</span>{d.date}
              </button>)}
            </div>
          </fieldset>
          <fieldset className="mt-6">
            <legend className={label}>Available times · Toronto</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {day.slots.map(slot => <button type="button" key={slot} className={option} aria-pressed={hour === slot}
                onClick={() => setHour(slot)}>{time(slot)}</button>)}
            </div>
          </fieldset>
          <p role="status" className="mt-6 text-sm text-[#d9d9ed]">{summary} · {visit.minutes} min</p>
          <button type="button" className={action} onClick={() => setConfirmed(true)}>Confirm sample booking <ArrowRight size={17} /></button>
        </>
      )}
      <p className="mt-4 text-center text-xs leading-5 text-[#adb3ca]">Preview only. No appointments or emails are sent.</p>
    </section>
  );
}

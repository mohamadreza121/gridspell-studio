"use client";

import { CalendarClock, Check, CircleCheck, Mail, RotateCcw } from "lucide-react";
import { useState } from "react";

import { ActionButton } from "@/components/ui/ActionControl";
import styles from "./HomeStory.module.css";

const times = ["9:00 a.m.", "10:30 a.m.", "2:00 p.m."] as const;

export function HomeBookingDemo() {
  const [time, setTime] = useState<(typeof times)[number]>(times[1]);
  const [reserved, setReserved] = useState(false);

  return (
    <div className={styles.bookingDemo}>
      <div className={styles.bookingHeader}>
        <CalendarClock size={20} aria-hidden="true" />
        <h3>Appointment booking</h3>
        <span>Interactive example</span>
      </div>
      <p className={styles.bookingHint}>Choose an available time to see what happens after a booking.</p>
      <div role="group" aria-label="Example appointment times" className={styles.bookingTimes}>
        {times.map((option) => (
          <button type="button" key={option} aria-pressed={time === option} disabled={reserved} onClick={() => setTime(option)}>
            {option}
          </button>
        ))}
      </div>

      <div className={styles.bookingProgress}>
        <p role="status">
          {reserved ? <CircleCheck size={17} aria-hidden="true" /> : <CalendarClock size={17} aria-hidden="true" />}
          {reserved ? `${time} reserved in the demo calendar` : "Check availability before saving the booking"}
        </p>
        <p>
          <Mail size={17} aria-hidden="true" />
          {reserved ? `Email preview · Your ${time} appointment is confirmed.` : "Prepare a confirmation for the customer"}
        </p>
      </div>
      {reserved ? (
        <button type="button" className={styles.textLink} onClick={() => setReserved(false)}>
          <RotateCcw size={15} aria-hidden="true" /> Try another time
        </button>
      ) : (
        <ActionButton className="mt-1 min-h-11 px-4" onClick={() => setReserved(true)}>
          Preview booking <Check size={15} aria-hidden="true" />
        </ActionButton>
      )}
    </div>
  );
}

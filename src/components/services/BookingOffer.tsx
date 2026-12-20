import Link from "next/link";
import { CalendarDays, ArrowUpRight } from "lucide-react";
import { bookingHref, bookingPrice } from "@/config/packages";

export function BookingOffer() {
  return (
    <section aria-label="Online booking setup" className="mt-16 grid gap-6 border-y border-white/15 py-10 lg:grid-cols-[1fr_auto] lg:items-center">
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold text-[#8be9ff]"><CalendarDays size={18} /> One-time setup</p>
        <h2 className="mt-4 font-display text-4xl font-semibold tracking-[-.05em] text-white sm:text-5xl">Online booking systems</h2>
        <p className="mt-4 max-w-xl leading-7 text-[#b6bbd0]">Add a booking page to your site with one calendar, availability rules and email confirmations. Provider fees are separate. We quote multi-staff schedules and deposits individually.</p>
      </div>
      <div>
        <p className="text-3xl font-semibold tracking-tight text-white">{bookingPrice}</p>
        <Link href="/services/online-booking" className="mt-4 flex min-h-12 items-center gap-2 text-[#8be9ff]">Try the booking demo <ArrowUpRight size={16} /></Link>
        <Link href={bookingHref} className="mt-2 inline-flex min-h-12 items-center rounded-full bg-[#beafff] px-6 font-bold !text-[#080911]">Request booking setup</Link>
      </div>
    </section>
  );
}

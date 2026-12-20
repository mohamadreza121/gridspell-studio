import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BookingDemo } from "@/components/services/BookingDemo";
import { Container } from "@/components/ui/Container";
import { bookingHref, bookingPrice } from "@/config/packages";
import { getServiceBySlug } from "@/config/services";
import { createPageMetadata } from "@/lib/metadata";

const booking = getServiceBySlug("online-booking")!;

export const metadata = createPageMetadata({
  title: booking.title,
  description: booking.summary,
  path: "/services/online-booking"
});

export default function BookingPage() {
  return (
    <div className="bg-[radial-gradient(ellipse_at_75%_25%,#211a45,transparent_50%)] pb-24 pt-32 text-white sm:pt-40">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.24em] text-[#92e6ff]">{booking.title}</p>
            <h1 className="mt-6 max-w-[12ch] font-display text-[clamp(3rem,6.6vw,7.6rem)] font-semibold leading-[.96] tracking-[-.07em]">{booking.salesHeadline}</h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-[#c7cbe0]">{booking.summary}</p>
            <p className="mt-8 text-2xl font-semibold">{bookingPrice} <span className="text-base font-normal text-[#bfc1d6]">· one-time setup</span></p>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#bfc1d6]">Includes a mobile booking page, one calendar, availability rules and email confirmations. Scheduling subscriptions and payment fees are separate.</p>
            <Link className="mt-6 inline-flex items-center gap-3 rounded-full bg-white px-6 py-4 font-semibold !text-[#090b10]" href={bookingHref}>Request booking setup <ArrowUpRight size={18} /></Link>
          </div>
          <BookingDemo />
        </div>
        <section className="mt-20 border-t border-white/15 pt-12">
          <h2 className="font-display text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Behind each appointment.</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {booking.process.map((step, i) => (
              <div key={step.title}>
                <p className="text-sm text-[#98e6ff]">0{i+1}</p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-3 max-w-md leading-7 text-[#bfc1d6]">{step.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-xl leading-7 text-[#c7cbe0]">Need staff schedules, waitlists, deposits or group classes? We’ll quote those separately. Try the Maison dashboard to see how your team could manage the day.</p>
          <Link href="/dashboards/bookings" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#92e6ff]">Explore the staff calendar <ArrowUpRight size={18} /></Link>
        </section>
      </Container>
    </div>
  );
}

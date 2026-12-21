"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronsLeftRight,
  Download,
  MapPin,
  Plus
} from "lucide-react";
import { contractorBrief } from "@/config/construction";
import s from "./Contractor.module.css";

// Illustrative renovation rates only. Never pass this estimate into GridSpell pricing.
const trades = [
  {
    name: "Main-floor renovation",
    rate: 165,
    area: 650,
    includes: "Layout changes, cabinetry, flooring and trim",
    exception: "Appliances and structural engineering"
  },
  {
    name: "Attic & insulation",
    rate: 8,
    area: 900,
    includes: "Air sealing, insulation and hatch detailing",
    exception: "Roof repairs and conversion to living space"
  },
  {
    name: "Commercial fit-out",
    rate: 125,
    area: 800,
    includes: "Partitions, millwork, flooring and paint",
    exception: "Kitchen equipment and specialty ventilation"
  },
  {
    name: "Basement finishing",
    rate: 90,
    area: 750,
    includes: "Framing, drywall, lighting and flooring",
    exception: "Underpinning and water remediation"
  },
  {
    name: "Home addition",
    rate: 320,
    area: 450,
    includes: "Foundation, framing, exterior and interior finishes",
    exception: "Design fees, surveys and utility upgrades"
  },
  {
    name: "Repairs & finishes",
    rate: 30,
    area: 100,
    includes: "Drywall patches, trim replacement and painting",
    exception: "Plumbing, electrical and structural repairs"
  }
];

const projects = [
  {
    image: "attic",
    title: "Under the rafters",
    location: "North York",
    trade: 1,
    detail:
      "The roofline left little room for furniture. We insulated the sloped ceiling and tucked drawers under the eaves so the centre of the guest room stayed open."
  },
  {
    image: "bakery",
    title: "The corner bakery",
    location: "Leslieville",
    trade: 2,
    detail:
      "The morning queue blocked the entrance. A longer counter now separates pickup from ordering, with space for a display case and a window seat."
  },
  {
    image: "basement",
    title: "A quieter downstairs",
    location: "Etobicoke",
    trade: 3,
    detail:
      "The family needed a den below the bedrooms. Sound insulation went in before drywall, and low shelving keeps both windows clear."
  },
  {
    image: "addition",
    title: "Out to the garden",
    location: "The Junction",
    trade: 4,
    detail:
      "A narrow back room cut the kitchen off from the yard. A cedar addition now opens onto the terrace through a wall of sliding glass."
  }
];

const handover = [
  [
    "Site visit",
    "Walk the space with a crew lead. We measure, check access and flag anything we need to open up before pricing."
  ],
  [
    "Written quote",
    "Compare labour, materials, allowances and exclusions. We agree on the permit responsibilities and work schedule before you sign."
  ],
  [
    "On site",
    "We protect the rooms you still use and send progress photos. If the scope changes, you see the price and schedule impact before work continues."
  ],
  [
    "Walkthrough",
    "We test the fixtures, check the finishes together and write down any remaining fixes, with an owner and a date for each."
  ]
];

const reviews = [
  [
    "We kept cooking through most of the work. The crew left our old sink connected until the new counter was ready.",
    "Main floor · Toronto"
  ],
  [
    "The quote separated the shelving from the base price. We could keep the sound insulation and save the millwork for later.",
    "Basement · Etobicoke"
  ],
  [
    "They marked the counter out on the floor so we could try walking the morning rush before the cabinets went in.",
    "Bakery · Leslieville"
  ]
];

function Brand() {
  return (
    <a href="#truenorth" className={s.brand}>
      <svg viewBox="0 0 50 42" width="46" aria-hidden="true">
        <path
          fill="currentColor"
          d="M0 24 23 1l24 23v11L23 12 0 35zM14 30l9-9 9 9v11h-7V31l-4 4v6h-7z"
        />
        <path fill="#eb2f33" d="M35 2h8v13L35 7z" />
      </svg>
      TrueNorth
    </a>
  );
}

function Comparison() {
  const [position, setPosition] = useState(50);
  return (
    <section id="proof" className={s.section}>
      <div className={s.intro}>
        <div>
          <span className={s.label}>01 / Site journal</span>
          <h2>
            From studs to <em>stone.</em>
          </h2>
        </div>
        <p>
          A dark kitchen opened up to the garden. We kept the oak beam and fitted a stone
          island where the workbench stood. Drag the divider to see what changed.
        </p>
      </div>
      <div className={s.compare}>
        <Image
          unoptimized
          fill
          src="/images/contractor/kitchen.webp"
          alt="Finished kitchen with a stone island, oak cabinets and black stair rails"
        />
        <Image
          unoptimized
          fill
          src="/images/contractor/framing.webp"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          alt="Same room during framing, with bare studs and an unfinished staircase"
        />
        {position >= 32 && <span className={s.before}>Before</span>}
        {position <= 68 && <span className={s.after}>After</span>}
        {position > 0 && position < 100 && (
          <div className={s.seam} style={{ left: `${position}%` }}>
            <ChevronsLeftRight aria-hidden="true" />
          </div>
        )}
        <input
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={(e) => setPosition(e.target.valueAsNumber)}
          aria-label="Compare framing and finished kitchen"
          aria-valuetext={`${position}% before, ${100 - position}% after`}
        />
      </div>
      <div className={s.caption}>
        <span>Riverdale / Main floor</span>
        <div>
          {[100, 50, 0].map((n, i) => (
            <button
              type="button"
              key={n}
              aria-pressed={position === n}
              onClick={() => setPosition(n)}
            >
              {["Before", "Split", "After"][i]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const zones = [
  ["Toronto", "M1 M2 M3 M4 M5 M6 M8 M9"],
  [
    "Mississauga",
    "L4T L4W L4X L4Y L4Z L5A L5B L5C L5E L5G L5H L5J L5K L5L L5M L5N L5R L5T L5V L5W"
  ],
  ["Vaughan", "L4H L4J L4K L4L L6A"],
  ["Markham", "L3P L3R L3S L3T L6B L6C L6E L6G"],
  ["Richmond Hill", "L4B L4C L4E L4S"]
];

function AreaChecker() {
  const [postal, setPostal] = useState("");
  const [result, setResult] = useState("");
  return (
    <form
      id="areas"
      className={s.coverage}
      onSubmit={(e) => {
        e.preventDefault();
        const code = postal.replace(/\s/g, "").toUpperCase();
        const zone = zones.find(([, prefixes]) =>
          prefixes.split(" ").some((prefix) => code.startsWith(prefix))
        );
        setResult(
          !/^[ABCEGHJKLMNPRSTVXY]\d[ABCEGHJKLMNPRSTVWXYZ]\d[ABCEGHJKLMNPRSTVWXYZ]\d$/.test(
            code
          )
            ? "Enter a six-character Canadian postal code, such as M5V 2T6."
            : zone
              ? `${zone[0]} is in our sample service area. A site visit would confirm access and dates.`
              : "Outside our sample coverage. The crew would need to confirm travel before a site visit."
        );
      }}
    >
      <label htmlFor="job-postal">
        <MapPin size={18} /> Check your project area
      </label>
      <div>
        <input
          id="job-postal"
          value={postal}
          maxLength={7}
          placeholder="M5V 2T6"
          onChange={(e) => {
            setPostal(e.target.value.toUpperCase());
            setResult("");
          }}
        />
        <button className={s.ink}>Check availability</button>
      </div>
      <p role="status">
        {result ||
          "Sample coverage for Toronto and nearby GTA communities. No live crew schedules."}
      </p>
    </form>
  );
}

const dollars = (amount: number) =>
  new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0
  }).format(amount);

function Estimate({ initial }: { initial: number }) {
  const [index, setIndex] = useState(initial);
  const [area, setArea] = useState(String(trades[initial].area));
  const [level, setLevel] = useState("1");
  const [when, setWhen] = useState("Flexible");
  const [note, setNote] = useState("");
  const [ready, setReady] = useState(false);
  const trade = trades[index];
  const valid =
    Number.isInteger(Number(area)) && Number(area) >= 1 && Number(area) <= 10000;
  const subtotal = Number(area) * trade.rate * Number(level);
  const range = valid
    ? `CAD ${dollars(subtotal)} – ${dollars(subtotal * 1.2)}`
    : "Check your area";
  const scope = [
    trade.name,
    `${area} sq ft · ${level === "1" ? "Standard" : "Premium"} · ${when}`,
    range,
    trade.includes,
    `Excluded: ${trade.exception}, taxes and permits.`,
    note,
    "Illustrative estimate only. No request was sent."
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <form
      id="calculator"
      className={s.estimate}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) setReady(true);
      }}
      onChange={() => setReady(false)}
    >
      <label>
        Type of work
        <select
          value={index}
          onChange={(e) => {
            const next = Number(e.target.value);
            setIndex(next);
            setArea(String(trades[next].area));
          }}
        >
          {trades.map((t, i) => (
            <option value={i} key={t.name}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <div className={s.fields}>
        <label>
          Area (sq ft)
          <input
            type="number"
            inputMode="numeric"
            required
            min={1}
            max={10000}
            step={1}
            value={area}
            onChange={(e) => setArea(e.target.value)}
          />
        </label>
        <label>
          Finishes
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="1">Standard</option>
            <option value="1.25">Premium (+25%)</option>
          </select>
        </label>
      </div>
      <div className={s.result} role="status">
        <span className={s.label}>Planning range</span>
        <strong>{range}</strong>
        <p>
          {valid
            ? `${area} sq ft at ${dollars(trade.rate)}/sq ft, adjusted for finishes. The upper end allows 20% for unknowns.`
            : "Use a whole number from 1 to 10,000 sq ft."}
        </p>
        <p>
          <b>Includes</b> · {trade.includes}
        </p>
        <p>
          <b>Excludes</b> · {trade.exception}, taxes and permits.
        </p>
      </div>
      <label>
        Preferred start
        <select value={when} onChange={(e) => setWhen(e.target.value)}>
          {[
            "Flexible",
            "Within a month",
            "In 1–3 months",
            "In 3–6 months",
            "Later this year"
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        What should we look at on site?
        <textarea
          rows={3}
          maxLength={500}
          value={note}
          placeholder="For example, can the sink stay in place?"
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {ready ? (
        <div role="status">
          <p>Project brief ready. Nothing was sent to a contractor.</p>
          <a
            className={s.ink}
            download="TrueNorth-sample-brief.txt"
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(scope)}`}
          >
            Save sample brief <Download size={18} />
          </a>
        </div>
      ) : (
        <button className={s.ink}>
          Prepare sample brief <ArrowRight size={18} />
        </button>
      )}
    </form>
  );
}

export function ContractorFieldBookExperience() {
  const [job, setJob] = useState({ index: 0, key: 0 });
  const [review, setReview] = useState(0);
  function choose(index: number) {
    setJob((previous) => ({ index, key: previous.key + 1 }));
  }
  return (
    <main className={s.page} id="truenorth">
      <header className={s.hero} data-contractor-cover>
        <Image
          priority
          unoptimized
          fill
          src="/images/contractor/site.webp"
          alt="Carpenter in a red hard hat inspecting timber roof framing"
        />
        <div className={s.mast}>
          <Brand />
          <nav aria-label="TrueNorth">
            <a href="#proof">Before &amp; after</a>
            <a href="#projects">Projects</a>
            <a href="#services">Services</a>
            <a href="#process">Process</a>
          </nav>
          <a className={s.topLink} href="#estimate">
            Get an estimate <ArrowUpRight size={17} />
          </a>
        </div>
        <div className={s.cover}>
          <span className={s.label}>General contractors / Toronto + GTA</span>
          <h1>
            Built for
            <br />
            <em>real life.</em>
          </h1>
          <p>
            We renovate homes and build additions across Toronto. One crew takes you from
            the first site visit to the final walkthrough.
          </p>
          <div className={s.actions}>
            <a className={s.paper} href="#estimate">
              Plan my project <ArrowUpRight size={19} />
            </a>
            <a href="#proof">
              See the transformation <ArrowDown size={17} />
            </a>
          </div>
        </div>
        <div className={s.folio}>
          <span>TrueNorth / Demo</span>
          <i />
          <span>Site 01 &nbsp; · &nbsp; Toronto, ON</span>
        </div>
      </header>
      <Comparison />
      <section className={s.journal} id="projects">
        <div className={s.section}>
          <div className={s.intro}>
            <div>
              <span className={s.label}>02 / Selected projects</span>
              <h2>
                Inside the <em>work.</em>
              </h2>
            </div>
            <p>
              Four sample projects, each with a different constraint. Choose a similar job
              to start a planning estimate.
            </p>
          </div>
          <div className={s.gallery}>
            {projects.map((project) => (
              <article key={project.image}>
                <Image
                  unoptimized
                  width={623}
                  height={623}
                  src={`/images/contractor/${project.image}.webp`}
                  alt={project.title}
                />
                <span className={s.label}>
                  {project.location} / {trades[project.trade].name}
                </span>
                <h3>{project.title}</h3>
                <p>{project.detail}</p>
                <a href="#calculator" onClick={() => choose(project.trade)}>
                  Price a similar job <ArrowDownRight size={17} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={s.section} id="services">
        <div className={s.columns}>
          <div>
            <span className={s.label}>03 / Services</span>
            <h2>
              What we <em>build.</em>
            </h2>
            <p>
              Choose a scope to see what’s included and how project size changes the cost.
            </p>
          </div>
          <div>
            {trades.map((t, index) => (
              <a
                key={t.name}
                className={s.trade}
                href="#calculator"
                onClick={() => choose(index)}
              >
                <span>0{index + 1}</span>
                <div>
                  <h3>{t.name}</h3>
                  <p>{t.includes}</p>
                </div>
                <ArrowDownRight />
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className={s.drawings} id="process">
        <div className={s.section}>
          <span className={s.label}>04 / On site</span>
          <h2>
            How the job <em>runs.</em>
          </h2>
          <div className={s.steps}>
            {handover.map(([name, detail], i) => (
              <div key={name}>
                <span>0{i + 1}</span>
                <h3>{name}</h3>
                <p>{detail}</p>
              </div>
            ))}
          </div>
          <div className={s.review}>
            <span className={s.label}>Sample homeowner &amp; client notes</span>
            <div aria-live="polite">
              <blockquote>“{reviews[review][0]}”</blockquote>
              <p>{reviews[review][1]}</p>
            </div>
            <div>
              {[-1, 1].map((n) => (
                <button
                  key={n}
                  aria-label={n < 0 ? "Previous review" : "Next review"}
                  type="button"
                  onClick={() =>
                    setReview((review + n + reviews.length) % reviews.length)
                  }
                >
                  {n < 0 ? <ArrowLeft /> : <ArrowRight />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section id="estimate" className={s.section}>
        <div className={s.columns}>
          <div>
            <span className={s.label}>05 / Estimate builder</span>
            <h2>
              Plan your <em>project.</em>
            </h2>
            <p>
              Try a sample budget before a site visit. These demo rates illustrate how the
              calculator works. A contractor would need to inspect the property to quote
              the work.
            </p>
            <AreaChecker />
          </div>
          <Estimate key={job.key} initial={job.index} />
        </div>
      </section>
      <section className={s.section} id="questions">
        <div className={s.columns}>
          <h2>
            Before we <em>start.</em>
          </h2>
          <div>
            {[
              [
                "Can I stay home during the work?",
                "Often, yes. At the first visit we map out dust barriers, access routes and days when water or power needs to be off. If your only bathroom is affected, we’ll discuss alternatives."
              ],
              [
                "What if we find damage behind a wall?",
                "We photograph it, explain the options and get written approval for any extra cost or time before closing the wall."
              ],
              [
                "Who arranges permits?",
                "We identify which approvals the project needs during scoping. Your written quote names the person responsible for applications and lists permit fees separately."
              ],
              [
                "What should I bring to a site visit?",
                "Bring rough dimensions, pictures of the problem and a list of what needs to stay. Tell us about parking, shared entrances and any dates we need to work around."
              ]
            ].map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <aside className={s.outro}>
        <span className={s.label}>GridSpell / Contractor demo</span>
        <h2>
          Build this for <em>your crew.</em>
        </h2>
        <p>
          TrueNorth is a fictional company. Explore the website, quote tools and dispatch
          options available for your business.
        </p>
        <div className={s.actions}>
          <Link href="/industries/construction" className={s.paper}>
            Compare options <ArrowUpRight size={18} />
          </Link>
          <Link href={contractorBrief("growth")}>
            Request this setup <ArrowRight size={18} />
          </Link>
        </div>
      </aside>
    </main>
  );
}

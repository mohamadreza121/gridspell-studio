import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Monitor, Smartphone, Tablet } from "lucide-react";
import { featuredProjects, type FeaturedProject } from "@/config/work";
import styles from "./LiveWebsite.module.css";
import frame from "./DevicePreview.module.css";

const websites = {
  "network-engineering-portfolio": {
    name: "Network Engineering",
    accent: "Portfolio",
    field: "Interactive portfolio",
    intro:
      "We turned Mohammadreza Heidarpoor’s network lab into an interactive tour, from the server rack to the failover test.",
    theme: styles.circuit,
    chapters: [
      {
        image: "projects",
        title: "Inside the network lab",
        text: "A 3D rack introduces a network that links two offices. Visitors can follow the build from the first configuration to the moment a backup link takes over.",
        alt: "Enterprise Multi-Site Network Lab with a 3D equipment rack and Enter the lab link"
      },
      {
        image: "about",
        title: "A repair from start to finish",
        text: "The About page puts automation in context. A sample ticket shows how a repair report travels from a venue crew to the office using Microsoft 365.",
        alt: "Mohammadreza’s portrait beside the introduction to his facilities workflow"
      }
    ]
  },
  "desa-foam-insulation": {
    name: "DESA Foam",
    accent: "Insulation",
    field: "Construction website",
    intro:
      "We paired DESA’s job photos with a guided form so Toronto property owners can find similar work and request an estimate.",
    theme: styles.structure,
    chapters: [
      {
        image: "projects",
        title: "Find a similar job",
        text: "A homeowner can filter completed projects by the work they need, from attic insulation to drywall, and see how DESA handled similar spaces.",
        alt: "DESA’s project gallery with trade filters and photographs of completed jobs"
      },
      {
        image: "project-assessment",
        title: "Request an assessment",
        text: "The assessment page explains what DESA needs up front. Property owners can share the scope, timing and location of the job and include photos for the team to review.",
        alt: "DESA’s project assessment page explaining what to submit and what happens next"
      }
    ]
  }
};

type Website = FeaturedProject & { slug: keyof typeof websites; liveUrl: string; previewImage: string };

export function isLiveWebsite(project: FeaturedProject): project is Website {
  return Object.hasOwn(websites, project.slug) && !!project.liveUrl && !!project.previewImage;
}

function Traces({ project }: { project: Website }) {
  const circuit = project.slug === "network-engineering-portfolio";
  return (
    <svg
      className={styles.traces}
      viewBox="0 0 1000 600"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {circuit ? (
        <>
          <path d="M0 200h56l50-50h80M0 215h62l50-50h48M92 95h112l50-50h108l30-30h78M224 124l66-66h82l27-27h44M715 30h95l34 34h156M765 45h39l34 34h130M770 507l63 63h112l30-30h25M0 470h80l70 70h135l34 34h160M0 450h81l74 74h138l34 34h136M890 443l65-65h45M864 446l84-84h52" />
          {[
            [56, 200],
            [92, 95],
            [470, 15],
            [443, 31],
            [715, 30],
            [765, 45],
            [945, 570],
            [479, 574],
            [463, 558],
            [955, 378]
          ].map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="4" />
          ))}
          <path className={styles.signal} d="M0 450h81l74 74h138l34 34h136M715 30h95l34 34h156" />
        </>
      ) : (
        <>
          <path d="M0 278 410 9l262 172L904 29l96 64M0 296 410 27l262 172L904 47l96 64M45 554h910M70 565h860M70 68h844M55 0v600M945 0v600M80 48v540M920 48v540M410 0v88M904 0v115" />
          <path strokeDasharray="5 7" d="M0 38h1000M0 585h1000M30 0v600M970 0v600" />
          <path strokeWidth="3" d="m45 78 20-20m870 20 20-20M45 564l20-20m870 20 20-20" />
        </>
      )}
    </svg>
  );
}

function Visit({ project }: { project: Website }) {
  return (
    <a
      className={styles.visit}
      href={project.liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit live website for ${project.title}`}
    >
      Visit live website <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}

export function LiveHighlights() {
  return (
    <div className={styles.highlights}>
      {featuredProjects.filter(isLiveWebsite).map((project) => {
        const site = websites[project.slug];
        return (
          <article key={project.slug} className={site.theme}>
            <Link
              href={`/work/${project.slug}`}
              prefetch={false}
              className={styles.feature}
              aria-label={`Explore ${project.title}`}
            >
              <div className={styles.frame}>
                <Traces project={project} />
                <Image
                  src={project.previewImage}
                  alt={project.previewAlt ?? project.title}
                  width={1600}
                  height={900}
                  unoptimized
                />
              </div>
              <div className={styles.featureLabel}>
                <h4>{project.title}</h4>
                <ArrowRight aria-hidden="true" />
              </div>
            </Link>
            <Visit project={project} />
          </article>
        );
      })}
    </div>
  );
}

const devices = [
  { name: "Desktop", icon: Monitor, width: 1600, height: 900, suffix: "" },
  { name: "Tablet", icon: Tablet, width: 1024, height: 768, suffix: "-tablet" },
  { name: "Phone", icon: Smartphone, width: 430, height: 932, suffix: "-mobile-v2" }
] as const;

function DevicePreview({ project, device }: { project: Website; device: (typeof devices)[number] }) {
  const { name, icon: Icon, width, height, suffix } = device;
  return (
    <div className={styles.option}>
      <input
        id={`preview-${name}`}
        type="radio"
        className="sr-only"
        name="screen"
        value={name}
        defaultChecked={!suffix}
      />
      <label htmlFor={`preview-${name}`}>
        <Icon size={16} aria-hidden="true" />
        {name}
      </label>
      <div className={frame.stage} data-device={name}>
        <div className={frame.hardware}>
          <div className={frame.rim}>
            <div className={frame.glass}>
              <span className={frame.camera} aria-hidden="true" />
              <Image
                src={`/images/work/selected-work/${project.slug}${suffix}.jpg`}
                width={width}
                height={height}
                unoptimized
                loading={suffix ? "lazy" : "eager"}
                alt={`${project.title} homepage on ${name.toLowerCase()}`}
              />
            </div>
          </div>
          {name === "Desktop" ? (
            <div className={frame.stand} aria-hidden="true" />
          ) : (
            <div className={frame.buttons} aria-hidden="true" />
          )}
          {name === "Tablet" && <div className={frame.stylus} aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
}

export function LiveWebsite({ project }: { project: Website }) {
  const site = websites[project.slug];
  const other = featuredProjects.filter(isLiveWebsite).find((p) => p.slug !== project.slug);
  return (
    <main className={`${styles.page} ${site.theme}`}>
      <div className={styles.inner}>
        <Link href="/work" className={styles.back}>
          <ArrowLeft size={16} aria-hidden="true" /> Selected work
        </Link>
        <section className={styles.hero} aria-labelledby="project-title">
          <div className={styles.copy}>
            <p className={styles.eyebrow}>{site.field}</p>
            <h1 id="project-title">
              {site.name} <span>{site.accent}</span>
            </h1>
            <p>{site.intro}</p>
            <Visit project={project} />
          </div>
          <fieldset className={styles.viewer}>
            <legend className="sr-only">Preview screen size</legend>
            <Traces project={project} />
            {devices.map((device) => (
              <DevicePreview key={device.name} device={device} project={project} />
            ))}
          </fieldset>
        </section>
        <section className={styles.tour} aria-label="Inside the website">
          {site.chapters.map(({ image, title, text, alt }, i) => (
            <figure key={image}>
              <Image
                src={`/images/work/selected-work/${project.slug}-${image}.jpg`}
                alt={alt}
                unoptimized
                width={1600}
                height={900}
              />
              <figcaption>
                <span className={styles.index} aria-hidden="true">
                  0{i + 1}
                </span>
                <div>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </section>
        <div className={styles.end}>
          <Link href={`/start-project?package=custom&source=${project.slug}`}>
            Start a project <ArrowUpRight size={22} aria-hidden="true" />
          </Link>
          {other && (
            <Link href={`/work/${other.slug}`}>
              {other.title}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

import {
  Aperture,
  ArrowUpRight,
  Asterisk,
  AudioLines,
  Box,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Coffee,
  Compass,
  Flower2,
  Folder,
  House,
  Layers,
  MountainSnow,
  Play,
  Scale,
  Utensils,
  type LucideIcon
} from "lucide-react";
import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from "react";
import { copyFields, pages, presets } from "@/config/experience-lab";
import { contrast, colorsFor } from "@/lib/experience-lab";
import type { CopyField, Direction, Scene, Device } from "@/types/experience-lab";
import { usePlacement, type PlacementEditor } from "./usePlacement";
import styles from "./HeroPreview.module.css";

const marks: Record<Scene, LucideIcon> = {
  travel: MountainSnow,
  food: Utensils,
  fashion: Flower2,
  technology: Layers,
  creative: Asterisk,
  local: House,
  editorial: Aperture,
  launch: AudioLines,
  luxury: Box,
  legal: Scale,
  portfolio: BriefcaseBusiness,
  cafe: Coffee
};

export const photoUrl = (key: Direction["photo"]) => `/images/lab/${key}.webp`;

type Edit = (key: CopyField | "pages" | "photo") => void;

function editable(edit: Edit | undefined, key: Parameters<Edit>[0]) {
  const part = key === "photo" ? undefined : key;
  if (!edit) return { "data-part": part };
  const label =
    key === "pages"
      ? "pages"
      : key === "photo"
        ? "photo"
        : copyFields[key].label.toLowerCase();
  return {
    "data-part": part,
    "aria-keyshortcuts": part ? "ArrowLeft ArrowRight ArrowUp ArrowDown Home" : undefined,
    role: "button",
    tabIndex: 0,
    title: part ? `Drag to move · Click to edit ${label}` : `Edit ${label}`,
    "aria-label": `Edit ${label}`,
    onClick: () => edit(key),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        edit(key);
      }
    }
  };
}

// Fit actual glyphs in the layout’s title rectangle across fonts, translations and devices.
function Headline({
  text,
  font,
  layout,
  size,
  edit
}: {
  text: string;
  font: Direction["font"];
  layout: Direction["layout"];
  size: number;
  edit?: Edit;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = ref.current!;
    const title = box.firstElementChild as HTMLSpanElement;
    const fit = () => {
      const { width, height } = box.getBoundingClientRect();
      if (!width || !height) return;
      let low = 0,
        high = height * 1.15;
      for (let i = 0; i < 10; i++) {
        const mid = (low + high) / 2;
        title.style.fontSize = mid + "px";
        const size = title.getBoundingClientRect();
        if (size.width <= width && size.height <= height) low = mid;
        else high = mid;
      }
      // 100% is the layout's fitted size. Enlarged headings can wrap beyond
      // the preset title box, but a single word must still fit the screen.
      const desired = (low * size) / 100;
      title.style.fontSize = desired + "px";
      if (size > 100) {
        const canvas = box.parentElement!.getBoundingClientRect();
        const fits = () => {
          const r = title.getBoundingClientRect();
          return r.width <= canvas.width - 4 && r.height <= canvas.height - 4;
        };
        if (!fits()) {
          high = desired;
          for (let i = 0; i < 9; i++) {
            const mid = (low + high) / 2;
            title.style.fontSize = mid + "px";
            if (fits()) low = mid;
            else high = mid;
          }
          title.style.fontSize = low + "px";
        }
      }
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts.addEventListener("loadingdone", fit);
    fit();
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [text, font, layout, size]);
  return (
    <div className={styles.headline} ref={ref}>
      <span {...editable(edit, "headline")}>{text}</span>
    </div>
  );
}

function WorkspaceArt() {
  return (
    <div className={styles.workspace} aria-hidden="true">
      <div className={styles.folders}>
        <Folder /> <Folder />
      </div>
      <div className={styles.taskWindow}>
        <div>
          <i /> <i /> <i />
        </div>
        <strong>Today</strong>
        {["Review sketches", "Plan the launch", "Team check-in"].map((task, i) => (
          <span key={task}>
            {i === 0 ? <Check /> : <i />}
            {task}
          </span>
        ))}
      </div>
      <div className={styles.miniDock}>
        <Compass />
        <Folder />
        <Play />
        <Aperture />
      </div>
    </div>
  );
}

export function HeroPreview({
  direction: d,
  miniature = false,
  device = "desktop",
  editor,
  edit
}: {
  direction: Direction;
  miniature?: boolean;
  device?: Device;
  editor?: PlacementEditor;
  edit?: Edit;
}) {
  const { surface, ink, accent } = colorsFor(d);
  const Mark = marks[d.scene];
  const sample = presets[d.scene];

  const sizes = d.sizes[device];
  const placement = usePlacement(d.positions[device], sizes, editor);
  const paint = d.paint;
  const panelStyle = (part: "brand" | "pages") => {
    const fill = paint[`${part}Fill`];
    const opacity = paint[`${part}Opacity`];
    if (!fill && opacity === undefined) return;
    const base =
      d.layout === "vista" ? (part === "brand" ? "#0b121c" : "#101420") : surface;
    return `color-mix(in srgb, ${fill || base} ${opacity ?? 100}%, transparent)`;
  };
  const gradient = (part: "headline" | "action", start: string) => {
    const end = part === "action" ? paint.actionEnd : paint.headlineEnd;
    const angle = part === "action" ? paint.actionAngle : paint.headlineAngle;
    return end ? `linear-gradient(${angle ?? 100}deg,${start},${end})` : undefined;
  };
  const vars = {
    ...Object.fromEntries(
      Object.entries(sizes).map(([key, size]) => ["--size-" + key, size / 100])
    ),
    "--base": surface,
    "--ink": ink,
    "--pop": accent,
    "--on-pop": contrast(accent),
    "--brand-ink": paint.brand,
    "--brand-fill": panelStyle("brand"),
    "--nav-ink": paint.pages,
    "--nav-fill": panelStyle("pages"),
    "--heading-ink": paint.headline,
    "--heading-gradient": gradient(
      "headline",
      paint.headline || (d.layout === "poster" ? accent : ink)
    ),
    "--body-ink": paint.body,
    "--detail-ink": paint.detail,
    "--button-fill": gradient("action", paint.actionFill || accent) || paint.actionFill,
    "--button-glow": paint.actionFill,
    "--button-ink":
      paint.action ?? (paint.actionFill ? contrast(paint.actionFill) : undefined),
    "--tint": paint.tint ?? surface,
    "--tint-opacity": (paint.tintOpacity ?? 0) / 100,
    "--photo": `url("${photoUrl(d.photo)}")`
  } as CSSProperties;

  return (
    <div
      className={styles.canvas}
      style={vars}
      aria-hidden={miniature || undefined}
      data-mini={miniature}
    >
      <div
        className={styles.hero}
        {...placement}
        data-active={editor?.highlight}
        data-gradient={!!paint.headlineEnd}
        data-layout={d.layout}
        data-font={d.font}
        data-shape={d.shape}
        data-mask={d.mask}
        data-button={d.button}
        data-motion={miniature ? "off" : d.motion}
        data-tone={contrast(surface) === "#ffffff" ? "dark" : "light"}
        data-effect={d.background}
      >
        {edit && <div className={styles.editPhoto} {...editable(edit, "photo")} />}
        <div className={styles.art} aria-hidden="true">
          {d.layout === "fan" && (
            <>
              <i style={{ backgroundImage: `url(${photoUrl("art")})` }} />
              <i style={{ backgroundImage: `url(${photoUrl("studio")})` }} />
              <i style={{ backgroundImage: `url(${photoUrl("style")})` }} />
              <i style={{ backgroundImage: `url(${photoUrl("dunes")})` }} />
            </>
          )}
          <div className={styles.photo} key={d.photo} />
        </div>
        {d.layout === "desktop" && <WorkspaceArt />}
        <div className={styles.texture} aria-hidden="true" />
        <div className={styles.brand} {...editable(edit, "brand")}>
          <Mark aria-hidden="true" />
          <span>{d.brand || sample.brand}</span>
        </div>
        {d.pages.length > 0 && (
          <div className={styles.nav} {...editable(edit, "pages")}>
            {d.pages.slice(0, 3).map((key) => (
              <span key={key}>{pages[key]}</span>
            ))}
          </div>
        )}
        <Headline
          edit={edit}
          text={d.headline || sample.headline}
          font={d.font}
          layout={d.layout}
          size={sizes.headline ?? 100}
        />
        <div className={styles.copy}>
          <p {...editable(edit, "body")}>{d.body || sample.body}</p>
          <span
            className={styles.action}
            {...editable(edit, "action")}
            onPointerMove={
              d.button === "magnetic"
                ? (e) => {
                    if (e.pointerType !== "mouse") return;
                    const target = e.currentTarget;
                    const box = target.getBoundingClientRect();
                    target.style.setProperty(
                      "--pull-x",
                      (e.clientX - box.x - box.width / 2) * 0.13 + "px"
                    );
                    target.style.setProperty(
                      "--pull-y",
                      (e.clientY - box.y - box.height / 2) * 0.28 + "px"
                    );
                  }
                : undefined
            }
          >
            {d.action || sample.action}
            <ArrowUpRight aria-hidden="true" />
          </span>
        </div>
        <div className={styles.detail} {...editable(edit, "detail")}>
          <span>{d.detail || sample.detail}</span>
          {d.layout === "vista" ? (
            <Compass aria-hidden="true" />
          ) : (
            <ChevronRight aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}

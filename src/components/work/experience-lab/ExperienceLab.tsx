"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Dices,
  Download,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  Maximize2,
  Monitor,
  Files,
  Palette,
  PanelsTopLeft,
  PencilLine,
  Redo2,
  RotateCcw,
  Share,
  Smartphone,
  Sparkles,
  Type,
  Undo2,
  X
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { trackAnalyticsEvent } from "@/components/analytics/GoogleAnalytics";
import { palettes, presets } from "@/config/experience-lab";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  describeDirection,
  directionFor,
  directionParams,
  readDirection
} from "@/lib/experience-lab";
import type { PositionControl } from "./usePlacement";
import type { ColorView } from "./CanvasTools";
import type { CopyField, Direction, Layer, Point } from "@/types/experience-lab";
import { HeroPreview } from "./HeroPreview";
import { Inspector, keys, tools, type Tool } from "./Inspector";
import s from "./ExperienceLab.module.css";

const dock = {
  Designs: [LayoutGrid, "#8971ff", "#5534df"],
  Layout: [PanelsTopLeft, "#50cfff", "#0963ed"],
  Colors: [Palette, "#ff8c71", "#eb3066"],
  Images: [ImageIcon, "#44dbb7", "#01886b"],
  Type: [Type, "#ffbb55", "#f06219"],
  Effects: [Sparkles, "#fb83f5", "#9934ec"],
  Content: [PencilLine, "#7c9aff", "#364ddc"],
  Pages: [Files, "#6cbdff", "#1962c6"]
} as const;
const initial = directionFor("travel");

function useDesign() {
  const [history, setHistory] = useState({
    past: [] as Direction[],
    present: initial,
    future: [] as Direction[]
  });
  const last = useRef("");
  const pending = useRef<number | undefined>(undefined);
  useEffect(() => {
    function restore() {
      const present =
        readDirection(new URLSearchParams(window.location.search)) || initial;
      window.clearTimeout(pending.current);
      last.current = "";
      setHistory({ past: [], present, future: [] });
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => {
      window.clearTimeout(pending.current);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  function commit(next: typeof history, group = "") {
    last.current = group;
    setHistory(next);
    // Avoid browser history rate limits while typing or dragging the color picker.
    window.clearTimeout(pending.current);
    function syncLink() {
      const url = new URL(window.location.href);
      if (url.pathname !== "/work") return;
      for (const key of ["base", "accent", "copy", "paint", "desktop", "phone", "sizes"])
        url.searchParams.delete(key);
      directionParams(next.present).forEach((value, key) =>
        url.searchParams.set(key, value)
      );
      window.history.replaceState(null, "", url);
    }
    if (group) pending.current = window.setTimeout(syncLink, 180);
    else syncLink();
  }

  const { past, present, future } = history;
  function update(patch: Partial<Direction>, group = "") {
    if (keys(patch).every((k) => patch[k] === present[k])) return;
    commit(
      {
        past: group && last.current === group ? past : [...past.slice(-49), present],
        present: {
          ...present,
          ...(patch.layout && present.layout !== patch.layout
            ? { positions: { desktop: {}, phone: {} } }
            : {}),
          ...patch
        },
        future: []
      },
      group
    );
    if (!group)
      trackAnalyticsEvent("experience_lab_customized", {
        experience_scene: patch.scene || present.scene,
        setting: keys(patch)[0]
      });
  }
  return {
    d: present,
    update,
    undo: past.length
      ? () =>
          commit({
            past: past.slice(0, -1),
            present: past[past.length - 1],
            future: [present, ...future]
          })
      : undefined,
    redo: future.length
      ? () =>
          commit({
            past: [...past, present],
            present: future[0],
            future: future.slice(1)
          })
      : undefined
  };
}

function DevicePicker({
  phone,
  setPhone
}: {
  phone: boolean;
  setPhone: (v: boolean) => void;
}) {
  return (
    <div className={s.device}>
      <button
        title="Desktop preview"
        aria-label="Desktop preview"
        aria-pressed={!phone}
        onClick={() => setPhone(false)}
      >
        <Monitor />
      </button>
      <button
        title="Phone preview"
        aria-label="Phone preview"
        aria-pressed={phone}
        onClick={() => setPhone(true)}
      >
        <Smartphone />
      </button>
    </div>
  );
}

export function ExperienceLab() {
  const { d, update, undo, redo } = useDesign();
  const narrow = useMediaQuery(
    "(max-width: 760px), (max-width: 1100px) and (orientation: portrait)"
  );
  const [mobileView, setMobileView] = useState<boolean | null>(null);
  const phone = mobileView ?? narrow;
  const device = phone ? "phone" : "desktop";
  const positionControl = useRef<PositionControl>(null);
  const [colorView, setColorView] = useState<ColorView>("Palette");
  const [chosen, choose] = useState<Layer>("headline");
  const selected =
    chosen === "pages" &&
    (!d.pages.length || d.layout === "bento" || (phone && d.layout !== "vista"))
      ? "headline"
      : chosen;
  const [tool, setTool] = useState<Tool>("Designs");
  const [shareLink, setShareLink] = useState("");
  const [copied, setCopied] = useState("");
  const share = useRef<HTMLDialogElement>(null);
  const full = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const url = directionParams(d).toString();
  const brief = describeDirection(d) + "\n\n" + shareLink;

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Link copied");
      trackAnalyticsEvent("experience_lab_shared", { experience_scene: d.scene });
    } catch {
      share.current?.querySelector("input")?.select();
      setCopied("Select and copy the link above");
    }
  }

  function shuffle() {
    const available = keys(palettes).filter((k) => k !== d.palette);
    const designs = keys(presets).filter((k) => presets[k].layout !== d.layout);
    const { layout, shape, font } =
      presets[designs[Math.floor(Math.random() * designs.length)]];
    update({
      layout,
      shape,
      font,
      palette: available[Math.floor(Math.random() * available.length)],
      base: "",
      accent: "",
      paint: {}
    });
    trackAnalyticsEvent("experience_lab_randomized", { experience_scene: d.scene });
  }

  function place(key: Layer, point?: Point) {
    if (!point && !d.positions[device][key]) return;
    const placements = { ...d.positions[device] };
    if (point) placements[key] = point;
    else delete placements[key];
    update({ positions: { ...d.positions, [device]: placements } });
  }

  function edit(field: CopyField | "pages" | "photo") {
    if (field !== "photo") choose(field);
    if (
      tool === "Colors" ||
      ((tool === "Layout" || tool === "Type") && field !== "photo")
    ) {
      if (tool === "Colors") setColorView(field === "photo" ? "Photo" : "Elements");
      document.getElementById("design-tools")?.scrollTo({ top: 0 });
      return;
    }
    setTool(field === "pages" ? "Pages" : field === "photo" ? "Images" : "Content");
    requestAnimationFrame(() => {
      const panel = document.getElementById("design-tools");
      const input = panel?.querySelector<HTMLInputElement>(`[name="${field}"]`);
      if (input) {
        input.focus({ preventScroll: true });
        input.select();
        input.scrollIntoView({ block: "nearest" });
      } else panel?.scrollIntoView({ block: "nearest" });
    });
  }

  const project = (
    <Link
      className={s.project}
      href={`/start-project?${url}`}
      prefetch={false}
      onClick={() =>
        trackAnalyticsEvent("experience_direction_submitted", {
          experience_scene: d.scene
        })
      }
    >
      Start project <ArrowUpRight />
    </Link>
  );

  return (
    <section aria-label="Design Lab" className={s.lab} id="lab">
      <div className={s.window}>
        <div className={s.bar}>
          <h1 className={s.title}>
            <span className={s.lights} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Design Lab
          </h1>
          <div className={s.history}>
            <button aria-label="Undo" title="Undo" disabled={!undo} onClick={undo}>
              <Undo2 />
            </button>
            <button aria-label="Redo" title="Redo" disabled={!redo} onClick={redo}>
              <Redo2 />
            </button>
            <button
              aria-label="Reset design"
              title="Reset design"
              onClick={() => update(directionFor(d.scene))}
            >
              <RotateCcw />
            </button>
            <button
              title="Shuffle layout, type, shape and colors"
              aria-label="Shuffle"
              onClick={shuffle}
            >
              <Dices />
            </button>
          </div>
          <div className={s.devices}>
            <DevicePicker phone={phone} setPhone={setMobileView} />
            <button
              title="Expand preview"
              aria-label="Expand preview"
              onClick={() => {
                setExpanded(true);
                full.current?.showModal();
              }}
            >
              <Maximize2 />
            </button>
          </div>
          <div className={s.actions}>
            <button
              className={s.share}
              aria-label="Share design"
              onClick={() => {
                setShareLink(`${window.location.origin}/work?${url}`);
                setCopied("");
                share.current?.showModal();
              }}
            >
              <Share />
              <span>Share</span>
            </button>
            {project}
          </div>
        </div>
        <div className={s.body}>
          <div
            className={s.stage}
            data-phone={phone}
            role="region"
            aria-label="Design preview"
          >
            <div className={s.screen}>
              <HeroPreview
                direction={d}
                edit={edit}
                device={device}
                editor={{
                  control: positionControl,
                  move: place,
                  select: choose,
                  highlight:
                    tool === "Layout" ||
                    tool === "Type" ||
                    (tool === "Colors" && colorView === "Elements")
                      ? selected
                      : undefined
                }}
              />
            </div>
          </div>
          <div className={s.dock} role="group" aria-label="Design tools">
            {keys(tools).map((name) => {
              const [Icon, top, bottom] = dock[name];
              return (
                <button
                  key={name}
                  aria-pressed={name === tool}
                  aria-controls="design-tools"
                  style={{ "--top": top, "--bottom": bottom } as CSSProperties}
                  onClick={() => setTool(name)}
                >
                  <span>
                    <Icon />
                  </span>
                  {name}
                </button>
              );
            })}
          </div>
          <Inspector
            key={tool}
            tool={tool}
            direction={d}
            update={update}
            controls={{
              selected,
              select: choose,
              device,
              view: colorView,
              setView: setColorView,
              nudge: (...args) => positionControl.current?.nudge(...args),
              reset: () => place(selected)
            }}
          />
        </div>
      </div>
      <a className={s.browse} href="#projects">
        View projects <ArrowDown />
      </a>
      <dialog
        ref={full}
        className={s.full}
        aria-label="Expanded preview"
        onClose={() => setExpanded(false)}
      >
        <div className={s.stage} data-phone={phone}>
          <div className={s.screen}>
            {expanded && <HeroPreview direction={d} device={device} />}
          </div>
        </div>
        <div className={s.controls}>
          <DevicePicker phone={phone} setPhone={setMobileView} />
          <button aria-label="Close preview" onClick={() => full.current?.close()}>
            <X />
          </button>
        </div>
      </dialog>
      <dialog className={s.dialog} ref={share} aria-label="Share design">
        <div className={s.dialogHead}>
          <h2>Share your design</h2>
          <button aria-label="Close share dialog" onClick={() => share.current?.close()}>
            <X />
          </button>
        </div>
        <p>
          Anyone with the link can open and edit a copy, including your text. Leave out
          private details.
        </p>
        <div className={s.link}>
          <Link2 />
          <input
            aria-label="Design link"
            value={shareLink}
            readOnly
            onFocus={(e) => e.target.select()}
          />
          <button onClick={() => copy(shareLink)}>
            {copied === "Link copied" ? <Check /> : <Copy />}Copy link
          </button>
        </div>
        <span className={s.feedback} role="status">
          {copied}
        </span>
        <div className={s.summary}>
          {describeDirection(d)
            .split("\n")
            .map((line) => (
              <p key={line}>{line}</p>
            ))}
        </div>
        <div className={s.dialogFoot}>
          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(brief)}`}
            download="GridSpell-design.txt"
          >
            <Download />
            Save brief
          </a>
          {project}
        </div>
      </dialog>
    </section>
  );
}

import {
  Minus,
  Plus,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  SlidersHorizontal
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { layers, paintNames, paintNumbers, textSize } from "@/config/experience-lab";
import { colorsFor, contrast, patchPaint } from "@/lib/experience-lab";
import type { Device, Direction, Layer, Paint } from "@/types/experience-lab";
import type { PositionControl } from "./usePlacement";
import s from "./CanvasTools.module.css";

export type ColorView = "Palette" | "Elements" | "Photo";
export type CanvasControls = {
  selected: Layer;
  select: (key: Layer) => void;
  device: Device;
  view: ColorView;
  setView: (value: ColorView) => void;
  nudge: PositionControl["nudge"];
  reset: () => void;
};

const parts = Object.keys(layers) as Layer[];

function LayerMenu({
  controls,
  direction: d,
  label = "Position element"
}: {
  controls: CanvasControls;
  direction: Direction;
  label?: string;
}) {
  const { selected, select, device } = controls;
  return (
    <select
      className={s.menu}
      aria-label={label}
      value={selected}
      onChange={(e) => select(e.target.value as Layer)}
    >
      {parts.map((part) => {
        const hidden =
          part === "pages" &&
          (!d.pages.length ||
            d.layout === "bento" ||
            (device === "phone" && d.layout !== "vista"));
        return (
          <option key={part} value={part} disabled={hidden}>
            {layers[part]}
            {hidden ? " (hidden)" : ""}
          </option>
        );
      })}
    </select>
  );
}

export function SizeTools({
  controls,
  direction,
  update
}: {
  controls: CanvasControls;
  direction: Direction;
  update: (patch: Partial<Direction>, group?: string) => void;
}) {
  const { device, selected } = controls;
  const size = direction.sizes[device][selected] ?? 100;
  const { min, max, step } = textSize;
  function resize(value: number, group?: string) {
    const next = { ...direction.sizes[device] };
    if (value === 100) delete next[selected];
    else next[selected] = Math.max(min, Math.min(max, value));
    update({ sizes: { ...direction.sizes, [device]: next } }, group);
  }
  return (
    <div className={s.position}>
      <div className={s.caption}>
        Text size <span>{device === "phone" ? "Phone" : "Desktop"}</span>
      </div>
      <LayerMenu controls={controls} direction={direction} label="Text element" />
      <div className={s.sizeRow}>
        <button
          aria-label="Decrease text size"
          disabled={size <= min}
          onClick={() => resize(size - step)}
        >
          <Minus />
        </button>
        <input
          type="range"
          aria-label="Text size"
          aria-valuetext={size + "%"}
          min={min}
          max={max}
          value={size}
          onChange={(e) => resize(Number(e.target.value), device + selected + "-size")}
        />
        <button
          aria-label="Increase text size"
          disabled={size >= max}
          onClick={() => resize(size + step)}
        >
          <Plus />
        </button>
        <output>{size}%</output>
        <button
          title="Reset text size"
          aria-label="Reset text size"
          disabled={size === 100}
          onClick={() => resize(100)}
        >
          <RotateCcw />
        </button>
      </div>
      {selected === "headline" && size > 100 && (
        <p className={s.fitNote}>Long words stay within the canvas.</p>
      )}
    </div>
  );
}

export function PlacementTools({
  controls,
  direction
}: {
  controls: CanvasControls;
  direction: Direction;
}) {
  const { device, selected, nudge, reset } = controls;
  const point = direction.positions[device][selected];
  const directions = [
    ["left", ArrowLeft, -1, 0],
    ["up", ArrowUp, 0, -1],
    ["down", ArrowDown, 0, 1],
    ["right", ArrowRight, 1, 0]
  ] as const;
  return (
    <div className={s.position}>
      <div className={s.caption}>
        Position <span>{device === "phone" ? "Phone" : "Desktop"}</span>
      </div>
      <LayerMenu controls={controls} direction={direction} />
      <div className={s.nudge}>
        {directions.map(([name, Icon, x, y]) => (
          <button
            key={name}
            title={`Move ${name}`}
            aria-label={`Move ${name}`}
            onClick={() => nudge(selected, 4 * x, 4 * y)}
          >
            <Icon />
          </button>
        ))}
        <button
          disabled={!point}
          title="Reset position"
          aria-label="Reset position"
          onClick={reset}
        >
          <RotateCcw />
        </button>
      </div>
      <div className={s.readout} role="status">
        {point ? `X ${point.x / 10}%   Y ${point.y / 10}%` : "Original position"}
      </div>
    </div>
  );
}

function ColorRow({
  label,
  value,
  change,
  reset,
  activate,
  active
}: {
  activate?: () => void;
  active?: boolean;
  label: string;
  value: string;
  change: (hex: string) => void;
  reset?: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className={s.row} onFocus={activate}>
      <input
        type="color"
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      {activate ? (
        <button
          type="button"
          className={s.target}
          aria-pressed={active}
          title={"Use project colors for " + label.toLowerCase()}
          onClick={activate}
        >
          {label}
        </button>
      ) : (
        <span>{label}</span>
      )}
      <input
        aria-label={label + " hex"}
        type="text"
        value={draft ?? value.toUpperCase()}
        spellCheck={false}
        autoComplete="off"
        maxLength={7}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          if (/^#?[\da-f]{6}$/i.test(raw))
            change("#" + raw.replace("#", "").toLowerCase());
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {reset && (
        <button aria-label={"Reset " + label} title={"Reset " + label} onClick={reset}>
          <RotateCcw />
        </button>
      )}
    </div>
  );
}

type Hex = keyof typeof paintNames;
type Numeric = keyof typeof paintNumbers;
const groups: Record<Layer | "photo", (keyof Paint)[]> = {
  brand: ["brand", "brandFill", "brandOpacity"],
  pages: ["pages", "pagesFill", "pagesOpacity"],
  headline: ["headline", "headlineEnd", "headlineAngle"],
  body: ["body"],
  action: ["action", "actionFill", "actionEnd", "actionAngle"],
  detail: ["detail"],
  photo: ["tint", "tintOpacity"]
};

export function ColorTools({
  controls,
  direction: d,
  update,
  children
}: {
  controls: CanvasControls;
  direction: Direction;
  update: (patch: Partial<Direction>, group?: string) => void;
  children: ReactNode;
}) {
  const { view, setView, selected } = controls;
  const { ink, surface, accent } = colorsFor(d);
  const p = d.paint;
  const part = view === "Photo" ? "photo" : selected;
  const vista = d.layout === "vista";
  const defaults: Record<Hex, string> = {
    brand: vista ? "#ffffff" : ink,
    pages: vista ? "#ffffff" : ink,
    brandFill: vista ? "#0b121c" : surface,
    pagesFill: vista ? "#101420" : surface,
    headline: d.layout === "poster" ? accent : ink,
    headlineEnd:
      (p.headline ?? (d.layout === "poster" ? accent : ink)) === accent ? ink : accent,
    body: ink,
    action: contrast(p.actionFill || accent),
    actionFill: accent,
    actionEnd: ink,
    detail: ink,
    tint: surface
  };
  const [focused, focus] = useState<Hex>("headline");
  const target =
    groups[part].includes(focused) && (!focused.endsWith("End") || p[focused])
      ? focused
      : part === "photo"
        ? "tint"
        : part === "action"
          ? "actionFill"
          : part;
  const change = (patch: Paint, group?: string) =>
    update({ paint: patchPaint(p, patch) }, group);

  function color(key: Hex, hex: string, group?: string) {
    change(
      { [key]: hex, ...(key === "tint" && !p.tintOpacity ? { tintOpacity: 35 } : {}) },
      group
    );
  }
  function field(key: Hex, label: string) {
    return (
      <ColorRow
        key={key}
        label={label}
        value={p[key] ?? defaults[key]}
        change={(hex) => color(key, hex, key + "-color")}
        activate={() => focus(key)}
        active={target === key}
        reset={p[key] ? () => change({ [key]: undefined }) : undefined}
      />
    );
  }
  function range(key: Numeric, label: string, initial: number) {
    const max = paintNumbers[key][1];
    const value = p[key] ?? initial;
    return (
      <label className={s.range}>
        {label}
        <span>
          {value}
          {max === 360 ? "°" : "%"}
        </span>
        <input
          type="range"
          aria-label={label}
          min={0}
          max={max}
          value={value}
          onChange={(e) => change({ [key]: Number(e.target.value) }, key)}
        />
      </label>
    );
  }
  function gradient(
    end: "headlineEnd" | "actionEnd",
    angle: "headlineAngle" | "actionAngle"
  ) {
    return (
      <>
        <label className={s.gradient}>
          <input
            type="checkbox"
            checked={!!p[end]}
            onChange={(e) =>
              change(
                e.target.checked
                  ? { [end]: defaults[end] }
                  : { [end]: undefined, [angle]: undefined }
              )
            }
          />
          {end === "headlineEnd" ? "Gradient text" : "Gradient fill"}
        </label>
        {p[end] && (
          <>
            {field(end, "End color")}
            {range(angle, "Angle", 100)}
          </>
        )}
      </>
    );
  }
  const customized = groups[part].some((k) => p[k] !== undefined);
  return (
    <>
      <div className={s.switcher} role="group" aria-label="Color controls">
        {(["Palette", "Elements", "Photo"] as const).map((tab) => (
          <button key={tab} aria-pressed={tab === view} onClick={() => setView(tab)}>
            {tab}
          </button>
        ))}
      </div>
      {view === "Palette" ? (
        <>
          <div className={s.fields}>
            {(["base", "accent"] as const).map((key) => (
              <ColorRow
                key={key}
                label={key === "base" ? "Base" : "Accent"}
                value={key === "base" ? surface : accent}
                change={(value) => update({ [key]: value }, key)}
                reset={d[key] ? () => update({ [key]: "" }) : undefined}
              />
            ))}
          </div>
          {children}
        </>
      ) : (
        <>
          {view === "Elements" && (
            <LayerMenu controls={controls} direction={d} label="Color element" />
          )}
          <div key={part} className={s.fields}>
            {part === "photo" && (
              <>
                {field("tint", "Tint")}
                {range("tintOpacity", "Tint strength", 0)}
              </>
            )}
            {part === "headline" && (
              <>
                {field("headline", "Text")}
                {gradient("headlineEnd", "headlineAngle")}
              </>
            )}
            {part === "action" && (
              <>
                {field("action", "Text")}
                {field("actionFill", "Fill")}
                {gradient("actionEnd", "actionAngle")}
              </>
            )}
            {part === "body" && field("body", "Text")}
            {part === "detail" && field("detail", "Text")}
            {part === "brand" && (
              <>
                {field("brand", "Text")}
                {field("brandFill", "Fill")}
                {range(
                  "brandOpacity",
                  "Fill opacity",
                  p.brandFill ? 100 : vista ? 90 : 0
                )}
              </>
            )}
            {part === "pages" && (
              <>
                {field("pages", "Links")}
                {field("pagesFill", "Fill")}
                {range(
                  "pagesOpacity",
                  "Fill opacity",
                  p.pagesFill ? 100 : vista ? 59 : 0
                )}
              </>
            )}
          </div>
          <button
            className={s.restore}
            disabled={!customized}
            onClick={() =>
              change(Object.fromEntries(groups[part].map((k) => [k, undefined])))
            }
          >
            <RotateCcw size={14} /> Reset{" "}
            {part === "photo" ? "photo tint" : layers[part].toLowerCase() + " colors"}
          </button>
          <div className={s.caption}>
            <SlidersHorizontal size={15} /> Project colors
          </div>
          <p className={s.hint}>Apply to {paintNames[target].toLowerCase()}</p>
          <div className={s.strip}>
            {Array.from(
              new Set([
                surface,
                ink,
                accent,
                ...(Object.keys(paintNames) as Hex[])
                  .map((k) => p[k])
                  .filter((v): v is string => !!v)
              ])
            ).map((hex) => (
              <button
                key={hex}
                title={hex}
                aria-label={`Apply ${hex} to ${paintNames[target].toLowerCase()}`}
                onClick={() => color(target, hex)}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}

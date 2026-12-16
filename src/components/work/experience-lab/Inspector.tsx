import { ChevronDown, SwatchBook } from "lucide-react";
import {
  backgrounds,
  buttons,
  copyFields,
  goalActions,
  pages,
  goals,
  layouts,
  masks,
  motions,
  palettes,
  photos,
  presets,
  shapes,
  typefaces
} from "@/config/experience-lab";
import { colorsFor, directionFor, fields } from "@/lib/experience-lab";
import type { Direction } from "@/types/experience-lab";
import { HeroPreview, photoUrl } from "./HeroPreview";
import s from "./ExperienceLab.module.css";

export const tools = {
  Designs: "Pick a design, then tap the preview to edit it.",
  Layout: "Rearrange the hero with your current content.",
  Colors: "Start with a palette or use your brand colors.",
  Images: "Change the photograph and its frame.",
  Type: "Choose a headline font and button shape.",
  Effects: "Set the background, movement and hover.",
  Content: "Add your words and choose a goal. Shared links include this text.",
  Pages:
    "Home is included. Pick up to six more pages for your brief. The first three appear in the wide preview."
};
export type Tool = keyof typeof tools;
export const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];

type Update = (patch: Partial<Direction>, group?: string) => void;

function Choices<K extends string>({
  title,
  options,
  value,
  choose,
  kind
}: {
  title: string;
  options: Record<K, string>;
  value: K;
  choose: (key: K) => void;
  kind?: string;
}) {
  return (
    <fieldset className={s.group}>
      <legend>{title}</legend>
      <div className={s.choices} data-kind={kind}>
        {keys(options).map((key) => (
          <button key={key} aria-pressed={value === key} onClick={() => choose(key)}>
            {kind && <i data-style={key} aria-hidden="true" />}
            {options[key]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Inspector({
  tool,
  direction: d,
  update
}: {
  tool: Tool;
  direction: Direction;
  update: Update;
}) {
  const colors = colorsFor(d);
  return (
    <div className={s.inspector} id="design-tools" aria-label={tool} role="region">
      <div className={s.intro}>
        <h2>{tool}</h2>
        <p>{tools[tool]}</p>
      </div>
      {tool === "Designs" && (
        <div className={s.tiles}>
          {keys(presets).map((key) => {
            const preset = directionFor(key);
            return (
              <button
                key={key}
                aria-pressed={d.scene === key}
                onClick={() => {
                  if (key === d.scene) return;
                  // Keep words the client has written when exploring another industry.
                  for (const field of fields)
                    if (d[field] && d[field] !== presets[d.scene][field])
                      preset[field] = d[field];
                  if (d.pages.join() !== presets[d.scene].pages.join())
                    preset.pages = d.pages;
                  if (d.goal !== presets[d.scene].goal) preset.goal = d.goal;
                  update(preset);
                }}
              >
                <span className={s.thumb}>
                  <HeroPreview direction={preset} miniature />
                </span>
                <span>{presets[key].label}</span>
              </button>
            );
          })}
        </div>
      )}
      {tool === "Layout" && (
        <div className={s.tiles}>
          {keys(layouts).map((key) => (
            <button
              key={key}
              aria-pressed={d.layout === key}
              onClick={() => update({ layout: key })}
            >
              <span className={s.thumb}>
                <HeroPreview direction={{ ...d, layout: key }} miniature />
              </span>
              <span>{layouts[key]}</span>
            </button>
          ))}
        </div>
      )}
      {tool === "Colors" && (
        <>
          {(["base", "accent"] as const).map((key) => {
            const color = key === "base" ? colors.surface : colors.accent;
            const label = key === "base" ? "Base" : "Accent";
            return (
              <label key={key} className={s.custom}>
                <SwatchBook size={16} /> {label} <span>{color.toUpperCase()}</span>
                <input
                  type="color"
                  aria-label={label}
                  value={color}
                  onChange={(e) => update({ [key]: e.target.value }, key)}
                />
              </label>
            );
          })}
          <div className={s.tiles} data-colors="">
            {keys(palettes).map((key) => {
              const p = palettes[key];
              return (
                <button
                  key={key}
                  aria-pressed={d.palette === key}
                  onClick={() => update({ palette: key, accent: "", base: "" })}
                >
                  <span className={s.swatch}>
                    <i style={{ background: p.surface }} />
                    <i style={{ background: p.ink }} />
                    <i style={{ background: p.accent }} />
                  </span>
                  {p.label}
                </button>
              );
            })}
          </div>
        </>
      )}
      {tool === "Images" && (
        <>
          <Choices
            title="Photo shape"
            kind="mask"
            options={masks}
            value={d.mask}
            choose={(mask) => update({ mask })}
          />
          <div className={s.tiles} data-photos="">
            {keys(photos).map((key) => (
              <button
                key={key}
                aria-pressed={d.photo === key}
                onClick={() => update({ photo: key })}
              >
                <span
                  className={s.thumb}
                  style={{ backgroundImage: `url("${photoUrl(key)}")` }}
                />
                {photos[key]}
              </button>
            ))}
          </div>
        </>
      )}
      {tool === "Type" && (
        <>
          <div className={s.tiles} data-fonts="">
            {keys(typefaces).map((key) => (
              <button
                key={key}
                aria-pressed={d.font === key}
                onClick={() => update({ font: key })}
              >
                <span className={s.sample} data-font={key} aria-hidden="true">
                  Aa
                </span>
                {typefaces[key]}
              </button>
            ))}
          </div>
          <Choices
            title="Button shape"
            kind="shape"
            options={shapes}
            value={d.shape}
            choose={(shape) => update({ shape })}
          />
        </>
      )}
      {tool === "Effects" && (
        <>
          <Choices
            title="Background"
            kind="pattern"
            options={backgrounds}
            value={d.background}
            choose={(background) => update({ background })}
          />
          <Choices
            title="Photo motion"
            options={motions}
            value={d.motion}
            choose={(motion) => update({ motion })}
          />
          <Choices
            title="Button hover"
            options={buttons}
            value={d.button}
            choose={(button) => update({ button })}
          />
          <p className={s.motionNote}>
            Your device is set to reduced motion. Animations stay off in this preview.
          </p>
        </>
      )}
      {tool === "Pages" && (
        <>
          <p className={s.count} role="status">
            {d.pages.length} of 6 selected
          </p>
          <div className={s.choices}>
            {keys(pages).map((key) => {
              const selected = d.pages.includes(key);
              return (
                <button
                  key={key}
                  aria-pressed={selected}
                  disabled={!selected && d.pages.length >= 6}
                  onClick={() =>
                    update({
                      pages: selected
                        ? d.pages.filter((v) => v !== key)
                        : [...d.pages, key]
                    })
                  }
                >
                  {selected && (
                    <span aria-hidden="true">{d.pages.indexOf(key) + 1} · </span>
                  )}
                  {pages[key]}
                </button>
              );
            })}
          </div>
        </>
      )}
      {tool === "Content" && (
        <div className={s.inputs}>
          <label>
            Primary goal
            <select
              value={d.goal}
              onChange={(e) => {
                const goal = e.target.value as Direction["goal"];
                const suggested =
                  d.action === presets[d.scene].action ||
                  d.action === goalActions[d.goal];
                update({ goal, action: suggested ? goalActions[goal] : d.action });
              }}
            >
              {keys(goals).map((key) => (
                <option value={key} key={key}>
                  {goals[key]}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          {fields.map((key) => {
            const { label, max } = copyFields[key];
            const Control = key === "body" ? "textarea" : "input";
            return (
              <label key={key}>
                {label}{" "}
                <span aria-hidden="true">
                  {d[key].length} / {max}
                </span>
                <Control
                  name={key}
                  aria-label={label}
                  maxLength={max}
                  value={d[key]}
                  placeholder={presets[d.scene][key]}
                  onChange={(e) => update({ [key]: e.target.value }, key)}
                />
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

import type {
  backgrounds,
  buttons,
  copyFields,
  goals,
  layouts,
  layers,
  paintNames,
  paintNumbers,
  masks,
  motions,
  pages,
  palettes,
  photos,
  presets,
  shapes,
  typefaces
} from "@/config/experience-lab";

export type Scene = keyof typeof presets;
export type CopyField = keyof typeof copyFields;
export type Layer = keyof typeof layers;
export type Device = "desktop" | "phone";
// Center of the visible element, in thousandths of the canvas.
export type Point = { x: number; y: number };
export type Placements = Partial<Record<Layer, Point>>;
export type Paint = Partial<
  Record<keyof typeof paintNames, string> & Record<keyof typeof paintNumbers, number>
>;

export type Sizes = Partial<Record<Layer, number>>;

export type Direction = {
  sizes: Record<Device, Sizes>;
  positions: Record<Device, Placements>;
  paint: Paint;
  scene: Scene;
  pages: (keyof typeof pages)[];
  layout: keyof typeof layouts;
  photo: keyof typeof photos;
  palette: keyof typeof palettes;
  accent: string;
  base: string;
  font: keyof typeof typefaces;
  shape: keyof typeof shapes;
  mask: keyof typeof masks;
  background: keyof typeof backgrounds;
  button: keyof typeof buttons;
  motion: keyof typeof motions;
  goal: keyof typeof goals;
} & Record<CopyField, string>;

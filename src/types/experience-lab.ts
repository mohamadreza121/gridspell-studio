import type {
  backgrounds,
  buttons,
  copyFields,
  goals,
  layouts,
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
export type Direction = {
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

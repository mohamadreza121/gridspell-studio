import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type KeyboardEvent,
  type PointerEvent,
  type Ref
} from "react";
import type { Layer, Placements, Point, Sizes } from "@/types/experience-lab";

type Bounds = ReturnType<typeof bounds>;
type Drag = {
  id: number;
  key: Layer;
  node: HTMLElement;
  rect: Bounds;
  startX: number;
  startY: number;
  point?: Point;
};
export type PositionControl = { nudge: (key: Layer, x: number, y: number) => void };
export type PlacementEditor = {
  control: Ref<PositionControl>;
  move: (key: Layer, point?: Point) => void;
  select: (key: Layer) => void;
  highlight?: Layer;
};

function bounds(canvas: HTMLElement, node: HTMLElement) {
  const screen = canvas.getBoundingClientRect();
  const element = node.getBoundingClientRect();
  const x = element.left - screen.left + element.width / 2;
  const y = element.top - screen.top + element.height / 2;
  // The transform is relative to the preset, never relative to the last pointer move.
  return {
    x,
    y,
    width: screen.width,
    height: screen.height,
    w: element.width,
    h: element.height,
    originX: x - (parseFloat(node.style.getPropertyValue("--move-x")) || 0),
    originY: y - (parseFloat(node.style.getPropertyValue("--move-y")) || 0)
  };
}

function constrain(value: number, total: number, size: number) {
  const edge = Math.min(total / 2, size / 2 + 2);
  return Math.max(edge, Math.min(value, total - edge));
}

function place(node: HTMLElement, r: Bounds, point?: Point) {
  if (!point) {
    node.style.removeProperty("--move-x");
    node.style.removeProperty("--move-y");
    return;
  }
  const x = constrain((point.x * r.width) / 1000, r.width, r.w);
  const y = constrain((point.y * r.height) / 1000, r.height, r.h);
  node.style.setProperty("--move-x", x - r.originX + "px");
  node.style.setProperty("--move-y", y - r.originY + "px");
}

function align(
  value: number,
  total: number,
  size: number,
  snap: boolean,
  margin: number
) {
  const guides = [
    { center: total / 2, line: total / 2 },
    { center: margin + size / 2, line: margin },
    { center: total - margin - size / 2, line: total - margin }
  ];
  const guide =
    snap && guides.find((g) => Math.abs(value - g.center) < Math.min(6, total * 0.013));
  const center = constrain(guide ? guide.center : value, total, size);
  return {
    value: Math.round((center / total) * 1000),
    line: guide ? guide.line + "px" : ""
  };
}

export function usePlacement(
  positions: Placements,
  sizes: Sizes,
  editor?: PlacementEditor
) {
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);

  // Re-clamp saved centers to the actual text bounds when a font, device or viewport changes.
  useLayoutEffect(() => {
    const root = canvas.current!;
    const resized = Object.keys(sizes).length > 0;
    root.querySelectorAll<HTMLElement>("[data-part][style]").forEach((node) => {
      if (drag.current?.node !== node && !positions[node.dataset.part as Layer]) {
        node.style.removeProperty("--move-x");
        node.style.removeProperty("--move-y");
      }
    });
    if (!resized && !Object.keys(positions).length) return;
    const observer = new ResizeObserver(fit);
    function fit() {
      for (const node of root.querySelectorAll<HTMLElement>("[data-part]")) {
        if (drag.current?.node === node) continue;
        const point = positions[node.dataset.part as Layer];
        if (!point && !resized) continue;
        const rect = bounds(root, node);
        if (!rect.width || !rect.height || !rect.w) continue;
        // Resizing can shift adjacent text. Clamp the natural position too.
        place(
          node,
          rect,
          point ?? {
            x: (rect.originX / rect.width) * 1000,
            y: (rect.originY / rect.height) * 1000
          }
        );
      }
    }
    fit();
    observer.observe(root);
    root
      .querySelectorAll<HTMLElement>("[data-part]")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  });

  function nudge(key: Layer, dx: number, dy: number) {
    const root = canvas.current!;
    const node = root.querySelector<HTMLElement>(`[data-part="${key}"]`);
    if (!node || !node.getClientRects().length) return;
    const r = bounds(root, node);
    editor?.select(key);
    editor?.move(key, {
      x: align(r.x + dx, r.width, r.w, false, 0).value,
      y: align(r.y + dy, r.height, r.h, false, 0).value
    });
  }
  useImperativeHandle(editor?.control, () => ({ nudge }));

  function start(e: PointerEvent<HTMLDivElement>) {
    if (!editor || !e.isPrimary || e.button !== 0 || drag.current) return;
    suppressClick.current = false;
    const node = (e.target as Element).closest<HTMLElement>("[data-part]");
    if (!node) return;
    const key = node.dataset.part as Layer;
    node.setPointerCapture(e.pointerId);
    drag.current = {
      node,
      key,
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      rect: bounds(e.currentTarget, node)
    };
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== e.pointerId) return;
    const dx = e.clientX - current.startX,
      dy = e.clientY - current.startY;
    if (!current.point && Math.hypot(dx, dy) < (e.pointerType === "touch" ? 7 : 4))
      return;
    const { rect: r, node } = current;
    const root = e.currentTarget;
    if (!current.point) {
      suppressClick.current = true;
      node.dataset.moving = "true";
      node.focus({ preventScroll: true });
    }
    const x = align(r.x + dx, r.width, r.w, !e.altKey && dx !== 0, r.width * 0.045);
    const y = align(r.y + dy, r.height, r.h, !e.altKey && dy !== 0, r.height * 0.06);
    root.style.setProperty("--guide-x", x.line);
    root.style.setProperty("--guide-y", y.line);
    current.point = { x: x.value, y: y.value };
    place(node, r, current.point);
  }

  function finish(cancel: boolean, id?: number) {
    const current = drag.current;
    if (!current || (id !== undefined && current.id !== id)) return;
    drag.current = null;
    const { point, node, key, rect } = current;
    delete node.dataset.moving;
    const root = canvas.current!;
    root.style.removeProperty("--guide-x");
    root.style.removeProperty("--guide-y");
    if (node.hasPointerCapture(current.id)) node.releasePointerCapture(current.id);
    if (!point) return;
    if (cancel) place(node, rect, positions[key]);
    else {
      editor?.select(key);
      editor?.move(key, point);
    }
  }

  function keydown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape" && drag.current) {
      finish(true);
      return;
    }
    if (!editor || drag.current || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = (e.target as HTMLElement).dataset.part as Layer | undefined;
    if (!key) return;
    const step = e.shiftKey ? 10 : 1;
    const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
    const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
    if (dx || dy) nudge(key, dx, dy);
    else if (e.key === "Home") editor.move(key);
    else return;
    e.preventDefault();
  }

  return {
    ref: canvas,
    ...(editor && {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: (e: PointerEvent<HTMLDivElement>) => finish(false, e.pointerId),
      onPointerCancel: (e: PointerEvent<HTMLDivElement>) => finish(true, e.pointerId),
      onLostPointerCapture: (e: PointerEvent<HTMLDivElement>) =>
        finish(true, e.pointerId),
      onKeyDown: keydown,
      onClickCapture: (e: MouseEvent<HTMLDivElement>) => {
        if (suppressClick.current && e.detail !== 0) {
          e.preventDefault();
          e.stopPropagation();
        }
        suppressClick.current = false;
      }
    })
  };
}

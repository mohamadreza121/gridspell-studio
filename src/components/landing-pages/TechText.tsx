"use client";

import { useEffect, useRef } from "react";
import s from "./Contractor.module.css";

// Adapted from the supplied React Bits TechText. Keep the real heading in the
// document for layout, assistive technology and browsers without canvas.
export function TechText({ text }: { text: string }) {
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = surface.current;
    const ctx = canvas?.getContext("2d");
    const line = canvas?.parentElement;
    if (!canvas || !line || !ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const letters = Array.from(text, (char) => ({
      char,
      left: 0,
      right: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0
    }));
    let visible = false;
    let frame = 0;
    let last = 0;
    let width = 0,
      size = 0,
      baseline = 0,
      start = 0;
    let selected = -1;
    let dragging: { x: number; y: number } | null = null;
    let sweep = true;

    function schedule() {
      if (!frame && visible && !motion.matches) frame = requestAnimationFrame(paint);
    }

    const paint = (time: number) => {
      frame = 0;
      if (!visible || motion.matches || !width) return;
      const dt = Math.min(0.032, (time - last) / 1000);
      last = time;
      if (!start) start = time;
      // A single pass settles into solid type without a permanent render loop.
      const progress = (time - start) / 2400;
      if (sweep) {
        selected = letters.findIndex(
          (g) => g.char.trim() && progress * width >= g.left && progress * width < g.right
        );
        sweep = progress < 1;
      }
      ctx.clearRect(0, 0, width, canvas.clientHeight);
      let moving = false;
      letters.forEach((g, i) => {
        if (!g.char.trim()) return;
        if (!dragging || selected !== i) {
          if (Math.hypot(g.x, g.y, g.vx, g.vy) < 0.1) {
            g.x = g.y = g.vx = g.vy = 0;
          } else {
            g.vx += (-320 * g.x - 22 * g.vx) * dt;
            g.vy += (-320 * g.y - 22 * g.vy) * dt;
            g.x += g.vx * dt;
            g.y += g.vy * dt;
            moving = true;
          }
        }
        ctx.save();
        ctx.translate(g.left + g.x, baseline + g.y);
        if (i === selected) {
          ctx.strokeStyle = "#f8fafc";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 2]);
          ctx.strokeText(g.char, 0, 0);
          ctx.setLineDash([]);
          const m = ctx.measureText(g.char);
          const x = -m.actualBoundingBoxLeft - 4,
            y = -m.actualBoundingBoxAscent - 4;
          const w = m.actualBoundingBoxRight - x + 4,
            h = m.actualBoundingBoxDescent - y + 4;
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, w, h);
          ctx.fillStyle = "#eb2f33";
          for (const a of [x, x + w])
            for (const b of [y, y + h]) {
              ctx.fillRect(a - 3, b - 3, 6, 6);
              ctx.strokeRect(a - 3, b - 3, 6, 6);
            }
          if (dragging) {
            ctx.font = "bold 11px monospace";
            ctx.fillStyle = "white";
            ctx.fillText(Math.round(w - 8) + " × " + Math.round(h - 8), x, y - 10);
          }
        } else ctx.fillText(g.char, 0, 0);
        ctx.restore();
      });
      if (!canvas.dataset.painted) canvas.dataset.painted = "true";
      if (moving || sweep) schedule();
    };

    const layout = () => {
      delete canvas.dataset.painted;
      if (motion.matches) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        selected = -1;
        dragging = null;
        return;
      }
      const style = getComputedStyle(line);
      size = parseFloat(style.fontSize);
      width = canvas.clientWidth;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.font = style.fontWeight + " " + size + "px " + style.fontFamily;
      ctx.fillStyle = style.color;
      // Position each letter on the real heading's kerning and tracking.
      const node = canvas.nextElementSibling?.firstChild;
      if (!node) return;
      const range = document.createRange();
      const origin = canvas.getBoundingClientRect().left;
      let offset = 0;
      for (const g of letters) {
        range.setStart(node, offset);
        offset += g.char.length;
        range.setEnd(node, offset);
        const bounds = range.getBoundingClientRect();
        g.left = bounds.left - origin;
        g.right = bounds.right - origin;
      }
      const m = ctx.measureText(text);
      baseline =
        (canvas.clientHeight + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) /
        2;
      schedule();
    };

    const move = (event: PointerEvent) => {
      if (motion.matches || !event.isPrimary) return;
      sweep = false;
      const x = event.clientX - canvas.getBoundingClientRect().left;
      if (dragging) {
        const g = letters[selected];
        g.x = event.clientX - dragging.x;
        g.y = event.clientY - dragging.y;
        g.vx = g.vy = 0;
      } else {
        selected = letters.findIndex((g) => g.char.trim() && x >= g.left && x <= g.right);
      }
      schedule();
    };
    const press = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary || motion.matches) return;
      move(event);
      if (selected < 0) return;
      canvas.setPointerCapture(event.pointerId);
      dragging = { x: event.clientX, y: event.clientY };
    };
    const release = (event: PointerEvent) => {
      if (!event.isPrimary || (dragging && event.type === "pointerleave")) return;
      if (
        dragging &&
        event.type === "pointerup" &&
        Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) < 6
      ) {
        letters.forEach((g, i) => {
          g.vy = -size * 5 * 0.62 ** Math.abs(i - selected);
        });
      }
      dragging = null;
      selected = -1;
      schedule();
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const observer = new ResizeObserver(layout);
    observer.observe(canvas);
    intersection.observe(canvas);
    document.fonts.addEventListener("loadingdone", layout);
    motion.addEventListener("change", layout);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", press);
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("pointerleave", release);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.fonts.removeEventListener("loadingdone", layout);
      motion.removeEventListener("change", layout);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", release);
      canvas.removeEventListener("pointerleave", release);
    };
  }, [text]);

  return (
    <span className={s.tech}>
      <canvas ref={surface} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}

"use client";

import { useEffect, useRef } from "react";

import { createCan } from "./pulse-renderer";
import type { PulseFlavor } from "@/components/landing-pages/PulseFlavorData";

export function PulseCan3DRealistic({
  flavor,
  className = ""
}: {
  flavor: PulseFlavor;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadFlavor = useRef<((flavor: PulseFlavor) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;
    const compact = matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let can: ReturnType<typeof createCan>;
    try {
      can = createCan(gl, compact);
    } catch {
      // The card render remains visible when the GPU cannot compile the model.
      return;
    }
    let frame = 0;
    let visible = false;
    let elapsed = 0;
    let lastTime = 0;
    let current: Promise<HTMLImageElement> | undefined;
    const loadMap = (name: string) => {
      const image = new Image();
      image.src = `/images/pulse-drip/${name}.webp`;
      return image.decode().then(() => image);
    };
    const lid = loadMap("lid");
    let ready = false;
    const target = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    function draw(now: number) {
      if (!ready || !visible || document.hidden || reduced.matches) return;
      // Cap phone rendering at 30fps without changing the rotation speed.
      if (!lastTime || !compact || now - lastTime >= 32) {
        if (lastTime) elapsed += (now - lastTime) / 1000;
        lastTime = now;
        pointer.x += (target.x - pointer.x) * 0.052;
        pointer.y += (target.y - pointer.y) * 0.052;
        can.draw(elapsed, pointer.x, pointer.y);
      }
      frame = requestAnimationFrame(draw);
    }
    const resume = () => {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (reduced.matches) {
        elapsed = 0;
        pointer.x = pointer.y = 0;
        if (ready) can.draw(0, 0, 0);
      } else if (ready && visible && !document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, compact ? 1.5 : 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      can.resize(canvas.clientWidth, canvas.clientHeight);
      resume();
    });
    resize.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    intersection.observe(canvas);
    const move = (event: PointerEvent) => {
      target.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
      target.y = (event.offsetY / canvas.clientHeight) * 2 - 1;
    };
    const leave = () => {
      target.x = target.y = 0;
    };
    const fallback = () => {
      ready = false;
      current = undefined;
      delete canvas.dataset.ready;
      cancelAnimationFrame(frame);
    };
    canvas.addEventListener("webglcontextlost", fallback);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    loadFlavor.current = ({ key, number }) => {
      fallback();
      if (gl.isContextLost()) return;
      const wrap = loadMap(key + "-wrap");
      current = wrap;
      Promise.all([wrap, lid])
        .then(([image, plate]) => {
          if (current !== wrap) return;
          can.apply(image, plate, Number(number));
          elapsed = 0;
          can.draw(0, 0, 0);
          ready = true;
          canvas.dataset.ready = key;
          resume();
        })
        .catch(() => {
          if (current === wrap) fallback();
        });
    };
    return () => {
      fallback();
      loadFlavor.current = null;
      resize.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("webglcontextlost", fallback);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
      can.dispose();
    };
  }, []);

  useEffect(() => {
    loadFlavor.current?.(flavor);
  }, [flavor]);

  return (
    <div className={`pulse-can-realistic-root h-full w-full ${className}`}>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[48%] h-[70%] w-[66%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[86px] transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${flavor.glow}78 0%, ${flavor.glow}20 42%, transparent 73%)`
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[7.5%] left-1/2 h-[8%] w-[42%] -translate-x-1/2 rounded-full bg-black/65 blur-[22px]"
      />
      <canvas
        ref={canvasRef}
        className="relative z-10 block h-full w-full opacity-0 data-[ready]:opacity-100 drop-shadow-[0_34px_30px_rgba(0,0,0,.32)]"
        aria-label={`Interactive 3D can of Pulse Drip ${flavor.name}`}
      />
    </div>
  );
}

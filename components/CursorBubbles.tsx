"use client";
import {useEffect, useRef} from "react";

type B = {x: number; y: number; r: number; vx: number; vy: number; life: number; max: number};

/* Small glassy bubbles that trail behind the mouse pointer and float up. Mouse only (not on phones), and off when the
   visitor prefers reduced motion. */
export default function CursorBubbles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return;
    const c = ref.current!, g = c.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, last = {x: -99, y: -99};
    const bs: B[] = [];
    const size = () => { w = window.innerWidth; h = window.innerHeight; c.width = w * dpr; c.height = h * dpr; c.style.width = w + "px"; c.style.height = h + "px"; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 14) return;
      last = {x: e.clientX, y: e.clientY};
      for (let i = 0; i < 2; i++) bs.push({x: e.clientX + (Math.random() - .5) * 14, y: e.clientY + (Math.random() - .5) * 14, r: 3 + Math.random() * 7, vx: (Math.random() - .5) * .5, vy: -(.4 + Math.random() * .8), life: 0, max: 50 + Math.random() * 40});
      if (bs.length > 70) bs.splice(0, bs.length - 70);
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const draw = () => {
      g.clearRect(0, 0, w, h);
      for (let i = bs.length - 1; i >= 0; i--) {
        const b = bs[i]; b.life++; b.x += b.vx + Math.sin(b.life / 9) * .25; b.y += b.vy;
        if (b.life > b.max) { bs.splice(i, 1); continue; }
        const a = 1 - b.life / b.max;
        g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.283);
        g.fillStyle = `rgba(255,255,255,${.35 * a})`; g.fill();
        g.lineWidth = 1.2; g.strokeStyle = `rgba(21,112,239,${.7 * a})`; g.stroke();
        g.beginPath(); g.arc(b.x - b.r * .35, b.y - b.r * .35, b.r * .25, 0, 6.283); g.fillStyle = `rgba(255,255,255,${.9 * a})`; g.fill();
      }
      raf = bs.length ? requestAnimationFrame(draw) : 0;
      if (!bs.length) g.clearRect(0, 0, w, h);
    };
    window.addEventListener("pointermove", move, {passive: true});
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); window.removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]" />;
}

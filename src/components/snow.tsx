"use client";

import { useEffect, useRef } from "react";

/**
 * Falling snow on a canvas, three depth layers. Near flakes are bigger, faster
 * and drift more with the pointer, which gives the page a little parallax.
 */
export function Snow({ density = 1, className = "", dark = false, contained = false }: { density?: number; className?: string; dark?: boolean; contained?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, raf = 0, t = 0;
    let wind = 0, windTarget = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    type F = { x: number; y: number; r: number; z: number; s: number; p: number };
    let flakes: F[] = [];

    // One pre-drawn flake (with its soft edge), stamped with drawImage. Canvas
    // shadowBlur per flake per frame is very slow and made scrolling choppy.
    const R = 8;
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = R * 4;
    const sc = sprite.getContext("2d")!;
    sc.fillStyle = "#fff";
    sc.shadowColor = dark ? "transparent" : "rgba(150,120,95,0.45)";
    sc.shadowBlur = R * 0.9;
    sc.beginPath();
    sc.arc(R * 2, R * 2, R, 0, Math.PI * 2);
    sc.fill();

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(((w * h) / 9000) * density);
      flakes = Array.from({ length: n }, () => {
        const z = Math.random();
        return { x: Math.random() * w, y: Math.random() * h, z, r: 0.8 + z * 2.6, s: 0.25 + z * 0.9, p: Math.random() * Math.PI * 2 };
      });
    };
    const onMove = (e: PointerEvent) => {
      windTarget = (e.clientX / window.innerWidth - 0.5) * 1.6;
    };
    const tick = () => {
      t += 0.01;
      wind += (windTarget - wind) * 0.02;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.s;
        f.x += Math.sin(t * 2 + f.p) * 0.3 * (0.4 + f.z) + wind * f.z;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        if (f.x > w + 5) f.x = -5;
        if (f.x < -5) f.x = w + 5;
        // White on cream needs the sprite's faint warm edge to read.
        const d = f.r * 4;
        ctx.globalAlpha = 0.6 + f.z * 0.4;
        ctx.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    resize();
    tick();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density, dark]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${contained ? "absolute" : "fixed"} inset-0 z-0 h-full w-full ${className}`} />;
}

"use client";

import { useEffect, useRef } from "react";

const COLORS = [
  [196, 90, 60],   // #C45A3C terracotta
  [107, 143, 113], // #6B8F71 sage
  [212, 165, 116], // #D4A574 warm tan
  [45, 36, 32],    // #2D2420 espresso
];

function rgbStr(c: number[], a = 1) {
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  col: number[];
}

export default function ConstellationBanner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: -1, y: -1 });
  const dotsRef = useRef<Dot[]>([]);
  const dimsRef = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const DOT_COUNT = 28;

    function resize() {
      const rect = wrap!.getBoundingClientRect();
      dimsRef.current = { w: rect.width, h: rect.height };
      canvas!.width = rect.width;
      canvas!.height = rect.height;
      initDots();
    }

    function initDots() {
      const { w, h } = dimsRef.current;
      const dots: Dot[] = [];
      for (let i = 0; i < DOT_COUNT; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.35,
          r: 2,
          col: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
      dotsRef.current = dots;
    }

    function dist(a: Dot, b: Dot) {
      return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
    }

    let frameId: number;

    function tick() {
      const { w, h } = dimsRef.current;
      const dots = dotsRef.current;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      ctx!.clearRect(0, 0, w, h);

      // Move dots
      dots.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -5) d.x = w + 5;
        if (d.x > w + 5) d.x = -5;
        if (d.y < -5) d.y = h + 5;
        if (d.y > h + 5) d.y = -5;
      });

      // Draw lines
      const FAINT_DIST = 130;
      const CURSOR_DIST = 120;

      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const d2 = dist(dots[i], dots[j]);
          if (d2 > FAINT_DIST) continue;

          const midX = (dots[i].x + dots[j].x) / 2;
          const midY = (dots[i].y + dots[j].y) / 2;

          const dToMouse = mx >= 0 ? Math.sqrt((midX - mx) ** 2 + (midY - my) ** 2) : 9999;
          const cursorFactor = dToMouse < CURSOR_DIST ? 1 - dToMouse / CURSOR_DIST : 0;
          const baseAlpha = (1 - d2 / FAINT_DIST) * 0.12;
          const alpha = Math.min(1, baseAlpha + cursorFactor * 0.55);

          const grd = ctx!.createLinearGradient(dots[i].x, dots[i].y, dots[j].x, dots[j].y);
          grd.addColorStop(0, rgbStr(dots[i].col, alpha));
          grd.addColorStop(1, rgbStr(dots[j].col, alpha));

          ctx!.beginPath();
          ctx!.moveTo(dots[i].x, dots[i].y);
          ctx!.lineTo(dots[j].x, dots[j].y);
          ctx!.strokeStyle = grd;
          ctx!.lineWidth = cursorFactor > 0 ? 1.2 : 0.7;
          ctx!.stroke();
        }
      }

      // Draw dots
      dots.forEach((d) => {
        const dToMouse = mx >= 0 ? Math.sqrt((d.x - mx) ** 2 + (d.y - my) ** 2) : 9999;
        const near = dToMouse < 80 ? 1 - dToMouse / 80 : 0;
        const radius = d.r + near * 2.5;
        const alpha = 0.7 + near * 0.3;

        // Glow
        if (near > 0) {
          const glow = ctx!.createRadialGradient(d.x, d.y, 0, d.x, d.y, radius * 5);
          glow.addColorStop(0, rgbStr(d.col, near * 0.35));
          glow.addColorStop(1, rgbStr(d.col, 0));
          ctx!.fillStyle = glow;
          ctx!.beginPath();
          ctx!.arc(d.x, d.y, radius * 5, 0, Math.PI * 2);
          ctx!.fill();
        }

        ctx!.beginPath();
        ctx!.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx!.fillStyle = rgbStr(d.col, alpha);
        ctx!.fill();
      });

      frameId = requestAnimationFrame(tick);
    }

    const onMove = (e: MouseEvent) => {
      const rect = wrap!.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => {
      mouseRef.current = { x: -1, y: -1 };
    };

    wrap.addEventListener("mousemove", onMove);
    wrap.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);

    resize();
    tick();

    return () => {
      cancelAnimationFrame(frameId);
      wrap.removeEventListener("mousemove", onMove);
      wrap.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div ref={wrapRef} className="dp-constellation-banner">
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}

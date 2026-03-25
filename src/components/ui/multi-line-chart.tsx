"use client";

import React, { useMemo, useCallback } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  type Plugin,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

// Crosshair plugin
const crosshairPlugin: Plugin = {
  id: "crosshairMulti",
  afterDraw(chart) {
    const tooltip = chart.tooltip;
    if (!tooltip || !tooltip.getActiveElements().length) return;
    const ctx = chart.ctx;
    const x = tooltip.getActiveElements()[0].element.x;
    const topY = chart.chartArea.top;
    const bottomY = chart.chartArea.bottom;
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([4, 3]);
    ctx.moveTo(x, topY);
    ctx.lineTo(x, bottomY);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(128,124,255,0.35)";
    ctx.stroke();
    ctx.restore();
  },
};

const WEEKS = ["W6", "W7", "W8", "W9", "W10", "W11"];
const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
const LABELS = [...WEEKS, ...MONTHS];
const SKIP = new Set([1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);

interface LineSeries {
  label: string;
  data: number[];
  color: string;
}

interface MultiLineChartProps {
  lines: LineSeries[];
  fmt: (v: number) => string;
}

export default function MultiLineChart({ lines, fmt }: MultiLineChartProps) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableFmt = useCallback(fmt, []);

  const allVals = lines.flatMap((l) => l.data);
  const maxRaw = Math.max(...allVals);
  const padded = maxRaw * 1.15;
  const candidates = [5, 10, 20, 25, 50, 100, 200, 500];
  let niceMax = 50, step = 10;
  for (const s of candidates) {
    const m = Math.ceil(padded / s) * s;
    const ticks = m / s + 1;
    if (ticks >= 4 && ticks <= 6) { niceMax = m; step = s; break; }
  }

  const data = useMemo(() => {
    // Split each line into weeks (0-5) + months (6-17) with null gap
    const datasets = lines.flatMap((line) => {
      const weekData: (number | null)[] = [...line.data.slice(0, 6), ...Array(12).fill(null)];
      const monthData: (number | null)[] = [...Array(6).fill(null), ...line.data.slice(6)];
      const base = {
        borderColor: line.color,
        backgroundColor: "transparent",
        borderWidth: 2.5,
        pointRadius: 2.5,
        pointHoverRadius: 5,
        pointBackgroundColor: line.color,
        pointBorderColor: "#ffffff",
        pointBorderWidth: 1.5,
        tension: 0.35,
        spanGaps: false,
      };
      return [
        { ...base, label: line.label, data: weekData },
        { ...base, label: line.label, data: monthData },
      ];
    });
    return { labels: LABELS, datasets };
  }, [lines]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false as const,
    layout: { padding: { top: 16, right: 8, bottom: 8, left: 8 } },
    interaction: { mode: "index" as const, intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: false,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        external(context: any) {
          const { chart, tooltip: tip } = context;
          let el = chart.canvas.parentElement?.querySelector(".dp-cjs-tooltip") as HTMLDivElement | null;
          if (!el) {
            el = document.createElement("div");
            el.className = "dp-cjs-tooltip";
            chart.canvas.parentElement?.appendChild(el);
          }
          if (tip.opacity === 0) { el.style.opacity = "0"; return; }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const pts = (tip.dataPoints || []).filter((p: any) => p.raw != null);
          if (!pts.length) { el.style.opacity = "0"; return; }
          const period = tip.title?.[0] || "";
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const items = pts.map((p: any) =>
            `<span style="color:#fff"><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${p.dataset.borderColor || "#fff"};margin-right:5px;vertical-align:middle"></span>${p.dataset.label}: ${stableFmt(p.raw as number)}</span>`
          ).join("");
          el.innerHTML = `<span class="dp-cjs-tt-period">${period}</span>${items}`;
          el.style.opacity = "1";
          el.style.left = tip.caretX + "px";
          el.style.top = "0px";
        },
      },
    },
    scales: {
      x: {
        grid: { display: false, drawTicks: false },
        border: { display: false },
        ticks: {
          color: "#9ca3af",
          padding: 8,
          font: { family: '"Figtree", sans-serif', size: 10 },
          maxRotation: 0,
          autoSkip: false,
          callback: (_val: string | number, i: number) => SKIP.has(i) ? "" : LABELS[i],
        },
      },
      y: {
        display: true,
        min: 0,
        max: niceMax,
        grid: { color: "rgba(0,0,0,0.04)", lineWidth: 1 },
        border: { display: false },
        ticks: {
          color: "#9ca3af",
          font: { family: '"Figtree", sans-serif', size: 10 },
          stepSize: step,
          callback: (val: string | number) => {
            const n = Number(val);
            return Number.isInteger(n) ? stableFmt(n).replace(/\.0+(%?)$/, "$1") : stableFmt(n);
          },
        },
      },
    },
  }), [niceMax, stableFmt]);

  const plugins: Plugin[] = useMemo(() => [{
    id: "multiSeparator",
    afterDraw(chart) {
      const xs = chart.scales.x;
      if (!xs) return;
      const midX = Math.round((xs.getPixelForValue(5) + xs.getPixelForValue(6)) / 2);
      const { ctx, chartArea } = chart;
      ctx.save();
      ctx.strokeStyle = "rgba(0,0,0,0.08)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(midX, chartArea.top);
      ctx.lineTo(midX, chartArea.bottom);
      ctx.stroke();
      ctx.restore();
    },
  }, crosshairPlugin], []);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "0 8px", marginBottom: 6, flexShrink: 0 }}>
        <span style={{ fontFamily: '"Oxanium", sans-serif', fontSize: 10, color: "var(--text)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>
          Last 6 Weeks
        </span>
        <span style={{ fontFamily: '"Oxanium", sans-serif', fontSize: 10, color: "var(--text)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>
          Last 12 Months
        </span>
      </div>
      <div style={{ position: "relative", flex: 1, minHeight: 220 }}>
        <Line data={data} options={options} plugins={plugins} />
      </div>
    </div>
  );
}

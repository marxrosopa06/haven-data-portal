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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
);

// Crosshair plugin — draws a dashed vertical line at the hovered point
const crosshairPlugin: Plugin = {
  id: "crosshair",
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
const MONTHS = [
  "Mar", "Apr", "May", "Jun", "Jul", "Aug",
  "Sep", "Oct", "Nov", "Dec", "Jan", "Feb",
];
const LABELS = [...WEEKS, ...MONTHS];
const SKIP = new Set([1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);

interface GoalChart612Props {
  cur: number[];
  prev: number[];
  target?: { value: number; label: string };
  fmt: (v: number) => string;
}

function pad(arr: number[], leading: number, trailing: number): (number | null)[] {
  return [...Array(leading).fill(null), ...arr, ...Array(trailing).fill(null)];
}

function niceMax(values: number[]): { max: number; step: number } {
  const raw = Math.max(...values);
  if (raw === 0) return { max: 50, step: 10 };
  const padded = raw * 1.15;
  // Target exactly 4 intervals (5 tick labels including 0)
  const candidates = [5, 10, 20, 25, 50, 100, 200, 500];
  let best = { max: 50, step: 10 };
  for (const s of candidates) {
    const m = Math.ceil(padded / s) * s;
    const ticks = m / s + 1; // includes 0
    if (ticks >= 4 && ticks <= 6) { best = { max: m, step: s }; break; }
  }
  return best;
}

export default function GoalChart612({ cur, prev, target, fmt }: GoalChart612Props) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableFmt = useCallback(fmt, []);

  const weeklyCY = cur.slice(0, 6);
  const monthlyCY = cur.slice(6);
  const weeklyPY = prev.slice(0, 6);
  const monthlyPY = prev.slice(6);

  const weekScale = niceMax([...weeklyCY, ...weeklyPY]);
  const monthScale = niceMax([...monthlyCY, ...monthlyPY]);

  const data = useMemo(() => ({
    labels: LABELS,
    datasets: [
      {
        label: "Current Year",
        data: pad(weeklyCY, 0, 12),
        borderColor: "#3D3D3D",
        backgroundColor: "rgba(0,27,250,0.08)",
        fill: true,
        borderWidth: 2.5,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        pointBackgroundColor: "#3D3D3D",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        tension: 0.35,
        spanGaps: false,
        yAxisID: "yLeft",
      },
      {
        label: "Previous Year",
        data: pad(weeklyPY, 0, 12),
        borderColor: "rgba(200,200,210,0.6)",
        backgroundColor: "transparent",
        borderWidth: 1.5,
        borderDash: [4, 3],
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: "rgba(200,200,210,0.8)",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 1,
        tension: 0.35,
        spanGaps: false,
        yAxisID: "yLeft",
      },
      {
        label: "Current Year",
        data: pad(monthlyCY, 6, 0),
        borderColor: "#3D3D3D",
        backgroundColor: "rgba(0,27,250,0.08)",
        fill: true,
        borderWidth: 2.5,
        pointRadius: 3.5,
        pointHoverRadius: 6,
        pointBackgroundColor: "#3D3D3D",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        tension: 0.35,
        spanGaps: false,
        yAxisID: "yRight",
      },
      {
        label: "Previous Year",
        data: pad(monthlyPY, 6, 0),
        borderColor: "rgba(200,200,210,0.6)",
        backgroundColor: "transparent",
        borderWidth: 1.5,
        borderDash: [4, 3],
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: "rgba(200,200,210,0.8)",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 1,
        tension: 0.35,
        spanGaps: false,
        yAxisID: "yRight",
      },
    ],
  }), [weeklyCY, weeklyPY, monthlyCY, monthlyPY]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false as const,
    layout: { padding: { top: 20, right: 8, bottom: 0, left: 8 } },
    interaction: { mode: "index" as const, intersect: false },
    plugins: {
      legend: { display: false },
      filler: {},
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
          font: { family: '"Figtree", sans-serif', size: 10, weight: "normal" as const },
          maxRotation: 0,
          autoSkip: false,
          callback: (_val: string | number, i: number) => SKIP.has(i) ? "" : LABELS[i],
        },
      },
      yLeft: {
        position: "left" as const,
        display: true,
        min: 0,
        max: weekScale.max,
        grid: { color: "rgba(0,0,0,0.04)", lineWidth: 1 },
        border: { display: false },
        ticks: {
          color: "#9ca3af",
          font: { family: '"Figtree", sans-serif', size: 10 },
          stepSize: weekScale.step,
          callback: (val: string | number) => {
            const n = Number(val);
            return Number.isInteger(n) ? stableFmt(n).replace(/\.0+(%?)$/, "$1") : stableFmt(n);
          },
        },
      },
      yRight: {
        position: "right" as const,
        display: true,
        min: 0,
        max: monthScale.max,
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: "#9ca3af",
          font: { family: '"Figtree", sans-serif', size: 10 },
          stepSize: monthScale.step,
          callback: (val: string | number) => {
            const n = Number(val);
            return Number.isInteger(n) ? stableFmt(n).replace(/\.0+(%?)$/, "$1") : stableFmt(n);
          },
        },
      },
    },
  }), [weekScale.max, monthScale.max, stableFmt]);

  const plugins: Plugin[] = useMemo(() => {
    const separatorPlugin: Plugin = {
      id: "separator612",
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
    };

    const targetPlugin: Plugin = {
      id: "targetLine612",
      afterDraw(chart) {
        if (!target) return;
        const { ctx, chartArea, scales } = chart;
        const xs = scales.x;
        if (!xs || !scales.yLeft || !scales.yRight) return;
        const sepX = Math.round((xs.getPixelForValue(5) + xs.getPixelForValue(6)) / 2);
        const yW = scales.yLeft.getPixelForValue(target.value * (weekScale.max / monthScale.max));
        const yM = scales.yRight.getPixelForValue(target.value);
        ctx.save();
        ctx.strokeStyle = "rgba(245,158,11,0.5)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(chartArea.left, yW);
        ctx.lineTo(sepX, yW);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sepX, yM);
        ctx.lineTo(chartArea.right, yM);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(245,158,11,0.7)";
        ctx.font = '600 9px "Oxanium", sans-serif';
        ctx.textAlign = "right";
        ctx.fillText(target.label, chartArea.right - 4, yM - 6);
        ctx.restore();
      },
    };

    const ptLabelPlugin: Plugin = {
      id: "ptLabels612",
      afterDatasetDraw(chart, args) {
        const meta = chart.getDatasetMeta(args.index);
        const raw = chart.data.datasets[args.index].data;
        const isPrevYear = args.index === 1 || args.index === 3;
        if (isPrevYear) return; // only label current year
        const ctx = chart.ctx;
        ctx.save();
        ctx.font = '700 12px "Oxanium", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "#111827";
        let first = -1;
        let last = -1;
        for (let i = 0; i < raw.length; i++) {
          if (raw[i] != null) {
            if (first === -1) first = i;
            last = i;
          }
        }
        for (const idx of [first, last]) {
          if (idx === -1) continue;
          const pt = meta.data[idx];
          if (pt) {
            // white bg pill behind label
            const txt = stableFmt(raw[idx] as number);
            const w = ctx.measureText(txt).width + 10;
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            const rx = pt.x - w / 2, ry = pt.y - 22, rw = w, rh = 16, r = 8;
            ctx.moveTo(rx + r, ry);
            ctx.lineTo(rx + rw - r, ry);
            ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + r);
            ctx.lineTo(rx + rw, ry + rh - r);
            ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - r, ry + rh);
            ctx.lineTo(rx + r, ry + rh);
            ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - r);
            ctx.lineTo(rx, ry + r);
            ctx.quadraticCurveTo(rx, ry, rx + r, ry);
            ctx.closePath();
            ctx.fill();
            ctx.shadowColor = "rgba(0,0,0,0.08)";
            ctx.shadowBlur = 4;
            ctx.shadowOffsetY = 2;
            ctx.fill();
            ctx.shadowColor = "transparent";
            ctx.fillStyle = "#111827";
            ctx.fillText(txt, pt.x, pt.y - 10);
          }
        }
        ctx.restore();
      },
    };

    return [separatorPlugin, targetPlugin, ptLabelPlugin, crosshairPlugin];
  }, [target, weekScale.max, monthScale.max, stableFmt]);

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

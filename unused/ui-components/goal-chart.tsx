"use client";

import React, { useRef, useEffect, useCallback } from "react";
import {
  Chart as ChartJS,
  LineController,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  type Plugin,
} from "chart.js";

ChartJS.register(LineController, CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

const WEEKS = ["W6", "W7", "W8", "W9", "W10", "W11"];
const MONTHS = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
const LABELS = [...WEEKS, ...MONTHS];

interface GoalChartProps {
  cur: number[];
  prev: number[];
  fmt: (v: number) => string;
}

export default function GoalChart({ cur, prev, fmt }: GoalChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<ChartJS | null>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableFmt = useCallback(fmt, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    const dividerPlugin: Plugin = {
      id: "divider612",
      afterDraw(chart) {
        const { ctx: c, chartArea, scales } = chart;
        if (!chartArea || !scales.x) return;
        const xPx = scales.x.getPixelForValue(5.5);
        c.save();
        c.setLineDash([3, 3]);
        c.strokeStyle = "rgba(130,135,200,0.25)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(xPx, chartArea.top);
        c.lineTo(xPx, chartArea.bottom);
        c.stroke();
        c.restore();
      },
    };

    const pointLabelPlugin: Plugin = {
      id: "pointLabels",
      afterDatasetsDraw(chart) {
        const ds = chart.data.datasets[0];
        if (!ds) return;
        const meta = chart.getDatasetMeta(0);
        const last = meta.data[meta.data.length - 1];
        if (!last) return;
        const { ctx: c } = chart;
        c.save();
        c.font = '500 9px "JetBrains Mono", monospace';
        c.fillStyle = "#4d6fff";
        c.textAlign = "right";
        c.textBaseline = "bottom";
        const val = ds.data[ds.data.length - 1];
        c.fillText(stableFmt(val as number), last.x + 1, last.y - 3);
        c.restore();
      },
    };

    const SKIP = new Set([1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);

    chartRef.current = new ChartJS(ctx, {
      type: "line",
      data: {
        labels: LABELS,
        datasets: [
          {
            label: "Current Year",
            data: cur,
            borderColor: "#4d6fff",
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHoverBackgroundColor: "#4d6fff",
            tension: 0.3,
            fill: false,
          },
          {
            label: "Previous Year",
            data: prev,
            borderColor: "rgba(241,53,96,0.55)",
            borderWidth: 1.5,
            pointRadius: 0,
            pointHoverRadius: 3,
            pointHoverBackgroundColor: "#f13560",
            tension: 0.3,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        layout: { padding: { top: 14, right: 8, bottom: 0, left: 0 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1a1b40",
            titleColor: "#e8eaf8",
            bodyColor: "#6b6f9e",
            borderColor: "#272860",
            borderWidth: 1,
            titleFont: { family: '"JetBrains Mono", monospace', size: 10 },
            bodyFont: { family: '"JetBrains Mono", monospace', size: 10 },
            callbacks: {
              label: (item) => `  ${item.dataset.label}: ${stableFmt(item.raw as number)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: "rgba(30,32,80,0.8)", lineWidth: 0.5 },
            border: { display: false },
            ticks: {
              color: "#4a4e70",
              font: { family: '"JetBrains Mono", monospace', size: 8.5 },
              maxRotation: 0,
              autoSkip: false,
              callback(_val, i) {
                return SKIP.has(i) ? "" : LABELS[i];
              },
            },
          },
          y: {
            position: "left",
            grid: { color: "rgba(30,32,80,0.8)", lineWidth: 0.5 },
            border: { display: false },
            ticks: {
              color: "#4a4e70",
              font: { family: '"JetBrains Mono", monospace', size: 8.5 },
              maxTicksLimit: 4,
              callback: (v) => stableFmt(v as number),
            },
          },
        },
      },
      plugins: [dividerPlugin, pointLabelPlugin],
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [cur, prev, stableFmt]);

  return <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "110px" }} />;
}

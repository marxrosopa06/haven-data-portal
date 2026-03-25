"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";

type Period = "daily" | "weekly" | "monthly";

interface MorphingAreaChartProps {
  daily: number[];
  weekly: number[];
  monthly: number[];
  label: string;
  accentColor?: string;
  externalPeriod?: Period;
  onPeriodChange?: (p: Period) => void;
}

function formatLabel(period: Period, index: number, total: number): string {
  const now = new Date();
  if (period === "daily") {
    const d = new Date(now);
    d.setDate(d.getDate() - (total - 1 - index));
    return d.toLocaleDateString("en-US", { weekday: "short" });
  }
  if (period === "weekly") {
    const weekNum = 52 - (total - 1 - index);
    return `W${weekNum > 0 ? weekNum : weekNum + 52}`;
  }
  const d = new Date(now);
  d.setMonth(d.getMonth() - (total - 1 - index));
  return d.toLocaleDateString("en-US", { month: "short" });
}

function formatVal(raw: number, label: string): string {
  if (label.includes("GGR")) return "$" + (raw * 1000000).toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (label.includes("Wagered")) return "$" + (raw * 1000000).toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (label.includes("Bet")) return (raw * 1000000).toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (label.includes("Users")) return (raw * 1000).toLocaleString("en-US", { maximumFractionDigits: 0 });
  return raw.toString();
}

function formatShortVal(raw: number, label: string): string {
  if (label.includes("GGR")) return "$" + raw.toFixed(1) + "M";
  if (label.includes("Wagered")) return "$" + raw.toFixed(0) + "M";
  if (label.includes("Bet")) return raw.toFixed(1) + "M";
  if (label.includes("Users")) return raw.toFixed(0) + "K";
  return raw.toString();
}

function buildPath(data: number[], width: number, height: number, padX: number, padTop: number, padBot: number): {
  line: string; area: string; points: { x: number; y: number }[];
} {
  const n = data.length;
  if (n === 0) return { line: "", area: "", points: [] };

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBot;

  const points = data.map((v, i) => ({
    x: padX + (i / (n - 1)) * usableW,
    y: padTop + usableH - ((v - min) / range) * usableH,
  }));

  let line = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    line += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }

  const area = `${line} L${points[n - 1].x},${height - padBot} L${points[0].x},${height - padBot} Z`;
  return { line, area, points };
}

export function PeriodBar({ period, onChange }: { period: Period; onChange: (p: Period) => void }) {
  return (
    <>
      {(["daily", "weekly", "monthly"] as Period[]).map((p) => (
        <button
          key={p}
          className={`dp-area-period-btn ${period === p ? "active" : ""}`}
          onClick={(e) => { e.stopPropagation(); onChange(p); }}
        >
          {p === "daily" ? "Daily" : p === "weekly" ? "Weekly" : "Monthly"}
        </button>
      ))}
    </>
  );
}

export default function MorphingAreaChart({ daily, weekly, monthly, label, accentColor = "#E8856E", externalPeriod, onPeriodChange }: MorphingAreaChartProps) {
  const [displayPeriod, setDisplayPeriod] = useState<Period>(externalPeriod ?? "daily");
  const period = displayPeriod;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const prevExternalRef = useRef(externalPeriod);

  // Detect external period changes and trigger collapse animation
  useEffect(() => {
    if (externalPeriod && externalPeriod !== prevExternalRef.current) {
      prevExternalRef.current = externalPeriod;
      setHoverIdx(null);
      setCollapsed(true);
      setTimeout(() => {
        setDisplayPeriod(externalPeriod);
        setAnimKey((k) => k + 1);
        setCollapsed(false);
      }, 180);
    }
  }, [externalPeriod]);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 360 });

  // Responsive sizing
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) setDims({ w: width, h: height });
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const data = period === "daily" ? daily : period === "weekly" ? weekly : monthly;
  const W = dims.w;
  const H = dims.h;
  const PAD_X = 60;
  const PAD_TOP = 30;
  const PAD_BOT = 48;

  const { line, area, points } = useMemo(() => buildPath(data, W, H, PAD_X, PAD_TOP, PAD_BOT), [data, W, H]);
  const labels = useMemo(() => data.map((_, i) => formatLabel(period, i, data.length)), [period, data.length]);

  // Per-point variance
  const pointVars = useMemo(() => {
    return data.map((v, i) => {
      if (i === 0) return { change: "—", up: true };
      const prev = data[i - 1];
      const pct = prev !== 0 ? ((v - prev) / prev) * 100 : 0;
      const sign = pct >= 0 ? "+" : "";
      return { change: `${sign}${pct.toFixed(1)}%`, up: pct >= 0 };
    });
  }, [data]);

  // Max increase / decrease
  const { maxUpIdx, maxDownIdx } = useMemo(() => {
    let maxUp = -Infinity, maxDown = Infinity;
    let upIdx = -1, downIdx = -1;
    for (let i = 1; i < data.length; i++) {
      const prev = data[i - 1];
      const pct = prev !== 0 ? ((data[i] - prev) / prev) * 100 : 0;
      if (pct > maxUp) { maxUp = pct; upIdx = i; }
      if (pct < maxDown) { maxDown = pct; downIdx = i; }
    }
    return { maxUpIdx: maxUp > 0 ? upIdx : -1, maxDownIdx: maxDown < 0 ? downIdx : -1 };
  }, [data]);

  // Y-axis ticks
  const yTicks = useMemo(() => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const steps = 5;
    return Array.from({ length: steps }, (_, i) => {
      const val = min + (range / (steps - 1)) * i;
      const y = PAD_TOP + (H - PAD_TOP - PAD_BOT) - ((val - min) / range) * (H - PAD_TOP - PAD_BOT);
      return { val, y };
    });
  }, [data, H]);

  const switchPeriod = useCallback((p: Period) => {
    if (onPeriodChange) {
      // Let the external handler update, useEffect above will handle animation
      onPeriodChange(p);
    } else {
      setHoverIdx(null);
      setCollapsed(true);
      setTimeout(() => {
        setDisplayPeriod(p);
        setAnimKey((k) => k + 1);
        setCollapsed(false);
      }, 180);
    }
  }, [onPeriodChange]);

  const [pathLen, setPathLen] = useState(800);
  const lineRef = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (lineRef.current) setPathLen(lineRef.current.getTotalLength());
  }, [line]);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let closest = 0;
    let minDist = Infinity;
    for (let i = 0; i < points.length; i++) {
      const dist = Math.abs(points[i].x - x);
      if (dist < minDist) { minDist = dist; closest = i; }
    }
    setHoverIdx(closest);
  }, [points, W]);

  const gradientId = `area-grad-${label.replace(/\s/g, "")}-${animKey}`;

  return (
    <div ref={containerRef} className="dp-area-chart-v2">
      {/* Inline period switcher if no external control */}
      {!externalPeriod && !onPeriodChange && (
        <div className="dp-area-periods-inline">
          <PeriodBar period={period} onChange={switchPeriod} />
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className={`dp-area-svg-v2 ${collapsed ? "dp-area-collapsed" : ""}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {yTicks.map((t, i) => (
          <line key={i} x1={PAD_X} y1={t.y} x2={W - 10} y2={t.y}
            stroke="var(--border)" strokeWidth="0.5" opacity="0.5" />
        ))}

        {/* Y-axis labels */}
        {yTicks.map((t, i) => (
          <text key={i} x={PAD_X - 12} y={t.y + 3} textAnchor="end"
            fill="var(--muted)" fontSize="10" fontFamily="'Figtree', sans-serif" fontWeight="400">
            {formatShortVal(t.val, label)}
          </text>
        ))}

        {/* X-axis labels */}
        {points.map((p, i) => (
          <text key={i} x={p.x} y={H - PAD_BOT + 24} textAnchor="middle"
            fill="var(--muted)" fontSize="10" fontFamily="'Figtree', sans-serif" fontWeight="400">
            {labels[i]}
          </text>
        ))}

        {/* Area fill */}
        <path key={`area-${animKey}`} d={area} fill={`url(#${gradientId})`}
          className="dp-area-fill-v2" />

        {/* Line */}
        <path
          key={`line-${animKey}`} ref={lineRef} d={line}
          fill="none" stroke={accentColor} strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
          style={{ strokeDasharray: pathLen, strokeDashoffset: pathLen, animation: `dp-draw-line-v2 1s ease-out forwards` }}
        />

        {/* Data point dots */}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={hoverIdx === i ? 5 : 3}
            fill={hoverIdx === i ? accentColor : "var(--surface)"}
            stroke={accentColor} strokeWidth="2"
            style={{ transition: "r 0.15s ease" }} />
        ))}

        {/* Max increase badge — always above the point, clamped to chart area */}
        {maxUpIdx >= 0 && points[maxUpIdx] && (() => {
          const px = Math.max(PAD_X + 28, Math.min(W - 28, points[maxUpIdx].x));
          const py = Math.max(PAD_TOP + 4, points[maxUpIdx].y - 28);
          return (
            <g>
              <rect x={px - 28} y={py} width="56" height="18" rx="9"
                fill="rgba(47,243,193,0.15)" stroke="#7BC5A3" strokeWidth="0.5" />
              <text x={px} y={py + 12} textAnchor="middle"
                fill="#7BC5A3" fontSize="10" fontWeight="700" fontFamily="'Figtree', sans-serif">
                ▲ {pointVars[maxUpIdx]?.change}
              </text>
            </g>
          );
        })()}

        {/* Max decrease badge — above the point if too close to bottom, else below */}
        {maxDownIdx >= 0 && points[maxDownIdx] && (() => {
          const px = Math.max(PAD_X + 28, Math.min(W - 28, points[maxDownIdx].x));
          const tooLow = points[maxDownIdx].y + 28 > H - PAD_BOT;
          const py = tooLow ? points[maxDownIdx].y - 28 : points[maxDownIdx].y + 8;
          return (
            <g>
              <rect x={px - 28} y={py} width="56" height="18" rx="9"
                fill="rgba(255,107,138,0.15)" stroke="#E8856E" strokeWidth="0.5" />
              <text x={px} y={py + 12} textAnchor="middle"
                fill="#E8856E" fontSize="10" fontWeight="700" fontFamily="'Figtree', sans-serif">
                ▼ {pointVars[maxDownIdx]?.change}
              </text>
            </g>
          );
        })()}

        {/* Hover crosshair */}
        {hoverIdx !== null && points[hoverIdx] && (
          <line
            x1={points[hoverIdx].x} y1={PAD_TOP}
            x2={points[hoverIdx].x} y2={H - PAD_BOT}
            stroke={accentColor} strokeWidth="1" strokeDasharray="4 3" opacity="0.3"
          />
        )}
      </svg>

      {/* Tooltip — compact pill */}
      {hoverIdx !== null && points[hoverIdx] && (
        <div
          className="dp-area-tooltip-v2"
          style={{ left: `${(points[hoverIdx].x / W) * 100}%` }}
        >
          <span className="dp-area-tt-period font-mono">{labels[hoverIdx]}</span>
          <span className="dp-area-tt-value">{formatVal(data[hoverIdx], label)}</span>
          <span className={`dp-area-tt-change ${pointVars[hoverIdx].up ? "up" : "down"}`}>
            {pointVars[hoverIdx].up ? "▲" : "▼"} {pointVars[hoverIdx].change}
          </span>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useCallback, useEffect } from "react";
import GoalChart612 from "@/components/ui/goal-chart-612";
import ChartModal from "@/components/ui/chart-modal";
import AnimatedCounter from "@/components/ui/animated-counter";
import TextScramble from "@/components/ui/text-scramble";
import MultiLineChart from "@/components/ui/multi-line-chart";
import MorphingAreaChart, { PeriodBar } from "@/components/ui/morphing-area-chart";

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function getDateContext(): string {
  const now = new Date();
  const day = now.toLocaleDateString("en-US", { weekday: "long" });
  const date = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const week = Math.ceil(((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7);
  return `${day}, ${date} · Week ${week}`;
}


const GAME_TYPES = [
  { label: "Furniture", short: "Furn", ggr: 54, users: 48, prevGgr: 52, prevUsers: 50 },
  { label: "Kitchen", short: "Kit", ggr: 22, users: 16, prevGgr: 24, prevUsers: 18 },
  { label: "Haven Exclusive", short: "Bed", ggr: 14, users: 10, prevGgr: 12, prevUsers: 8 },
  { label: "Décor", short: "Déc", ggr: 10, users: 26, prevGgr: 12, prevUsers: 24 },
];

const CAT_COLORS = ["#F4C67A", "#E8856E", "#7BC5A3", "#3D3D3D"];

const SPLIT_REVENUE_VALUES = [
  { label: "Furniture", value: "$5.3M", color: CAT_COLORS[0], wow: "+3.2%", wowUp: true, mom: "+8.1%", momUp: true, yoy: "+12.4%", yoyUp: true },
  { label: "Kitchen", value: "$2.3M", color: CAT_COLORS[1], wow: "-1.8%", wowUp: false, mom: "-4.2%", momUp: false, yoy: "+6.1%", yoyUp: true },
  { label: "Haven Exclusive", value: "$1.4M", color: CAT_COLORS[2], wow: "+2.1%", wowUp: true, mom: "+5.6%", momUp: true, yoy: "+18.2%", yoyUp: true },
  { label: "Décor", value: "$1.0M", color: CAT_COLORS[3], wow: "-0.5%", wowUp: false, mom: "-2.1%", momUp: false, yoy: "+3.8%", yoyUp: true },
];
const SPLIT_USERS_VALUES = [
  { label: "Furniture", value: "149K", color: CAT_COLORS[0], wow: "+1.8%", wowUp: true, mom: "+4.2%", momUp: true, yoy: "+9.6%", yoyUp: true },
  { label: "Kitchen", value: "52K", color: CAT_COLORS[1], wow: "-2.4%", wowUp: false, mom: "-5.1%", momUp: false, yoy: "+3.2%", yoyUp: true },
  { label: "Haven Exclusive", value: "31K", color: CAT_COLORS[2], wow: "+3.6%", wowUp: true, mom: "+7.8%", momUp: true, yoy: "+22.1%", yoyUp: true },
  { label: "Décor", value: "80K", color: CAT_COLORS[3], wow: "+0.8%", wowUp: true, mom: "+2.4%", momUp: true, yoy: "+5.3%", yoyUp: true },
];

type SplitItem = { label: string; value: string; color: string; wow: string; wowUp: boolean; mom: string; momUp: boolean; yoy: string; yoyUp: boolean };

function useRotatingIndex(length: number, interval: number) {
  const [idx, setIdx] = useState(0);
  const [sliding, setSliding] = useState(false);
  useEffect(() => {
    const t = setInterval(() => {
      setSliding(true);
      setTimeout(() => { setIdx((i) => (i + 1) % length); setSliding(false); }, 300);
    }, interval);
    return () => clearInterval(t);
  }, [length, interval]);
  return { idx, sliding };
}

function RotatingValue({ items, idx, sliding }: { items: SplitItem[]; idx: number; sliding: boolean }) {
  const cur = items[idx];
  return (
    <div className="dp-rotating-value">
      <div className={`dp-rotating-inner ${sliding ? "dp-slide-out" : "dp-slide-in"}`}>
        <span className="dp-goal-value" style={{ marginTop: 0 }}>{cur.value}</span>
        <span className="dp-rotating-cat" style={{ fontSize: 12 }}>
          <span className="dp-rotating-dot" style={{ background: cur.color }} />
          {cur.label}
        </span>
      </div>
    </div>
  );
}

function RotatingBadges({ items, idx, sliding }: { items: SplitItem[]; idx: number; sliding: boolean }) {
  const cur = items[idx];
  return (
    <div style={{ overflow: "hidden", height: 24 }}>
      <div className={`dp-rotating-inner ${sliding ? "dp-slide-out" : "dp-slide-in"}`} style={{ gap: 6 }}>
        <Badge label="W" value={cur.wow} up={cur.wowUp} />
        <Badge label="M" value={cur.mom} up={cur.momUp} />
        <Badge label="Y" value={cur.yoy} up={cur.yoyUp} />
      </div>
    </div>
  );
}

const KPI_DATA = [
  {
    label: "Total Revenue", value: "$4.27M", change: "↑ 8.3%", up: true, cls: "kpi-dark",
    wow: "+8.3%", mom: "+12.1%", yoy: "+18.4%",
    daily:   [3.8, 4.1, 3.9, 4.0, 4.3, 4.1, 4.27],
    weekly:  [3.2, 3.4, 3.1, 3.5, 3.7, 3.9, 3.8, 4.27],
    monthly: [2.8, 3.1, 3.4, 3.2, 3.0, 3.3, 3.5, 3.7, 3.6, 3.9, 4.0, 4.27],
  },
  {
    label: "Total GMV", value: "$182.4M", change: "↑ 5.1%", up: true, cls: "kpi-dark",
    wow: "+5.1%", mom: "+9.8%", yoy: "+22.3%",
    daily:   [170, 175, 168, 172, 178, 180, 182.4],
    weekly:  [152, 158, 155, 162, 166, 170, 175, 182.4],
    monthly: [140, 145, 152, 148, 155, 158, 162, 160, 166, 170, 175, 182.4],
  },
  {
    label: "Total Orders", value: "248K", change: "↓ 1.2%", up: false, cls: "kpi-dark",
    wow: "-1.2%", mom: "-3.4%", yoy: "+6.1%",
    daily:   [25.6, 25.2, 25.8, 25.0, 24.6, 25.1, 24.8],
    weekly:  [27, 26.8, 26.5, 26.2, 25.8, 25.4, 25.1, 24.8],
    monthly: [27.5, 27.2, 27, 26.8, 26.5, 26.2, 25.8, 25.6, 25.4, 25.1, 25.0, 24.8],
  },
  {
    label: "Active Customers", value: "312,450", change: "↑ 3.6%", up: true, cls: "kpi-dark",
    wow: "+3.6%", mom: "+7.2%", yoy: "+15.8%",
    daily:   [298, 302, 295, 305, 308, 310, 312],
    weekly:  [278, 282, 285, 290, 292, 298, 305, 312],
    monthly: [268, 272, 278, 280, 285, 288, 292, 290, 298, 302, 305, 312],
  },
];

/* All metric insights — rotates every 5s. Tag prefix for category badge. */
type Insight = { tag: string; text: string };
const INSIGHTS: Insight[] = [
  { tag: "REV", text: "Total Revenue reached $4.27M, up 8.3% this week" },
  { tag: "GMV", text: "Total wagered hit $182.4M, up 5.1% weekly" },
  { tag: "ORDERS", text: "Order count at 248K, down 1.2% this week" },
  { tag: "CUST", text: "312K active customers this week, up 3.6%" },
  { tag: "GOAL", text: "Haven Exclusive market share at 18.4%, +1.2%" },
  { tag: "GOAL", text: "Haven Direct reached 31.2%, up 7.8% yearly" },
  { tag: "GOAL", text: "142 active suppliers, 5 more than last month" },
  { tag: "GOAL", text: "89 active wholesalers, +14 yearly" },
  { tag: "CAT", text: "Furniture holds 54% of total revenue, up from 52%" },
  { tag: "CAT", text: "Kitchen revenue share dropped to 22%" },
  { tag: "CAT", text: "Haven Exclusive customers now 10%, up from 8%" },
  { tag: "CAT", text: "Décor account for 26% of active customers" },
];

const GOAL_METRICS = [
  {
    category: "Market Share",
    title: "Haven Exclusive",
    currentVal: "18.4%",

    wow: "+1.2%", wowUp: true,
    mom: "-0.8%", momUp: false,
    yoy: "+4.1%", yoyUp: true,
    cur: [16.1, 17.4, 15.8, 16.9, 17.6, 18.4, 14.2, 14.8, 15.1, 15.6, 16.0, 16.4, 16.9, 17.1, 17.5, 17.8, 18.0, 18.4],
    prev: [12.3, 12.8, 12.1, 13.0, 13.4, 13.9, 11.0, 11.4, 11.8, 12.0, 12.5, 12.8, 13.0, 13.3, 13.5, 13.8, 14.0, 14.2],
    fmt: (v: number) => v.toFixed(1) + "%",
    target: { value: 20, label: "Target 20%" },
  },
  {
    category: "Market Share",
    title: "Haven Direct",
    currentVal: "31.2%",

    wow: "+0.6%", wowUp: true,
    mom: "-1.4%", momUp: false,
    yoy: "+7.8%", yoyUp: true,
    cur: [29.0, 30.1, 28.4, 29.8, 30.5, 31.2, 24.0, 24.8, 25.4, 26.0, 26.8, 27.4, 27.9, 28.5, 29.0, 29.4, 30.1, 31.2],
    prev: [22.0, 22.8, 22.1, 23.0, 23.4, 23.9, 20.0, 20.4, 20.8, 21.2, 21.6, 22.0, 22.2, 22.6, 22.9, 23.1, 23.4, 23.8],
    fmt: (v: number) => v.toFixed(1) + "%",
    target: { value: 35, label: "Target 35%" },
  },
  {
    category: "Publishers",
    title: "Active Suppliers",
    currentVal: "142",

    wow: "+3", wowUp: true,
    mom: "+5", momUp: true,
    yoy: "+22", yoyUp: true,
    cur: [128, 132, 129, 135, 138, 142, 108, 110, 112, 114, 116, 118, 120, 124, 128, 132, 136, 142],
    prev: [104, 106, 105, 108, 110, 112, 96, 97, 98, 100, 101, 102, 104, 105, 107, 108, 110, 112],
    fmt: (v: number) => Math.round(v).toString(),
    target: { value: 150, label: "Target 150" },
  },
  {
    category: "Publishers",
    title: "Active Wholesalers",
    currentVal: "89",

    wow: "+2", wowUp: true,
    mom: "-1", momUp: false,
    yoy: "+14", yoyUp: true,
    cur: [81, 83, 80, 84, 86, 89, 68, 69, 70, 71, 72, 73, 74, 76, 78, 80, 83, 89],
    prev: [68, 69, 68, 70, 71, 73, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 73],
    fmt: (v: number) => Math.round(v).toString(),
    target: { value: 100, label: "Target 100" },
  },
  {
    category: "Revenue by Category",
    title: "Revenue",
    currentVal: "100%",
    isSplit: true,

    wow: "+0.3%", wowUp: true,
    mom: "-0.5%", momUp: false,
    yoy: "+2.1%", yoyUp: true,
    cur: [52, 53, 51, 53, 54, 54, 50, 51, 52, 52, 53, 53, 54, 54, 53, 54, 53, 54],
    prev: [22, 23, 24, 23, 22, 22, 24, 24, 23, 23, 22, 22, 23, 22, 23, 22, 22, 22],
    // lines: Slots(cur), Live(prev), OoS(extra1), Décor(extra2)
    extra1: [12, 11, 12, 12, 13, 14, 11, 11, 12, 12, 13, 13, 13, 14, 14, 14, 14, 14],
    extra2: [14, 13, 13, 12, 11, 10, 15, 14, 13, 13, 12, 12, 10, 10, 10, 10, 11, 10],
    fmt: (v: number) => v.toFixed(0) + "%",
  },
  {
    category: "Customers by Category",
    title: "Active Customers",
    currentVal: "100%",
    isSplit: true,

    wow: "+0.5%", wowUp: true,
    mom: "+0.2%", momUp: true,
    yoy: "+3.4%", yoyUp: true,
    cur: [48, 49, 47, 48, 49, 48, 50, 50, 49, 49, 48, 48, 48, 48, 49, 48, 48, 48],
    prev: [16, 17, 18, 17, 16, 16, 18, 18, 17, 17, 16, 16, 17, 16, 17, 16, 16, 16],
    extra1: [10, 9, 10, 10, 10, 10, 8, 8, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10],
    extra2: [26, 25, 25, 25, 25, 26, 24, 24, 25, 25, 26, 26, 25, 26, 24, 26, 26, 26],
    fmt: (v: number) => v.toFixed(0) + "%",
  },
];

function Badge({ label, value, up }: { label: string; value: string; up: boolean }) {
  return (
    <div className={`dp-g-badge ${up ? "up" : "down"} font-mono`}>
      {label} {up ? "▲" : "▼"} {value}
    </div>
  );
}


function SplitModalContent({ m, items, splitLines, onClose, sourceRect }: {
  m: typeof GOAL_METRICS[0];
  items: SplitItem[];
  splitLines: { label: string; data: number[]; color: string }[];
  onClose: () => void;
  sourceRect?: DOMRect | null;
}) {
  const { idx, sliding } = useRotatingIndex(items.length, 4000);
  const cur = items[idx];
  return (
    <ChartModal
      open
      onClose={onClose}
      sourceRect={sourceRect}
      title={m.title}
      value=""
      badges={[]}
      legend={
        <div className="dp-goal-legend" style={{ marginTop: 20 }}>
          {splitLines.map((sl, si) => (
            <div key={si} className="dp-legend-item font-mono">
              <div className="dp-legend-line" style={{ background: sl.color }} />
              {sl.label}
            </div>
          ))}
        </div>
      }
    >
      {/* Rotating value + category mirroring the card layout */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div className="dp-rotating-value" style={{ height: 52 }}>
          <div className={`dp-rotating-inner ${sliding ? "dp-slide-out" : "dp-slide-in"}`}>
            <span className="dp-goal-value" style={{ marginTop: 0, fontSize: 36 }}>{cur.value}</span>
            <span className="dp-rotating-cat" style={{ fontSize: 13 }}>
              <span className="dp-rotating-dot" style={{ background: cur.color }} />
              {cur.label}
            </span>
          </div>
        </div>
        <div style={{ overflow: "hidden", height: 24, flexShrink: 0 }}>
          <div className={`dp-rotating-inner ${sliding ? "dp-slide-out" : "dp-slide-in"}`} style={{ gap: 6 }}>
            <Badge label="W" value={cur.wow} up={cur.wowUp} />
            <Badge label="M" value={cur.mom} up={cur.momUp} />
            <Badge label="Y" value={cur.yoy} up={cur.yoyUp} />
          </div>
        </div>
      </div>
      <MultiLineChart lines={splitLines} fmt={m.fmt} />
    </ChartModal>
  );
}

function SplitGoalCard({ m, items, onMaximize, splitLines, children }: {
  m: typeof GOAL_METRICS[0];
  items: SplitItem[];
  onMaximize: (e: React.MouseEvent) => void;
  splitLines: { label: string; data: number[]; color: string }[];
  children: React.ReactNode;
}) {
  const { idx, sliding } = useRotatingIndex(items.length, 6000);
  return (
    <div className="dp-goal-card">
      <button className="dp-maximize-btn" onClick={(e) => onMaximize(e)} title="Maximize">
        <MaximizeIcon />
      </button>
      <div className="dp-goal-top">
        <div className="dp-goal-meta">
          <div className="dp-goal-category font-mono">{m.category}</div>
          <div className="dp-goal-title">{m.title}</div>
          <RotatingValue items={items} idx={idx} sliding={sliding} />
        </div>
        <RotatingBadges items={items} idx={idx} sliding={sliding} />
      </div>
      <div className="dp-goal-chart-wrap">
        <MultiLineChart lines={splitLines} fmt={m.fmt} />
      </div>
      {children}
    </div>
  );
}

const MaximizeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
    <path d="M4 12L12 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M6 4h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function InsightTicker() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % INSIGHTS.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="dp-insight-ticker">
      <span className="dp-insight-tag font-mono" data-tag={INSIGHTS[idx].tag}>{INSIGHTS[idx].tag}</span>
      <TextScramble text={INSIGHTS[idx].text} className="dp-insight-text" />
    </div>
  );
}


type Period = "daily" | "weekly" | "monthly";

export default function AnalyticsPage() {
  const [expandedChart, setExpandedChart] = useState<number | null>(null);
  const [expandedKpi, setExpandedKpi] = useState<number | null>(null);
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [kpiPeriod, setKpiPeriod] = useState<Period>("monthly");

  const openChart = useCallback((idx: number, e: React.MouseEvent) => {
    const card = (e.currentTarget as HTMLElement).closest(".dp-goal-card");
    if (card) setSourceRect(card.getBoundingClientRect());
    setExpandedChart(idx);
  }, []);

  const copyValue = useCallback((value: string, idx: number) => {
    navigator.clipboard.writeText(value);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1200);
  }, []);

  return (
    <>
      <div className="dp-topbar">
        <div>
          <div className="dp-page-title">{getGreeting()}</div>
          <div className="dp-date-context font-mono">{getDateContext()}</div>
        </div>
        <InsightTicker />
      </div>
      <div className="dp-content">
        {/* Top Line */}
        <div className="dp-bento">
          <div className="dp-bento-header">
            <span className="dp-bento-title">Top Line</span>
          </div>
          <div className="dp-kpi-grid">
            {KPI_DATA.map((kpi, i) => (
                <div key={i} className={`dp-kpi-card ${kpi.cls}`} onClick={() => copyValue(kpi.value, i)}>
                  {copiedIdx === i && <div className="dp-copy-toast">Copied!</div>}
                  <button
                    className="dp-kpi-expand-btn"
                    onClick={(e) => { e.stopPropagation(); setExpandedKpi(i); }}
                    title="View chart"
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M4 12L12 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M6 4h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <div className="dp-kpi-label font-mono">{kpi.label}</div>
                  <AnimatedCounter value={kpi.value} className="dp-kpi-value" />
                  <div className={`dp-kpi-change ${kpi.up ? "up" : "down"} font-mono dp-kpi-change-badge`}>
                    {kpi.change} vs last week
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Company Goals */}
        <div className="dp-bento">
          <div className="dp-bento-header">
            <span className="dp-bento-title">Company Goals</span>
          </div>
          <div className="dp-goals-grid">
            {GOAL_METRICS.map((m, i) => {
              const isSplit = "isSplit" in m && m.isSplit;
              const splitLines = isSplit ? [
                { label: GAME_TYPES[0].label, data: m.cur, color: CAT_COLORS[0] },
                { label: GAME_TYPES[1].label, data: m.prev, color: CAT_COLORS[1] },
                { label: GAME_TYPES[2].label, data: (m as typeof m & { extra1: number[] }).extra1, color: CAT_COLORS[2] },
                { label: GAME_TYPES[3].label, data: (m as typeof m & { extra2: number[] }).extra2, color: CAT_COLORS[3] },
              ] : null;

              const splitItems = m.category.includes("Revenue") ? SPLIT_REVENUE_VALUES : SPLIT_USERS_VALUES;
              const legend = (
                <div className="dp-goal-legend">
                  {isSplit && splitLines ? (
                    splitLines.map((sl, si) => (
                      <div key={si} className="dp-legend-item font-mono">
                        <div className="dp-legend-line" style={{ background: sl.color }} />
                        {sl.label}
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="dp-legend-item font-mono">
                        <div className="dp-legend-line" style={{ background: "#001bfa" }} />
                        Current Year
                      </div>
                      <div className="dp-legend-item font-mono">
                        <div className="dp-legend-line-dashed" />
                        Previous Year
                      </div>
                      <div className="dp-legend-item font-mono">
                        <svg width="16" height="4" style={{ flexShrink: 0 }}>
                          <line x1="0" y1="2" x2="16" y2="2" stroke="rgba(245,158,11,0.5)" strokeWidth="1.5" strokeDasharray="4 3" />
                        </svg>
                        Target
                      </div>
                    </>
                  )}
                </div>
              );

              if (isSplit && splitLines) {
                return (
                  <SplitGoalCard key={i} m={m} items={splitItems} onMaximize={(e: React.MouseEvent) => openChart(i, e)} splitLines={splitLines}>
                    {legend}
                  </SplitGoalCard>
                );
              }

              return (
                <div key={i} className="dp-goal-card">
                  <button className="dp-maximize-btn" onClick={(e) => openChart(i, e)} title="Maximize">
                    <MaximizeIcon />
                  </button>
                  <div className="dp-goal-top">
                    <div className="dp-goal-meta">
                      <div className="dp-goal-category font-mono">{m.category}</div>
                      <div className="dp-goal-title">{m.title}</div>
                      <div className="dp-goal-value">{m.currentVal}</div>
                    </div>
                    <div className="dp-goal-badges">
                      <Badge label="W" value={m.wow} up={m.wowUp} />
                      <Badge label="M" value={m.mom} up={m.momUp} />
                      <Badge label="Y" value={m.yoy} up={m.yoyUp} />
                    </div>
                  </div>
                  <div className="dp-goal-chart-wrap">
                    <GoalChart612 cur={m.cur} prev={m.prev} target={m.target} fmt={m.fmt} />
                  </div>
                  {legend}
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="dp-bento">
          <div className="dp-bento-header">
            <span className="dp-bento-title">Category Breakdown</span>
          </div>
          <div className="dp-split-grid dp-split-grid-fill">
            {([
              { title: "Revenue by Category", valKey: "ggr" as const, prevKey: "prevGgr" as const },
              { title: "Customers by Category", valKey: "users" as const, prevKey: "prevUsers" as const },
            ]).map((card, ci) => {
              const segs = GAME_TYPES.map((gt, i) => ({
                ...gt, color: CAT_COLORS[i],
                cur: gt[card.valKey], prev: gt[card.prevKey],
                diff: gt[card.valKey] - gt[card.prevKey],
              }));
              return (
                <div key={ci} className="dp-split-card dp-split-card-fill">
                  <div className="dp-split-title font-mono">{card.title}</div>
                  <div className="dp-stacked-bar-tall">
                    {segs.map((seg, si) => (
                      <div
                        key={si}
                        className="dp-stacked-seg-tall"
                        style={{ width: `${seg.cur}%`, background: seg.color }}
                        title={`${seg.label}: ${seg.cur}%`}
                      >
                        <span className="dp-seg-label">{seg.short}</span>
                        <span className="dp-seg-pct">{seg.cur}%</span>
                      </div>
                    ))}
                  </div>
                  <div className="dp-stacked-legend-below">
                    {segs.map((seg, si) => (
                      <div key={si} className="dp-stacked-legend-item">
                        <span className="dp-stacked-dot" style={{ background: seg.color }} />
                        <span className="dp-stacked-label">{seg.label}</span>
                        <span className="dp-stacked-val font-mono">{seg.cur}%</span>
                        {seg.diff !== 0 && (
                          <span className={`dp-stacked-diff font-mono ${seg.diff > 0 ? "up" : "down"}`}>
                            {seg.diff > 0 ? "+" : ""}{seg.diff}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Expanded chart modal */}
      {expandedChart !== null && (() => {
        const m = GOAL_METRICS[expandedChart];
        const isSplit = "isSplit" in m && m.isSplit;
        const splitLines = isSplit ? [
          { label: GAME_TYPES[0].label, data: m.cur, color: CAT_COLORS[0] },
          { label: GAME_TYPES[1].label, data: m.prev, color: CAT_COLORS[1] },
          { label: GAME_TYPES[2].label, data: (m as typeof m & { extra1: number[] }).extra1, color: CAT_COLORS[2] },
          { label: GAME_TYPES[3].label, data: (m as typeof m & { extra2: number[] }).extra2, color: CAT_COLORS[3] },
        ] : null;

        if (isSplit && splitLines) {
          const splitItems = m.category.includes("Revenue") ? SPLIT_REVENUE_VALUES : SPLIT_USERS_VALUES;
          return (
            <SplitModalContent
              m={m}
              items={splitItems}
              splitLines={splitLines}
              onClose={() => setExpandedChart(null)}
              sourceRect={sourceRect}
            />
          );
        }

        return (
          <ChartModal
            open
            onClose={() => setExpandedChart(null)}
            sourceRect={sourceRect}
            title={m.title}
            value={m.currentVal}
            badges={[
              { label: "W", value: m.wow, up: m.wowUp },
              { label: "M", value: m.mom, up: m.momUp },
              { label: "Y", value: m.yoy, up: m.yoyUp },
            ]}
          >
            <GoalChart612 cur={m.cur} prev={m.prev} target={"target" in m ? m.target : undefined} fmt={m.fmt} />
          </ChartModal>
        );
      })()}

      {/* KPI expanded chart modal */}
      {expandedKpi !== null && (() => {
        const kpi = KPI_DATA[expandedKpi];
        return (
          <ChartModal
            open
            onClose={() => setExpandedKpi(null)}
            sourceRect={sourceRect}
            title={kpi.label}
            value={kpi.value}
            badges={[
              { label: "W", value: kpi.wow, up: kpi.wow.startsWith("+") },
              { label: "M", value: kpi.mom, up: kpi.mom.startsWith("+") },
              { label: "Y", value: kpi.yoy, up: kpi.yoy.startsWith("+") },
            ]}
            legend={
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 16 }}>
                <PeriodBar period={kpiPeriod} onChange={setKpiPeriod} />
              </div>
            }
          >
            <MorphingAreaChart
              daily={kpi.daily}
              weekly={kpi.weekly}
              monthly={kpi.monthly}
              label={kpi.label}
              accentColor="#001bfa"
              externalPeriod={kpiPeriod}
              onPeriodChange={setKpiPeriod}
            />
          </ChartModal>
        );
      })()}
    </>
  );
}

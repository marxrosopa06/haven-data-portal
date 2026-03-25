"use client";

import React, { useState, useCallback, useRef } from "react";

const EXAMPLE_QUERIES = [
  "Which suppliers drove the highest revenue uplift vs average in W12?",
  "Compare customer retention between Haven Exclusive vs Wholesale in Feb 2026",
  "Correlation between ambassador activity and order volume in Q1 2026",
];

const TIMELINE_STEPS = [
  { label: "Data Ingestion", desc: "Loading order_daily_summary + ambassador_sessions" },
  { label: "Assumption Checks", desc: "Normality, linearity, outlier detection" },
  { label: "Running Test", desc: "Pearson product-moment correlation" },
  { label: "Generating Results", desc: "Computing coefficients, CI, p-values" },
];

// Chart data — 10 evenly spaced points
const CHART_DATA = [
  { x: 36, y: 152, label: "5h", val: "$1.1M" },
  { x: 82, y: 142, label: "10h", val: "$1.4M" },
  { x: 128, y: 130, label: "15h", val: "$1.8M" },
  { x: 174, y: 118, label: "20h", val: "$2.2M" },
  { x: 220, y: 105, label: "25h", val: "$2.6M" },
  { x: 266, y: 92, label: "30h", val: "$3.1M" },
  { x: 312, y: 78, label: "35h", val: "$3.5M" },
  { x: 358, y: 62, label: "40h", val: "$3.9M" },
  { x: 404, y: 46, label: "45h", val: "$4.4M" },
  { x: 448, y: 28, label: "50h", val: "$4.8M" },
];

export default function StatisticsPage() {
  const [query, setQuery] = useState(
    "Run a correlation test between ambassador activity and order volume across Q1 2026"
  );
  const [analysing, setAnalysing] = useState(false);
  const [timelineStep, setTimelineStep] = useState(-1);
  const [hasResult, setHasResult] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const runAnalysis = useCallback(() => {
    setAnalysing(true);
    setHasResult(false);
    setTimelineStep(0);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step < TIMELINE_STEPS.length) {
        setTimelineStep(step);
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setAnalysing(false);
          setTimelineStep(-1);
          setHasResult(true);
        }, 600);
      }
    }, 1200);
  }, []);

  const handleChartHover = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 460;
    let closest = 0;
    let minDist = Infinity;
    for (let i = 0; i < CHART_DATA.length; i++) {
      const dist = Math.abs(CHART_DATA[i].x - x);
      if (dist < minDist) { minDist = dist; closest = i; }
    }
    setHoverIdx(closest);
  }, []);

  // Build line path from points (segmented with circle markers)
  const linePath = CHART_DATA.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${CHART_DATA[CHART_DATA.length - 1].x},162 L${CHART_DATA[0].x},162 Z`;

  return (
    <>
      <div className="dp-topbar">
        <div>
          <div className="dp-page-title">Analysis Workspace</div>
        </div>
        <div className="dp-topbar-right">
          <button className="dp-data-export-btn">History</button>
        </div>
      </div>

      <div className="dp-stat-layout">
        {/* Query card */}
        <div className="dp-stat-query-card">
          <div className="dp-stat-query-label">
            Natural Language Query
            <span className="dp-stat-query-badge">Claude Analyser</span>
          </div>
          <textarea
            className="dp-stat-textarea"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a statistical question about your casino data..."
          />
          <div className="dp-stat-query-footer">
            <div className="dp-stat-query-source">
              Analysing order_daily_summary · ambassador_sessions
            </div>
            <button
              className={`dp-stat-analyse-btn ${analysing ? "loading" : ""}`}
              onClick={runAnalysis}
              disabled={analysing}
            >
              {analysing ? (
                <>
                  <span className="dp-stat-spinner" />
                  Analysing...
                </>
              ) : (
                "Analyse ↗"
              )}
            </button>
          </div>
        </div>

        {/* Timeline floating bar */}
        {analysing && (
          <div className="dp-stat-timeline">
            {TIMELINE_STEPS.map((step, i) => (
              <div key={i} className={`dp-stat-timeline-step ${i < timelineStep ? "done" : i === timelineStep ? "active" : ""}`}>
                <div className="dp-stat-timeline-dot">
                  {i < timelineStep ? (
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 8l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  ) : i === timelineStep ? (
                    <span className="dp-stat-timeline-pulse" />
                  ) : null}
                </div>
                <div>
                  <div className="dp-stat-timeline-label">{step.label}</div>
                  <div className="dp-stat-timeline-desc">{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Example queries */}
        <div className="dp-stat-examples">
          {EXAMPLE_QUERIES.map((q, i) => (
            <div key={i} className="dp-stat-example-pill" onClick={() => setQuery(q)}>
              {q}
            </div>
          ))}
        </div>

        {hasResult && (
          <>
            {/* Analysis type */}
            <div className="dp-stat-type-badge">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <circle cx="4" cy="12" r="2" fill="currentColor" />
                <circle cx="7" cy="8" r="2" fill="currentColor" />
                <circle cx="10" cy="10" r="2" fill="currentColor" />
                <circle cx="13" cy="4" r="2" fill="currentColor" />
              </svg>
              Correlation · Pearson Product-Moment
            </div>

            {/* Results: chart + metrics */}
            <div className="dp-stat-results">
              {/* Chart */}
              <div className="dp-stat-chart-card">
                <div className="dp-stat-chart-title">Ambassador Activity vs Order Volume (Q1 2026)</div>
                <div className="dp-stat-chart-area">
                  <svg
                    ref={svgRef}
                    width="100%" height="100%" viewBox="0 0 460 200"
                    onMouseMove={handleChartHover}
                    onMouseLeave={() => setHoverIdx(null)}
                    style={{ cursor: "crosshair" }}
                  >
                    <defs>
                      <linearGradient id="stat-area-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3D3D3D" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#3D3D3D" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    {[0, 1, 2, 3].map((i) => (
                      <line key={i} x1="32" y1={20 + i * 36} x2="452" y2={20 + i * 36}
                        stroke="var(--border)" strokeWidth="0.5" opacity="0.5" />
                    ))}
                    {/* Bottom axis */}
                    <line x1="32" y1="162" x2="452" y2="162" stroke="var(--border)" strokeWidth="0.8" opacity="0.7" />
                    {/* Mean reference line */}
                    <line x1="32" y1="92" x2="452" y2="92" stroke="#E8856E" strokeWidth="1" strokeDasharray="6 4" opacity="0.35" />
                    {/* Y-axis labels */}
                    {["$5M", "$3.5M", "$2M", "$0.5M"].map((l, i) => (
                      <text key={i} x="28" y={24 + i * 36} textAnchor="end" fontSize="7" fontWeight="400"
                        fill="var(--muted)" fontFamily="'Work Sans', sans-serif">{l}</text>
                    ))}
                    {/* X-axis labels */}
                    {CHART_DATA.filter((_, i) => i % 2 === 1).map((p) => (
                      <text key={p.label} x={p.x} y={176} textAnchor="middle" fontSize="7" fontWeight="400"
                        fill="var(--muted)" fontFamily="'Work Sans', sans-serif">{p.label}</text>
                    ))}
                    {/* Area fill */}
                    <path d={areaPath} fill="url(#stat-area-grad)" />
                    {/* Line segments */}
                    <path d={linePath} fill="none" stroke="#3D3D3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    {/* Circle markers at each point */}
                    {CHART_DATA.map((p, i) => (
                      <circle key={i} cx={p.x} cy={p.y} r={hoverIdx === i ? 5 : 3.5}
                        fill={hoverIdx === i ? "#3D3D3D" : "var(--surface)"}
                        stroke="#3D3D3D" strokeWidth="2"
                        style={{ transition: "r 0.1s" }} />
                    ))}
                    {/* First value label */}
                    <rect x={CHART_DATA[0].x - 18} y={CHART_DATA[0].y - 20} width="36" height="16" rx="8" fill="#fff" />
                    <text x={CHART_DATA[0].x} y={CHART_DATA[0].y - 9} textAnchor="middle" fontSize="8" fontWeight="700"
                      fill="#111827" fontFamily="'Work Sans', sans-serif">{CHART_DATA[0].val}</text>
                    {/* Last value label */}
                    <rect x={CHART_DATA[9].x - 18} y={CHART_DATA[9].y - 20} width="36" height="16" rx="8" fill="#fff" />
                    <text x={CHART_DATA[9].x} y={CHART_DATA[9].y - 9} textAnchor="middle" fontSize="8" fontWeight="700"
                      fill="#111827" fontFamily="'Work Sans', sans-serif">{CHART_DATA[9].val}</text>
                    {/* Crosshair */}
                    {hoverIdx !== null && (
                      <line x1={CHART_DATA[hoverIdx].x} y1={20} x2={CHART_DATA[hoverIdx].x} y2={162}
                        stroke="#E8856E" strokeWidth="1" strokeDasharray="4 3" opacity="0.4" />
                    )}
                  </svg>
                  {/* Tooltip */}
                  {hoverIdx !== null && (
                    <div className="dp-stat-chart-tooltip" style={{ left: `${(CHART_DATA[hoverIdx].x / 460) * 100}%` }}>
                      <span className="dp-stat-chart-tt-period">{CHART_DATA[hoverIdx].label}</span>
                      <span className="dp-stat-chart-tt-val">{CHART_DATA[hoverIdx].val}</span>
                    </div>
                  )}
                </div>
                {/* Legend */}
                <div className="dp-stat-chart-legend">
                  <div className="dp-stat-legend-item">
                    <div style={{ width: 14, height: 2, background: "#3D3D3D", borderRadius: 1 }} />
                    <span>Order Volume</span>
                  </div>
                  <div className="dp-stat-legend-item">
                    <svg width="14" height="4"><line x1="0" y1="2" x2="14" y2="2" stroke="#E8856E" strokeWidth="1" strokeDasharray="4 2" /></svg>
                    <span>Mean ($3M)</span>
                  </div>
                </div>
              </div>

              {/* Stat metrics */}
              <div className="dp-stat-metrics-card">
                <div className="dp-stat-metric highlight">
                  <div className="dp-stat-metric-label">Pearson R</div>
                  <div className="dp-stat-metric-value">0.847</div>
                  <div className="dp-stat-metric-sub">Strong positive</div>
                </div>
                <div className="dp-stat-metric">
                  <div className="dp-stat-metric-label">P-Value</div>
                  <div className="dp-stat-metric-value">&lt; 0.001</div>
                  <div className="dp-stat-metric-sub">Highly significant</div>
                </div>
                <div className="dp-stat-metric">
                  <div className="dp-stat-metric-label">R²</div>
                  <div className="dp-stat-metric-value">0.717</div>
                  <div className="dp-stat-metric-sub">71.7% variance explained</div>
                </div>
                <div className="dp-stat-metric">
                  <div className="dp-stat-metric-label">Sample Size</div>
                  <div className="dp-stat-metric-value">84</div>
                  <div className="dp-stat-metric-sub">Daily observations</div>
                </div>
              </div>
            </div>

            {/* Interpretation */}
            <div className="dp-stat-interp-card">
              <div className="dp-stat-interp-title">
                <span className="dp-stat-interp-icon">✦</span>
                Interpretation
              </div>
              <div className="dp-stat-interp-text">
                There is a <strong>strong positive correlation</strong> between ambassador activity hours and total order volume across Q1 2026.
                The Pearson coefficient of <span className="dp-stat-highlight">r = 0.847</span> indicates that as ambassador hours increase,
                order volume increases proportionally. The model explains <span className="dp-stat-highlight">71.7% of the variance</span> in
                order volume, with a p-value of <strong>&lt; 0.001</strong>, confirming the relationship is statistically significant.
                Each additional ambassador hour is associated with approximately <span className="dp-stat-highlight">$52,400</span> in
                incremental order volume.
              </div>
            </div>

            {/* Source footer */}
            <div className="dp-stat-source-footer">
              Sources: order_daily_summary · ambassador_sessions
              <span className="dp-stat-time-badge">8.4s</span>
              · Ran 2 hours ago
            </div>
          </>
        )}
      </div>
    </>
  );
}

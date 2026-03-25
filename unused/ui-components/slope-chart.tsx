"use client";

import { useEffect, useState } from "react";

interface SlopeSegment {
  label: string;
  prev: number;
  cur: number;
  color: string;
}

interface SlopeChartProps {
  segments: SlopeSegment[];
  height?: number;
}

export default function SlopeChart({ segments, height = 200 }: SlopeChartProps) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const allVals = segments.flatMap((s) => [s.prev, s.cur]);
  const maxVal = Math.max(...allVals);
  const minVal = Math.min(...allVals);
  const range = maxVal - minVal || 1;

  const padTop = 28;
  const padBot = 20;
  const plotH = height - padTop - padBot;

  const yFor = (v: number) => padTop + plotH - ((v - minVal) / range) * plotH;

  const leftX = 80;
  const rightX = 280;

  // Y-axis ticks
  const ticks = 5;
  const tickVals: number[] = [];
  for (let i = 0; i <= ticks; i++) tickVals.push(minVal + (range / ticks) * i);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width="360" height={height} viewBox={`0 0 360 ${height}`} style={{ overflow: "visible" }}>
        {/* Grid lines */}
        {tickVals.map((v, i) => (
          <line key={i} x1={leftX} y1={yFor(v)} x2={rightX} y2={yFor(v)} stroke="var(--border)" strokeWidth="1" />
        ))}

        {/* Column labels */}
        <text x={leftX} y={padTop - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--muted)" fontFamily="'Oxanium', sans-serif">
          LAST PERIOD
        </text>
        <text x={rightX} y={padTop - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--muted)" fontFamily="'Oxanium', sans-serif">
          CURRENT
        </text>

        {/* Slope lines */}
        {segments.map((seg, i) => {
          const y1 = yFor(seg.prev);
          const y2 = yFor(seg.cur);
          const grew = seg.cur > seg.prev;
          const diff = seg.cur - seg.prev;

          return (
            <g key={i}>
              {/* Line */}
              <line
                x1={leftX}
                y1={y1}
                x2={animated ? rightX : leftX}
                y2={animated ? y2 : y1}
                stroke={seg.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ transition: "all 0.8s cubic-bezier(0.2,0,0,1)", transitionDelay: `${i * 100}ms` }}
              />

              {/* Left dot */}
              <circle cx={leftX} cy={y1} r="4" fill={seg.color} />

              {/* Right dot */}
              <circle
                cx={animated ? rightX : leftX}
                cy={animated ? y2 : y1}
                r="5"
                fill={seg.color}
                stroke="#ffffff"
                strokeWidth="2"
                style={{ transition: "all 0.8s cubic-bezier(0.2,0,0,1)", transitionDelay: `${i * 100}ms` }}
              />

              {/* Left label */}
              <text x={leftX - 12} y={y1 + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)" fontFamily="'Oxanium', sans-serif">
                {seg.prev}%
              </text>

              {/* Right label + diff */}
              <text
                x={animated ? rightX + 12 : leftX + 12}
                y={animated ? y2 + 4 : y1 + 4}
                textAnchor="start"
                fontSize="11"
                fontWeight="700"
                fill="var(--text)"
                fontFamily="'Oxanium', sans-serif"
                style={{ transition: "all 0.8s cubic-bezier(0.2,0,0,1)", transitionDelay: `${i * 100}ms` }}
              >
                {seg.cur}%
              </text>

              {/* Diff badge */}
              {diff !== 0 && (
                <text
                  x={animated ? rightX + 46 : leftX + 46}
                  y={animated ? y2 + 4 : y1 + 4}
                  textAnchor="start"
                  fontSize="9"
                  fontWeight="700"
                  fill={grew ? "#059669" : "#dc2626"}
                  fontFamily="'Oxanium', sans-serif"
                  style={{ transition: "all 0.8s cubic-bezier(0.2,0,0,1)", transitionDelay: `${i * 100}ms` }}
                >
                  {grew ? "▲" : "▼"} {Math.abs(diff)}
                </text>
              )}

              {/* Category name on left side */}
              <text x={leftX - 12} y={y1 - 8} textAnchor="end" fontSize="9" fill="var(--muted)" fontFamily="'Oxanium', sans-serif">
                {seg.label}
              </text>
            </g>
          );
        })}

        {/* Vertical axes */}
        <line x1={leftX} y1={padTop} x2={leftX} y2={padTop + plotH} stroke="var(--border)" strokeWidth="1" />
        <line x1={rightX} y1={padTop} x2={rightX} y2={padTop + plotH} stroke="var(--border)" strokeWidth="1" />
      </svg>
    </div>
  );
}

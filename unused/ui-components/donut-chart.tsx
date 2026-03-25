"use client";

import React, { useMemo, useId } from "react";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  title: string;
}

const SIZE = 140;
const STROKE = 20;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = SIZE / 2;

export default function DonutChart({ segments, title }: DonutChartProps) {
  const id = useId();

  const total = useMemo(
    () => segments.reduce((sum, s) => sum + s.value, 0),
    [segments]
  );

  const arcs = useMemo(() => {
    let offset = 0;
    return segments.map((seg) => {
      const fraction = total > 0 ? seg.value / total : 0;
      const dashLen = fraction * CIRCUMFERENCE;
      const dashGap = CIRCUMFERENCE - dashLen;
      const rotation = offset * 360 - 90; // start from 12 o'clock
      offset += fraction;
      return { ...seg, dashLen, dashGap, rotation, fraction };
    });
  }, [segments, total]);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Title */}
      <span
        className="text-xs tracking-wide uppercase"
        style={{ color: "var(--muted)" }}
      >
        {title}
      </span>

      {/* SVG Donut */}
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="block"
        >
          {/* Background track */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="var(--surface2)"
            strokeWidth={STROKE}
          />

          {/* Segments */}
          {arcs.map((arc, i) => (
            <circle
              key={`${id}-seg-${i}`}
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              stroke={arc.color}
              strokeWidth={STROKE}
              strokeDasharray={`${arc.dashLen} ${arc.dashGap}`}
              strokeLinecap="butt"
              transform={`rotate(${arc.rotation} ${CENTER} ${CENTER})`}
              style={{
                animation: `donut-draw-${i} 0.8s ease-out ${i * 0.12}s both`,
              }}
            />
          ))}
        </svg>

        {/* Center label */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ pointerEvents: "none" }}
        >
          <span
            style={{
              fontFamily: "var(--font-oxanium), 'Oxanium', sans-serif",
              fontWeight: 800,
              fontSize: "22px",
              lineHeight: 1,
              color: "var(--text)",
            }}
          >
            {total.toLocaleString()}
          </span>
          <span
            className="mt-0.5"
            style={{
              fontSize: "10px",
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Total
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {segments.map((seg, i) => (
          <div key={`${id}-leg-${i}`} className="flex items-center gap-1.5">
            <span
              className="inline-block shrink-0 rounded-full"
              style={{
                width: 8,
                height: 8,
                backgroundColor: seg.color,
              }}
            />
            <span
              style={{
                fontSize: "12px",
                color: "var(--muted)",
                whiteSpace: "nowrap",
              }}
            >
              {seg.label}
              <span style={{ color: "var(--text)", marginLeft: 4 }}>
                {seg.value.toLocaleString()}
              </span>
            </span>
          </div>
        ))}
      </div>

      {/* Keyframe styles — one per segment for staggered draw-in */}
      <style>{arcs.map((arc, i) => `
        @keyframes donut-draw-${i} {
          from {
            stroke-dasharray: 0 ${CIRCUMFERENCE};
          }
          to {
            stroke-dasharray: ${arc.dashLen} ${arc.dashGap};
          }
        }
      `).join("")}</style>
    </div>
  );
}

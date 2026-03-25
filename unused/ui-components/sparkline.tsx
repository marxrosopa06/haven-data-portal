"use client";

import { useMemo } from "react";

interface SparklineProps {
  data: number[];
  labels?: string[];
  color?: string;
  height?: number;
  width?: number;
}

export function Sparkline({
  data,
  labels,
  color = "#001bfa",
  height = 32,
  width = 90,
}: SparklineProps) {
  const bars = useMemo(() => {
    if (data.length === 0) return [];
    const max = Math.max(...data);
    const barW = Math.floor((width - (data.length - 1) * 2) / data.length);
    return data.map((v, i) => ({
      x: i * (barW + 2),
      h: max > 0 ? (v / max) * (height - 10) : 0,
      v,
      label: labels?.[i] ?? "",
    }));
  }, [data, labels, width, height]);

  if (data.length === 0) return null;

  const barW = Math.floor((width - (data.length - 1) * 2) / data.length);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      {bars.map((bar, i) => (
        <g key={i}>
          <rect
            x={bar.x}
            y={height - bar.h}
            width={barW}
            height={bar.h}
            rx={2}
            fill={color}
            opacity={0.7 + (i / bars.length) * 0.3}
          >
            <animate attributeName="height" from="0" to={bar.h} dur="0.4s" fill="freeze" begin={`${i * 0.04}s`} />
            <animate attributeName="y" from={height} to={height - bar.h} dur="0.4s" fill="freeze" begin={`${i * 0.04}s`} />
          </rect>
          {bar.label && (
            <text
              x={bar.x + barW / 2}
              y={height - bar.h - 2}
              textAnchor="middle"
              fontSize="6"
              fontWeight="600"
              fill={color}
              opacity={0.6}
            >
              {bar.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

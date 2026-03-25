"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface ChartDataItem {
  label: string;
  value: number;
}

interface MiniChartProps {
  data?: ChartDataItem[];
  title?: string;
}

const DEFAULT_DATA: ChartDataItem[] = [
  { label: "Mon", value: 65 },
  { label: "Tue", value: 85 },
  { label: "Wed", value: 45 },
  { label: "Thu", value: 95 },
  { label: "Fri", value: 70 },
  { label: "Sat", value: 55 },
  { label: "Sun", value: 80 },
];

export function MiniChart({ data = DEFAULT_DATA, title = "Activity" }: MiniChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [displayValue, setDisplayValue] = useState<number | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const maxValue = Math.max(...data.map((d) => d.value));

  useEffect(() => {
    if (hoveredIndex !== null) {
      setDisplayValue(data[hoveredIndex].value);
    }
  }, [hoveredIndex, data]);

  const handleContainerEnter = () => setIsHovering(true);
  const handleContainerLeave = () => {
    setIsHovering(false);
    setHoveredIndex(null);
    setTimeout(() => {
      setDisplayValue(null);
    }, 150);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleContainerEnter}
      onMouseLeave={handleContainerLeave}
      className="group relative w-full h-full flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#2ff3c1] animate-pulse" />
          <span className="text-xs font-semibold text-[#807cff]/60 tracking-wide uppercase">
            {title}
          </span>
        </div>
        <div className="relative h-7 flex items-center">
          <span
            className={cn(
              "text-lg font-bold tabular-nums transition-all duration-300 ease-out",
              isHovering && displayValue !== null
                ? "opacity-100 text-white"
                : "opacity-50 text-[#807cff]/40"
            )}
          >
            {displayValue !== null ? displayValue : ""}
            <span
              className={cn(
                "text-xs font-normal text-[#807cff]/50 ml-0.5 transition-opacity duration-300",
                displayValue !== null ? "opacity-100" : "opacity-0"
              )}
            >
              %
            </span>
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="flex items-end gap-2 flex-1 min-h-0">
        {data.map((item, index) => {
          const heightPercent = (item.value / maxValue) * 100;
          const isHovered = hoveredIndex === index;
          const isAnyHovered = hoveredIndex !== null;
          const isNeighbor =
            hoveredIndex !== null &&
            (index === hoveredIndex - 1 || index === hoveredIndex + 1);

          return (
            <div
              key={item.label}
              className="relative flex-1 flex flex-col items-center justify-end h-full"
              onMouseEnter={() => setHoveredIndex(index)}
            >
              {/* Bar */}
              <div
                className={cn(
                  "w-full rounded-full cursor-pointer transition-all duration-300 ease-out origin-bottom",
                  isHovered
                    ? "bg-[#2ff3c1] shadow-[0_0_12px_rgba(47,243,193,0.4)]"
                    : isNeighbor
                      ? "bg-[#2ff3c1]/30"
                      : isAnyHovered
                        ? "bg-[#807cff]/10"
                        : "bg-[#807cff]/20 group-hover:bg-[#807cff]/25"
                )}
                style={{
                  height: `${heightPercent}%`,
                  transform: isHovered
                    ? "scaleX(1.15) scaleY(1.02)"
                    : isNeighbor
                      ? "scaleX(1.05)"
                      : "scaleX(1)",
                }}
              />

              {/* Label */}
              <span
                className={cn(
                  "text-[10px] font-medium mt-2 transition-all duration-300",
                  isHovered ? "text-[#2ff3c1]" : "text-[#807cff]/40"
                )}
              >
                {item.label.charAt(0)}
              </span>

              {/* Tooltip */}
              <div
                className={cn(
                  "absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-white text-[#131333] text-xs font-bold transition-all duration-200 whitespace-nowrap",
                  isHovered
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-1 pointer-events-none"
                )}
              >
                {item.value}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MiniChart;

"use client";

import { useState, useCallback, useRef, useEffect } from "react";

interface DateRangePickerProps {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  const d = new Date(year, month, 1).getDay();
  return d === 0 ? 6 : d - 1; // Monday = 0
}

function fmt(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Simple seeded hash for heatmap intensity
function dayHash(day: number, month: number): number {
  return ((day * 7 + month * 13) % 10) / 10;
}

export default function DateRangePicker({ from, to, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(2); // March = 2
  const [selecting, setSelecting] = useState<"from" | "to" | null>(null);
  const [tempFrom, setTempFrom] = useState(from);
  const [tempTo, setTempTo] = useState(to);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfWeek(viewYear, viewMonth);
  const monthName = new Date(viewYear, viewMonth).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const handleDayClick = useCallback((day: number) => {
    const clicked = fmt(new Date(viewYear, viewMonth, day));
    if (!selecting || selecting === "from") {
      setTempFrom(clicked);
      setSelecting("to");
    } else {
      if (clicked < tempFrom) {
        setTempTo(tempFrom);
        setTempFrom(clicked);
      } else {
        setTempTo(clicked);
      }
      setSelecting(null);
    }
  }, [selecting, tempFrom, viewYear, viewMonth]);

  const apply = useCallback(() => {
    onChange(tempFrom, tempTo);
    setOpen(false);
    setSelecting(null);
  }, [tempFrom, tempTo, onChange]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const isInRange = (day: number) => {
    const d = fmt(new Date(viewYear, viewMonth, day));
    return d >= tempFrom && d <= tempTo;
  };
  const isStart = (day: number) => fmt(new Date(viewYear, viewMonth, day)) === tempFrom;
  const isEnd = (day: number) => fmt(new Date(viewYear, viewMonth, day)) === tempTo;

  const formatDisplay = (d: string) => {
    const dt = parseDate(d);
    return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div ref={ref} className="dp-drp">
      {/* Pill inputs */}
      <div className="dp-drp-pills">
        <button
          className={`dp-drp-pill ${selecting === "from" ? "active" : ""}`}
          onClick={() => { setOpen(true); setSelecting("from"); }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3D3D3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          {formatDisplay(from)}
        </button>
        <span className="dp-drp-sep">→</span>
        <button
          className={`dp-drp-pill ${selecting === "to" ? "active" : ""}`}
          onClick={() => { setOpen(true); setSelecting("to"); }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3D3D3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          {formatDisplay(to)}
        </button>
      </div>

      {/* Popup */}
      {open && (
        <div className="dp-drp-popup">
          {/* Header */}
          <div className="dp-drp-header">
            <button className="dp-drp-nav" onClick={prevMonth}>‹</button>
            <span className="dp-drp-month">{monthName}</span>
            <button className="dp-drp-nav" onClick={nextMonth}>›</button>
          </div>

          {/* Day names */}
          <div className="dp-drp-days-header">
            {DAYS.map((d, i) => <span key={i} className="dp-drp-day-label">{d}</span>)}
          </div>

          {/* Calendar grid */}
          <div className="dp-drp-grid">
            {/* Empty cells before first day */}
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} className="dp-drp-cell empty" />)}
            {/* Day cells */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const inRange = isInRange(day);
              const start = isStart(day);
              const end = isEnd(day);
              const heat = dayHash(day, viewMonth);
              return (
                <div
                  key={day}
                  className={`dp-drp-cell ${inRange ? "in-range" : ""} ${start ? "range-start" : ""} ${end ? "range-end" : ""}`}
                  onClick={() => handleDayClick(day)}
                >
                  {/* Heatmap tint */}
                  {!inRange && heat > 0.3 && (
                    <div className="dp-drp-heat" style={{ opacity: heat * 0.12 }} />
                  )}
                  <span className="dp-drp-day-num">{day}</span>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="dp-drp-footer">
            <span className="dp-drp-range-text">
              {formatDisplay(tempFrom)} — {formatDisplay(tempTo)}
            </span>
            <button className="dp-drp-apply" onClick={apply}>Apply</button>
          </div>
        </div>
      )}
    </div>
  );
}

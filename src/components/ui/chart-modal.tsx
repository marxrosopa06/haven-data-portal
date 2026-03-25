"use client";

import React, { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";

interface ChartModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  value: string;
  badges?: { label: string; value: string; up: boolean }[];
  legend?: React.ReactNode;
  children: React.ReactNode;
  sourceRect?: DOMRect | null;
}

export default function ChartModal({ open, onClose, title, value, badges, legend, children }: ChartModalProps) {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"entering" | "open" | "closing" | "closed">("closed");

  useEffect(() => {
    if (open) {
      setVisible(true);
      setPhase("entering");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setPhase("open"));
      });
    }
  }, [open]);

  const handleClose = useCallback(() => {
    setPhase("closing");
    setTimeout(() => {
      setVisible(false);
      setPhase("closed");
      onClose();
    }, 300);
  }, [onClose]);

  useEffect(() => {
    if (!visible) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [visible, handleClose]);

  if (!visible) return null;

  const isOpen = phase === "open";
  const isClosing = phase === "closing";

  return createPortal(
    <div
      className="dp-modal-backdrop"
      onClick={handleClose}
      style={{
        opacity: isOpen ? 1 : isClosing ? 0 : 0,
        backdropFilter: isOpen ? "blur(16px)" : "blur(0px)",
        WebkitBackdropFilter: isOpen ? "blur(16px)" : "blur(0px)",
        transition: "opacity 0.3s ease, backdrop-filter 0.3s ease, -webkit-backdrop-filter 0.3s ease",
      }}
    >
      <div
        className="dp-modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? "scale(1)" : isClosing ? "scale(0.98)" : "scale(1.02)",
          transition: "opacity 0.3s ease, transform 0.3s ease",
          animation: "none",
        }}
      >
        <div className="dp-modal-header">
          <div>
            <div className="dp-modal-title">{title}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="dp-modal-value">{value}</div>
              {badges && badges.length > 0 && (
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  {badges.map((b, i) => (
                    <div key={i} className={`dp-g-badge ${b.up ? "up" : "down"} font-mono`}>
                      {b.label} {b.up ? "▲" : "▼"} {b.value}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button className="dp-modal-close" onClick={handleClose}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="dp-modal-body">
          {children}
        </div>
        {legend || (
          <div className="dp-goal-legend" style={{ marginTop: 20 }}>
            <div className="dp-legend-item font-mono">
              <div className="dp-legend-line" style={{ background: "#3D3D3D" }} />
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
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

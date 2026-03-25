"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import ConstellationBanner from "@/components/ui/constellation-banner";
import AnalyticsPage from "@/components/pages/analytics-page";
import DataPage from "@/components/pages/data-page";
import StatisticsPage from "@/components/pages/statistics-page";
import PromotionsPage from "@/components/pages/promotions-page";
import StreamersPage from "@/components/pages/streamers-page";

type Page = "analytics" | "data" | "statistics" | "promotions" | "streamers";

const NAV_ITEMS: { id: Page; label: string; badge?: string; icon: React.ReactNode; preview: string }[] = [
  { id: "analytics", label: "Analytics", preview: "Revenue, company goals, category breakdown", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg> },
  { id: "data", label: "Data", preview: "Product tables, query & extract", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg> },
  { id: "statistics", label: "Statistics", preview: "AI-powered insights via Claude", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg> },
  { id: "promotions", label: "Campaigns", preview: "Marketing campaigns, performance", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 9 8 12 8s5-4 7.5-4a2.5 2.5 0 0 1 0 5H18"/><path d="M12 8v13"/><path d="M6 9v12h12V9"/></svg> },
  { id: "streamers", label: "Ambassadors", preview: "48 ambassadors, $842K total revenue", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
];

const SEARCH_ITEMS = [
  { label: "Analytics", type: "page" as const, page: "analytics" as Page },
  { label: "Data", type: "page" as const, page: "data" as Page },
  { label: "Statistics", type: "page" as const, page: "statistics" as Page },
  { label: "Campaigns", type: "page" as const, page: "promotions" as Page },
  { label: "Ambassadors", type: "page" as const, page: "streamers" as Page },
  { label: "Total Revenue — $4.27M", type: "metric" as const, page: "analytics" as Page },
  { label: "Total GMV — $182.4M", type: "metric" as const, page: "analytics" as Page },
  { label: "Active Customers — 312,450", type: "metric" as const, page: "analytics" as Page },
  { label: "Haven Direct — 31.2%", type: "metric" as const, page: "analytics" as Page },
  { label: "Oak Dining Table", type: "game" as const, page: "data" as Page },
  { label: "Marble Kitchen Set", type: "game" as const, page: "data" as Page },
  { label: "Sarah Chen", type: "streamer" as const, page: "streamers" as Page },
  { label: "James Miller", type: "streamer" as const, page: "streamers" as Page },
];

function formatRefreshTime(): string {
  const now = new Date();
  return now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function Dashboard() {
  const [activePage, setActivePage] = useState<Page>("analytics");
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("dp-dark") === "1";
    return false;
  });
  const [activeMarket, setActiveMarket] = useState("Global");
  const [marketOpen, setMarketOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [cmdIndex, setCmdIndex] = useState(0);
  const [refreshTime, setRefreshTime] = useState("");
  const cmdInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setRefreshTime(formatRefreshTime()); }, []);

  const changePage = useCallback((page: Page) => {
    setActivePage(page);
    setRefreshTime(formatRefreshTime());
  }, []);

  // Dark mode toggle + persist
  useEffect(() => {
    document.documentElement.classList.toggle("dark-mode", dark);
    localStorage.setItem("dp-dark", dark ? "1" : "0");
  }, [dark]);

  // Cmd+K handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
        setCmdQuery("");
        setCmdIndex(0);
      }
      if (e.key === "Escape") setCmdOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (cmdOpen) cmdInputRef.current?.focus();
  }, [cmdOpen]);

  const filtered = SEARCH_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const runCmd = useCallback((item: typeof SEARCH_ITEMS[0]) => {
    changePage(item.page);
    setCmdOpen(false);
    setCmdQuery("");
  }, [changePage]);

  const handleCmdKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCmdIndex((i) => Math.min(i + 1, filtered.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setCmdIndex((i) => Math.max(i - 1, 0)); }
    if (e.key === "Enter" && filtered[cmdIndex]) { runCmd(filtered[cmdIndex]); }
  }, [filtered, cmdIndex, runCmd]);

  return (
    <div className={`dp-app ${dark ? "dark-mode" : ""}`}>
      {/* ── Grid Banner ── */}
      <ConstellationBanner />

      {/* ── Sidebar ── */}
      <aside className={`dp-sidebar dp-sidebar-floating ${collapsed ? "dp-sidebar-collapsed" : ""}`}>
        <div className="dp-logo">
          <div className="dp-logo-icon dp-haven-logo">
            <div className="dp-haven-grid">
              <div style={{ background: "#E8856E", borderRadius: 3 }} />
              <div style={{ background: "#F4C67A", borderRadius: 3 }} />
              <div style={{ background: "#7BC5A3", borderRadius: 3 }} />
              <div style={{ background: "#3D3D3D", borderRadius: 3 }} />
            </div>
          </div>
        </div>

        <nav className="dp-nav">
          <div className="dp-nav-label font-mono">{!collapsed && "Sections"}</div>
          {NAV_ITEMS.map((item) => (
            <div
              key={item.id}
              className={`dp-nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => changePage(item.id)}
            >
              <span className="dp-nav-icon">{item.icon}</span>
              <span className="dp-nav-text">{item.label}</span>
              {item.badge && <span className="dp-nav-badge font-mono">{item.badge}</span>}
              <div className="dp-nav-tooltip">
                <div className="dp-nav-tooltip-title">{item.label}</div>
                <div className="dp-nav-tooltip-desc">{item.preview}</div>
              </div>
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button className="dp-collapse-btn" onClick={() => setCollapsed((c) => !c)} title={collapsed ? "Expand" : "Collapse"}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ transform: collapsed ? "rotate(180deg)" : "none", transition: "transform 0.3s ease" }}>
            <path d="M10 3L5 8l5 5" />
          </svg>
        </button>

        <div className="dp-sidebar-footer">
          {collapsed ? (
            <div className="dp-collapsed-footer-icons">
              {/* Refresh */}
              <div className="dp-collapsed-icon-wrap">
                <div className="dp-collapsed-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                  <span className="dp-collapsed-live-dot" />
                </div>
                <div className="dp-collapsed-tooltip">Last refresh {refreshTime}</div>
              </div>
              {/* Dark mode */}
              <div className="dp-collapsed-icon-wrap">
                <div className="dp-collapsed-icon" onClick={() => setDark((d) => !d)} style={{ cursor: "pointer" }}>
                  {dark ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                  )}
                </div>
                <div className="dp-collapsed-tooltip">{dark ? "Switch to Light" : "Switch to Dark"}</div>
              </div>
              {/* Market */}
              <div className="dp-collapsed-icon-wrap">
                <div className="dp-collapsed-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                </div>
                <div className="dp-collapsed-tooltip">Global</div>
              </div>
            </div>
          ) : (
            <div className="dp-footer-cards">
              {/* Refresh card */}
              <div className="dp-footer-card">
                <div className="dp-footer-card-icon">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                </div>
                <div className="dp-footer-card-content">
                  <div className="dp-footer-card-label">Last Refresh</div>
                  <div className="dp-footer-card-value">
                    <span className="dp-pulse-dot" style={{ width: 6, height: 6 }} />
                    {refreshTime}
                  </div>
                </div>
              </div>

              {/* Appearance card */}
              <div className="dp-footer-card dp-footer-card-clickable" onClick={() => setDark((d) => !d)}>
                <div className="dp-footer-card-icon">
                  {dark ? (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
                  ) : (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                  )}
                </div>
                <div className="dp-footer-card-content">
                  <div className="dp-footer-card-label">Appearance</div>
                  <div className="dp-footer-card-value">{dark ? "Dark" : "Light"}</div>
                </div>
              </div>

              {/* Market card — grid dropdown */}
              <div className="dp-footer-card dp-footer-card-clickable dp-market-trigger" onClick={() => setMarketOpen((v) => !v)}>
                <div className="dp-footer-card-icon">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                </div>
                <div className="dp-footer-card-content">
                  <div className="dp-footer-card-label">Active Market</div>
                  <div className="dp-footer-card-value">{activeMarket} <span style={{ fontSize: 8, opacity: 0.5 }}>▾</span></div>
                </div>
              </div>
              {marketOpen && (
                <div className="dp-market-grid-dropdown">
                  {[
                    { code: "GLB", domain: "Global", label: "All Regions" },
                    { code: "EU", domain: "Europe", label: "Europe" },
                    { code: "NA", domain: "North America", label: "Americas" },
                    { code: "AP", domain: "APAC", label: "Asia Pacific" },
                  ].map((m) => (
                    <div
                      key={m.domain}
                      className={`dp-market-grid-card ${activeMarket === m.domain ? "active" : ""}`}
                      onClick={() => { setActiveMarket(m.domain); setMarketOpen(false); }}
                    >
                      <div className="dp-market-grid-code">{m.code}</div>
                      <div className="dp-market-grid-label">{m.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="dp-main">
        {/* Page content */}
        <div key={activePage} className="dp-page-enter">
          {activePage === "analytics" && <AnalyticsPage />}
          {activePage === "data" && <DataPage />}
          {activePage === "statistics" && <StatisticsPage />}
          {activePage === "promotions" && <PromotionsPage />}
          {activePage === "streamers" && <StreamersPage />}
        </div>
      </main>

      {/* ── Command Palette ── */}
      {cmdOpen && (
        <div className="dp-cmd-backdrop" onClick={() => setCmdOpen(false)}>
          <div className="dp-cmd-palette" onClick={(e) => e.stopPropagation()}>
            <div className="dp-cmd-input-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                ref={cmdInputRef}
                className="dp-cmd-input"
                placeholder="Search pages, metrics, games, streamers..."
                value={cmdQuery}
                onChange={(e) => { setCmdQuery(e.target.value); setCmdIndex(0); }}
                onKeyDown={handleCmdKey}
              />
              <kbd className="dp-cmd-esc">ESC</kbd>
            </div>
            <div className="dp-cmd-results">
              {filtered.length === 0 && (
                <div className="dp-cmd-empty">No results found</div>
              )}
              {filtered.map((item, i) => (
                <div
                  key={i}
                  className={`dp-cmd-item ${i === cmdIndex ? "active" : ""}`}
                  onClick={() => runCmd(item)}
                  onMouseEnter={() => setCmdIndex(i)}
                >
                  <span className="dp-cmd-type">{item.type}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


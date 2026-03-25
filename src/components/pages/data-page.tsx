"use client";

import React, { useState, useCallback } from "react";
import DateRangePicker from "@/components/ui/date-range-picker";

const TableIcons = [
  <svg key="0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/></svg>,
  <svg key="1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
  <svg key="2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
];

const TABLE_INFO = [
  { name: "order_daily_summary", rows: "84,210", iconIdx: 0, cols: 9 },
  { name: "product_catalog", rows: "2,841", iconIdx: 1, cols: 6 },
  { name: "customer_profile", rows: "312,450", iconIdx: 2, cols: 5 },
];

const SCHEMA: Record<string, { name: string; type: string; typeCls: string }[]> = {
  order_daily_summary: [
    { name: "date", type: "date", typeCls: "dp-type-teal" },
    { name: "product_id", type: "int", typeCls: "dp-type-blue" },
    { name: "customer_id", type: "int", typeCls: "dp-type-blue" },
    { name: "supplier", type: "varchar", typeCls: "dp-type-purple" },
    { name: "channel", type: "varchar", typeCls: "dp-type-purple" },
    { name: "region", type: "varchar", typeCls: "dp-type-purple" },
    { name: "gmv", type: "decimal", typeCls: "dp-type-amber" },
    { name: "revenue", type: "decimal", typeCls: "dp-type-amber" },
    { name: "order_count", type: "int", typeCls: "dp-type-blue" },
  ],
  product_catalog: [
    { name: "product_id", type: "int", typeCls: "dp-type-blue" },
    { name: "name", type: "varchar", typeCls: "dp-type-purple" },
    { name: "supplier", type: "varchar", typeCls: "dp-type-purple" },
    { name: "sku", type: "varchar", typeCls: "dp-type-purple" },
    { name: "channel", type: "varchar", typeCls: "dp-type-purple" },
    { name: "category", type: "varchar", typeCls: "dp-type-purple" },
  ],
  customer_profile: [
    { name: "customer_id", type: "int", typeCls: "dp-type-blue" },
    { name: "name", type: "varchar", typeCls: "dp-type-purple" },
    { name: "created_at", type: "date", typeCls: "dp-type-teal" },
    { name: "region", type: "varchar", typeCls: "dp-type-purple" },
    { name: "status", type: "varchar", typeCls: "dp-type-purple" },
  ],
};

const GAMES = ["Oak Dining Table", "Marble Kitchen Set", "Linen Duvet Cover", "Ceramic Vase Set", "Walnut Bookshelf", "Cotton Throw Blanket", "Glass Pendant Lamp", "Bamboo Cutting Board", "Velvet Armchair", "Terracotta Planter", "Steel Bar Cart", "Woven Rug 8x10", "Porcelain Dinner Set", "Teak Side Table", "Silk Cushion Cover", "Cast Iron Skillet", "Rattan Mirror", "Wool Area Rug", "Copper Candle Holder", "Stone Coasters"];
const PUBLISHERS = ["Nordic Living", "Haven Originals", "Artisan & Co", "Modern Craft", "Pure Home", "Urban Nest", "Clay & Stone", "Timber Works"];
const MARKETS = ["Global", "Europe", "North America", "APAC"];
const INTEGRATIONS: [string, string][] = [["Wholesale", "dp-tag-blue"], ["Haven Exclusive", "dp-tag-green"], ["Direct", "dp-tag-pink"]];

function seededRandom(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

const SAMPLE_DATA = (() => {
  const rng = seededRandom(42);
  const rows = [];
  for (let i = 0; i < 100; i++) {
    const dayOffset = Math.floor(i / 5);
    const d = new Date(2026, 2, 18 - dayOffset);
    const date = d.toISOString().split("T")[0];
    const game = GAMES[Math.floor(rng() * GAMES.length)];
    const pub = PUBLISHERS[Math.floor(rng() * PUBLISHERS.length)];
    const userId = `usr_${(10000 + Math.floor(rng() * 90000))}`;
    const market = MARKETS[Math.floor(rng() * MARKETS.length)];
    const [integration, integrationCls] = INTEGRATIONS[Math.floor(rng() * INTEGRATIONS.length)];
    const wager = (500 + Math.floor(rng() * 25000)).toLocaleString("en-US", { minimumFractionDigits: 2 });
    const ggr = (20 + Math.floor(rng() * 1200)).toLocaleString("en-US", { minimumFractionDigits: 2 });
    const bets = (10 + Math.floor(rng() * 6000)).toLocaleString();
    rows.push({ date, game, publisher: pub, userId, market, integration, integrationCls, wager, ggr, bets });
  }
  return rows;
})();

type SortKey = "date" | "game" | "publisher" | "wager" | "ggr" | "bets";
function parseNum(s: string): number { return parseFloat(s.replace(/,/g, "")); }

export default function DataPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAsc, setSortAsc] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dateFrom, setDateFrom] = useState("2026-03-01");
  const [dateTo, setDateTo] = useState("2026-03-18");
  const handleDateChange = useCallback((from: string, to: string) => { setDateFrom(from); setDateTo(to); }, []);

  const sorted = [...SAMPLE_DATA].sort((a, b) => {
    const dir = sortAsc ? 1 : -1;
    if (sortKey === "wager" || sortKey === "ggr" || sortKey === "bets")
      return (parseNum(a[sortKey]) - parseNum(b[sortKey])) * dir;
    return a[sortKey].localeCompare(b[sortKey]) * dir;
  });

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else { setSortKey(key); setSortAsc(false); }
  };

  const SortIcon = ({ k }: { k: SortKey }) => (
    <span className="dp-data-sort">
      {sortKey === k ? (sortAsc ? "▲" : "▼") : "⇅"}
    </span>
  );

  const activeTable = TABLE_INFO[activeTab];
  const schema = SCHEMA[activeTable.name] || [];

  return (
    <>
      <div className="dp-topbar">
        <div>
          <div className="dp-page-title">Data Explorer</div>
        </div>
        <div className="dp-topbar-right">
          <button className="dp-data-export-btn">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            Export
          </button>
        </div>
      </div>

      <div className="dp-data-layout">
        {/* Left sidebar */}
        <div className={`dp-data-sidebar ${sidebarOpen ? "" : "dp-data-sidebar-collapsed"}`}>
          <button className="dp-data-collapse-btn" onClick={() => setSidebarOpen((v) => !v)} title={sidebarOpen ? "Collapse" : "Expand"}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ transform: sidebarOpen ? "none" : "rotate(180deg)", transition: "transform 0.25s ease" }}>
              <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Collapsed: show table icons only */}
          {!sidebarOpen && (
            <div className="dp-data-collapsed-icons">
              {TABLE_INFO.map((t, i) => (
                <div
                  key={t.name}
                  className={`dp-data-collapsed-icon ${activeTab === i ? "active" : ""}`}
                  onClick={() => setActiveTab(i)}
                  title={t.name}
                >
                  {TableIcons[t.iconIdx]}
                </div>
              ))}
            </div>
          )}

          {sidebarOpen && (
            <>
              {/* Tables */}
              <div className="dp-data-section-label" style={{ marginTop: 36 }}>Tables</div>
              {TABLE_INFO.map((t, i) => (
                <div
                  key={t.name}
                  className={`dp-data-table-item ${activeTab === i ? "active" : ""}`}
                  onClick={() => setActiveTab(i)}
                >
                  <span className="dp-data-table-icon">{TableIcons[t.iconIdx]}</span>
                  <div className="dp-data-table-info">
                    <div className="dp-data-table-name">{t.name}</div>
                    <div className="dp-data-table-meta">{t.rows} rows</div>
                  </div>
                </div>
              ))}

              {/* Schema */}
              <div className="dp-data-section-label" style={{ marginTop: 20 }}>Schema</div>
              <div className="dp-data-schema">
                {schema.map((col) => (
                  <div key={col.name} className="dp-data-col-row">
                    <span className="dp-data-col-name">{col.name}</span>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div className="dp-data-section-label" style={{ marginTop: 20 }}>Filters</div>
              <div className="dp-data-filters">
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Date Range</label>
                  <DateRangePicker from={dateFrom} to={dateTo} onChange={handleDateChange} />
                </div>
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Supplier</label>
                  <select className="dp-data-filter-input">
                    <option value="">All Suppliers</option>
                    <option>Nordic Living</option>
                    <option>Haven Originals</option>
                    <option>Artisan &amp; Co</option>
                    <option>Modern Craft</option>
                    <option>Pure Home</option>
                    <option>Urban Nest</option>
                    <option>Clay &amp; Stone</option>
                    <option>Timber Works</option>
                  </select>
                </div>
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Channel</label>
                  <select className="dp-data-filter-input">
                    <option value="">All</option>
                    <option>Direct</option>
                    <option>Wholesale</option>
                    <option>Haven Exclusive</option>
                  </select>
                </div>
                <button className="dp-data-run-btn">Run Query</button>
              </div>
            </>
          )}
        </div>

        {/* Right: Results table */}
        <div className="dp-data-results">
          {/* Stats strip */}
          <div className="dp-data-stats-strip">
            <span>{activeTable.rows} rows</span>
            <span className="dp-data-stats-sep">·</span>
            <span>{activeTable.name}</span>
            <span className="dp-data-stats-sep">·</span>
            <span>Mar 1–18, 2026</span>
          </div>

          {/* Table */}
          <div className="dp-data-table-wrap">
            <table className="dp-data-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort("date")}>Date<SortIcon k="date" /></th>
                  <th onClick={() => toggleSort("game")}>Product<SortIcon k="game" /></th>
                  <th onClick={() => toggleSort("publisher")}>Supplier<SortIcon k="publisher" /></th>
                  <th>Customer ID</th>
                  <th>Region</th>
                  <th>Channel</th>
                  <th onClick={() => toggleSort("wager")}>GMV ($)<SortIcon k="wager" /></th>
                  <th onClick={() => toggleSort("ggr")}>Revenue ($)<SortIcon k="ggr" /></th>
                  <th onClick={() => toggleSort("bets")}>Orders<SortIcon k="bets" /></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((row, i) => (
                  <tr key={i}>
                    <td>{row.date}</td>
                    <td className="dp-data-cell-bold">{row.game}</td>
                    <td>{row.publisher}</td>
                    <td className="dp-data-cell-mono">{row.userId}</td>
                    <td>{row.market}</td>
                    <td><span className={`dp-data-tag ${row.integrationCls}`}>{row.integration}</span></td>
                    <td className="dp-data-cell-mono">{row.wager}</td>
                    <td className="dp-data-cell-mono">{row.ggr}</td>
                    <td className="dp-data-cell-mono">{row.bets}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="dp-data-footer">
            <div className="dp-data-count">Showing 100 of {activeTable.rows} rows</div>
            <div className="dp-data-pagination">
              <button className="dp-data-page-btn active">1</button>
              <button className="dp-data-page-btn">2</button>
              <button className="dp-data-page-btn">3</button>
              <button className="dp-data-page-btn">…</button>
              <button className="dp-data-page-btn">842</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

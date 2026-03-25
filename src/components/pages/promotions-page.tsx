"use client";

import React, { useState, useCallback } from "react";
import DateRangePicker from "@/components/ui/date-range-picker";

const CAMPAIGN_TAGS = ["Spring Sale", "New Arrivals", "Email Campaign", "Influencer Push", "Flash Deal", "Loyalty Reward"];
const SUPPLIERS = ["Nordic Living", "Haven Originals", "Artisan & Co", "Modern Craft", "Pure Home", "Urban Nest", "Clay & Stone", "Timber Works"];
const PRODUCTS = ["Oak Dining Table", "Marble Kitchen Set", "Linen Duvet Cover", "Ceramic Vase Set", "Walnut Bookshelf", "Cotton Throw Blanket", "Glass Pendant Lamp", "Bamboo Cutting Board", "Velvet Armchair", "Terracotta Planter", "Steel Bar Cart", "Woven Rug 8x10", "Porcelain Dinner Set", "Teak Side Table", "Silk Cushion Cover"];
const REGIONS = ["Global", "Europe", "North America", "APAC"];
const TAG_CLS = ["dp-tag-teal", "dp-tag-green", "dp-tag-pink", "dp-tag-blue"];

function seededRandom(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

const SAMPLE_DATA = (() => {
  const rng = seededRandom(99);
  const rows = [];
  for (let i = 0; i < 60; i++) {
    const dayOffset = Math.floor(i / 4);
    const d = new Date(2026, 2, 18 - dayOffset);
    const date = d.toISOString().split("T")[0];
    const product = PRODUCTS[Math.floor(rng() * PRODUCTS.length)];
    const supplier = SUPPLIERS[Math.floor(rng() * SUPPLIERS.length)];
    const region = REGIONS[Math.floor(rng() * REGIONS.length)];
    const tag = CAMPAIGN_TAGS[Math.floor(rng() * CAMPAIGN_TAGS.length)];
    const tagCls = TAG_CLS[Math.floor(rng() * TAG_CLS.length)];
    const spend = (200 + Math.floor(rng() * 5000)).toLocaleString("en-US", { minimumFractionDigits: 2 });
    const roas = (1.5 + rng() * 7).toFixed(1) + "×";
    const revenue = (500 + Math.floor(rng() * 20000)).toLocaleString("en-US", { minimumFractionDigits: 2 });
    rows.push({ date, product, supplier, region, spend, roas, revenue, tag, tagCls });
  }
  return rows;
})();

type SortKey = "date" | "product" | "supplier" | "spend" | "revenue";
function parseNum(s: string): number { return parseFloat(s.replace(/,/g, "")); }

export default function PromotionsPage() {
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAsc, setSortAsc] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dateFrom, setDateFrom] = useState("2026-03-01");
  const [dateTo, setDateTo] = useState("2026-03-18");
  const handleDateChange = useCallback((from: string, to: string) => { setDateFrom(from); setDateTo(to); }, []);

  const sorted = [...SAMPLE_DATA].sort((a, b) => {
    const dir = sortAsc ? 1 : -1;
    if (sortKey === "spend" || sortKey === "revenue")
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

  return (
    <>
      <div className="dp-topbar">
        <div>
          <div className="dp-page-title">Campaigns</div>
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

          {sidebarOpen && (
            <>
              <div className="dp-data-section-label" style={{ marginTop: 36 }}>Filters</div>
              <div className="dp-data-filters">
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Date Range</label>
                  <DateRangePicker from={dateFrom} to={dateTo} onChange={handleDateChange} />
                </div>
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Campaign</label>
                  <select className="dp-data-filter-input">
                    <option value="">All Campaigns</option>
                    {CAMPAIGN_TAGS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Supplier</label>
                  <select className="dp-data-filter-input">
                    <option value="">All Suppliers</option>
                    {SUPPLIERS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Region</label>
                  <select className="dp-data-filter-input">
                    <option value="">All Regions</option>
                    {REGIONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div className="dp-data-filter-group">
                  <label className="dp-data-filter-label">Min ROAS</label>
                  <input className="dp-data-filter-input" type="number" placeholder="1.0" min={0} step={0.1} />
                </div>
                <button className="dp-data-run-btn">Apply Filters</button>
              </div>
            </>
          )}
        </div>

        {/* Right: Results table */}
        <div className="dp-data-results">
          <div className="dp-data-stats-strip">
            <span>4,280 campaigns</span>
            <span className="dp-data-stats-sep">·</span>
            <span>Mar 1–18, 2026</span>
          </div>

          <div className="dp-data-table-wrap">
            <table className="dp-data-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort("date")}>Date<SortIcon k="date" /></th>
                  <th onClick={() => toggleSort("product")}>Product<SortIcon k="product" /></th>
                  <th onClick={() => toggleSort("supplier")}>Supplier<SortIcon k="supplier" /></th>
                  <th>Region</th>
                  <th onClick={() => toggleSort("spend")}>Spend ($)<SortIcon k="spend" /></th>
                  <th>ROAS</th>
                  <th onClick={() => toggleSort("revenue")}>Revenue ($)<SortIcon k="revenue" /></th>
                  <th>Campaign</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((row, i) => (
                  <tr key={i}>
                    <td>{row.date}</td>
                    <td className="dp-data-cell-bold">{row.product}</td>
                    <td>{row.supplier}</td>
                    <td>{row.region}</td>
                    <td className="dp-data-cell-mono">{row.spend}</td>
                    <td className="dp-data-cell-mono">{row.roas}</td>
                    <td className="dp-data-cell-mono">{row.revenue}</td>
                    <td><span className={`dp-data-tag ${row.tagCls}`}>{row.tag}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="dp-data-footer">
            <div className="dp-data-count">Showing 60 of 4,280 campaigns</div>
            <div className="dp-data-pagination">
              <button className="dp-data-page-btn active">1</button>
              <button className="dp-data-page-btn">2</button>
              <button className="dp-data-page-btn">3</button>
              <button className="dp-data-page-btn">…</button>
              <button className="dp-data-page-btn">72</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

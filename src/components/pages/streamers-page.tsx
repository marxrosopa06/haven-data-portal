"use client";

import React from "react";

const AMBASSADORS = [
  { name: "Sarah Chen", initials: "SC", region: "Global", rank: "#1", revenue: "$142,800", gmv: "$4.82M", campaigns: "12", avatarBg: "rgba(123,197,163,0.15)", avatarColor: "var(--accent)" },
  { name: "James Miller", initials: "JM", region: "Europe", rank: "#2", revenue: "$98,400", gmv: "$3.31M", campaigns: "8", avatarBg: "rgba(232,133,110,0.15)", avatarColor: "var(--coral)" },
  { name: "Emma Davis", initials: "ED", region: "North America", rank: "#3", revenue: "$74,200", gmv: "$2.47M", campaigns: "15", avatarBg: "rgba(244,198,122,0.15)", avatarColor: "var(--accent2)" },
  { name: "Liam Park", initials: "LP", region: "APAC", rank: "#4", revenue: "$61,000", gmv: "$2.03M", campaigns: "9", avatarBg: "rgba(232,133,110,0.15)", avatarColor: "var(--coral)" },
  { name: "Olivia Müller", initials: "OM", region: "Europe", rank: "#5", revenue: "$52,900", gmv: "$1.76M", campaigns: "11", avatarBg: "rgba(61,61,61,0.15)", avatarColor: "var(--text)" },
  { name: "Noah Wilson", initials: "NW", region: "North America", rank: "#6", revenue: "$48,100", gmv: "$1.60M", campaigns: "7", avatarBg: "rgba(123,197,163,0.15)", avatarColor: "var(--accent)" },
];

const TABLE_DATA = [
  { rank: "#1", name: "Sarah Chen", region: "Global", regionCls: "dp-tag-green", campaigns: "12", gmv: "4,820,000", revenue: "142,800", revPerCampaign: "11,900" },
  { rank: "#2", name: "James Miller", region: "Europe", regionCls: "dp-tag-teal", campaigns: "8", gmv: "3,310,000", revenue: "98,400", revPerCampaign: "12,300" },
  { rank: "#3", name: "Emma Davis", region: "North America", regionCls: "dp-tag-pink", campaigns: "15", gmv: "2,470,000", revenue: "74,200", revPerCampaign: "4,947" },
  { rank: "#4", name: "Liam Park", region: "APAC", regionCls: "dp-tag-teal", campaigns: "9", gmv: "2,030,000", revenue: "61,000", revPerCampaign: "6,778" },
  { rank: "#5", name: "Olivia Müller", region: "Europe", regionCls: "dp-tag-teal", campaigns: "11", gmv: "1,760,000", revenue: "52,900", revPerCampaign: "4,809" },
];

export default function StreamersPage() {
  return (
    <>
      <div className="dp-topbar">
        <div>
          <div className="dp-page-title">Brand Ambassadors</div>
          <div className="dp-page-subtitle font-mono">All regions · W12 2026</div>
        </div>
        <div className="dp-topbar-right">
          <select className="dp-filter-input short font-mono">
            <option>All Regions</option>
            <option>Global</option>
            <option>Europe</option>
            <option>North America</option>
            <option>APAC</option>
          </select>
          <div className="dp-chip font-mono">↓ Export</div>
        </div>
      </div>
      <div className="dp-content">
        {/* Summary KPIs */}
        <div className="dp-kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 24 }}>
          <div className="dp-kpi-card green">
            <div className="dp-kpi-label font-mono">Total Ambassadors</div>
            <div className="dp-kpi-value">48</div>
            <div className="dp-kpi-change up font-mono">↑ 4 vs last week</div>
          </div>
          <div className="dp-kpi-card yellow">
            <div className="dp-kpi-label font-mono">Total Ambassador Revenue</div>
            <div className="dp-kpi-value">$842K</div>
            <div className="dp-kpi-change up font-mono">↑ 12.1% vs last week</div>
          </div>
          <div className="dp-kpi-card teal">
            <div className="dp-kpi-label font-mono">Total GMV</div>
            <div className="dp-kpi-value">$28.4M</div>
            <div className="dp-kpi-change up font-mono">↑ 9.4% vs last week</div>
          </div>
        </div>

        {/* Ambassador Cards */}
        <div className="dp-section-head">
          <span className="dp-section-title">Ambassadors</span>
          <span className="dp-section-action font-mono">Sort by Revenue ↓</span>
        </div>
        <div className="dp-streamer-grid">
          {AMBASSADORS.map((s, i) => (
            <div key={i} className="dp-streamer-card">
              <div className="dp-streamer-head">
                <div className="dp-streamer-avatar" style={{ background: s.avatarBg, color: s.avatarColor }}>
                  {s.initials}
                </div>
                <div>
                  <div className="dp-streamer-name">{s.name}</div>
                  <div className="dp-streamer-market font-mono">{s.region}</div>
                </div>
                <span className="dp-streamer-rank font-mono">{s.rank}</span>
              </div>
              <div className="dp-streamer-stats">
                <div className="dp-streamer-stat">
                  <span className="dp-streamer-stat-label font-mono">Revenue</span>
                  <span className="dp-streamer-stat-val font-mono" style={{ color: "var(--accent)" }}>{s.revenue}</span>
                </div>
                <div className="dp-streamer-stat">
                  <span className="dp-streamer-stat-label font-mono">Total GMV</span>
                  <span className="dp-streamer-stat-val font-mono">{s.gmv}</span>
                </div>
                <div className="dp-streamer-stat">
                  <span className="dp-streamer-stat-label font-mono">Campaigns</span>
                  <span className="dp-streamer-stat-val font-mono">{s.campaigns}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Full Table */}
        <div className="dp-section-head">
          <span className="dp-section-title">All Ambassadors</span>
        </div>
        <div className="dp-table-wrap dp-table">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Ambassador</th>
                <th>Region</th>
                <th>Campaigns</th>
                <th>GMV ($)</th>
                <th>Revenue ($)</th>
                <th>Rev / Campaign</th>
              </tr>
            </thead>
            <tbody>
              {TABLE_DATA.map((row, i) => (
                <tr key={i}>
                  <td>{row.rank}</td>
                  <td>{row.name}</td>
                  <td><span className={`dp-tag ${row.regionCls}`}>{row.region}</span></td>
                  <td>{row.campaigns}</td>
                  <td>{row.gmv}</td>
                  <td style={{ color: "var(--accent)" }}>{row.revenue}</td>
                  <td>{row.revPerCampaign}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="dp-table-footer">
            <div className="dp-table-count font-mono">Showing 5 of 48 ambassadors</div>
            <div className="dp-pagination">
              <div className="dp-page-btn active font-mono">1</div>
              <div className="dp-page-btn font-mono">2</div>
              <div className="dp-page-btn font-mono">3</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

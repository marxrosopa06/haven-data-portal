# 6-12 Chart Template — Multi-metric (N metrics, 2N lines per section)

## What this is
A dark-themed "6-12" line chart showing **multiple metrics** — each with current year and previous year lines — across the last 6 weeks and last 12 months. For N metrics: 4N lines total (N current + N previous per section).

**Usage:** When the user requests a 6-12 chart with multiple metrics (e.g. "Build me a 6-12 chart with GGR and NGR under Sportsbook"), use this template. Replace `{{METRIC_N}}` placeholders with actual metric names, assign each a distinct colour from the palette, and adjust sample data, axis scales, and `fmt` function to suit.

---

## Placeholders

| Placeholder | Example | Description |
|---|---|---|
| `{{METRIC_1}}`, `{{METRIC_2}}`, ... | GGR, NGR, Active Users | Metric names |
| `{{COLOR_1}}`, `{{COLOR_2}}`, ... | `#001bfa`, `#2ff3c1` | Current year line colours |
| `{{COLOR_1_PREV}}`, `{{COLOR_2_PREV}}`, ... | `#ff4c4c`, `#ff9999` | Previous year line colours |
| `{{WEEK_MAX}}` | 250 | Left y-axis max (weekly scale) |
| `{{MONTH_MAX}}` | 640 | Right y-axis max (monthly scale) |
| `{{FMT}}` | `fmtM` / `fmtK` / `fmtCount` | Formatter function for point labels |

### Recommended colour palette (pick in order for each metric)
| Metric # | Current Year | Previous Year | Weight CY | Weight PY |
|---|---|---|---|---|
| 1 | `#001bfa` | `#ff4c4c` | 1.5px | 1.2px |
| 2 | `#2ff3c1` | `#ff9999` | 1.5px | 1.2px |
| 3 | `#807cff` | `#c4a0ff` | 1.5px | 1.2px |
| 4 | `#4d6fff` | `#ffa366` | 1.5px | 1.2px |

Previous year lines are thinner (1.2px) and their point radius is smaller (1px) to visually subordinate them below the current year lines.

---

## Layout
```
[header: title left | WoW / MoM / YoY pills right]
[section label row: spacer | "Last 6 weeks" | "Last 12 months" | spacer]
[chart row: leftAxis | canvas | rightAxis]
[legend: centered below — 2N entries]
```

---

## Data
- **Weekly labels:** W6, W7, W8, W9, W10, W11
- **Monthly labels:** Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec, Jan, Feb
- **All labels combined** (no gap): `[...weeklyLabels, ...monthlyLabels]` — 18 total x-axis points
- Weekly datasets: pad with **12 trailing nulls**
- Monthly datasets: pad with **6 leading nulls**
- `spanGaps: false` on all datasets

### Sample data structure (replace with real values)
```js
// For each metric, provide 4 arrays:
const w{{METRIC_1}}_CY = [/* 6 weekly values */];
const w{{METRIC_1}}_PY = [/* 6 weekly values */];
const m{{METRIC_1}}_CY = [/* 12 monthly values */];
const m{{METRIC_1}}_PY = [/* 12 monthly values */];

const w{{METRIC_2}}_CY = [/* 6 weekly values */];
const w{{METRIC_2}}_PY = [/* 6 weekly values */];
const m{{METRIC_2}}_CY = [/* 12 monthly values */];
const m{{METRIC_2}}_PY = [/* 12 monthly values */];

// ... repeat for each additional metric
```

---

## Axes
- **Left y-axis:** weekly scale, `max: {{WEEK_MAX}}`, 5 ticks — rendered as custom HTML outside the canvas, `flex-direction: column-reverse`
- **Right y-axis:** monthly scale, `max: {{MONTH_MAX}}`, 5 ticks — same approach on the right
- Both axes hidden inside Chart.js (`display: false`); drawn manually in HTML
- Shared grid lines driven by a hidden `yGrid` scale (`min: 0, max: 1, stepSize: 0.2`)

### Axis spacer trick
Section label row sits above the chart row. Invisible spacer divs on each side must match the axis widths so section labels align to the canvas only:
```js
requestAnimationFrame(() => {
  document.getElementById('leftSpacer').style.width = document.getElementById('leftAxis').offsetWidth + 'px';
  document.getElementById('rightSpacer').style.width = document.getElementById('rightAxis').offsetWidth + 'px';
});
```

---

## Section labels
Set after animation completes using `xScale.getPixelForValue()`:
```js
function setSectionLabels() {
  const chart = Chart.getChart(canvas);
  const xs = chart.scales.x;
  const wkW = ((xs.getPixelForValue(5) + xs.getPixelForValue(6)) / 2) - xs.left;
  const moW = xs.right - xs.left - wkW;
  weekLabel.style.width = wkW + 'px';
  monthLabel.style.width = moW + 'px';
  weekLabel.textContent = 'Last 6 weeks';
  monthLabel.textContent = 'Last 12 months';
}
```

---

## Plugins

### Separator plugin
Draws a subtle vertical dashed line between x-index 5 (W11) and x-index 6 (Mar):
```js
const separatorPlugin = {
  id: 'separator',
  afterDraw(chart) {
    const xs = chart.scales.x;
    const midX = Math.round((xs.getPixelForValue(5) + xs.getPixelForValue(6)) / 2);
    const { ctx, chartArea } = chart;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(midX, chartArea.top);
    ctx.lineTo(midX, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  }
};
```

### Point label plugin
For N metrics, current year indices are: weekly CY = `[0, 1, ..., N-1]`, monthly CY = `[2N, 2N+1, ..., 3N-1]`. Only label current year series:
```js
const CY_INDICES = [/* indices of all current-year datasets */];

const ptLabelPlugin = {
  id: 'ptLabels',
  afterDatasetDraw(chart, args) {
    if (!CY_INDICES.includes(args.index)) return;
    const { ctx, data } = chart;
    const meta = chart.getDatasetMeta(args.index);
    const raw = data.datasets[args.index].data;
    ctx.save();
    ctx.font = '500 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    meta.data.forEach((pt, i) => {
      if (raw[i] == null) return;
      ctx.fillText({{FMT}}(raw[i]), pt.x, pt.y - 8);
    });
    ctx.restore();
  }
};
```

---

## Chart.js dataset config
Dataset order matters — first 2N indices are weekly, next 2N are monthly.
For each metric: CY first, then PY. Repeat for weekly block then monthly block.
```js
function mkDs(label, data, color, bw, axisID) {
  const pr = bw >= 1.5 ? 1.5 : 1;
  return {
    label, data,
    borderColor: color,
    backgroundColor: 'transparent',
    borderWidth: bw,
    pointRadius: pr,
    pointHoverRadius: pr + 1.5,
    pointBackgroundColor: color,
    pointBorderColor: color,
    tension: 0.4,
    spanGaps: false,
    yAxisID: axisID
  };
}

datasets: [
  // Weekly (yLeft) — for each metric: CY then PY
  mkDs('{{METRIC_1}}',           pad(w{{METRIC_1}}_CY, 0, 12), '{{COLOR_1}}',      1.5, 'yLeft'),
  mkDs('{{METRIC_2}}',           pad(w{{METRIC_2}}_CY, 0, 12), '{{COLOR_2}}',      1.5, 'yLeft'),
  mkDs('{{METRIC_1}} Prev Year', pad(w{{METRIC_1}}_PY, 0, 12), '{{COLOR_1_PREV}}', 1.2, 'yLeft'),
  mkDs('{{METRIC_2}} Prev Year', pad(w{{METRIC_2}}_PY, 0, 12), '{{COLOR_2_PREV}}', 1.2, 'yLeft'),
  // Monthly (yRight) — same order
  mkDs('{{METRIC_1}}',           pad(m{{METRIC_1}}_CY, 6, 0),  '{{COLOR_1}}',      1.5, 'yRight'),
  mkDs('{{METRIC_2}}',           pad(m{{METRIC_2}}_CY, 6, 0),  '{{COLOR_2}}',      1.5, 'yRight'),
  mkDs('{{METRIC_1}} Prev Year', pad(m{{METRIC_1}}_PY, 6, 0),  '{{COLOR_1_PREV}}', 1.2, 'yRight'),
  mkDs('{{METRIC_2}} Prev Year', pad(m{{METRIC_2}}_PY, 6, 0),  '{{COLOR_2_PREV}}', 1.2, 'yRight'),
]
```

---

## Chart.js scales config
```js
scales: {
  x: {
    grid: { display: false },
    border: { display: false },
    ticks: { color: 'rgba(255,255,255,0.35)', font: { size: 11 }, maxRotation: 0, autoSkip: false }
  },
  yLeft: {
    position: 'left', display: false, min: 0, max: {{WEEK_MAX}},
    grid: { color: 'rgba(255,255,255,0.08)', lineWidth: 1, drawBorder: false },
    ticks: { display: false }
  },
  yRight: {
    position: 'right', display: false, min: 0, max: {{MONTH_MAX}},
    grid: { display: false }, ticks: { display: false }
  },
  yGrid: {
    position: 'left', display: true, min: 0, max: 1,
    grid: { color: 'rgba(255,255,255,0.08)', lineWidth: 1, drawBorder: false, tickLength: 0 },
    border: { display: false },
    ticks: { display: false, stepSize: 0.2 }
  }
}
```

---

## Legend (below chart, centered — 2N entries)
Generate one legend entry per metric (CY) and one per metric (PY):
```html
<div style="display:flex;justify-content:center;gap:20px;margin-top:1.25rem;flex-wrap:wrap;">
  <!-- Repeat for each metric -->
  <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:rgba(255,255,255,0.55);">
    <div style="width:22px;height:1.5px;background:{{COLOR_N}};border-radius:2px;"></div>{{METRIC_N}}
  </div>
  <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:rgba(255,255,255,0.55);">
    <div style="width:22px;height:1.5px;background:{{COLOR_N_PREV}};border-radius:2px;"></div>{{METRIC_N}} Prev Year
  </div>
</div>
```

---

## Helper functions
```js
// Choose the appropriate formatter for the metric:
// Dollar millions:
function fmtM(v) {
  if (v === 0) return '0';
  if (v >= 1000) return '$' + (v / 1000).toFixed(1) + 'B';
  return '$' + Math.round(v) + 'M';
}
// Thousands:
function fmtK(v) {
  if (v === 0) return '0';
  if (v >= 1000) return (v / 1000).toFixed(1) + 'M';
  return Math.round(v) + 'K';
}
// Plain count:
function fmtCount(v) {
  return v.toLocaleString();
}

function pad(arr, leading, trailing) {
  return [...Array(leading).fill(null), ...arr, ...Array(trailing).fill(null)];
}
```

---

## Dependencies
- Chart.js 4.4.1 via `https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js`
- No other libraries required
- Chart.js cannot resolve CSS variables — use hardcoded hex/rgba only

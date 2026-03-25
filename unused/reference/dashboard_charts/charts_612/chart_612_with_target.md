# 6-12 Chart Template — Single Metric + Target Line

## What this is
A dark-themed "6-12" line chart showing a **single metric** (current year vs previous year) across the last 6 weeks and last 12 months on a single continuous canvas, with a subtle dashed horizontal target line spanning both sections.

**Usage:** When the user requests a 6-12 chart for one metric (e.g. "Build me a 6-12 chart for Active Users"), use this template. Replace all `{{METRIC}}` placeholders with the actual metric name, and adjust sample data, axis scales, target value, and `fmt` function to suit the metric.

---

## Placeholders

| Placeholder | Example | Description |
|---|---|---|
| `{{METRIC}}` | GGR, Active Users, Wagered | The metric name used in titles, legends, labels |
| `{{METRIC_SHORT}}` | GGR, AU, WAG | Short abbreviation for axis/point labels |
| `{{TARGET_VALUE}}` | 600 | The target threshold value |
| `{{TARGET_LABEL}}` | Target $600M | Label drawn on the chart |
| `{{WEEK_MAX}}` | 250 | Left y-axis max (weekly scale) |
| `{{MONTH_MAX}}` | 640 | Right y-axis max (monthly scale) |
| `{{FMT}}` | `fmtM` / `fmtK` / `fmtCount` | Formatter function for point labels |

---

## Colours
| Element | Value |
|---|---|
| Background | `#111214` |
| {{METRIC}} Current Year | `#001bfa` |
| {{METRIC}} Previous Year | `#ff4c4c` |
| Target line | `rgba(220,140,60,0.35)` |
| Grid lines | `rgba(255,255,255,0.08)` |
| Separator (between W11 and Mar) | `rgba(255,255,255,0.15)` dashed |
| Tick labels | `rgba(255,255,255,0.35)` |

---

## Layout
```
[header: title left | WoW / MoM / YoY pills right]
[section label row: spacer | "Last 6 weeks" | "Last 12 months" | spacer]
[chart row: leftAxis | canvas | rightAxis]
[legend: centered below]
```

---

## Data
- **Weekly labels:** W6, W7, W8, W9, W10, W11
- **Monthly labels:** Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec, Jan, Feb
- **All labels combined** (no gap): `[...weeklyLabels, ...monthlyLabels]` — 18 total x-axis points
- Weekly datasets: pad with **12 trailing nulls**
- Monthly datasets: pad with **6 leading nulls**
- `spanGaps: false` on all datasets

### Sample data (replace with real values)
```js
const weekly_CY  = [/* 6 weekly values */];
const weekly_PY  = [/* 6 weekly values */];
const monthly_CY = [/* 12 monthly values */];
const monthly_PY = [/* 12 monthly values */];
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

### Target line plugin
Target value is `{{TARGET_VALUE}}`. Since both sections have different y-axis scales, the weekly section draws the line at a proportional height:
- Weekly pixel: `yLeft.getPixelForValue({{TARGET_VALUE}} * ({{WEEK_MAX}} / {{MONTH_MAX}}))`
- Monthly pixel: `yRight.getPixelForValue({{TARGET_VALUE}})`

```js
const TARGET = {{TARGET_VALUE}};
const WEEK_MAX = {{WEEK_MAX}};
const MONTH_MAX = {{MONTH_MAX}};
const TARGET_COL = 'rgba(220,140,60,0.35)';

const targetPlugin = {
  id: 'targetLine',
  afterDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const xs = scales.x;
    const sepX = Math.round((xs.getPixelForValue(5) + xs.getPixelForValue(6)) / 2);
    const yW = scales.yLeft.getPixelForValue(TARGET * (WEEK_MAX / MONTH_MAX));
    const yM = scales.yRight.getPixelForValue(TARGET);
    ctx.save();
    ctx.strokeStyle = TARGET_COL;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(chartArea.left, yW); ctx.lineTo(sepX, yW); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sepX, yM); ctx.lineTo(chartArea.right, yM); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = TARGET_COL;
    ctx.font = '500 9px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('{{TARGET_LABEL}}', chartArea.right - 4, yM - 5);
    ctx.restore();
  }
};
```

### Point label plugin
Only fires on dataset indices 0 and 2 (current year series for weekly and monthly):
```js
const ptLabelPlugin = {
  id: 'ptLabels',
  afterDatasetDraw(chart, args) {
    if (![0, 2].includes(args.index)) return;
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
```js
function mkDs(label, data, color, bw, axisID) {
  return {
    label, data,
    borderColor: color,
    backgroundColor: 'transparent',
    borderWidth: bw,
    pointRadius: 1.5,
    pointHoverRadius: 3,
    pointBackgroundColor: color,
    pointBorderColor: color,
    tension: 0.4,
    spanGaps: false,
    yAxisID: axisID
  };
}

datasets: [
  mkDs('Current year',  pad(weekly_CY, 0, 12),  '#001bfa', 1.5, 'yLeft'),
  mkDs('Previous year', pad(weekly_PY, 0, 12),  '#ff4c4c', 1.5, 'yLeft'),
  mkDs('Current year',  pad(monthly_CY, 6, 0),  '#001bfa', 1.5, 'yRight'),
  mkDs('Previous year', pad(monthly_PY, 6, 0),  '#ff4c4c', 1.5, 'yRight'),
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

## Legend (below chart, centered)
```html
<div style="display:flex;justify-content:center;gap:24px;margin-top:1.25rem;">
  <!-- Current year -->
  <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:rgba(255,255,255,0.55);">
    <div style="width:22px;height:1.5px;background:#001bfa;border-radius:2px;"></div>
    Current year
  </div>
  <!-- Previous year -->
  <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:rgba(255,255,255,0.55);">
    <div style="width:22px;height:1.5px;background:#ff4c4c;border-radius:2px;"></div>
    Previous year
  </div>
  <!-- Target -->
  <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:rgba(255,255,255,0.4);">
    <svg width="22" height="4"><line x1="0" y1="2" x2="22" y2="2" stroke="rgba(220,140,60,0.4)" stroke-width="1.5" stroke-dasharray="5 3"/></svg>
    {{TARGET_LABEL}}
  </div>
</div>
```

---

## Helper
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

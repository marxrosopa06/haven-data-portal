# Casino Data Portal — CLAUDE.md

## Project Overview

An internal data portal for EasyGo's Casino vertical (Stake.com BI team). Consolidates casino performance data, reporting, and analytical capabilities into a single self-serve interface built on top of the Stakehouse data environment. The app has a landing page with an animated logo that transitions into a full 5-page dashboard with light/dark mode support, an animated constellation banner, and a floating sidebar.

## Tech Stack

- **Framework:** Next.js 14.2 (App Router, `src/` directory)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 3.4 + custom CSS classes (prefixed `dp-`) in `globals.css` + shadcn/ui components
- **UI Components:** shadcn/ui (Button, Popover, Select, Calendar) via Radix UI primitives + class-variance-authority
- **Animations:** Framer Motion 12 + Motion 12 (landing page, page transitions), tailwindcss-animate (shadcn transitions)
- **Charts:** Chart.js 4 + react-chartjs-2 (6-12 goal charts, multi-line split charts) + custom SVG area charts (Topline Metrics, Statistics)
- **3D/WebGL:** three.js (installed, previously used for shader banner)
- **Icons:** Lucide React, Hugeicons
- **Utilities:** clsx + tailwind-merge via `cn()` in `src/lib/utils.ts`

## Fonts (10 Google Fonts via `next/font/google`)

| Font | Variable | Usage |
|---|---|---|
| Oxanium 300–800 | `--font-oxanium` | KPI values, chart values, variance badges, tooltips, sidebar section labels |
| Electrolize 400 | `--font-electrolize` | Chart titles, period buttons (Daily/Weekly/Monthly) |
| JetBrains Mono 300–500 | `--font-jetbrains` | Tailwind mono stack |
| DM Mono 300–500 | `--font-dm-mono` | Legacy |
| Azeret Mono 300–700 | `--font-azeret` | Legacy |
| Figtree 300–700 | `--font-figtree` | Chart axes labels, tooltip period labels |
| Raleway 100–800 | `--font-raleway` | **Page titles** ("Good evening", "Data Explorer", "Analysis Workspace") |
| Sora 300–700 | `--font-sora` | Insight ticker statement text |
| Work Sans 400–700 | `--font-work-sans` | **Data page + Statistics page** body text (tables, filters, stat cards, interpretation) |

Configured in `layout.tsx` and `tailwind.config.ts` under `theme.extend.fontFamily`.

## Directory Structure

```
src/
├── app/
│   ├── globals.css         # CSS variables (dp-* + sh-* tokens), light/dark themes, all component classes (~1800 lines)
│   ├── layout.tsx          # Root layout, 10 Google font imports
│   └── page.tsx            # Landing ↔ Dashboard state machine (blur + scale transition)
├── components/
│   ├── dashboard.tsx       # Constellation banner + floating sidebar + 5-page routing + command palette + card-style footer
│   ├── landing-page.tsx    # Animated entry screen with grid background
│   ├── pages/
│   │   ├── analytics-page.tsx   # KPIs, goal charts, casino breakdown, insight ticker
│   │   ├── data-page.tsx        # Collapsible sidebar + schema browser + date range picker + sortable table
│   │   ├── statistics-page.tsx  # Analysis Workspace: query input + area chart + stat cards + interpretation + loading timeline
│   │   ├── promotions-page.tsx  # Promo activity table with filters
│   │   └── streamers-page.tsx   # Streamer cards + ranked table
│   └── ui/
│       ├── constellation-banner.tsx    # Canvas 2D animated dots/lines banner with mouse interaction
│       ├── shader-banner.tsx           # Three.js WebGL aurora shader (unused, replaced by constellation)
│       ├── goal-chart-612.tsx          # Chart.js 6-12 dual-line chart with target + crosshair + external tooltip
│       ├── multi-line-chart.tsx        # Chart.js multi-line chart (4 category lines) + crosshair + external tooltip
│       ├── morphing-area-chart.tsx     # Custom SVG area chart with period switching (Daily/Weekly/Monthly) + blur transition
│       ├── chart-modal.tsx             # Fullscreen chart modal with crossfade + blur transition
│       ├── date-range-picker.tsx       # Custom heatmap calendar with range selection (pill inputs + popup)
│       ├── animated-counter.tsx        # Animated number counter for KPI values
│       ├── text-scramble.tsx           # Blur crossfade text transition for insight ticker
│       ├── sparkline.tsx               # SVG sparkline mini chart
│       ├── progress-ring.tsx           # SVG circular progress ring
│       ├── donut-chart.tsx             # SVG donut chart (unused)
│       ├── slope-chart.tsx             # Slope chart (unused)
│       ├── dropdown-range-date-picker.tsx  # Date range picker with presets (shadcn, used on Analytics)
│       ├── button.tsx                  # shadcn Button
│       ├── popover.tsx                 # shadcn Popover
│       ├── select.tsx                  # shadcn Select
│       ├── calendar.tsx                # shadcn Calendar (react-day-picker)
│       ├── background-boxes.tsx        # Animated grid background (landing page)
│       ├── goal-chart.tsx              # Original 6-12 chart (superseded)
│       ├── mini-chart.tsx              # Bar chart (superseded)
│       ├── animated-input.tsx          # Credential input (unused)
│       ├── bento-card.tsx              # Tabbed card (unused)
│       └── sidebar.tsx                 # Old sidebar (unused)
└── lib/
    └── utils.ts            # cn() helper

charts/                     # Component & chart templates (reference docs)
├── charts_612/
│   ├── chart_612_with_target.md
│   └── chart_612_multi.md
└── charts_standard/
    └── chart_bar.md

dashboard_bento_card        # Bento card component template
dashboard_banner/           # Shader banner reference (banner.md)

public/
├── easygo-icon.png         # Company logo
├── wireframe-*.html        # Design exploration wireframes (development only)
└── font-preview-*.html     # Font comparison wireframes (development only)
```

## Design System

### Light Mode (default) — `dp-*` tokens

| Token        | Value     | Usage                                     |
|--------------|-----------|-------------------------------------------|
| `--bg`       | `#edf0f4` | Page background                           |
| `--surface`  | `#ffffff` | Cards, sidebar, modals                    |
| `--surface2` | `#f6f7f9` | Hover states, active nav, nested cards    |
| `--border`   | `#e5e7eb` | Primary borders                           |
| `--text`     | `#111827` | Primary text                              |
| `--muted`    | `#6b7280` | Labels, subtitles, axis labels            |

### Dark Mode (`.dark-mode` class on body)

| Token        | Value     | Usage                                     |
|--------------|-----------|-------------------------------------------|
| `--bg`       | `#0a0a18` | Page background                           |
| `--surface`  | `#111127` | Cards, sidebar                            |
| `--surface2` | `#1a1a35` | Hover states, nested cards                |
| `--border`   | `#1e2050` | Primary borders                           |
| `--text`     | `#e8eaf8` | Primary text                              |
| `--muted`    | `#6b6f9e` | Labels, subtitles                         |

### Brand Colors (both modes)

| Color | Hex | Usage |
|---|---|---|
| Brand Blue | `#001bfa` | Chart lines, active states, logo background, period buttons |
| Purple | `#807cff` | Secondary accent, area chart color |
| Teal | `#2ff3c1` | Positive indicators, dark mode dominant accent |
| Coral Red | `#FF6B6B` | Slots/Burst category, negative indicators |
| Dark Navy | `#131333` | KPI card backgrounds, tooltips, banner background |

### Casino Split Colors

| Category | Light Mode | Dark Mode |
|---|---|---|
| Slots / Burst | `#FF6B6B` | `#FF6B6B` |
| Live Casino | `#807cff` | `#807cff` |
| Only on Stake | `#2ff3c1` | `#2ff3c1` |
| Originals | `#001bfa` | `#001bfa` |

## App Flow

1. **Landing page** (`page.tsx` state: `entered = false`)
   - Full-screen dark bg with animated grid (`<Boxes />`)
   - Centered Easygo logo (64x64) with pulsing ring + jiggle on hover
   - On click → blur + scale out, dashboard fades in

2. **Dashboard** (`page.tsx` state: `entered = true`)
   - **Constellation banner** (80px) at the top — animated dots/lines in brand colors, mouse-interactive
   - **Floating sidebar** (260px expanded, 72px collapsed) — white rounded card overlapping the banner
   - Five pages routed via `activePage` state
   - Command palette (Cmd+K)
   - Dark/light mode toggle in sidebar footer

## Dashboard Layout

### Constellation Banner (`constellation-banner.tsx`)
- 80px fixed strip at the top, `#131333` background
- 28 dots in brand colors drifting slowly across the canvas
- Faint web of gradient lines always visible between nearby dots
- Mouse hover: dots near cursor grow, brighten, glow; connecting lines become vivid
- Mouse leave: everything fades back to subtle ambient state
- Pure Canvas 2D, no WebGL

### Floating Sidebar
- `position: fixed`, `top: 16px`, `left: 12px`, `bottom: 12px`
- White card, `border-radius: 16px`, shadow — overlaps the dark banner (Variation C)
- Visible `#edf0f4` background around all edges
- Main content starts at `top: 80px` (below banner), `left: 284px` (beside sidebar)

### Sidebar Footer (card style)
- **Expanded:** 3 mini cards stacked vertically:
  - **Last Refresh** — clock icon + green pulse dot + time
  - **Appearance** — moon/sun icon + "Light"/"Dark" label (clickable to toggle)
  - **Active Market** — globe icon + market name + custom 2x2 grid dropdown
- **Collapsed:** 3 icon squares (32px, rounded 8px) with hover tooltips sliding out to the right
- **Market dropdown:** 2x2 grid of cards (.com Global, .dk Denmark, .us United States, .ca Canada), active has blue border

## Analytics Page (`analytics-page.tsx`)

### Topbar
- **Greeting:** "Good evening" in Raleway 500 32px + date context in 12px muted
- **Insight ticker** (upper right, 440px): auto-rotating insights every 5s with blur crossfade
  - Colored category tags (GGR, WAGER, BETS, USERS, GOAL, SPLIT) in Oxanium
  - Statement text in Sora 500 13px
  - Gradient animated border (purple → teal)

### Top Line (4 KPI Cards)
- `#131333` dark navy background, expand button (↗ arrow) opens fullscreen modal
- Morphing area chart with Daily/Weekly/Monthly period switcher
- Blur swap transition on period change, crosshair + tooltip, max variance badges
- Click-to-copy value

### Company Goals (6 charts, 2-column grid)
- 4 standard GoalChart612 + 2 casino split MultiLineChart
- "Last 6 Weeks" / "Last 12 Months" headers in white bold
- Custom external HTML tooltips (`.dp-cjs-tooltip`) — vertical card, white text, colored dots
- Crosshair plugin on all charts
- Split charts: rotating value + badges cycling every 6s

### Casino Breakdown
- Stacked horizontal bars, legend with diff indicators

## Data Page (`data-page.tsx`)

### Layout: Collapsible Sidebar + Full Table
- **Left sidebar** (280px, collapsible to 60px):
  - Collapse button: round, chevron SVG, rotation animation
  - Tables section: 3 table cards with SVG icons (grid, hexagon, person), active = blue bg
  - Schema section: column names listed
  - Filters: pill-style date range picker (heatmap calendar popup with range selection), Publisher dropdown, Integration dropdown
  - "Run Query" button
  - Collapsed: table icons only, clickable
- **Right: Results table** fills all remaining space
  - Stats strip: row count + table name + date range
  - Sortable columns with sort arrows
  - Integration type tags (blue=3rd Party, teal=Only on Stake, purple=Stake Engine)
  - 100 rows of seeded sample data
  - Pagination at bottom
- Custom scrollbar: thin 3px, subtle, minimalist
- Font: Work Sans throughout (section labels in Oxanium)

## Statistics Page (`statistics-page.tsx`)

### Layout: Analysis Workspace
- **Query card:** textarea + "Claude Analyser" badge + "Analyse ↗" button
- **Loading state:** spinner in button + floating timeline bar with 4 animated steps:
  - Data Ingestion → Assumption Checks → Running Test → Generating Results
  - Each step: pulsing dot when active, checkmark when done
- **Example query pills** (clickable)
- **Analysis type badge:** "Correlation · Pearson Product-Moment" in purple pill
- **Results:** chart card (flex: 2) + stat metrics (flex: 0 0 200px)
  - **Chart:** SVG area chart with circle markers + line segments, crosshair on hover, tooltip pill, first/last value labels, dashed mean reference line, legend
  - Axis labels: 7px Work Sans
  - **Stat cards:** 4 dark `#131333` cards — Pearson R (0.847, teal highlight), P-value (<0.001), R² (0.717), Sample Size (84)
  - Labels: 11px white, values: 26px bold, sub-text: 11px muted
- **Interpretation card:** AI-generated text with highlighted values (#001bfa)
- **Source footer:** table names + time badge

## Chart Tooltips (unified design)

- **Chart.js charts:** Custom external HTML (`.dp-cjs-tooltip`) — `#131333`, vertical layout, 12px, colored dots per dataset
- **SVG area charts:** Positioned pill (`.dp-area-tooltip-v2`) — `#131333`, inline layout
- **Statistics chart:** Positioned pill (`.dp-stat-chart-tooltip`) — `#131333`, period + value
- All have crosshair dashed vertical lines

## Fullscreen Chart Modal (`chart-modal.tsx`)

- Crossfade + blur transition (300ms)
- Header: title + value + badges
- Body: 400px chart area (28px bottom margin)
- Legend/controls at bottom

## Component & Chart Templates

- 6-12 charts: `charts/charts_612/`
- Bar charts: `charts/charts_standard/`
- Bento sections: `dashboard_bento_card`

## Data Sources (Stakehouse API — planned)

| Table | Contents |
|---|---|
| `casino_daily_aggregation` | Bets aggregated by day, game, user, and currency |
| `game-kurator_game` | Game metadata: name, publisher, integration type, slugs |
| `user_user` | User ID, name, account creation date |

All modules filter by market: stake.com, stake.dk, stake.us, stake.ca.

## Current State

- Landing page: complete (animated grid, logo with jiggle, blur transition)
- Constellation banner: complete (interactive dots/lines, mouse tracking)
- Floating sidebar: complete (overlaps banner, card-style footer, grid market dropdown)
- Analytics page: complete (4 KPIs, 6 goal charts, casino breakdown, insight ticker, rotating splits)
- Data page: complete (collapsible sidebar, schema browser, heatmap date picker, 100-row table, sortable)
- Statistics page: complete (query input, loading timeline, area chart with markers/tooltip/legend, stat cards, interpretation)
- Promotions page: complete (wireframe with sample data)
- Streamers page: complete (wireframe with sample data)
- Dark/light mode: complete (persisted, teal accent, card-style toggle in sidebar)
- Command palette: complete (Cmd+K, search pages/metrics/games/streamers)
- shadcn/ui integration: complete (Button, Popover, Select, Calendar, DatePicker)
- Authentication: removed (click-to-enter)
- Stakehouse API connection: planned
- Claude API integration (Statistics): planned
- Role-based access controls: planned

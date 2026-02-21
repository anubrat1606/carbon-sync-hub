

# CarbonSync — Industrial Symbiosis Dashboard MVP

## Overview
A dark-themed, high-density "Mission Control" dashboard that simulates a digital twin for an industrial zone. Live SCADA data fluctuates in real-time, symbiosis contracts flow between factory nodes, and an AI alert feed narrates automated actions.

---

## 1. Foundation & Theming
- **Dark mode by default** with slate-950 background
- Custom CSS variables for semantic accent colors: Neon Green (#22c55e), Amber (#f59e0b), Crimson (#ef4444)
- Import **JetBrains Mono** from Google Fonts for monospace data display
- Install **framer-motion** and **zustand** as dependencies
- Configure dark theme as default via `next-themes`

## 2. Global State (Zustand Store)
- **Factories store**: 4 mock factories (SteelCorp, TextilePro, AgriGrow, ChemWorks) with status (Online/Offline/Maintenance)
- **SCADA Telemetry store**: 8 live tags (temperatures, pressures, flow rates) with `setInterval` randomization every 1.5s, including status flag logic (Safe/High/Critical based on thresholds)
- **Symbiosis Contracts store**: 3 active contracts linking producers to consumers with live flow rates and carbon offset metrics
- **Alerts store**: Rolling feed of AI-narrated automated actions

## 3. Top Navigation Bar
- Left: "CarbonSync" logo with a subtle glow effect
- Center: Global system status indicator — pulsing green dot with "System: Optimal" text (changes to amber/red based on aggregate telemetry)
- Right: Live clock displaying HH:MM:SS (updating every second) + light/dark mode toggle

## 4. Hero KPI Row (4 Metric Cards)
- **Total Regional CO₂ Offset** (kg) — animated count-up on load via framer-motion
- **Active Symbiosis Contracts** — count with green accent
- **Virgin Resources Saved** (₹) — currency formatted with count-up
- **Regional Grid Health** (%) — progress ring or bar with color coding
- Cards use glass-morphism style with subtle border glow matching status color

## 5. Main 3-Column Layout

### Left Column — SCADA Live Feed
- Dense scrollable table/list of all 8 telemetry tags
- Each row shows: Factory name, Parameter, Value (monospace font), Unit, Status badge
- Values flash green briefly on decrease, red on increase when they change
- Status badges color-coded: green (Safe), amber (High), red (Critical)
- Auto-updates every 1.5 seconds from Zustand store

### Center Column — Digital Twin Node Graph
- Factory nodes rendered as styled cards/circles positioned in a layout
- Animated connection lines between producer ↔ consumer pairs (active contracts)
- Lines use CSS/SVG animated dashed stroke to simulate resource flow
- Pulsing glow on active connections (green for flowing, amber for pending)
- Each node shows factory name, status dot, and resource type icons
- Clicking a node could highlight its connections

### Right Column — Symbiosis Engine & Alerts Feed
- Chronological scrolling feed of AI-narrated events
- Events auto-generated based on SCADA threshold crossings (e.g., "⚠️ SteelCorp Exhaust Temp > 400°C → Routing excess heat to AgriGrow via Contract #402")
- Each alert has an icon, timestamp, severity color, and description
- New alerts animate in from top with framer-motion
- Shows contract status changes and optimization actions

## 6. Live Data Simulation Engine
- `useEffect` + `setInterval` at 1500ms in the Zustand store
- Each tick: slightly randomize SCADA values (±2-5% of current value, clamped to realistic ranges)
- Threshold logic: if Exhaust_Temp > 400°C → flag Critical, generate alert
- Periodically toggle a contract's flow rate or factory status to show dynamism
- Alerts generated contextually from threshold events

## 7. Pages & Routing
- Single dashboard page at `/` — the full control center layout
- 404 page already exists


# 🚆 Rail-Well — AI Block Planner

**AI-powered maintenance possession block planning for Indian Railways.**
Built for Smart India Hackathon — Problem Statement **SIH26027**: *AI-Powered Automatic Block Planning to Maximize Asset Availability for Train Operations on Indian Railways.*

> Safe • Explainable • Rolling-Horizon

---

## The Problem

Indian Railways regularly needs **possession blocks** — time windows where a section of track is shut down for maintenance (track work, overhead wire/OHE work, signalling, bridge work). These blocks must never conflict with scheduled train movements. Today this cross-checking is largely manual, which is slow and error-prone at the scale of a real railway division.

## The Solution

Rail-Well is a decision-support system for section controllers that:

- Models the rail network as a **graph** (stations + track segments, with wear and speed attributes)
- Detects conflicts between block requests and live train schedules in real time
- **Autonomously self-heals** unresolved conflicts by computing an alternate route or timing shift (via NetworkX shortest-path) before a human has to step in
- Uses an **AI optimizer (Gemini)** to recommend the safest possession window, with plain-English reasoning — not a black box
- Keeps a full audit trail, and generates official **Track Possession Order PDFs** for approved blocks
- Tracks impact against **UN SDG 9, 11, and 13** (infrastructure, sustainable operations, and emissions avoided)

## Features

| Feature | Description |
|---|---|
| 🗺️ Live Network Map | Canvas-based visualization of trains moving across the corridor |
| 🔥 Traffic Density Heatmap | D3-powered view of congested corridor/time slots |
| ⚠️ Conflict Feed | Real-time alerts (Critical / Warning / Moderate) for block–train clashes |
| 🩹 Autonomic Self-Healing | Auto-detects and resolves conflicts using graph-based rerouting |
| 🤖 AI Block Optimization | Gemini-generated recommended windows with explainable reasoning |
| 📊 Gantt & String Chart | Recharts Gantt view + a classic Indian Railways "train graph" diagram |
| 📄 Possession Order PDF | One-click generation of signed, letterhead-style possession orders |
| 📈 SDG Impact Metrics | Live tracking of delay hours saved and CO₂ avoided |
| 🗺️ Production Roadmap | In-app proposal view mapping the current prototype to a target enterprise architecture |

## Tech Stack

**Frontend:** React 19 · TypeScript · Tailwind CSS · Vite · D3 · Recharts · jsPDF
**Backend:** Python · FastAPI · NetworkX · Google Gemini SDK (`@google/genai`)

## Architecture

```
React + TS frontend  ──fetch /api/*──►  FastAPI backend
                                            │
                              ┌─────────────┼──────────────┐
                              ▼                             ▼
                       NetworkX graph                  Gemini AI
                  (stations, tracks,               (block window
                   shortest-path routing)            optimization)
                              │                             │
                              └─────────────┬───────────────┘
                                            ▼
                      In-memory state: schedule cards, conflicts,
                          audit logs, SDG metrics
                 (background loop refreshes this every 5s to
                        simulate live telemetry)
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- Python 3.10+
- A Gemini API key ([Google AI Studio](https://aistudio.google.com/)) — optional; the app falls back to heuristic optimization without one

### Installation

```bash
# Clone the repo
git clone <your-repo-url>
cd rail-well

# Install frontend dependencies
npm install

# Install backend dependencies
pip install fastapi uvicorn networkx google-genai pydantic python-multipart
```

### Configuration

Copy `.env.example` to `.env` and set your Gemini API key:

```bash
cp .env.example .env
```

```
GEMINI_API_KEY="your-gemini-api-key"
```

### Running locally

```bash
npm run dev
```

This starts both the FastAPI backend and the Vite dev server together. The app will be available at `http://localhost:3000`.

To run the backend alone:

```bash
python3 server.py 8000
```

## Project Structure

```
├── server.py              # FastAPI backend: NetworkX graph, conflict engine, Gemini integration
├── src/
│   ├── App.tsx             # Main app shell and state management
│   ├── types.ts            # Shared TypeScript types
│   ├── components/         # Dashboard, network map, Gantt/String charts, conflict feed, etc.
│   └── data/                # Seed data: divisions, stations, mock schedules
├── index.html
├── vite.config.ts
└── package.json
```

## Impact

- **Social:** smoother coordination between train operations and maintenance teams
- **Economic:** better utilization of scarce line blocks, crews, and maintenance windows
- **Environmental:** reduced avoidable idling and fragmented maintenance work, tracked via CO₂-avoided metrics

## Production Roadmap

The dashboard includes a **Production Roadmap** tab (marked as a proposal document, not a shipped feature) that lays out how this prototype maps to a full enterprise deployment:

| Engineering Pillar | Sandbox Prototype (Current) | Target Production Environment |
|---|---|---|
| Data Persistence | In-memory application state | PostgreSQL relational cluster with replication and historical time-series tracking |
| Routing & Networks | Python NetworkX graph topology (Dijkstra-based) | Dynamic GIS network integration with live signal block coordinates |
| Optimization Engine | Rule-based conflict mitigation + Gemini-prompted recommendations | Google OR-Tools CP-SAT / MILP solver for global optimal scheduling |
| Deployment & Scaling | Vite + React single-bundle client | Dockerized microservices (Kubernetes), autoscaling, multi-division APIs |

**DARC pipeline** (target production flow): Data Feed, Asset Registries, Resources Pool, and Constraints Desk feed into a Predictive Modeling layer → an Optimization Core (CP-SAT) → a Safety & Rules Validator → the real-time Operational Planner Dashboard.

**Pilot rollout path:** Simulate (historical + synthetic data) → Pilot Deployment (single busy trunk corridor) → Scale Zone-wide (full API-driven multi-division rollout).

> **Safety principle:** Optimizer suggestions are never allowed to violate encoded safety/possession rules. Infeasible runs automatically fall back to a rule-based feasible plan. The system remains decision-support only — human approval is always required before execution.

## Disclaimer

This is a hackathon prototype. Data is currently simulated/seeded and not connected to a live Control Office Application (COA) or signalling system. It is designed as a decision-support layer to sit around existing railway planning workflows, not to replace human sign-off — every recommendation still requires human approval before execution.

## Team

Built by **Team Delta** for Smart India Hackathon 2026.

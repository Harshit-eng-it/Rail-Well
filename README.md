# 🚆 Rail-Well — AI Block Planning & De-Confliction Engine

Decision-support web application for coordinating railway track maintenance possession blocks without conflicting with scheduled train movements. Built with **React + TypeScript + Tailwind CSS** and a **Python + FastAPI + NetworkX** backend.

---

## Local Setup & Run Commands

### Prerequisites
- **Node.js** v18+
- **Python** 3.10+
- Optional: `GEMINI_API_KEY` in `.env` (falls back deterministically to heuristic optimization when absent)

### Install & Run
```bash
# 1. Install frontend dependencies
npm install

# 2. Install Python backend dependencies
pip install fastapi uvicorn networkx google-genai pydantic

# 3. Optional environment configuration
cp .env.example .env

# 4. Start both FastAPI (port 8000) and Vite dev server (port 3000)
npm run dev
```

Open `http://localhost:3000` in your browser. To run the backend standalone:
```bash
python3 server.py 8000
```

---

## Running the Golden Demo (`demo_scenario.json`)

The repository includes a deterministic benchmark fixture (`demo_scenario.json`) wired to `POST /api/load-demo` and the **Load Golden Demo** button in the top header bar.

### What the Golden Demo Seeds
- **6 Sequential Block Sections (`SEC-01` → `SEC-06`):** Includes a single-line bridge bottleneck (`SEC-04`, DER–KRJ, 45 km/h restriction) and a 60 km/h TSR zone (`SEC-03`).
- **4 Trains:** `12302` Howrah Rajdhani (Express), `12004` Swarna Shatabdi (Express), `14164` Sangam (Passenger), and `BOXN-408` DFC Coal (Freight).
- **2 Maintenance Blocks:** `BLK-DEMO-01` (`SEC-04`, 10:15–11:45 IST) and `BLK-DEMO-02` (`SEC-03`, 11:30–13:00 IST).
- **3 Deliberate Conflicts:**
  1. **Direct Overlap (`CONF-DEMO-01`):** `BLK-DEMO-01` closes `SEC-04` directly across Rajdhani `#12302`.
  2. **Headway Violation (`CONF-DEMO-02`):** `BLK-DEMO-02` starts 8 mins prior to Passenger `#14164` exit inside `SEC-03` TSR (below 15-min safe headway).
  3. **Cascading Delay (`CONF-DEMO-03`):** Shifting `BLK-DEMO-01` past Express trains pushes it into Freight `#BOXN-408`, cascading onto `SEC-05`.

### Step-by-Step Demo Walkthrough
1. Click **Load Golden Demo** in the top header (`POST /api/load-demo`).
2. Inspect the **Before vs. After KPI Summary Bar** showing baseline **3 Conflicts**, **74 mins Total Train Delay**, and **50% Maintenance Window Preserved**.
3. Scroll to **Live Feed & Conflict Alerts** (or click **Launch Conflict Intervention Pop Screen**) to review each conflict's `conflict_type`, `involved_entities`, `overlap_minutes`, `plain_english_reason`, and `recommended_fix`.
4. Click **Apply Fix** on individual conflicts or **Apply All Recommended Fixes** in the KPI bar to watch metrics transition to **0 Conflicts**, **12 mins Delay**, and **100% Maintenance Window Preserved**.

---

## Core Scheduling Assumptions

- **Single-Line Bottleneck Mutual Exclusion:** Sections marked `is_single_line_bottleneck` (`SEC-04`) cannot host a train transit and a possession block concurrently.
- **Minimum Safe Headway:** A **15-minute** clearance margin is enforced between train exit/entry and block start/end, tightened around Temporary Speed Restriction (TSR) zones.
- **Priority Hierarchy:** Express (`Priority 1`) > Passenger (`Priority 2`) > Freight (`Priority 3`); freight rakes can be held in adjacent loop lines (`KRJ Loop Line 2`) to preserve full maintenance duration.
- **Human-in-the-Loop Safety:** All optimizer suggestions are decision-support only and require controller approval before COA dispatch lock.

---

## Production Scalability Next Steps

1. **Persistent Storage:** Replace in-memory Python state with a **PostgreSQL + TimescaleDB** cluster for multi-division locking and audit retention.
2. **Exact Mathematical Solver:** Upgrade heuristic / Gemini-assisted slot search to **Google OR-Tools (CP-SAT / MILP)** over full DARC inputs (Data, Assets, Resources, Constraints).
3. **Live Signaling & COA Integration:** Connect section occupancy and TSR telemetry via authenticated divisional REST/WebSocket feeds.
4. **Containerized Deployment:** Package FastAPI solver microservices and React frontend in Docker/Kubernetes with horizontal autoscaling per railway zone.

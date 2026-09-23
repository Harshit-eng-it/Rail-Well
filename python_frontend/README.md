# AI-Powered Railway Block Planning System - Python Frontend

This directory contains the **complete, standalone Python frontend** for the Indian Railways Block Planning System.

## Architecture

- **Framework**: Streamlit (Python 3.10+)
- **Design System**: Enterprise Light SaaS Theme
  - Background: Off-white canvas (`#f8fafc`)
  - Content Cards: White (`#ffffff`) with subtle borders (`#e2e8f0`)
  - Typography: Crisp dark slate (`#0f172a`)
  - Accents: Deep Emerald Green (`#0d9488`), Purple (`#7c3aed`), Amber (`#d97706`), Red (`#dc2626`)
- **Components Included**:
  1. **Header Bar**: Title, Division Selector (Delhi, Prayagraj, Mumbai, Howrah, Chennai), Active Blocks Pill, Efficiency %, and COA Live Sync status.
  2. **Navigation Sidebar**: Icon-based routing for Dashboard, Schedule Overview, Request Block, Audit Logs, and Settings.
  3. **Top Section - Schedule Cards**: Horizontal grid with time slots, track IDs, headway clearances, and Approved / Pending / Conflict badges.
  4. **Bottom Split Layout**:
     - **Left**: Static table of AI-Recommended Maintenance Blocks with Priority Scores and "Approve" action handlers.
     - **Right**: Live conflict alert feed with "Auto-Mitigate via AI" engine and COA notification stream.
  5. **Request Block Modal / Form**: Interactive submission form with AI pre-validation.

## Quickstart

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run the application
streamlit run app_streamlit.py
```

Open your browser at `http://localhost:8501`.

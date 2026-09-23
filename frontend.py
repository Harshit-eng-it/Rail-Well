#!/usr/bin/env python3
"""
AI-Powered Railway Block Planning System for Indian Railways
Full Frontend & Web Server written entirely in Python (Standard Library - Zero External Dependencies)

Run directly with:
    python3 frontend.py
Then open http://localhost:8000 in your browser.
"""

import http.server
import socketserver
import json
import urllib.parse
from datetime import datetime

PORT = 8000

# -----------------------------------------------------------------------------
# APPLICATION IN-MEMORY DATABASE & STATE
# -----------------------------------------------------------------------------
DIVISIONS = {
    "DLI": {"name": "Delhi Division", "zone": "Northern Railway", "eff": 97.4},
    "PRYJ": {"name": "Prayagraj Division", "zone": "North Central Railway", "eff": 96.1},
    "BCT": {"name": "Mumbai Central Division", "zone": "Western Railway", "eff": 98.2},
    "HWH": {"name": "Howrah Division", "zone": "Eastern Railway", "eff": 95.8},
    "MAS": {"name": "Chennai Division", "zone": "Southern Railway", "eff": 97.0}
}

SCHEDULE_CARDS = [
    {
        "id": "SCH-1",
        "section": "Delhi - Agra",
        "corridor": "Northern Trunk Main Line",
        "time_slot": "06:30 - 08:30 IST",
        "track_id": "UP Main Line (Track 1)",
        "status": "Approved",
        "work": "Track Tamping & High-Speed Alignment",
        "headway": "24 mins safe headway",
        "priority": 98,
        "affected": "Safe window: Vande Bharat cleared"
    },
    {
        "id": "SCH-2",
        "section": "Ambala - Ludhiana",
        "corridor": "Sirhind - Khanna High Density",
        "time_slot": "09:15 - 11:45 IST",
        "track_id": "DN Main Line (Track 2)",
        "status": "Conflict",
        "work": "Overhead Catenary (OHE) Wire Renewal",
        "headway": "Buffer compressed to 4 mins",
        "priority": 94,
        "affected": "Clash with #12011 Kalka Shatabdi (+16m delay)"
    },
    {
        "id": "SCH-3",
        "section": "Kanpur - Prayagraj",
        "corridor": "Fatehpur - Subedarganj Automatic",
        "time_slot": "11:30 - 13:30 IST",
        "track_id": "3rd Line Chord",
        "status": "Approved",
        "work": "Ultrasonic Rail Flaw Detection (USFD)",
        "headway": "28 mins safe headway",
        "priority": 96,
        "affected": "Traffic routed smoothly via UP/DN mains"
    },
    {
        "id": "SCH-4",
        "section": "Ghaziabad - Moradabad",
        "corridor": "Hapur - Amroha Semi-Fast Route",
        "time_slot": "14:00 - 16:00 IST",
        "track_id": "Single Fast Line",
        "status": "Pending",
        "work": "Signal & Electronic Interlocking (EI)",
        "headway": "18 mins projected buffer",
        "priority": 89,
        "affected": "Awaiting Section Controller slot confirmation"
    },
    {
        "id": "SCH-5",
        "section": "Mumbai - Surat",
        "corridor": "Western Railway High Speed Coastal",
        "time_slot": "12:45 - 14:45 IST",
        "track_id": "UP Through Line",
        "status": "Approved",
        "work": "Deep Screening & Turnout Ballasting",
        "headway": "21 mins safe headway",
        "priority": 95,
        "affected": "Vande Bharat #20901 scheduled after clearing"
    },
    {
        "id": "SCH-6",
        "section": "Howrah - Asansol",
        "corridor": "Burdwan - Raniganj Coal Freight",
        "time_slot": "15:15 - 17:00 IST",
        "track_id": "DN Freight Bypass Line",
        "status": "Pending",
        "work": "Bridge Bearing Inspection & P-Way",
        "headway": "15 mins projected buffer",
        "priority": 86,
        "affected": "Freight rake held at Saktigarh loop"
    }
]

MAINTENANCE_BLOCKS = [
    {
        "id": "BLK-389",
        "code": "BLK-389",
        "section": "Delhi - Palwal (MP 18.2)",
        "track": "Track 1 (UP Main)",
        "window": "06:30 - 08:30 IST",
        "duration": "120 mins",
        "category": "Ballast Tamping (DUOMAT 08-32)",
        "priority": 98,
        "approved": True
    },
    {
        "id": "BLK-412",
        "code": "BLK-412",
        "section": "Palwal - Kosi Kalan (MP 45.0)",
        "track": "Track 2 (DN Main)",
        "window": "09:00 - 11:30 IST",
        "duration": "150 mins",
        "category": "Overhead Catenary Renewal",
        "priority": 94,
        "approved": False
    },
    {
        "id": "BLK-455",
        "code": "BLK-455",
        "section": "Mathura Junction North Chord",
        "track": "Line 3 (Chord)",
        "window": "11:45 - 13:45 IST",
        "duration": "120 mins",
        "category": "Electronic Interlocking (EI)",
        "priority": 91,
        "approved": False
    },
    {
        "id": "BLK-508",
        "code": "BLK-508",
        "section": "Kosi Kalan - Mathura Section",
        "track": "Track 1 (UP Main)",
        "window": "14:15 - 16:15 IST",
        "duration": "120 mins",
        "category": "Ultrasonic Rail Flaw Detection",
        "priority": 88,
        "approved": False
    }
]

CONFLICTS = [
    {
        "id": "CONF-101",
        "train_no": "12011",
        "train_name": "Kalka Shatabdi Express",
        "location": "Ambala - Ludhiana (Sirhind MP 34.2)",
        "time": "09:15 - 10:45 IST",
        "description": "Catenary possession slot intersects with Train #12011 path. Projected delay: +16 mins.",
        "mitigation": "Hold OHE tower wagon on Sirhind Loop 3 for 12 mins. Route Shatabdi via Track 1 UP Main without speed drop.",
        "resolved": False
    }
]

NOTIFICATIONS = [
    {
        "type": "WARNING",
        "title": "Temporary Speed Restriction (TSR) 30 km/h",
        "time": "07:12 IST",
        "desc": "TSR enforced on Track #1 UP Main following early-morning ballast unloading.",
        "section": "Ghaziabad - Aligarh"
    },
    {
        "type": "AI",
        "title": "AI Neural Slot Optimizer: Headway Recomputed",
        "time": "07:05 IST",
        "desc": "Optimal 120-min window identified for Delhi - Agra UP Main with zero delay.",
        "section": "Delhi - Agra"
    },
    {
        "type": "APPROVED",
        "title": "COA Synchronization Confirmed",
        "time": "06:55 IST",
        "desc": "Block BLK-389 New Delhi Yard handed back to central traffic controller.",
        "section": "New Delhi Yard"
    }
]


# -----------------------------------------------------------------------------
# FRONTEND HTML / CSS / JS RENDERER
# -----------------------------------------------------------------------------
def render_frontend_html():
    return """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RailBlock AI - Indian Railways Block Planning</title>
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
  <style>
    :root {
      --canvas-bg: #f8fafc;
      --canvas-pattern: none;
    }
    body {
      background-color: var(--canvas-bg);
      color: #0f172a;
      transition: background-color 0.25s ease;
    }
    .pattern-dots {
      background-image: radial-gradient(rgba(15, 23, 42, 0.09) 1.2px, transparent 1.2px);
      background-size: 20px 20px;
    }
    .pattern-grid {
      background-image: linear-gradient(to right, rgba(15, 23, 42, 0.05) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(15, 23, 42, 0.05) 1px, transparent 1px);
      background-size: 24px 24px;
    }
    @keyframes slideInDownNotification {
      from {
        opacity: 0;
        transform: translateY(-16px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    .animate-notification-entry {
      animation: slideInDownNotification 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  </style>
</head>
<body class="min-h-screen flex flex-col font-sans select-none">

  <!-- TOP HEADER BAR -->
  <header class="h-16 bg-white border-b border-[#e2e8f0] px-4 lg:px-6 flex items-center justify-between shrink-0 shadow-xs z-30">
    <div class="flex items-center gap-3">
      <div class="w-9 h-9 rounded-lg bg-[#0f172a] text-white flex items-center justify-center font-black text-sm">
        <span class="text-[#0d9488]">IR</span>
      </div>
      <div>
        <h1 class="text-sm lg:text-base font-extrabold text-[#0f172a] leading-tight">
          AI-Powered Railway Block Planning System
        </h1>
        <p class="text-[11px] text-slate-500 hidden sm:block">
          Automated Maintenance Slotting & Conflict Resolution • Indian Railways
        </p>
      </div>
    </div>

    <!-- Indicators & Background Controller -->
    <div class="flex items-center gap-2 sm:gap-3 text-xs">
      <!-- Division Selector -->
      <select id="division-select" class="bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-2.5 py-1.5 font-bold text-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-[#0d9488]">
        <option value="DLI">Delhi Division (Northern)</option>
        <option value="PRYJ">Prayagraj Division (North Central)</option>
        <option value="BCT">Mumbai Division (Western)</option>
        <option value="HWH">Howrah Division (Eastern)</option>
        <option value="MAS">Chennai Division (Southern)</option>
      </select>

      <!-- Active Blocks Counter Pill -->
      <div class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d9488]/10 text-[#0d9488] border border-[#0d9488]/20 font-bold">
        <i class="fa-solid fa-circle-check text-xs"></i>
        <span>Active Blocks: <strong id="active-blocks-count">6</strong></span>
      </div>

      <!-- Efficiency Pill -->
      <div class="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f8fafc] text-slate-700 border border-[#e2e8f0] font-bold">
        <span>Efficiency: <strong class="text-[#0d9488]" id="efficiency-rate">97.4%</strong></span>
      </div>

      <!-- COA Live Sync Status Pill -->
      <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#e2e8f0] font-bold text-[#0d9488]">
        <span class="w-2 h-2 rounded-full bg-[#0d9488] animate-pulse"></span>
        <span class="hidden sm:inline">COA Live Sync</span>
      </div>

      <!-- LIVE CLOCK -->
      <div class="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 font-mono text-[11px]" id="live-clock">
        07:20:00 IST
      </div>

      <!-- DYNAMIC BACKGROUND CHANGER DROPDOWN -->
      <div class="relative">
        <button id="btn-bg-toggle" class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#e2e8f0] bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition">
          <i class="fa-solid fa-palette text-[#0d9488]"></i>
          <span class="hidden sm:inline">Background</span>
          <span id="bg-swatch-preview" class="w-3 h-3 rounded-full border border-slate-300" style="background:#f8fafc"></span>
        </button>

        <!-- Popover -->
        <div id="bg-popover" class="hidden absolute right-0 top-full mt-2 w-72 rounded-xl bg-white border border-[#e2e8f0] shadow-xl p-4 space-y-3 z-50">
          <div class="flex items-center justify-between border-b border-[#e2e8f0] pb-2">
            <span class="text-xs font-bold text-[#0f172a]">Change Canvas Background</span>
            <button id="btn-bg-close" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark"></i></button>
          </div>
          
          <div class="space-y-1">
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Presets</span>
            <div class="grid grid-cols-2 gap-1.5 text-[11px]">
              <button onclick="setBg('#f8fafc', 'none')" class="p-1.5 text-left border rounded hover:bg-slate-50 flex items-center gap-2">
                <span class="w-3 h-3 rounded-full border bg-[#f8fafc]"></span> Slate (Default)
              </button>
              <button onclick="setBg('#f1f5f9', 'none')" class="p-1.5 text-left border rounded hover:bg-slate-50 flex items-center gap-2">
                <span class="w-3 h-3 rounded-full border bg-[#f1f5f9]"></span> Cool Porcelain
              </button>
              <button onclick="setBg('#fcfbf7', 'none')" class="p-1.5 text-left border rounded hover:bg-slate-50 flex items-center gap-2">
                <span class="w-3 h-3 rounded-full border bg-[#fcfbf7]"></span> Warm Pearl
              </button>
              <button onclick="setBg('#eef2f6', 'none')" class="p-1.5 text-left border rounded hover:bg-slate-50 flex items-center gap-2">
                <span class="w-3 h-3 rounded-full border bg-[#eef2f6]"></span> Steel Room
              </button>
              <button onclick="setBg('#ffffff', 'none')" class="p-1.5 text-left border rounded hover:bg-slate-50 flex items-center gap-2">
                <span class="w-3 h-3 rounded-full border bg-[#ffffff]"></span> Pure White
              </button>
              <button onclick="setBg('#0f172a', 'none')" class="p-1.5 text-left border rounded hover:bg-slate-50 flex items-center gap-2">
                <span class="w-3 h-3 rounded-full border bg-[#0f172a]"></span> Night Ops
              </button>
            </div>
          </div>

          <div class="pt-2 border-t border-[#e2e8f0] space-y-1">
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Custom Color</span>
            <div class="flex items-center gap-2">
              <input type="color" id="custom-color-input" class="w-7 h-7 rounded border border-slate-200 cursor-pointer" value="#f8fafc" />
              <input type="text" id="custom-hex-input" class="w-full text-xs font-mono font-bold px-2 py-1 border rounded bg-slate-50" value="#f8fafc" />
            </div>
          </div>

          <div class="pt-2 border-t border-[#e2e8f0] space-y-1">
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Texture Pattern</span>
            <div class="grid grid-cols-3 gap-1 text-[11px] font-bold">
              <button onclick="setPattern('none')" class="py-1 px-2 border rounded hover:bg-slate-50 text-center">Solid</button>
              <button onclick="setPattern('dots')" class="py-1 px-2 border rounded hover:bg-slate-50 text-center">Dots</button>
              <button onclick="setPattern('grid')" class="py-1 px-2 border rounded hover:bg-slate-50 text-center">Grid</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Request Block CTA -->
      <button onclick="openRequestModal()" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold shadow-2xs transition">
        <i class="fa-solid fa-plus"></i>
        <span class="hidden sm:inline">Request Block</span>
      </button>
    </div>
  </header>

  <!-- MAIN OPERATIONAL WORKSPACE -->
  <div class="flex-1 flex overflow-hidden">
    
    <!-- MINIMAL SIDEBAR NAVIGATION -->
    <aside class="w-56 lg:w-60 bg-white border-r border-[#e2e8f0] flex flex-col justify-between shrink-0 p-3 space-y-4">
      <div>
        <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 mb-1">
          Menu
        </div>
        <nav class="space-y-1 text-xs font-semibold">
          <button onclick="switchTab('dashboard')" id="nav-dashboard" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-[#0d9488]/10 text-[#0d9488] font-bold border border-[#0d9488]/20 text-left">
            <i class="fa-solid fa-table-cells-large text-sm"></i>
            <span>Dashboard</span>
          </button>
          <button onclick="switchTab('schedule-overview')" id="nav-schedule-overview" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-[#f8fafc] text-left">
            <i class="fa-solid fa-calendar-days text-sm"></i>
            <span>Schedule Overview</span>
          </button>
          <button onclick="openRequestModal()" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-[#0d9488]/5 hover:text-[#0d9488] text-left">
            <i class="fa-solid fa-circle-plus text-sm"></i>
            <span>Request Block</span>
          </button>
          <button onclick="switchTab('audit-logs')" id="nav-audit-logs" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-[#f8fafc] text-left">
            <i class="fa-solid fa-file-shield text-sm"></i>
            <span>Audit Logs</span>
          </button>
          <button onclick="switchTab('settings')" id="nav-settings" class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-[#f8fafc] text-left">
            <i class="fa-solid fa-sliders text-sm"></i>
            <span>Settings</span>
          </button>
        </nav>
      </div>

      <!-- Engine Badge -->
      <div class="p-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold text-[#0f172a] flex items-center gap-1.5">
            <i class="fa-solid fa-bolt text-[#7c3aed]"></i> AI Headway Engine
          </span>
          <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#7c3aed]/10 text-[#7c3aed] font-bold">v4.8</span>
        </div>
        <p class="text-[10px] text-slate-500 leading-snug">
          Automated conflict-free scheduling engine active across all trunk corridors.
        </p>
      </div>
    </aside>

    <!-- MAIN SCROLLABLE CONTENT CANVAS -->
    <main id="content-canvas" class="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6">
      
      <!-- TAB: DASHBOARD -->
      <div id="tab-dashboard" class="space-y-6">
        
        <!-- REAL-TIME DASHBOARD STATISTICS CARDS ROW -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4" id="stats-cards-row">
          
          <!-- Card 1: Pending Blocks -->
          <div class="bg-white rounded-xl border border-[#e2e8f0] p-4 sm:p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition">
            <div class="flex items-start justify-between gap-3">
              <div class="space-y-1">
                <span class="text-xs font-bold text-slate-600 block">Pending Blocks</span>
                <div class="flex items-baseline gap-2">
                  <span id="stat-pending-blocks" class="text-2xl sm:text-3xl font-black text-[#0f172a] font-mono">5</span>
                  <span class="text-xs font-bold text-[#d97706] bg-[#d97706]/10 px-2 py-0.5 rounded-full border border-[#d97706]/20">
                    Action Required
                  </span>
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-[#d97706]/10 text-[#d97706] flex items-center justify-center shrink-0 border border-[#d97706]/20">
                <i class="fa-solid fa-clock text-base"></i>
              </div>
            </div>
            <div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span id="stat-pending-breakdown">2 corridor • 3 AI slots</span>
              <button onclick="openRequestModal()" class="text-[#0d9488] font-bold text-xs hover:underline flex items-center gap-1">Review &rarr;</button>
            </div>
          </div>

          <!-- Card 2: Conflicts Resolved Today -->
          <div class="bg-white rounded-xl border border-[#e2e8f0] p-4 sm:p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition">
            <div class="flex items-start justify-between gap-3">
              <div class="space-y-1">
                <span class="text-xs font-bold text-slate-600 block">Conflicts Resolved Today</span>
                <div class="flex items-baseline gap-2">
                  <span id="stat-conflicts-resolved" class="text-2xl sm:text-3xl font-black text-[#0f172a] font-mono">4</span>
                  <span class="text-xs font-bold text-[#0d9488] bg-[#0d9488]/10 px-2 py-0.5 rounded-full border border-[#0d9488]/20 flex items-center gap-1">
                    <i class="fa-solid fa-shield-halved text-xs"></i> 100% Safe
                  </span>
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-[#0d9488]/10 text-[#0d9488] flex items-center justify-center shrink-0 border border-[#0d9488]/20">
                <i class="fa-solid fa-circle-check text-base"></i>
              </div>
            </div>
            <div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Zero passenger headway infringements</span>
              <span class="font-mono text-[11px] font-semibold text-slate-400">COA Linked</span>
            </div>
          </div>

          <!-- Card 3: Total Daily Possession Hours -->
          <div class="bg-white rounded-xl border border-[#e2e8f0] p-4 sm:p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition">
            <div class="flex items-start justify-between gap-3">
              <div class="space-y-1">
                <span class="text-xs font-bold text-slate-600 block">Total Daily Possession Hours</span>
                <div class="flex items-baseline gap-2">
                  <span class="text-2xl sm:text-3xl font-black text-[#0f172a] font-mono">
                    <span id="stat-possession-hours">12.3</span>
                    <span class="text-base font-bold text-slate-500 ml-1 font-sans">hrs</span>
                  </span>
                  <span class="text-xs font-bold text-[#7c3aed] bg-[#7c3aed]/10 px-2 py-0.5 rounded-full border border-[#7c3aed]/20">
                    Divisional Quota
                  </span>
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl bg-[#7c3aed]/10 text-[#7c3aed] flex items-center justify-center shrink-0 border border-[#7c3aed]/20">
                <i class="fa-solid fa-layer-group text-base"></i>
              </div>
            </div>
            <div class="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Allocated across primary & chord lines</span>
              <span class="font-mono text-[11px] font-bold text-[#7c3aed]">Target: 16.0h</span>
            </div>
          </div>

        </div>

        <!-- PLANNED VS ACTUAL MAINTENANCE DURATION PROGRESS SUMMARY -->
        <div class="bg-white rounded-xl border border-[#e2e8f0] p-4 sm:p-5 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-[#0d9488]/10 text-[#0d9488] flex items-center justify-center shrink-0 border border-[#0d9488]/20">
                <i class="fa-solid fa-stopwatch text-sm"></i>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="text-sm font-bold text-[#0f172a] tracking-tight">
                    Planned vs. Actual Maintenance Duration
                  </h3>
                  <span class="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#0d9488]/10 text-[#0d9488] border border-[#0d9488]/20 flex items-center gap-1">
                    <i class="fa-solid fa-circle-check text-[9px]"></i>
                    <span>On Target</span>
                  </span>
                </div>
                <p class="text-xs text-slate-500 mt-0.5">
                  Comparison of sanctioned possession quota against actual block utilization on live corridors
                </p>
              </div>
            </div>
            <div class="text-xs font-mono font-bold text-[#0d9488] bg-[#0d9488]/5 px-2.5 py-1 rounded-lg border border-[#0d9488]/20">
              88.3% Execution Ratio
            </div>
          </div>

          <!-- Quick Metrics Row -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mt-3.5">
            <div class="p-2.5 rounded-lg border bg-[#f8fafc] border-slate-200/80">
              <div class="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <i class="fa-regular fa-clock text-slate-400"></i>
                <span>Planned Window</span>
              </div>
              <div class="flex items-baseline gap-1.5 mt-1">
                <span class="text-lg font-black font-mono text-[#0f172a]">14.5</span>
                <span class="text-slate-500 font-semibold text-[11px]">hrs (100%)</span>
              </div>
            </div>

            <div class="p-2.5 rounded-lg border bg-[#0d9488]/5 border-[#0d9488]/20">
              <div class="text-[11px] font-semibold text-[#0d9488] flex items-center gap-1">
                <i class="fa-solid fa-arrow-trend-up text-[#0d9488]"></i>
                <span>Actual Utilized</span>
              </div>
              <div class="flex items-baseline gap-1.5 mt-1">
                <span class="text-lg font-black font-mono text-[#0d9488]">12.8</span>
                <span class="text-[#0d9488] font-bold text-[11px]">hrs (88.3%)</span>
              </div>
            </div>

            <div class="p-2.5 rounded-lg border bg-[#f8fafc] border-slate-200/80">
              <div class="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <i class="fa-solid fa-bolt text-[#d97706]"></i>
                <span>Headway Saved</span>
              </div>
              <div class="flex items-baseline gap-1.5 mt-1">
                <span class="text-lg font-black font-mono text-[#0f172a]">+1.7</span>
                <span class="text-slate-500 font-semibold text-[11px]">hrs (102m)</span>
              </div>
            </div>

            <div class="p-2.5 rounded-lg border bg-[#f8fafc] border-slate-200/80">
              <div class="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <i class="fa-solid fa-shield-halved text-[#7c3aed]"></i>
                <span>Overrun Status</span>
              </div>
              <div class="flex items-baseline gap-1.5 mt-1">
                <span class="text-lg font-black font-mono text-[#7c3aed]">0.0</span>
                <span class="text-slate-500 font-semibold text-[11px]">Zero Overruns</span>
              </div>
            </div>
          </div>

          <!-- Progress Bar Component -->
          <div class="mt-3.5 space-y-1.5">
            <div class="flex items-center justify-between text-xs font-semibold">
              <div class="flex items-center gap-2">
                <span class="text-[#0f172a]">Duration Utilization:</span>
                <span class="font-mono text-[#0d9488] font-bold">88.3% of planned window</span>
              </div>
              <div class="flex items-center gap-4 text-[11px] text-slate-500">
                <span class="flex items-center gap-1">
                  <span class="w-2.5 h-2.5 rounded-xs bg-[#0d9488] inline-block"></span>
                  <span>Actual (12.8 hrs)</span>
                </span>
                <span class="flex items-center gap-1">
                  <span class="w-2.5 h-2.5 rounded-xs bg-slate-300 inline-block"></span>
                  <span>Planned (14.5 hrs)</span>
                </span>
              </div>
            </div>

            <!-- Progress Bar Track -->
            <div class="w-full h-4 bg-slate-100 rounded-full overflow-hidden relative border border-slate-200/80 p-0.5" title="Planned: 14.5 hrs (100%) | Actual: 12.8 hrs (88.3%)">
              <div style="width: 88.3%" class="h-full bg-gradient-to-r from-[#0d9488] to-[#14b8a6] rounded-full relative flex items-center justify-end pr-2 transition-all duration-500">
                <span class="text-[10px] font-mono font-bold text-white drop-shadow-xs">88.3%</span>
              </div>
              <div class="absolute top-0 bottom-0 right-0 w-0.5 bg-slate-400" title="100% Target Limit"></div>
            </div>

            <div class="flex items-center justify-between text-[10px] font-mono text-slate-400 px-0.5">
              <span>0.0 hrs (0%)</span>
              <span>7.25 hrs (50%)</span>
              <span class="font-bold text-slate-600">Target: 14.5 hrs (100%)</span>
            </div>
          </div>
        </div>

        <!-- SECTION 1: SCHEDULE CARDS (HORIZONTAL SUMMARY GRID) -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <div>
              <h2 class="text-sm lg:text-base font-bold text-[#0f172a]">
                Scheduled Maintenance Windows (Key Corridors)
              </h2>
              <p class="text-xs text-slate-500">
                Track possessions aligned with sectional train charts and automatic block signaling
              </p>
            </div>
            <span class="text-xs font-bold text-[#0d9488] bg-[#0d9488]/10 px-2.5 py-1 rounded-md">
              6 Corridors Active
            </span>
          </div>

          <div id="schedule-cards-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <!-- Cards rendered dynamically via JavaScript -->
          </div>
        </div>

        <!-- SECTION 2: BOTTOM SPLIT LAYOUT (AI BLOCKS TABLE + LIVE CONFLICT FEED) -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          <!-- LEFT SIDE (7 COLS): AI-RECOMMENDED MAINTENANCE BLOCKS TABLE -->
          <div class="xl:col-span-7 bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-4 flex flex-col h-[560px]">
            <div class="flex items-center justify-between border-b border-[#e2e8f0] pb-3 mb-2.5">
              <div>
                <h3 class="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                  <i class="fa-solid fa-sparkles text-[#7c3aed]"></i>
                  AI-Recommended Maintenance Blocks
                  <span id="ai-blocks-count-badge" class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#7c3aed]/10 text-[#7c3aed] font-bold">
                    4 Slots
                  </span>
                </h3>
                <p class="text-xs text-slate-500">
                  Algorithmically calculated safe possession gaps between train paths
                </p>
              </div>
              <span class="text-xs font-mono font-bold text-[#7c3aed] bg-[#7c3aed]/10 px-2 py-0.5 rounded">
                Neural Optimizer
              </span>
            </div>

            <!-- SEARCH AND FILTER BAR -->
            <div class="p-2.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-lg mb-3 space-y-2">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <!-- Search Input -->
                <div class="relative">
                  <i class="fa-solid fa-magnifying-glass text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 text-xs"></i>
                  <input 
                    type="text" 
                    id="filter-ai-search" 
                    placeholder="Search section, track..." 
                    oninput="renderAiBlocks()"
                    class="w-full bg-white border border-[#e2e8f0] text-xs pl-7 pr-2 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0d9488]"
                  />
                </div>
                <!-- Station Filter -->
                <div>
                  <select 
                    id="filter-ai-station" 
                    onchange="renderAiBlocks()"
                    class="w-full bg-white border border-[#e2e8f0] text-xs px-2 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0d9488]"
                  >
                    <option value="ALL">All Stations</option>
                    <option value="NDLS">New Delhi (NDLS)</option>
                    <option value="GZB">Ghaziabad (GZB)</option>
                    <option value="ALJN">Aligarh (ALJN)</option>
                    <option value="TDL">Tundla (TDL)</option>
                    <option value="CNB">Kanpur Central (CNB)</option>
                  </select>
                </div>
                <!-- Category Filter -->
                <div>
                  <select 
                    id="filter-ai-category" 
                    onchange="renderAiBlocks()"
                    class="w-full bg-white border border-[#e2e8f0] text-xs px-2 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0d9488]"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Track Maintenance & Tamping">Track Maintenance</option>
                    <option value="Overhead Catenary (OHE)">Overhead Catenary (OHE)</option>
                    <option value="Signal & Telecom (S&T)">Signal & Telecom</option>
                    <option value="Bridge & Turnout Renewal">Bridge Renewal</option>
                  </select>
                </div>
                <!-- Priority Score Filter -->
                <div>
                  <select 
                    id="filter-ai-priority" 
                    onchange="renderAiBlocks()"
                    class="w-full bg-white border border-[#e2e8f0] text-xs px-2 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#7c3aed]"
                  >
                    <option value="ALL">All Priority Scores</option>
                    <option value="90+">Score 90+ (High Safe)</option>
                    <option value="85-89">Score 85 - 89 (Medium)</option>
                    <option value="<85">Score &lt; 85 (Standard)</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="flex-1 overflow-y-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="border-b border-[#e2e8f0] text-slate-400 font-bold uppercase text-[10px]">
                    <th class="py-2 px-2">Block Code & Track</th>
                    <th class="py-2 px-2">Time Slot</th>
                    <th class="py-2 px-2">Category</th>
                    <th class="py-2 px-2 text-center">AI Score</th>
                    <th class="py-2 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody id="ai-blocks-tbody" class="divide-y divide-slate-100 font-medium">
                  <!-- AI Blocks rendered dynamically -->
                </tbody>
              </table>
            </div>
          </div>

          <!-- RIGHT SIDE (5 COLS): LIVE FEED & CONFLICT ALERTS -->
          <div class="xl:col-span-5 bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-4 flex flex-col h-[520px]">
            <div class="flex items-center justify-between border-b border-[#e2e8f0] pb-3 mb-3">
              <div>
                <h3 class="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                  <i class="fa-solid fa-bell text-[#dc2626]"></i>
                  Live Feed & Conflict Alerts
                </h3>
                <p class="text-xs text-slate-500">Continuous headway monitoring & COA dispatch link</p>
              </div>
              <span class="text-xs font-bold text-[#dc2626] bg-[#dc2626]/10 px-2 py-0.5 rounded" id="conflicts-badge">
                1 Conflict
              </span>
            </div>

            <div class="flex-1 overflow-y-auto space-y-3" id="conflicts-feed">
              <!-- Conflict cards & notifications rendered dynamically -->
            </div>
          </div>

        </div>

      </div>

      <!-- TAB: SCHEDULE OVERVIEW -->
      <div id="tab-schedule-overview" class="hidden space-y-4">
        <div class="p-4 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex items-center justify-between">
          <div>
            <h2 class="text-base font-bold text-[#0f172a]">Corridor Schedule Overview</h2>
            <p class="text-xs text-slate-500">Complete catalog of scheduled maintenance possessions</p>
          </div>
          <button onclick="openRequestModal()" class="px-3 py-1.5 bg-[#0d9488] text-white text-xs font-bold rounded-lg">+ Request Window</button>
        </div>
        <div id="overview-cards-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"></div>
      </div>

      <!-- TAB: AUDIT LOGS -->
      <div id="tab-audit-logs" class="hidden bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-5 space-y-4">
        <h2 class="text-base font-bold text-[#0f172a]">Indian Railways COA Live Audit Trail</h2>
        <div class="divide-y divide-slate-100 text-xs" id="audit-logs-list">
          <div class="py-3 flex justify-between items-center">
            <div>
              <div class="font-bold text-[#0f172a]">BLOCK_REQUEST_SUBMITTED</div>
              <div class="text-slate-500">Track 1 UP Main Delhi-Agra tamping slot requested</div>
            </div>
            <span class="text-[11px] font-mono text-slate-400">07:18:42 IST</span>
          </div>
          <div class="py-3 flex justify-between items-center">
            <div>
              <div class="font-bold text-[#7c3aed]">AI_HEADWAY_OPTIMIZATION</div>
              <div class="text-slate-500">Recomputed headway buffer +14 mins for Vande Bharat Express</div>
            </div>
            <span class="text-[11px] font-mono text-slate-400">07:05:12 IST</span>
          </div>
          <div class="py-3 flex justify-between items-center">
            <div>
              <div class="font-bold text-[#0d9488]">COA_NODE_SYNC_SUCCESS</div>
              <div class="text-slate-500">Central Operations Information System synced</div>
            </div>
            <span class="text-[11px] font-mono text-slate-400">06:55:00 IST</span>
          </div>
        </div>
      </div>

      <!-- TAB: SETTINGS -->
      <div id="tab-settings" class="hidden bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-5 space-y-4">
        <h2 class="text-base font-bold text-[#0f172a]">System Configuration & Ergonomics</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div class="p-4 rounded-xl border bg-slate-50 space-y-2">
            <label class="font-bold text-slate-700">Minimum Safe Headway Buffer (Minutes)</label>
            <input type="number" value="12" class="w-full p-2 border rounded bg-white font-bold" />
          </div>
          <div class="p-4 rounded-xl border bg-slate-50 space-y-2">
            <label class="font-bold text-slate-700">Maximum Block Duration (Minutes)</label>
            <input type="number" value="150" class="w-full p-2 border rounded bg-white font-bold" />
          </div>
        </div>
      </div>

    </main>

  </div>

  <!-- REQUEST BLOCK MODAL -->
  <div id="request-modal" class="hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white rounded-xl border border-[#e2e8f0] shadow-2xl w-full max-w-lg p-5 space-y-4">
      <div class="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
        <h3 class="font-bold text-base text-[#0f172a]">Request Track Maintenance Possession</h3>
        <button onclick="closeRequestModal()" class="text-slate-400 hover:text-slate-600"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form id="request-form" onsubmit="handleFormSubmit(event)" class="space-y-3 text-xs">
        <div>
          <label class="font-bold text-slate-700 block mb-1">Section</label>
          <select id="modal-section" class="w-full p-2 border rounded bg-[#f8fafc] font-medium">
            <option>Delhi - Agra (Palwal Section)</option>
            <option>Ambala - Ludhiana (Sirhind Chord)</option>
            <option>Kanpur - Prayagraj Main</option>
            <option>Ghaziabad - Moradabad Line</option>
          </select>
        </div>
        <div>
          <label class="font-bold text-slate-700 block mb-1">Track Identification</label>
          <select id="modal-track" class="w-full p-2 border rounded bg-[#f8fafc] font-medium">
            <option>Track 1 (UP Main Line)</option>
            <option>Track 2 (DN Main Line)</option>
            <option>Line 3 (Through Chord)</option>
          </select>
        </div>
        <div>
          <label class="font-bold text-slate-700 block mb-1">Maintenance Category</label>
          <select id="modal-category" class="w-full p-2 border rounded bg-[#f8fafc] font-medium">
            <option>Track Tamping (DUOMAT 08-32)</option>
            <option>Overhead Catenary (OHE) Renewal</option>
            <option>Electronic Interlocking (EI) Testing</option>
            <option>Ultrasonic Rail Flaw Detection (USFD)</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="font-bold text-slate-700 block mb-1">Start Time</label>
            <input type="text" id="modal-start" value="14:00 IST" class="w-full p-2 border rounded bg-[#f8fafc] font-medium" />
          </div>
          <div>
            <label class="font-bold text-slate-700 block mb-1">End Time</label>
            <input type="text" id="modal-end" value="16:00 IST" class="w-full p-2 border rounded bg-[#f8fafc] font-medium" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3 border-t border-[#e2e8f0]">
          <button type="button" onclick="closeRequestModal()" class="px-4 py-2 rounded-lg border text-slate-600 font-bold">Cancel</button>
          <button type="submit" class="px-4 py-2 rounded-lg bg-[#0d9488] text-white font-bold">Submit for AI Slotting</button>
        </div>
      </form>
    </div>
  </div>

  <!-- JAVASCRIPT STATE ENGINE -->
  <script>
    // State Store
    let scheduleCards = [];
    let aiBlocks = [];
    let conflicts = [];

    // Background Management
    function setBg(color, pattern) {
      document.documentElement.style.setProperty('--canvas-bg', color);
      document.body.style.backgroundColor = color;
      document.getElementById('bg-swatch-preview').style.backgroundColor = color;
      document.getElementById('custom-color-input').value = color;
      document.getElementById('custom-hex-input').value = color;
      localStorage.setItem('railblock_bg', color);
      if (pattern) setPattern(pattern);
    }

    function setPattern(pat) {
      const main = document.getElementById('content-canvas');
      main.classList.remove('pattern-dots', 'pattern-grid');
      if (pat === 'dots') main.classList.add('pattern-dots');
      if (pat === 'grid') main.classList.add('pattern-grid');
      localStorage.setItem('railblock_pattern', pat);
    }

    // Toggle Background Popover
    document.getElementById('btn-bg-toggle').addEventListener('click', () => {
      document.getElementById('bg-popover').classList.toggle('hidden');
    });
    document.getElementById('btn-bg-close').addEventListener('click', () => {
      document.getElementById('bg-popover').classList.add('hidden');
    });
    document.getElementById('custom-color-input').addEventListener('input', (e) => {
      setBg(e.target.value);
    });
    document.getElementById('custom-hex-input').addEventListener('change', (e) => {
      setBg(e.target.value);
    });

    // Load initial data from Python API
    async function loadData() {
      try {
        const [resCards, resBlocks, resConf] = await Promise.all([
          fetch('/api/schedule').then(r => r.json()),
          fetch('/api/blocks').then(r => r.json()),
          fetch('/api/conflicts').then(r => r.json())
        ]);
        scheduleCards = resCards;
        aiBlocks = resBlocks;
        conflicts = resConf;
        renderScheduleCards();
        renderAiBlocks();
        renderConflicts();
        updateActiveCount();
      } catch (err) {
        console.error('API load error', err);
      }
    }

    function renderScheduleCards() {
      const container = document.getElementById('schedule-cards-grid');
      container.innerHTML = scheduleCards.map(c => {
        let badgeClass = 'bg-[#0d9488]/10 text-[#0d9488] border-[#0d9488]/20';
        if (c.status === 'Pending') badgeClass = 'bg-[#d97706]/10 text-[#d97706] border-[#d97706]/20';
        if (c.status === 'Conflict') badgeClass = 'bg-[#dc2626]/10 text-[#dc2626] border-[#dc2626]/20';

        return `
          <div class="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs space-y-2.5">
            <div class="flex items-start justify-between">
              <div>
                <h3 class="font-bold text-sm text-[#0f172a]">${c.section}</h3>
                <div class="text-[11px] text-slate-500">${c.corridor}</div>
              </div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeClass}">
                ${c.status}
              </span>
            </div>
            <div class="bg-[#f8fafc] rounded-lg p-2 flex justify-between text-xs font-mono font-bold text-slate-700">
              <span>${c.time_slot}</span>
              <span>${c.track_id}</span>
            </div>
            <div class="text-xs text-slate-600">Work: <strong>${c.work}</strong></div>
            <div class="text-xs ${c.status === 'Conflict' ? 'text-[#dc2626]' : 'text-[#0d9488]'} font-semibold">
              ${c.headway}
            </div>
            <div class="text-[11px] text-slate-500 bg-slate-50 p-2 rounded border border-slate-100">
              ${c.affected}
            </div>
            <div class="flex items-center justify-between pt-1">
              <span class="text-[10px] font-mono font-bold text-[#7c3aed] bg-[#7c3aed]/10 px-2 py-0.5 rounded">
                AI Priority: ${c.priority}
              </span>
              ${c.status === 'Pending' ? `
                <button onclick="approveScheduleCard('${c.id}')" class="px-3 py-1 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-lg transition">
                  Approve
                </button>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    function renderAiBlocks() {
      const tbody = document.getElementById('ai-blocks-tbody');
      const searchVal = (document.getElementById('filter-ai-search')?.value || '').toLowerCase().trim();
      const stationVal = document.getElementById('filter-ai-station')?.value || 'ALL';
      const categoryVal = document.getElementById('filter-ai-category')?.value || 'ALL';
      const priorityVal = document.getElementById('filter-ai-priority')?.value || 'ALL';

      const filtered = aiBlocks.filter(b => {
        if (searchVal) {
          const match = b.code.toLowerCase().includes(searchVal) ||
            b.section.toLowerCase().includes(searchVal) ||
            b.track.toLowerCase().includes(searchVal) ||
            b.category.toLowerCase().includes(searchVal) ||
            (b.assigned_crew && b.assigned_crew.toLowerCase().includes(searchVal));
          if (!match) return false;
        }

        if (stationVal !== 'ALL') {
          if (!b.section.includes(stationVal)) return false;
        }

        if (categoryVal !== 'ALL') {
          if (b.category !== categoryVal) return false;
        }

        if (priorityVal !== 'ALL') {
          const p = parseInt(b.priority, 10);
          if (priorityVal === '90+' && p < 90) return false;
          if (priorityVal === '85-89' && (p < 85 || p >= 90)) return false;
          if (priorityVal === '<85' && p >= 85) return false;
        }

        return true;
      });

      // Sort pending items first so approving an item smoothly shifts it down to scheduled blocks
      filtered.sort((a, b) => {
        if (a.approved !== b.approved) return a.approved ? 1 : -1;
        return b.priority - a.priority;
      });

      const badge = document.getElementById('ai-blocks-count-badge');
      if (badge) badge.innerText = `${filtered.length} of ${aiBlocks.length} Slots`;

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" class="py-8 text-center text-slate-400">
              <i class="fa-solid fa-filter text-slate-300 text-lg mb-1 block"></i>
              No maintenance blocks match the selected filter criteria.
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = filtered.map(b => `
        <tr id="ai-row-${b.id}" class="hover:bg-slate-50/70 transition-all duration-300 ${b.approved ? 'bg-[#0d9488]/5' : ''} ${b.flagged ? 'bg-[#dc2626]/5' : ''}">
          <td class="py-2.5 px-2">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-bold text-[#0f172a]">${b.code}</span>
              ${b.flagged ? '<span class="text-[9px] font-bold text-[#dc2626] bg-[#dc2626]/10 px-1.5 py-0.5 rounded border border-[#dc2626]/20"><i class="fa-solid fa-flag text-[8px]"></i> Flagged</span>' : ''}
              ${b.assigned_crew ? `<span class="text-[9px] font-semibold text-[#7c3aed] bg-[#7c3aed]/10 px-1.5 py-0.5 rounded border border-[#7c3aed]/20"><i class="fa-solid fa-user-check text-[8px]"></i> ${b.assigned_crew}</span>` : ''}
            </div>
            <div class="text-[11px] text-slate-500">${b.section} • ${b.track}</div>
          </td>
          <td class="py-2.5 px-2 font-mono font-semibold">${b.window}</td>
          <td class="py-2.5 px-2 text-slate-600">${b.category}</td>
          <td class="py-2.5 px-2 text-center">
            <span class="font-mono font-bold text-[#7c3aed] bg-[#7c3aed]/10 px-2 py-0.5 rounded text-[11px]">${b.priority}</span>
          </td>
          <td class="py-2.5 px-2 text-right">
            <div class="flex items-center justify-end gap-1.5 relative">
              ${b.approved 
                ? `<span class="text-[11px] font-bold text-[#0d9488] bg-[#0d9488]/10 px-2 py-1 rounded border border-[#0d9488]/20"><i class="fa-solid fa-circle-check"></i> Approved</span>`
                : `<button onclick="approveAiBlock('${b.id}')" class="px-2.5 py-1 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-lg shadow-2xs transition"><i class="fa-solid fa-check"></i> Approve</button>`
              }

              <!-- Quick Actions Dropdown Trigger -->
              <div class="relative inline-block text-left">
                <button 
                  id="btn-quick-actions-${b.id.toLowerCase()}"
                  onclick="event.stopPropagation(); toggleBlockActions('${b.id}')"
                  class="p-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition text-xs"
                  title="Quick Actions"
                >
                  <i class="fa-solid fa-ellipsis-vertical"></i>
                </button>
                <div 
                  id="quick-menu-${b.id}" 
                  class="hidden absolute right-0 top-full mt-1 w-40 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-30 text-left font-sans text-xs"
                >
                  <div class="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">Quick Actions</div>
                  <button onclick="showBlockDetails('${b.id}')" class="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 hover:text-[#0d9488] flex items-center gap-2">
                    <i class="fa-solid fa-file-lines text-[#0d9488]"></i> Details
                  </button>
                  <button onclick="assignBlock('${b.id}')" class="w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50 hover:text-[#7c3aed] flex items-center gap-2">
                    <i class="fa-solid fa-user-check text-[#7c3aed]"></i> Assign
                  </button>
                  <button onclick="flagBlock('${b.id}')" class="w-full px-3 py-1.5 text-left ${b.flagged ? 'text-[#dc2626] hover:bg-[#dc2626]/10' : 'text-slate-700 hover:bg-slate-50 hover:text-[#dc2626]'} flex items-center gap-2">
                    <i class="fa-solid fa-flag ${b.flagged ? 'text-[#dc2626]' : 'text-slate-400'}"></i> ${b.flagged ? 'Clear Flag' : 'Flag'}
                  </button>
                </div>
              </div>
            </div>
          </td>
        </tr>
      `).join('');
    }

    function toggleBlockActions(id) {
      aiBlocks.forEach(b => {
        const el = document.getElementById(`quick-menu-${b.id}`);
        if (el) {
          if (b.id === id) el.classList.toggle('hidden');
          else el.classList.add('hidden');
        }
      });
    }

    document.addEventListener('click', () => {
      aiBlocks.forEach(b => {
        const el = document.getElementById(`quick-menu-${b.id}`);
        if (el) el.classList.add('hidden');
      });
    });

    function showBlockDetails(id) {
      const b = aiBlocks.find(item => item.id === id);
      if (!b) return;
      alert(`[Block Details: ${b.code}]\nSection: ${b.section}\nTrack: ${b.track}\nCategory: ${b.category}\nWindow: ${b.window}\nAI Priority: ${b.priority}\nStatus: ${b.approved ? 'Approved (COA Synced)' : 'Pending Approval'}\nAssigned Crew: ${b.assigned_crew || 'Unassigned'}\nFlag: ${b.flagged ? 'ACTIVE' : 'Normal'}`);
    }

    function assignBlock(id) {
      const b = aiBlocks.find(item => item.id === id);
      if (!b) return;
      const crew = prompt(`Assign Supervisor / Crew for block ${b.code}:`, b.assigned_crew || 'SSE/P-Way Gang #12');
      if (crew !== null && crew.trim() !== '') {
        b.assigned_crew = crew.trim();
        renderAiBlocks();
        showToastNotification(`Assigned ${crew.trim()} to ${b.code}`);
      }
    }

    function flagBlock(id) {
      const b = aiBlocks.find(item => item.id === id);
      if (!b) return;
      if (b.flagged) {
        b.flagged = false;
        showToastNotification(`Flag cleared for ${b.code}`);
      } else {
        const reason = prompt(`Reason for flagging ${b.code}:`, 'Urgent track inspection required prior to possession');
        if (reason !== null) {
          b.flagged = true;
          b.flag_reason = reason;
          showToastNotification(`Flagged ${b.code}: ${reason}`);
        }
      }
      renderAiBlocks();
    }

    function showToastNotification(msg) {
      const toast = document.createElement('div');
      toast.className = 'fixed bottom-5 right-5 z-50 bg-[#0f172a] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 animate-bounce';
      toast.innerHTML = `<i class="fa-solid fa-circle-check text-[#0d9488]"></i> ${msg}`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3500);
    }

    function renderConflicts() {
      const feed = document.getElementById('conflicts-feed');
      const unresolved = conflicts.filter(c => !c.resolved);
      document.getElementById('conflicts-badge').innerText = `${unresolved.length} Conflict${unresolved.length !== 1 ? 's' : ''}`;

      let html = unresolved.map(conf => `
        <div class="p-3 rounded-lg border border-[#dc2626]/30 bg-white border-l-4 border-l-[#dc2626] shadow-xs space-y-2">
          <div class="flex justify-between items-start">
            <div>
              <div class="font-bold text-xs text-[#dc2626]">SCHEDULE ALERT: Train #${conf.train_no}</div>
              <div class="text-[11px] text-slate-500">${conf.location} • ${conf.train_name}</div>
            </div>
            <span class="text-[10px] font-mono bg-[#dc2626]/10 text-[#dc2626] px-1.5 py-0.5 rounded font-bold">Delay Risk</span>
          </div>
          <p class="text-xs text-slate-600">${conf.description}</p>
          <div class="bg-slate-50 p-2 rounded text-[11px] text-[#7c3aed] border border-slate-100 font-medium">
            <strong>✨ AI Mitigation:</strong> ${conf.mitigation}
          </div>
          <button onclick="mitigateConflict('${conf.id}')" class="w-full py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition">
            Auto-Mitigate via AI
          </button>
        </div>
      `).join('');

      html += `
        <div class="animate-notification-entry p-2.5 rounded-lg border bg-slate-50 text-xs space-y-1 border-l-4 border-l-[#d97706]">
          <div class="flex justify-between font-bold text-slate-700">
            <span class="flex items-center gap-1.5">
              <span class="relative flex h-1.5 w-1.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Temporary Speed Restriction (TSR) 30 km/h
            </span>
            <span class="text-[10px] font-mono text-slate-400">07:12 IST</span>
          </div>
          <p class="text-[11px] text-slate-500">TSR enforced on Track #1 UP Main following early morning ballast unloading.</p>
        </div>
        <div class="animate-notification-entry p-2.5 rounded-lg border bg-slate-50 text-xs space-y-1 border-l-4 border-l-[#7c3aed]">
          <div class="flex justify-between font-bold text-slate-700">
            <span>✨ AI Neural Slot Optimizer: Headway Recomputed</span>
            <span class="text-[10px] font-mono text-slate-400">07:05 IST</span>
          </div>
          <p class="text-[11px] text-slate-500">Optimal 120-min window identified for Delhi - Agra UP Main with zero delay.</p>
        </div>
      `;
      feed.innerHTML = html;
    }

    async function approveScheduleCard(id) {
      await fetch('/api/approve-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      loadData();
    }

    async function approveAiBlock(id) {
      const row = document.getElementById(`ai-row-${id}`);
      if (row) {
        row.classList.add('bg-[#0d9488]/20', 'scale-[0.99]');
      }
      await fetch('/api/approve-block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      showToastNotification(`Block ${id} Approved & Synced with COA`);
      loadData();
    }

    async function mitigateConflict(id) {
      await fetch('/api/mitigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      loadData();
    }

    function updateActiveCount() {
      const activeSched = scheduleCards.filter(c => c.status === 'Approved').length;
      const activeAi = aiBlocks.filter(b => b.approved).length;
      document.getElementById('active-blocks-count').innerText = activeSched + activeAi;

      // Update real-time statistics card row
      const pendingSched = scheduleCards.filter(c => c.status === 'Pending').length;
      const pendingAi = aiBlocks.filter(b => !b.approved).length;
      const totalPending = pendingSched + pendingAi;
      const statPendingEl = document.getElementById('stat-pending-blocks');
      if (statPendingEl) statPendingEl.innerText = totalPending;
      const statBreakdownEl = document.getElementById('stat-pending-breakdown');
      if (statBreakdownEl) statBreakdownEl.innerText = `${pendingSched} corridor • ${pendingAi} AI slots`;

      const resolvedCount = 4 + conflicts.filter(c => c.resolved).length;
      const statConflictsEl = document.getElementById('stat-conflicts-resolved');
      if (statConflictsEl) statConflictsEl.innerText = resolvedCount;

      let possessionMins = 0;
      scheduleCards.forEach(c => {
        const match = c.time_slot ? c.time_slot.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/) : null;
        if (match) {
          const start = parseInt(match[1]) * 60 + parseInt(match[2]);
          const end = parseInt(match[3]) * 60 + parseInt(match[4]);
          possessionMins += (end >= start ? end - start : 120);
        } else {
          possessionMins += 120;
        }
      });
      const hours = (possessionMins / 60).toFixed(1);
      const statHoursEl = document.getElementById('stat-possession-hours');
      if (statHoursEl) statHoursEl.innerText = hours;
    }

    function switchTab(tab) {
      ['dashboard', 'schedule-overview', 'audit-logs', 'settings'].forEach(t => {
        document.getElementById(`tab-${t}`).classList.add('hidden');
        const nav = document.getElementById(`nav-${t}`);
        if (nav) {
          nav.classList.remove('bg-[#0d9488]/10', 'text-[#0d9488]', 'border', 'border-[#0d9488]/20', 'font-bold');
          nav.classList.add('text-slate-600');
        }
      });
      document.getElementById(`tab-${tab}`).classList.remove('hidden');
      const activeNav = document.getElementById(`nav-${tab}`);
      if (activeNav) {
        activeNav.classList.add('bg-[#0d9488]/10', 'text-[#0d9488]', 'border', 'border-[#0d9488]/20', 'font-bold');
        activeNav.classList.remove('text-slate-600');
      }
      if (tab === 'schedule-overview') {
        document.getElementById('overview-cards-container').innerHTML = document.getElementById('schedule-cards-grid').innerHTML;
      }
    }

    function openRequestModal() { document.getElementById('request-modal').classList.remove('hidden'); }
    function closeRequestModal() { document.getElementById('request-modal').classList.add('hidden'); }

    async function handleFormSubmit(e) {
      e.preventDefault();
      const sec = document.getElementById('modal-section').value;
      const trk = document.getElementById('modal-track').value;
      const cat = document.getElementById('modal-category').value;
      const stTime = document.getElementById('modal-start').value;
      const enTime = document.getElementById('modal-end').value;

      await fetch('/api/request-block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: sec,
          track: trk,
          category: cat,
          start: stTime,
          end: enTime
        })
      });
      closeRequestModal();
      loadData();
    }

    // Live Clock Updater
    setInterval(() => {
      const now = new Date();
      document.getElementById('live-clock').innerText = now.toLocaleTimeString('en-GB') + ' IST';
    }, 1000);

    // Initial Load & Saved Background Restore
    const savedBg = localStorage.getItem('railblock_bg');
    const savedPat = localStorage.getItem('railblock_pattern');
    if (savedBg) setBg(savedBg, savedPat || 'none');
    loadData();
  </script>

</body>
</html>
"""


# -----------------------------------------------------------------------------
# PYTHON HTTP REQUEST HANDLER (REST API & STATIC FRONTEND)
# -----------------------------------------------------------------------------
class RailBlockHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):

    def do_GET(self):
        url = urllib.parse.urlparse(self.path)

        if url.path == "/" or url.path == "/index.html":
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(render_frontend_html().encode("utf-8"))
            return

        elif url.path == "/api/schedule":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(SCHEDULE_CARDS).encode("utf-8"))
            return

        elif url.path == "/api/blocks":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(MAINTENANCE_BLOCKS).encode("utf-8"))
            return

        elif url.path == "/api/conflicts":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(CONFLICTS).encode("utf-8"))
            return

        else:
            self.send_error(404, "Not Found")

    def do_POST(self):
        url = urllib.parse.urlparse(self.path)
        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length).decode("utf-8")
        data = json.loads(body) if body else {}

        if url.path == "/api/approve-schedule":
            target_id = data.get("id")
            for item in SCHEDULE_CARDS:
                if item["id"] == target_id:
                    item["status"] = "Approved"
                    break
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}).encode("utf-8"))
            return

        elif url.path == "/api/approve-block":
            target_id = data.get("id")
            for blk in MAINTENANCE_BLOCKS:
                if blk["id"] == target_id:
                    blk["approved"] = True
                    break
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}).encode("utf-8"))
            return

        elif url.path == "/api/mitigate":
            target_id = data.get("id")
            for c in CONFLICTS:
                if c["id"] == target_id:
                    c["resolved"] = True
                    break
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}).encode("utf-8"))
            return

        elif url.path == "/api/request-block":
            new_id = f"SCH-{len(SCHEDULE_CARDS) + 1}"
            SCHEDULE_CARDS.insert(0, {
                "id": new_id,
                "section": data.get("section", "Delhi - Agra"),
                "corridor": "Direct Field Request",
                "time_slot": f"{data.get('start', '14:00')} - {data.get('end', '16:00')}",
                "track_id": data.get("track", "Track 1 (UP Main Line)"),
                "status": "Pending",
                "work": data.get("category", "Track Tamping"),
                "headway": "18 mins safe buffer",
                "priority": 93,
                "affected": "Pre-screened via AI Headway Engine"
            })
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True, "id": new_id}).encode("utf-8"))
            return

        else:
            self.send_error(404, "Not Found")


def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("0.0.0.0", PORT), RailBlockHTTPRequestHandler) as httpd:
        print(f"================================================================")
        print(f"  RailBlock AI - Indian Railways Block Planning System")
        print(f"  Python Full Frontend Server running on http://localhost:{PORT}")
        print(f"================================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
            httpd.server_close()


if __name__ == "__main__":
    run_server()

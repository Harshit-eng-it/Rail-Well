"""
AI-Powered Railway Block Planning System for Indian Railways
Full Frontend implementation in Python using Streamlit

Run command:
    pip install -r requirements.txt
    streamlit run app_streamlit.py
"""

import streamlit as st
import pandas as pd
from datetime import datetime

# -----------------------------------------------------------------------------
# 1. PAGE CONFIGURATION & BACKGROUND CUSTOMIZATION
# -----------------------------------------------------------------------------
st.set_page_config(
    page_title="RailBlock AI - Indian Railways Block Planning",
    page_icon="🚆",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Background Presets
BG_PRESETS = {
    "Enterprise Slate (Default)": "#f8fafc",
    "Cool Porcelain": "#f1f5f9",
    "Warm Pearl (Eye-Safe)": "#fcfbf7",
    "Control Room Steel": "#eef2f6",
    "Pure High-Contrast": "#ffffff",
    "Night Ops (Dark Shift)": "#0f172a",
}

if "bg_preset" not in st.session_state:
    st.session_state.bg_preset = "Enterprise Slate (Default)"
if "custom_bg" not in st.session_state:
    st.session_state.custom_bg = "#f8fafc"
if "use_custom_bg" not in st.session_state:
    st.session_state.use_custom_bg = False

# Active background color calculation
active_bg = st.session_state.custom_bg if st.session_state.use_custom_bg else BG_PRESETS.get(st.session_state.bg_preset, "#f8fafc")
is_dark_bg = active_bg in ["#0f172a", "#0b1120"] or active_bg.lower() in ["#000000", "#111827"]
text_color = "#f8fafc" if is_dark_bg else "#0f172a"

# Dynamic CSS implementing user-chosen background
CUSTOM_CSS = f"""
<style>
    /* Global Canvas with User-Selected Background */
    .stApp {{
        background-color: {active_bg} !important;
        color: {text_color} !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }}
    
    /* Hide default Streamlit clutter */
    #MainMenu {{visibility: hidden;}}
    footer {{visibility: hidden;}}
    header {{visibility: hidden;}}

    /* Sidebar Styling */
    [data-testid="stSidebar"] {{
        background-color: #ffffff;
        border-right: 1px solid #e2e8f0;
    }}

    /* Card Containers */
    .rail-card {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 14px;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
        transition: border-color 0.2s ease;
    }
    .rail-card:hover {
        border-color: #cbd5e1;
    }

    /* Status Badges */
    .badge-approved {
        background-color: rgba(13, 148, 136, 0.1);
        color: #0d9488;
        border: 1px solid rgba(13, 148, 136, 0.25);
        padding: 3px 10px;
        border-radius: 9999px;
        font-weight: 700;
        font-size: 11px;
        display: inline-flex;
        align-items: center;
    }
    .badge-pending {
        background-color: rgba(217, 119, 6, 0.1);
        color: #d97706;
        border: 1px solid rgba(217, 119, 6, 0.25);
        padding: 3px 10px;
        border-radius: 9999px;
        font-weight: 700;
        font-size: 11px;
        display: inline-flex;
        align-items: center;
    }
    .badge-conflict {
        background-color: rgba(220, 38, 38, 0.1);
        color: #dc2626;
        border: 1px solid rgba(220, 38, 38, 0.25);
        padding: 3px 10px;
        border-radius: 9999px;
        font-weight: 700;
        font-size: 11px;
        display: inline-flex;
        align-items: center;
    }
    .badge-ai {
        background-color: rgba(124, 58, 237, 0.1);
        color: #7c3aed;
        border: 1px solid rgba(124, 58, 237, 0.25);
        padding: 3px 8px;
        border-radius: 6px;
        font-weight: 700;
        font-size: 11px;
        font-family: monospace;
    }

    /* Header Bar */
    .header-container {
        background-color: #ffffff;
        border-bottom: 1px solid #e2e8f0;
        padding: 14px 20px;
        border-radius: 12px;
        margin-bottom: 18px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .header-title {
        font-size: 17px;
        font-weight: 800;
        color: #0f172a;
        letter-spacing: -0.02em;
        margin: 0;
    }
    .header-sub {
        font-size: 11px;
        color: #64748b;
        margin-top: 2px;
    }
    .pill-active-blocks {
        background-color: rgba(13, 148, 136, 0.1);
        color: #0d9488;
        border: 1px solid rgba(13, 148, 136, 0.25);
        padding: 6px 14px;
        border-radius: 8px;
        font-weight: 700;
        font-size: 12px;
    }
    .pill-efficiency {
        background-color: #f1f5f9;
        color: #0f172a;
        border: 1px solid #e2e8f0;
        padding: 6px 14px;
        border-radius: 8px;
        font-weight: 700;
        font-size: 12px;
    }
    .pill-coa {
        background-color: #ffffff;
        color: #0d9488;
        border: 1px solid #e2e8f0;
        padding: 6px 14px;
        border-radius: 8px;
        font-weight: 700;
        font-size: 12px;
    }

    /* Conflict Box */
    .conflict-card {
        background-color: #ffffff;
        border: 1px solid rgba(220, 38, 38, 0.3);
        border-left: 4px solid #dc2626;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 12px;
    }

    /* Notification Box */
    .notif-card {
        background-color: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 10px 12px;
        margin-bottom: 8px;
    }
</style>
"""
st.markdown(CUSTOM_CSS, unsafe_allow_html=True)

# -----------------------------------------------------------------------------
# 2. SESSION STATE MANAGEMENT
# -----------------------------------------------------------------------------
DIVISIONS = {
    "DLI": {"name": "Delhi Division", "zone": "Northern Railway", "corridor": "NDLS-AGC Golden Quadrilateral", "eff": 97.4},
    "PRYJ": {"name": "Prayagraj Division", "zone": "North Central Railway", "corridor": "CNB-DDU High Density Trunk", "eff": 96.1},
    "BCT": {"name": "Mumbai Central Division", "zone": "Western Railway", "corridor": "MMCT-ST Coastal Main", "eff": 98.2},
    "HWH": {"name": "Howrah Division", "zone": "Eastern Railway", "corridor": "HWH-ASN Chord Line", "eff": 95.8},
    "MAS": {"name": "Chennai Division", "zone": "Southern Railway", "corridor": "MAS-GDR Fast Corridor", "eff": 97.0}
}

if "schedule_cards" not in st.session_state:
    st.session_state.schedule_cards = [
        {
            "id": "SCH-1",
            "section": "Delhi - Agra",
            "corridor": "Northern Trunk Main Line (Golden Quadrilateral)",
            "time_slot": "06:30 - 08:30 IST",
            "track_id": "UP Main Line (Track 1)",
            "status": "Approved",
            "work": "Track Tamping & High-Speed Alignment",
            "headway": "24 mins safe headway",
            "priority": 98,
            "affected": "Safe window: Vande Bharat & Gatimaan cleared"
        },
        {
            "id": "SCH-2",
            "section": "Ambala - Ludhiana",
            "corridor": "Sirhind - Khanna High Density Section",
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
            "corridor": "Fatehpur - Subedarganj Automatic Signalling Line",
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
            "corridor": "Western Railway High Speed Coastal Corridor",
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
            "corridor": "Burdwan - Raniganj Coal Freight Chord",
            "time_slot": "15:15 - 17:00 IST",
            "track_id": "DN Freight Bypass Line",
            "status": "Pending",
            "work": "Bridge Bearing Inspection & P-Way Tie",
            "headway": "15 mins projected buffer",
            "priority": 86,
            "affected": "Freight rake held at Saktigarh loop"
        }
    ]

if "ai_blocks" not in st.session_state:
    st.session_state.ai_blocks = [
        {
            "id": "BLK-389",
            "code": "BLK-389",
            "section": "Delhi - Palwal Section (MP 18.2)",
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
            "category": "Electronic Interlocking (EI) Testing",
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
            "category": "Ultrasonic Rail Flaw Detection (USFD)",
            "priority": 88,
            "approved": False
        }
    ]

if "conflicts" not in st.session_state:
    st.session_state.conflicts = [
        {
            "id": "CONF-101",
            "train_no": "12011",
            "train_name": "Kalka Shatabdi Express",
            "location": "Ambala - Ludhiana Section (Sirhind MP 34.2)",
            "time": "09:15 - 10:45 IST",
            "description": "Catenary possession slot intersects with Train #12011 path. Projected delay: +16 mins.",
            "mitigation": "Hold OHE tower wagon on Sirhind Loop 3 for 12 mins. Route Shatabdi via Track 1 UP Main without speed drop.",
            "resolved": False
        }
    ]

if "notifications" not in st.session_state:
    st.session_state.notifications = [
        {
            "type": "WARNING",
            "title": "Temporary Speed Restriction (TSR) 30 km/h",
            "time": "07:12 IST",
            "desc": "TSR enforced on Track #1 UP Main (Ghaziabad - Aligarh MP 52.4) following early-morning ballast unloading.",
            "section": "Ghaziabad - Aligarh"
        },
        {
            "type": "AI",
            "title": "AI Neural Slot Optimizer: Headway Recomputed",
            "time": "07:05 IST",
            "desc": "Optimal 120-min window identified for Delhi - Agra UP Main with zero delay to premier passenger services.",
            "section": "Delhi - Agra"
        },
        {
            "type": "APPROVED",
            "title": "COA Synchronization Confirmed",
            "time": "06:55 IST",
            "desc": "Block BLK-389 New Delhi Yard handed back to central traffic controller. Normal line clear reinstated.",
            "section": "New Delhi Yard"
        }
    ]

# -----------------------------------------------------------------------------
# 3. SIDEBAR NAVIGATION
# -----------------------------------------------------------------------------
with st.sidebar:
    st.markdown("""
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
            <div style="background-color: #0f172a; color: white; width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 14px;">
                <span style="color: #0d9488;">IR</span>
            </div>
            <div>
                <div style="font-weight: 800; font-size: 14px; color: #0f172a;">RailBlock AI</div>
                <div style="font-size: 11px; color: #64748b;">Indian Railways CRIS</div>
            </div>
        </div>
    """, unsafe_allow_html=True)

    nav_choice = st.radio(
        "Navigation",
        ["Dashboard", "Schedule Overview", "Request Block", "Audit Logs", "Settings"],
        label_visibility="collapsed"
    )

    st.markdown("---")

    # 🎨 Background Customizer for Indian Railways Dispatchers
    with st.expander("🎨 Canvas Background", expanded=False):
        st.caption("Adjust workspace canvas theme according to lighting & shift needs.")
        selected_bg = st.selectbox(
            "Background Preset",
            list(BG_PRESETS.keys()),
            index=list(BG_PRESETS.keys()).index(st.session_state.bg_preset) if st.session_state.bg_preset in BG_PRESETS else 0,
            key="bg_preset_selector"
        )
        if selected_bg != st.session_state.bg_preset:
            st.session_state.bg_preset = selected_bg
            st.session_state.use_custom_bg = False
            st.rerun()

        use_custom = st.checkbox("Custom Hex Color", value=st.session_state.use_custom_bg, key="custom_bg_toggle")
        if use_custom != st.session_state.use_custom_bg:
            st.session_state.use_custom_bg = use_custom
            st.rerun()

        if st.session_state.use_custom_bg:
            picked_color = st.color_picker("Pick Canvas Color", value=st.session_state.custom_bg)
            if picked_color != st.session_state.custom_bg:
                st.session_state.custom_bg = picked_color
                st.rerun()

        if st.button("Reset to Default", key="reset_bg_sidebar", use_container_width=True):
            st.session_state.bg_preset = "Enterprise Slate (Default)"
            st.session_state.use_custom_bg = False
            st.session_state.custom_bg = "#f8fafc"
            st.rerun()

    st.markdown("""
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; margin-top: 10px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                <span style="font-weight: 700; font-size: 11px; color: #0f172a;">⚡ AI Headway Engine</span>
                <span class="badge-ai">v4.8</span>
            </div>
            <p style="font-size: 11px; color: #64748b; margin: 0; line-height: 1.4;">
                Automated conflict-free scheduling engine active across all trunk corridors.
            </p>
        </div>
    """, unsafe_allow_html=True)

    st.markdown("<div style='height: 40px;'></div>", unsafe_allow_html=True)
    st.markdown("""
        <div style="font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 14px;">
            🛡️ <strong>COA Certified</strong><br>
            Indian Railways Central Operations
        </div>
    """, unsafe_allow_html=True)

# -----------------------------------------------------------------------------
# 4. HEADER BAR
# -----------------------------------------------------------------------------
active_approved_count = len([c for c in st.session_state.schedule_cards if c['status'] == 'Approved'])
active_blocks_count = len([b for b in st.session_state.ai_blocks if b['approved']])
total_active = active_approved_count + active_blocks_count

header_col1, header_col2, header_col3, header_col4, header_col5 = st.columns([3.5, 2, 2.2, 1.8, 1.8])

with header_col1:
    st.markdown("""
        <div>
            <div style="display: flex; align-items: center; gap: 8px;">
                <h1 style="font-size: 18px; font-weight: 800; color: #0f172a; margin: 0;">
                    AI-Powered Railway Block Planning System
                </h1>
            </div>
            <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
                Automated Maintenance Slotting & Train De-confliction Engine • Indian Railways
            </div>
        </div>
    """, unsafe_allow_html=True)

with header_col2:
    selected_div_key = st.selectbox(
        "Division",
        options=list(DIVISIONS.keys()),
        format_func=lambda k: f"{DIVISIONS[k]['name']} ({DIVISIONS[k]['zone'].split()[0]})",
        label_visibility="collapsed"
    )

with header_col3:
    st.markdown(f"""
        <div class="pill-active-blocks" style="text-align: center;">
            <span style="font-weight: 500;">Active Blocks:</span> <strong>{total_active}</strong>
        </div>
    """, unsafe_allow_html=True)

with header_col4:
    eff = DIVISIONS[selected_div_key]["eff"]
    st.markdown(f"""
        <div class="pill-efficiency" style="text-align: center;">
            <span style="color: #64748b; font-weight: 500;">Efficiency:</span> <strong style="color: #0d9488;">{eff}%</strong>
        </div>
    """, unsafe_allow_html=True)

with header_col5:
    st.markdown("""
        <div class="pill-coa" style="text-align: center;">
            <span style="display: inline-block; width: 7px; height: 7px; border-radius: 50%; background-color: #0d9488; margin-right: 4px;"></span>
            <strong>COA Live Sync</strong>
        </div>
    """, unsafe_allow_html=True)

st.markdown("<div style='height: 12px;'></div>", unsafe_allow_html=True)

# -----------------------------------------------------------------------------
# 5. VIEW ROUTING
# -----------------------------------------------------------------------------
if nav_choice == "Dashboard":

    # =========================================================================
    # TOP SECTION - SCHEDULE CARDS
    # =========================================================================
    st.markdown("""
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <div>
                <h3 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0;">
                    Scheduled Maintenance Windows
                </h3>
                <span style="font-size: 12px; color: #64748b;">
                    Corridor sections coordinated with Indian Railways Central Dispatch & COA
                </span>
            </div>
        </div>
    """, unsafe_allow_html=True)

    # 3-column horizontal summary grid
    card_cols = st.columns(3)
    for idx, card in enumerate(st.session_state.schedule_cards):
        col = card_cols[idx % 3]
        with col:
            status_html = ""
            if card["status"] == "Approved":
                status_html = '<span class="badge-approved">✓ Approved</span>'
            elif card["status"] == "Pending":
                status_html = '<span class="badge-pending">⚠ Pending</span>'
            else:
                status_html = '<span class="badge-conflict">✕ Conflict</span>'

            st.markdown(f"""
                <div class="rail-card">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; margin-bottom: 10px;">
                        <div>
                            <div style="font-size: 14px; font-weight: 700; color: #0f172a;">{card['section']}</div>
                            <div style="font-size: 11px; color: #64748b; font-weight: 500;">{card['corridor']}</div>
                        </div>
                        <div>{status_html}</div>
                    </div>
                    <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 8px; padding: 8px 10px; margin-bottom: 10px; display: flex; justify-content: space-between;">
                        <div>
                            <div style="font-size: 10px; font-weight: 600; color: #94a3b8; text-transform: uppercase;">Time Slot</div>
                            <div style="font-size: 12px; font-weight: 700; font-family: monospace; color: #0f172a;">{card['time_slot']}</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 10px; font-weight: 600; color: #94a3b8; text-transform: uppercase;">Track ID</div>
                            <div style="font-size: 12px; font-weight: 700; color: #334155;">{card['track_id']}</div>
                        </div>
                    </div>
                    <div style="font-size: 11px; color: #475569; margin-bottom: 6px;">
                        <span style="color: #94a3b8;">Work:</span> <strong>{card['work']}</strong>
                    </div>
                    <div style="font-size: 11px; color: #475569; margin-bottom: 8px;">
                        <span style="color: #94a3b8;">Headway:</span> <strong style="color: {'#dc2626' if card['status'] == 'Conflict' else '#0d9488'};">{card['headway']}</strong>
                    </div>
                    <div style="background-color: {'rgba(220,38,38,0.05)' if card['status'] == 'Conflict' else '#f8fafc'}; border: 1px solid {'rgba(220,38,38,0.2)' if card['status'] == 'Conflict' else '#e2e8f0'}; border-radius: 6px; padding: 6px 8px; font-size: 11px; color: {'#dc2626' if card['status'] == 'Conflict' else '#475569'}; margin-bottom: 10px;">
                        {card['affected']}
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f1f5f9; padding-top: 8px;">
                        <span class="badge-ai">AI Score: {card['priority']}</span>
                    </div>
                </div>
            """, unsafe_allow_html=True)

            if card["status"] == "Pending":
                if st.button(f"Approve Window", key=f"btn_app_{card['id']}", use_container_width=True):
                    card["status"] = "Approved"
                    st.toast(f"Window for {card['section']} Approved and synced with COA!", icon="✅")
                    st.rerun()

    st.markdown("<div style='height: 14px;'></div>", unsafe_allow_html=True)

    # =========================================================================
    # BOTTOM SECTION - SPLIT LAYOUT
    # =========================================================================
    split_left, split_right = st.columns([7, 5])

    # -------------------------------------------------------------------------
    # LEFT SIDE: Static Table of AI-Recommended Maintenance Blocks
    # -------------------------------------------------------------------------
    with split_left:
        st.markdown("""
            <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.03);">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 14px;">
                    <div>
                        <h4 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0;">
                            ✨ AI-Recommended Maintenance Blocks
                        </h4>
                        <div style="font-size: 11px; color: #64748b;">
                            Algorithmically calculated safe possession gaps between train paths
                        </div>
                    </div>
                    <span class="badge-ai">Neural Optimizer</span>
                </div>
            </div>
        """, unsafe_allow_html=True)

        for blk in st.session_state.ai_blocks:
            c1, c2, c3, c4 = st.columns([3.2, 2.5, 1.8, 1.5])
            with c1:
                st.markdown(f"""
                    <div>
                        <strong style="font-size: 13px; color: #0f172a;">{blk['code']}</strong> 
                        <span style="font-size: 10px; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; color: #475569;">{blk['track']}</span>
                        <div style="font-size: 11px; color: #334155; font-weight: 500;">{blk['section']}</div>
                        <div style="font-size: 10px; color: #64748b;">{blk['category']}</div>
                    </div>
                """, unsafe_allow_html=True)

            with c2:
                st.markdown(f"""
                    <div>
                        <div style="font-family: monospace; font-weight: 700; font-size: 12px; color: #0f172a;">{blk['window']}</div>
                        <div style="font-size: 10px; color: #64748b;">Duration: {blk['duration']}</div>
                    </div>
                """, unsafe_allow_html=True)

            with c3:
                st.markdown(f"""
                    <div style="text-align: center;">
                        <span class="badge-ai" style="font-size: 12px;">{blk['priority']}</span>
                        <div style="font-size: 10px; color: #0d9488; font-weight: 600; margin-top: 2px;">Optimal Slot</div>
                    </div>
                """, unsafe_allow_html=True)

            with c4:
                if blk["approved"]:
                    st.markdown("""
                        <div style="text-align: right; padding-top: 6px;">
                            <span class="badge-approved">Approved</span>
                        </div>
                    """, unsafe_allow_html=True)
                else:
                    if st.button("Approve", key=f"btn_blk_{blk['id']}", use_container_width=True):
                        blk["approved"] = True
                        st.session_state.notifications.insert(0, {
                            "type": "APPROVED",
                            "title": f"Block {blk['code']} Approved & Synced",
                            "time": datetime.now().strftime("%H:%M IST"),
                            "desc": f"Possession slot locked into COA central dispatch for {blk['section']}.",
                            "section": blk['section']
                        })
                        st.toast(f"Maintenance Block {blk['code']} Approved!", icon="✅")
                        st.rerun()

            st.markdown("<hr style='margin: 8px 0; border: none; border-top: 1px solid #f1f5f9;'/>", unsafe_allow_html=True)

    # -------------------------------------------------------------------------
    # RIGHT SIDE: Live Feed Panel (Notifications & Conflict Alert Cards)
    # -------------------------------------------------------------------------
    with split_right:
        unresolved = [c for c in st.session_state.conflicts if not c['resolved']]

        st.markdown(f"""
            <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.03);">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 14px;">
                    <div>
                        <h4 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0;">
                            🔔 Live Feed & Conflict Alerts
                        </h4>
                        <div style="font-size: 11px; color: #64748b;">
                            Continuous headway monitoring and automated event stream
                        </div>
                    </div>
                    {f'<span class="badge-conflict">{len(unresolved)} Clashes</span>' if unresolved else '<span class="badge-approved">All Clear</span>'}
                </div>
            </div>
        """, unsafe_allow_html=True)

        # Conflict Cards (Schedule Alerts in Red #dc2626)
        if unresolved:
            st.markdown("<div style='font-size: 10px; font-weight: 700; color: #dc2626; text-transform: uppercase; margin-bottom: 6px;'>Active Schedule Conflicts</div>", unsafe_allow_html=True)
            for conf in unresolved:
                st.markdown(f"""
                    <div class="conflict-card">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                            <div>
                                <span style="background-color: #dc2626; color: white; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 800;">SCHEDULE ALERT</span>
                                <strong style="font-size: 12px; margin-left: 6px; color: #0f172a;">Train #{conf['train_no']} ({conf['train_name']})</strong>
                            </div>
                            <span style="font-size: 11px; font-family: monospace; color: #64748b;">{conf['time']}</span>
                        </div>
                        <div style="font-size: 11px; color: #334155; margin: 4px 0;">
                            <strong>{conf['location']}:</strong> {conf['description']}
                        </div>
                        <div style="background-color: #f8fafc; border: 1px solid rgba(124,58,237,0.2); border-radius: 6px; padding: 6px 8px; font-size: 11px; color: #334155; margin-top: 6px;">
                            <span style="font-weight: 700; color: #7c3aed;">✨ AI Mitigation Plan:</span> {conf['mitigation']}
                        </div>
                    </div>
                """, unsafe_allow_html=True)

                if st.button("Auto-Mitigate via AI", key=f"btn_mit_{conf['id']}", use_container_width=True):
                    conf["resolved"] = True
                    st.session_state.notifications.insert(0, {
                        "type": "AI",
                        "title": f"Conflict Resolved: Train #{conf['train_no']}",
                        "time": datetime.now().strftime("%H:%M IST"),
                        "desc": f"AI neural slot adjustment applied for {conf['train_name']}. Safe buffer of 16 mins restored.",
                        "section": conf['location']
                    })
                    st.toast("Conflict automatically mitigated via AI!", icon="✨")
                    st.rerun()

        # System Notification Feed
        st.markdown("<div style='font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; margin: 12px 0 6px 0;'>System Notifications & Audit Stream</div>", unsafe_allow_html=True)
        for notif in st.session_state.notifications[:4]:
            tag_class = "badge-approved" if notif["type"] == "APPROVED" else "badge-ai" if notif["type"] == "AI" else "badge-pending"
            st.markdown(f"""
                <div class="notif-card">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
                        <div>
                            <span class="{tag_class}">{notif['type']}</span>
                            <strong style="font-size: 12px; color: #0f172a; margin-left: 6px;">{notif['title']}</strong>
                        </div>
                        <span style="font-size: 10px; color: #94a3b8; font-family: monospace;">{notif['time']}</span>
                    </div>
                    <div style="font-size: 11px; color: #475569; margin-top: 4px;">{notif['desc']}</div>
                    <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Section: <strong>{notif['section']}</strong></div>
                </div>
            """, unsafe_allow_html=True)

elif nav_choice == "Schedule Overview":
    st.subheader("Corridor Schedule Overview")
    st.write("Complete catalogue of scheduled maintenance possessions across Indian Railways corridors.")
    df_sched = pd.DataFrame(st.session_state.schedule_cards)
    st.dataframe(df_sched, use_container_width=True)

elif nav_choice == "Request Block":
    st.subheader("Request Track Maintenance Block")
    st.write("Submit corridor possession for AI slot optimization & COA approval.")
    with st.form("request_block_form"):
        f_sec = st.selectbox("Corridor Train Section", ["Delhi - Agra", "Ambala - Ludhiana", "Kanpur - Prayagraj", "Ghaziabad - Moradabad", "Mumbai - Surat", "Howrah - Asansol"])
        f_track = st.selectbox("Track ID", ["UP Main Line (Track 1)", "DN Main Line (Track 2)", "3rd Line Chord", "Single Fast Line", "UP Through Line"])
        f_work = st.selectbox("Work Category", ["Track Tamping & High-Speed Alignment", "Overhead Catenary (OHE) Wire Renewal", "Signal & Electronic Interlocking (EI)", "Ultrasonic Rail Flaw Detection (USFD)"])
        col_t1, col_t2 = st.columns(2)
        with col_t1:
            f_start = st.time_input("Start Time")
        with col_t2:
            f_end = st.time_input("End Time")
        f_sup = st.text_input("Supervisor In-Charge", value="SSE/P-Way Inspection Team (Badge IR-892)")

        submit_req = st.form_submit_button("Submit for AI Approval", use_container_width=True)
        if submit_req:
            new_id = f"SCH-{len(st.session_state.schedule_cards)+1}"
            st.session_state.schedule_cards.insert(0, {
                "id": new_id,
                "section": f_sec,
                "corridor": "Requested Corridor Block",
                "time_slot": f"{f_start.strftime('%H:%M')} - {f_end.strftime('%H:%M')} IST",
                "track_id": f_track,
                "status": "Pending",
                "work": f_work,
                "headway": "18 mins projected buffer",
                "priority": 93,
                "affected": "Pre-validated by AI Slot Engine"
            })
            st.success(f"Track block request for {f_sec} successfully submitted!")

elif nav_choice == "Audit Logs":
    st.subheader("Indian Railways COA Live Audit Trail")
    st.write("Immutable event log of all approved machine blocks, speed restrictions, and AI mitigation events.")
    logs_data = [
        {"Timestamp": "07:18:00 IST", "Action": "BLOCK_REQUEST", "Section": "Ghaziabad - Moradabad", "User": "SSE/Sig/GZB", "Status": "Logged"},
        {"Timestamp": "07:05:00 IST", "Action": "AI_HEADWAY_OPTIMIZATION", "Section": "Delhi - Agra UP", "User": "AI Engine v4.8", "Status": "Success"},
        {"Timestamp": "06:55:00 IST", "Action": "BLOCK_HANDBACK", "Section": "NDLS Yard Line 2", "User": "AXEN/NDLS", "Status": "COA Synced"}
    ]
    st.dataframe(pd.DataFrame(logs_data), use_container_width=True)

elif nav_choice == "Settings":
    st.subheader("System Parameters & AI De-confliction Thresholds")
    st.number_input("Minimum Safe Headway Buffer (Minutes)", value=12, min_value=5, max_value=60)
    st.number_input("Maximum Continuous Block Duration (Minutes)", value=150, min_value=30, max_value=360)
    st.checkbox("Enable Automatic COA Sync Handshake", value=True)
    st.checkbox("Enforce Strict Vande Bharat / Rajdhani Priority Protection", value=True)
    if st.button("Save Parameters"):
        st.success("Parameters saved and synced with Indian Railways dispatch server.")

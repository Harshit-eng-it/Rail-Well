import { Station, TrainTrajectory, MaintenanceBlock, ConflictAlert, CoaAuditLog, Division, ScheduleCardItem, SystemNotification } from '../types';

export const STATIONS: Station[] = [
  { id: '1', code: 'NDLS', name: 'New Delhi', km: 0, platforms: 16, tracks: ['Line 1 (UP)', 'Line 2 (DN)', 'Line 3 (Through)'] },
  { id: '2', code: 'GZB', name: 'Ghaziabad Jn', km: 25, platforms: 6, tracks: ['UP Main', 'DN Main', '3rd Line Chord', 'Loop 1'] },
  { id: '3', code: 'ALJN', name: 'Aligarh Jn', km: 126, platforms: 7, tracks: ['UP Main', 'DN Main', 'Loop 2', 'Goods Siding'] },
  { id: '4', code: 'TDL', name: 'Tundla Jn', km: 204, platforms: 5, tracks: ['UP Main', 'DN Main', 'Yard Line 1', 'Loop 3'] },
  { id: '5', code: 'CNB', name: 'Kanpur Central', km: 435, platforms: 10, tracks: ['UP Main', 'DN Main', 'Line 4', 'Line 5'] }
];

export const DIVISIONS: Division[] = [
  { id: 'DLI', name: 'Delhi Division', zone: 'Northern Railway (NR)', corridor: 'New Delhi - Ghaziabad - Aligarh Trunk', activeBlocks: 8, efficiencyRate: 97.4 },
  { id: 'PRYJ', name: 'Prayagraj Division', zone: 'North Central Railway (NCR)', corridor: 'Aligarh - Tundla - Kanpur Central Trunk', activeBlocks: 6, efficiencyRate: 96.1 },
  { id: 'BCT', name: 'Mumbai Central Division', zone: 'Western Railway (WR)', corridor: 'Mumbai Central - Vadodara Trunk', activeBlocks: 9, efficiencyRate: 98.2 },
  { id: 'HWH', name: 'Howrah Division', zone: 'Eastern Railway (ER)', corridor: 'Howrah - Asansol - Dhanbad Trunk', activeBlocks: 7, efficiencyRate: 95.8 },
  { id: 'MAS', name: 'Chennai Division', zone: 'Southern Railway (SR)', corridor: 'Chennai Central - Arakkonam Trunk', activeBlocks: 5, efficiencyRate: 97.0 },
  { id: 'UMB', name: 'Ambala Division', zone: 'Northern Railway (NR)', corridor: 'Ambala Cantt - Ludhiana Trunk', activeBlocks: 10, efficiencyRate: 94.2 },
  { id: 'LKO', name: 'Lucknow Division', zone: 'Northern Railway (NR)', corridor: 'Lucknow - Pratapgarh - Varanasi Trunk', activeBlocks: 7, efficiencyRate: 96.5 },
  { id: 'KOTA', name: 'Kota Division', zone: 'West Central Railway (WCR)', corridor: 'Mathura - Kota - Ratlam Trunk', activeBlocks: 8, efficiencyRate: 97.8 },
  { id: 'BSP', name: 'Bilaspur Division', zone: 'South East Central Railway (SECR)', corridor: 'Bilaspur - Raipur - Durg Coal Trunk', activeBlocks: 11, efficiencyRate: 93.9 },
  { id: 'SDAH', name: 'Sealdah Division', zone: 'Eastern Railway (ER)', corridor: 'Sealdah - Ranaghat Suburban Grid', activeBlocks: 12, efficiencyRate: 95.1 }
];

export const INITIAL_TRAINS: TrainTrajectory[] = [
  {
    id: 'TR-22436',
    number: '22436',
    name: 'Vande Bharat Express',
    type: 'Vande Bharat',
    direction: 'DOWN',
    origin: 'New Delhi (NDLS)',
    destination: 'Varanasi Jn (BSB)',
    speedKmH: 130,
    status: 'ON_TIME',
    delayMin: 0,
    color: '#0d9488', // Deep Teal / Emerald
    points: [
      { stationCode: 'NDLS', timeMinutes: 360 }, // 06:00
      { stationCode: 'GZB', timeMinutes: 382 },  // 06:22
      { stationCode: 'ALJN', timeMinutes: 445 }, // 07:25
      { stationCode: 'TDL', timeMinutes: 495 },  // 08:15
      { stationCode: 'CNB', timeMinutes: 605 }   // 10:05
    ],
    currentSection: 'GZB → ALJN (Km 65.4)',
    headwayMargin: 18
  },
  {
    id: 'TR-12004',
    number: '12004',
    name: 'Lucknow Swarna Shatabdi',
    type: 'Shatabdi',
    direction: 'DOWN',
    origin: 'New Delhi (NDLS)',
    destination: 'Lucknow Jn (LKO)',
    speedKmH: 125,
    status: 'DELAYED',
    delayMin: 14,
    color: '#7c3aed', // Purple
    points: [
      { stationCode: 'NDLS', timeMinutes: 370 }, // 06:10
      { stationCode: 'GZB', timeMinutes: 398 },  // 06:38
      { stationCode: 'ALJN', timeMinutes: 470 }, // 07:50
      { stationCode: 'TDL', timeMinutes: 525 },  // 08:45
      { stationCode: 'CNB', timeMinutes: 655 }   // 10:55
    ],
    currentSection: 'ALJN → TDL (Km 160.2)',
    headwayMargin: 9
  },
  {
    id: 'TR-12424',
    number: '12424',
    name: 'Dibrugarh Rajdhani Express',
    type: 'Rajdhani',
    direction: 'DOWN',
    origin: 'New Delhi (NDLS)',
    destination: 'Dibrugarh (DBRG)',
    speedKmH: 130,
    status: 'ON_TIME',
    delayMin: 0,
    color: '#2563eb', // Blue
    points: [
      { stationCode: 'NDLS', timeMinutes: 410 }, // 06:50
      { stationCode: 'GZB', timeMinutes: 435 },  // 07:15
      { stationCode: 'ALJN', timeMinutes: 510 }, // 08:30
      { stationCode: 'TDL', timeMinutes: 565 },  // 09:25
      { stationCode: 'CNB', timeMinutes: 690 }   // 11:30
    ],
    currentSection: 'NDLS Departure Approach',
    headwayMargin: 22
  },
  {
    id: 'TR-FRT-8802',
    number: 'BCN-E 8802',
    name: 'Container Freight Rake (Goods)',
    type: 'Freight Goods',
    direction: 'DOWN',
    origin: 'Tughlakabad ICD',
    destination: 'Kanpur Container Depot',
    speedKmH: 75,
    status: 'ON_TIME',
    delayMin: 0,
    color: '#d97706', // Amber
    points: [
      { stationCode: 'NDLS', timeMinutes: 330 }, // 05:30
      { stationCode: 'GZB', timeMinutes: 400 },  // 06:40
      { stationCode: 'ALJN', timeMinutes: 560 }, // 09:20
      { stationCode: 'TDL', timeMinutes: 680 },  // 11:20
      { stationCode: 'CNB', timeMinutes: 840 }   // 14:00
    ],
    currentSection: 'GZB Outer Loop',
    headwayMargin: 12
  },
  {
    id: 'TR-12302',
    number: '12302',
    name: 'Howrah Rajdhani (Via Patna)',
    type: 'Rajdhani',
    direction: 'UP',
    origin: 'Howrah Jn (HWH)',
    destination: 'New Delhi (NDLS)',
    speedKmH: 130,
    status: 'ON_TIME',
    delayMin: 0,
    color: '#0284c7', // Sky blue
    points: [
      { stationCode: 'CNB', timeMinutes: 330 },  // 05:30
      { stationCode: 'TDL', timeMinutes: 450 },  // 07:30
      { stationCode: 'ALJN', timeMinutes: 510 }, // 08:30
      { stationCode: 'GZB', timeMinutes: 580 },  // 09:40
      { stationCode: 'NDLS', timeMinutes: 615 }  // 10:15
    ],
    currentSection: 'TDL Approach (Km 212.0)',
    headwayMargin: 20
  },
  {
    id: 'TR-12560',
    number: '12560',
    name: 'Shiv Ganga Superfast Express',
    type: 'Express',
    direction: 'UP',
    origin: 'Banaras (BSBS)',
    destination: 'New Delhi (NDLS)',
    speedKmH: 110,
    status: 'ON_TIME',
    delayMin: 3,
    color: '#475569', // Slate
    points: [
      { stationCode: 'CNB', timeMinutes: 410 },  // 06:50
      { stationCode: 'TDL', timeMinutes: 550 },  // 09:10
      { stationCode: 'ALJN', timeMinutes: 620 }, // 10:20
      { stationCode: 'GZB', timeMinutes: 700 },  // 11:40
      { stationCode: 'NDLS', timeMinutes: 740 }  // 12:20
    ],
    currentSection: 'Kanpur Outskirts',
    headwayMargin: 16
  }
];

export const INITIAL_MAINTENANCE_BLOCKS: MaintenanceBlock[] = [
  {
    id: 'BLK-IR-401',
    blockCode: 'BLK-401',
    division: 'DLI',
    sectionName: 'GZB → ALJN (MP 45.2 - 58.0)',
    fromStationCode: 'GZB',
    toStationCode: 'ALJN',
    startKm: 45,
    endKm: 98,
    trackId: 'UP Main Line',
    workCategory: 'Track Maintenance & Tamping',
    priorityScore: 96,
    startTime: '08:30',
    endTime: '10:30',
    durationMins: 120,
    status: 'PENDING_APPROVAL',
    riskDescription: 'Optimal gap between Vande Bharat & Shiv Ganga. Zero passenger train headway breach.',
    riskLevel: 'safe',
    coaSynced: false,
    supervisorBadge: 'SSE/P-Way/GZB (B-304)',
    equipmentAssigned: 'CSM Tamping Machine #09-32'
  },
  {
    id: 'BLK-IR-402',
    blockCode: 'BLK-402',
    division: 'PRYJ',
    sectionName: 'ALJN → TDL (MP 148.0 - 162.5)',
    fromStationCode: 'ALJN',
    toStationCode: 'TDL',
    startKm: 148,
    endKm: 185,
    trackId: 'DN Main Line',
    workCategory: 'Overhead Catenary (OHE)',
    priorityScore: 91,
    startTime: '07:45',
    endTime: '09:15',
    durationMins: 90,
    status: 'PENDING_APPROVAL',
    riskDescription: 'Potential Conflict (+14m) with Train #12004 Shatabdi entering de-energized OHE zone.',
    riskLevel: 'conflict',
    coaSynced: false,
    supervisorBadge: 'AEE/TRD/TDL (B-882)',
    equipmentAssigned: 'OHE Tower Wagon 4-Wheeler'
  },
  {
    id: 'BLK-IR-403',
    blockCode: 'BLK-403',
    division: 'DLI',
    sectionName: 'NDLS → GZB (MP 06.4 - 14.2)',
    fromStationCode: 'NDLS',
    toStationCode: 'GZB',
    startKm: 6,
    endKm: 20,
    trackId: '3rd Line Chord',
    workCategory: 'Signal & Telecom (S&T)',
    priorityScore: 88,
    startTime: '10:15',
    endTime: '11:45',
    durationMins: 90,
    status: 'PENDING_APPROVAL',
    riskDescription: 'Electronic Interlocking (EI) testing. Traffic diverted safely to UP/DN Mains.',
    riskLevel: 'safe',
    coaSynced: false,
    supervisorBadge: 'SSE/Sig/NDLS (B-119)',
    equipmentAssigned: 'Solid State Interlocking Test Kit'
  },
  {
    id: 'BLK-IR-404',
    blockCode: 'BLK-404',
    division: 'PRYJ',
    sectionName: 'TDL → CNB (MP 220.0 - 245.0)',
    fromStationCode: 'TDL',
    toStationCode: 'CNB',
    startKm: 220,
    endKm: 310,
    trackId: 'UP Main Line',
    workCategory: 'Bridge & Turnout Renewal',
    priorityScore: 84,
    startTime: '11:00',
    endTime: '13:00',
    durationMins: 120,
    status: 'PENDING_APPROVAL',
    riskDescription: 'Bridge Bearing Inspection. Safe headway buffer of 24 mins verified.',
    riskLevel: 'safe',
    coaSynced: false,
    supervisorBadge: 'AXEN/Bridge/CNB (B-441)',
    equipmentAssigned: 'Hydraulic Jack Crane Rake'
  }
];

export const INITIAL_CONFLICTS: ConflictAlert[] = [
  {
    id: 'CONF-IR-101',
    severity: 'CRITICAL',
    trainNumber: '12004',
    trainName: 'Lucknow Swarna Shatabdi',
    blockId: 'BLK-IR-402',
    location: 'Section ALJN → TDL (Track #2 DN Main)',
    timeWindow: '07:45 - 08:35 IST',
    description: 'Shatabdi Express (125 km/h) scheduled to cross section during planned OHE power isolation. Predicted delay: +14 mins.',
    suggestedMitigation: 'Slide Block BLK-402 start to 08:50 IST, allowing Train #12004 to clear Tundla Jn with zero speed reduction.',
    resolved: false
  },
  {
    id: 'CONF-IR-102',
    severity: 'WARNING',
    trainNumber: 'BCN-E 8802',
    trainName: 'Container Freight Rake',
    blockId: 'BLK-IR-401',
    location: 'Section GZB → ALJN (Track #1 UP Main)',
    timeWindow: '08:40 - 09:10 IST',
    description: 'Headway buffer compresses to 6 minutes (below Indian Railways safe 12-min threshold) against oncoming Vande Bharat clearing window.',
    suggestedMitigation: 'Regulate Freight Rake at Dadri DFC loop line for 16 minutes to grant full 120-min tamping possession safely.',
    resolved: false
  }
];

export const INITIAL_AUDIT_LOGS: CoaAuditLog[] = [
  {
    id: 'LOG-1001',
    timestamp: '07:14:22 IST',
    actionType: 'COA_SYNC',
    description: 'Control Office Application (COA) heartbeat synced with Northern Railway Delhi Divisional Server.',
    user: 'COA-DAEMON',
    section: 'NDLS-CNB Trunk'
  },
  {
    id: 'LOG-1002',
    timestamp: '07:05:10 IST',
    actionType: 'AI_OPTIMIZE',
    description: 'AI Slot Engine generated 4 clash-free maintenance windows across DLI & PRYJ Divisions.',
    user: 'AI-CORE-v4.8',
    section: 'Golden Quadrilateral Corridor'
  },
  {
    id: 'LOG-1003',
    timestamp: '06:50:45 IST',
    actionType: 'BLOCK_APPROVED',
    description: 'Routine Track Machine Block BLK-389 completed & handed back. Speed restriction lifted to 130 km/h.',
    user: 'Chief Section Controller',
    section: 'NDLS Yard Line 2'
  }
];

export const SCHEDULE_CARDS: ScheduleCardItem[] = [
  {
    id: 'SCH-DELHI-AGRA',
    sectionName: 'Delhi - Agra',
    corridor: 'Northern Trunk Main Line (Golden Quadrilateral)',
    timeSlot: '06:30 - 08:30 IST',
    trackId: 'UP Main Line (Track 1)',
    status: 'Approved',
    workCategory: 'Track Tamping & High-Speed Alignment',
    affectedTrain: 'Safe window: Vande Bharat & Gatimaan cleared',
    supervisor: 'SSE/P-Way/Palwal (Badge IR-409)',
    headwayMargin: '24 mins safe headway',
    priorityScore: 98
  },
  {
    id: 'SCH-AMBALA-LUDHIANA',
    sectionName: 'Ambala - Ludhiana',
    corridor: 'Sirhind - Khanna High Density Section',
    timeSlot: '09:15 - 11:45 IST',
    trackId: 'DN Main Line (Track 2)',
    status: 'Conflict',
    workCategory: 'Overhead Catenary (OHE) Wire Renewal',
    affectedTrain: 'Clash with #12011 Kalka Shatabdi (+16m delay)',
    supervisor: 'AEE/TRD/Ambala (Badge IR-772)',
    headwayMargin: 'Buffer compressed to 4 mins',
    priorityScore: 94
  },
  {
    id: 'SCH-KANPUR-PRAYAGRAJ',
    sectionName: 'Kanpur - Prayagraj',
    corridor: 'Fatehpur - Subedarganj Automatic Signalling Line',
    timeSlot: '11:30 - 13:30 IST',
    trackId: '3rd Line Chord',
    status: 'Approved',
    workCategory: 'Ultrasonic Rail Flaw Detection (USFD)',
    affectedTrain: 'Traffic routed smoothly via UP/DN mains',
    supervisor: 'AXEN/P-Way/Fatehpur (Badge IR-219)',
    headwayMargin: '28 mins safe headway',
    priorityScore: 96
  },
  {
    id: 'SCH-GHAZIABAD-MORADABAD',
    sectionName: 'Ghaziabad - Moradabad',
    corridor: 'Hapur - Amroha Semi-Fast Route',
    timeSlot: '14:00 - 16:00 IST',
    trackId: 'Single Fast Line',
    status: 'Pending',
    workCategory: 'Signal & Electronic Interlocking (EI)',
    affectedTrain: 'Awaiting Section Controller slot confirmation',
    supervisor: 'SSE/Sig/Hapur (Badge IR-553)',
    headwayMargin: '18 mins projected buffer',
    priorityScore: 89
  },
  {
    id: 'SCH-MUMBAI-SURAT',
    sectionName: 'Mumbai - Surat',
    corridor: 'Western Railway High Speed Coastal Corridor',
    timeSlot: '12:45 - 14:45 IST',
    trackId: 'UP Through Line',
    status: 'Approved',
    workCategory: 'Deep Screening & Turnout Ballasting',
    affectedTrain: 'Vande Bharat #20901 scheduled after clearing',
    supervisor: 'SSE/P-Way/Dahanu (Badge IR-614)',
    headwayMargin: '21 mins safe headway',
    priorityScore: 95
  },
  {
    id: 'SCH-HOWRAH-ASANSOL',
    sectionName: 'Howrah - Asansol',
    corridor: 'Burdwan - Raniganj Coal Freight Chord',
    timeSlot: '15:15 - 17:00 IST',
    trackId: 'DN Freight Bypass Line',
    status: 'Pending',
    workCategory: 'Bridge Bearing Inspection & P-Way Tie Replacement',
    affectedTrain: 'Freight rake held at Saktigarh loop',
    supervisor: 'AXEN/Bridge/BWN (Badge IR-332)',
    headwayMargin: '15 mins projected buffer',
    priorityScore: 86
  }
];

export const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'NOTIF-01',
    type: 'ALERT',
    title: 'Schedule Conflict: Ambala - Ludhiana',
    timestamp: '07:18 IST',
    description: 'DN Main Line OHE renewal window (09:15-11:45) collides with Train #12011 Kalka Shatabdi. Predicted delay: +16 mins.',
    section: 'Ambala - Ludhiana',
    trainNumber: '12011',
    actionable: true,
    resolved: false
  },
  {
    id: 'NOTIF-02',
    type: 'WARNING',
    title: 'Temporary Speed Restriction (TSR) 30 km/h',
    timestamp: '07:12 IST',
    description: 'TSR enforced on Track #1 UP Main (Ghaziabad - Aligarh MP 52.4) following early-morning ballast unloading.',
    section: 'Ghaziabad - Aligarh',
    actionable: false,
    resolved: false
  },
  {
    id: 'NOTIF-03',
    type: 'AI_EVENT',
    title: 'AI Neural Slot Optimizer: Headway Recomputed',
    timestamp: '07:05 IST',
    description: 'Optimal 120-min window identified for Delhi - Agra UP Main with zero delay to premier passenger services.',
    section: 'Delhi - Agra',
    actionable: false,
    resolved: true
  },
  {
    id: 'NOTIF-04',
    type: 'APPROVED',
    title: 'COA Synchronization Confirmed',
    timestamp: '06:55 IST',
    description: 'Block BLK-389 New Delhi Yard handed back to central traffic controller. Normal line clear reinstated.',
    section: 'New Delhi Yard',
    actionable: false,
    resolved: true
  }
];

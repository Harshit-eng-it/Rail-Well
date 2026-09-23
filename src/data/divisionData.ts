import { ScheduleCardItem, MaintenanceBlock, ConflictAlert, SystemNotification, CoaAuditLog } from '../types';

/**
 * Utility function to shuffle an array immutably for live dynamic traffic simulation.
 */
export function shuffleArray<T>(items: T[]): T[] {
  const cloned = [...items];
  for (let i = cloned.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

// 10 rich, fully realized datasets for each of the 10 Indian Railways Divisions (100 Schedule Cards total)
export const DIVISION_DATASETS: Record<string, {
  scheduleCards: ScheduleCardItem[];
  maintenanceBlocks: MaintenanceBlock[];
  conflicts: ConflictAlert[];
  notifications: SystemNotification[];
  auditLogs: CoaAuditLog[];
  heatmapWeights: Record<string, number>;
}> = {
  DLI: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-DLI-01',
        sectionName: 'NDLS - GZB',
        corridor: 'Ghaziabad Quadruple Trunk',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12004 Swarna Shatabdi routed smoothly',
        supervisor: 'SSE/P-Way/GZB (IR-304)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-DLI-02',
        sectionName: 'GZB - ALJN',
        corridor: 'Aligarh Semi-Fast Route',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #22436 Vande Bharat (+16m delay predicted)',
        supervisor: 'AEE/TRD/TDL (IR-882)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-DLI-03',
        sectionName: 'NDLS - PWL',
        corridor: 'Delhi - Palwal High-Speed Corridor',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12424 Dibrugarh Rajdhani routed smoothly',
        supervisor: 'AXEN/P-Way/Palwal (IR-409)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-DLI-04',
        sectionName: 'NDLS - PNP',
        corridor: 'Delhi - Panipat Main Line',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12011 Kalka Shatabdi',
        supervisor: 'SSE/Sig/NDLS (IR-221)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-DLI-05',
        sectionName: 'DEE - RE',
        corridor: 'Delhi - Rewari Chord',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12417 Prayagraj Express routed smoothly',
        supervisor: 'ADEN/Track/PNP (IR-512)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-DLI-06',
        sectionName: 'GZB - MTC',
        corridor: 'Ghaziabad - Meerut City Trunk',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12952 Mumbai Rajdhani routed smoothly',
        supervisor: 'SSE/C&W/ANVT (IR-619)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-DLI-07',
        sectionName: 'ANVT - GZB',
        corridor: 'Anand Vihar Suburban Chord',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #12059 Kota Jan Shatabdi',
        supervisor: 'Sr.DEN/P-Way/DLI (IR-102)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-DLI-08',
        sectionName: 'TKJ - NZM',
        corridor: 'Tilak Bridge Bypass',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #14041 Mussoorie Express (+16m delay predicted)',
        supervisor: 'SSE/TRD/NZM (IR-771)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-DLI-09',
        sectionName: 'NZM - OKA',
        corridor: 'Okhla Industrial Feeder',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12431 Thiruvananthapuram Rajdhani routed smoothly',
        supervisor: 'AXEN/Bridges/GZB (IR-344)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-DLI-10',
        sectionName: 'SSB - DLI',
        corridor: 'Shakurbasti Freight Ring',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #22415 Varanasi Vande Bharat routed smoothly',
        supervisor: 'SSE/P-Way/MTC (IR-809)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-DLI-101',
        blockCode: 'BLK-DLI-101',
        division: 'DLI',
        sectionName: 'NDLS - GZB (MP 35.0 - 48.0)',
        fromStationCode: 'NDLS',
        toStationCode: 'GZB',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12004 Swarna Shatabdi.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/GZB (IR-304)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-DLI-102',
        blockCode: 'BLK-DLI-102',
        division: 'DLI',
        sectionName: 'GZB - ALJN (MP 47.0 - 60.0)',
        fromStationCode: 'GZB',
        toStationCode: 'ALJN',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 22436 Vande Bharat.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'AEE/TRD/TDL (IR-882)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-DLI-103',
        blockCode: 'BLK-DLI-103',
        division: 'DLI',
        sectionName: 'NDLS - PWL (MP 59.0 - 72.0)',
        fromStationCode: 'ALJN',
        toStationCode: 'PWL',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12424 Dibrugarh Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AXEN/P-Way/Palwal (IR-409)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-DLI-104',
        blockCode: 'BLK-DLI-104',
        division: 'DLI',
        sectionName: 'NDLS - PNP (MP 71.0 - 84.0)',
        fromStationCode: 'PWL',
        toStationCode: 'PNP',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12011 Kalka Shatabdi.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/NDLS (IR-221)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-DLI-105',
        blockCode: 'BLK-DLI-105',
        division: 'DLI',
        sectionName: 'DEE - RE (MP 83.0 - 96.0)',
        fromStationCode: 'PNP',
        toStationCode: 'DEE',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12417 Prayagraj Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/Track/PNP (IR-512)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-DLI-106',
        blockCode: 'BLK-DLI-106',
        division: 'DLI',
        sectionName: 'GZB - MTC (MP 95.0 - 108.0)',
        fromStationCode: 'DEE',
        toStationCode: 'MTC',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12952 Mumbai Rajdhani.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/C&W/ANVT (IR-619)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-DLI-107',
        blockCode: 'BLK-DLI-107',
        division: 'DLI',
        sectionName: 'ANVT - GZB (MP 107.0 - 120.0)',
        fromStationCode: 'MTC',
        toStationCode: 'ANVT',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12059 Kota Jan Shatabdi.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'Sr.DEN/P-Way/DLI (IR-102)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-DLI-108',
        blockCode: 'BLK-DLI-108',
        division: 'DLI',
        sectionName: 'TKJ - NZM (MP 119.0 - 132.0)',
        fromStationCode: 'ANVT',
        toStationCode: 'NZM',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 14041 Mussoorie Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/TRD/NZM (IR-771)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-DLI-01', severity: 'CRITICAL', trainNumber: '12004', trainName: 'Swarna Shatabdi',
        blockId: 'SCH-DLI-01', location: 'NDLS - GZB Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #12004 Swarna Shatabdi. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-DLI-02', severity: 'WARNING', trainNumber: '22436', trainName: 'Vande Bharat',
        blockId: 'SCH-DLI-02', location: 'GZB - ALJN Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #22436 Vande Bharat. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-DLI-03', severity: 'WARNING', trainNumber: '12424', trainName: 'Dibrugarh Rajdhani',
        blockId: 'SCH-DLI-03', location: 'NDLS - PWL Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12424 Dibrugarh Rajdhani. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-DLI-04', severity: 'MODERATE', trainNumber: '12011', trainName: 'Kalka Shatabdi',
        blockId: 'SCH-DLI-04', location: 'NDLS - PNP Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12011 Kalka Shatabdi. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-DLI-01', type: 'ALERT', title: 'Corridor Advisory: NDLS - GZB', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for NDLS - GZB. Coordinated with COA.', section: 'NDLS - GZB', trainNumber: '12004', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-DLI-02', type: 'WARNING', title: 'Corridor Advisory: GZB - ALJN', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for GZB - ALJN. Coordinated with COA.', section: 'GZB - ALJN', trainNumber: '22436', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-DLI-03', type: 'WARNING', title: 'Corridor Advisory: NDLS - PWL', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for NDLS - PWL. Coordinated with COA.', section: 'NDLS - PWL', trainNumber: '12424', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-DLI-04', type: 'AI_EVENT', title: 'Corridor Advisory: NDLS - PNP', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for NDLS - PNP. Coordinated with COA.', section: 'NDLS - PNP', trainNumber: '12011', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-DLI-05', type: 'APPROVED', title: 'Corridor Advisory: DEE - RE', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for DEE - RE. Coordinated with COA.', section: 'DEE - RE', trainNumber: '12417', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-DLI-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Delhi Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/GZB (IR-304)', section: 'NDLS - GZB' },
      { id: 'LOG-DLI-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Delhi Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/TRD/TDL (IR-882)', section: 'GZB - ALJN' },
      { id: 'LOG-DLI-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Delhi Division central dispatch telemetry synced with Indian Railways COA.', user: 'AXEN/P-Way/Palwal (IR-409)', section: 'NDLS - PWL' }
    ]
  },
  PRYJ: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-PRYJ-01',
        sectionName: 'ALJN - TDL',
        corridor: 'Aligarh - Tundla - Kanpur Trunk',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12302 Howrah Rajdhani routed smoothly',
        supervisor: 'Sr.DEN/Trk/PRYJ (IR-112)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-PRYJ-02',
        sectionName: 'TDL - CNB',
        corridor: 'Kanpur - Prayagraj Heavy Haul',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #12424 Guwahati Rajdhani (+16m delay predicted)',
        supervisor: 'AEE/TRD/TDL (IR-882)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-PRYJ-03',
        sectionName: 'CNB - PRYJ',
        corridor: 'Prayagraj - Pt Deen Dayal Upadhyaya Trunk',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #22436 Vande Bharat routed smoothly',
        supervisor: 'SSE/P-Way/CNB (IR-542)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-PRYJ-04',
        sectionName: 'PRYJ - DDU',
        corridor: 'Tundla - Yamuna Chord Link',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12560 Shiv Ganga Express',
        supervisor: 'SSE/Sig/PRYJ (IR-631)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-PRYJ-05',
        sectionName: 'TDL - ETW',
        corridor: 'Kanpur Central - Govindpuri Grid',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12802 Purushottam Express routed smoothly',
        supervisor: 'ADEN/P-Way/FTP (IR-419)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-PRYJ-06',
        sectionName: 'CNB - GOY',
        corridor: 'Prayagraj - Naini Trans-Ganga Bridge',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12306 Kolkata Rajdhani routed smoothly',
        supervisor: 'AXEN/Bridge/NYN (IR-720)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-PRYJ-07',
        sectionName: 'PRYJ - NYN',
        corridor: 'Fatehpur Superfast Bypass',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #12454 Ranchi Rajdhani',
        supervisor: 'SSE/P-Way/ETW (IR-391)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-PRYJ-08',
        sectionName: 'FTP - CNB',
        corridor: 'Shikohabad Fast Loop Line',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #12398 Mahabodhi Express (+16m delay predicted)',
        supervisor: 'SSE/TRD/DDU (IR-802)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-PRYJ-09',
        sectionName: 'SKB - TDL',
        corridor: 'Chandauli Freight Link',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12876 Neelachal Express routed smoothly',
        supervisor: 'SSE/Sig/GOY (IR-233)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-PRYJ-10',
        sectionName: 'SFG - PRYJ',
        corridor: 'Subedarganj Yard Corridor',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #22438 Anand Vihar Vande Bharat routed smoothly',
        supervisor: 'Sr.DSTE/PRYJ (IR-901)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-PRYJ-101',
        blockCode: 'BLK-PRYJ-101',
        division: 'PRYJ',
        sectionName: 'ALJN - TDL (MP 35.0 - 48.0)',
        fromStationCode: 'ALJN',
        toStationCode: 'TDL',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12302 Howrah Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'Sr.DEN/Trk/PRYJ (IR-112)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-PRYJ-102',
        blockCode: 'BLK-PRYJ-102',
        division: 'PRYJ',
        sectionName: 'TDL - CNB (MP 47.0 - 60.0)',
        fromStationCode: 'TDL',
        toStationCode: 'CNB',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12424 Guwahati Rajdhani.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'AEE/TRD/TDL (IR-882)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-PRYJ-103',
        blockCode: 'BLK-PRYJ-103',
        division: 'PRYJ',
        sectionName: 'CNB - PRYJ (MP 59.0 - 72.0)',
        fromStationCode: 'CNB',
        toStationCode: 'PRYJ',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 22436 Vande Bharat.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/CNB (IR-542)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-PRYJ-104',
        blockCode: 'BLK-PRYJ-104',
        division: 'PRYJ',
        sectionName: 'PRYJ - DDU (MP 71.0 - 84.0)',
        fromStationCode: 'PRYJ',
        toStationCode: 'DDU',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12560 Shiv Ganga Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/PRYJ (IR-631)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-PRYJ-105',
        blockCode: 'BLK-PRYJ-105',
        division: 'PRYJ',
        sectionName: 'TDL - ETW (MP 83.0 - 96.0)',
        fromStationCode: 'DDU',
        toStationCode: 'ETW',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12802 Purushottam Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/P-Way/FTP (IR-419)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-PRYJ-106',
        blockCode: 'BLK-PRYJ-106',
        division: 'PRYJ',
        sectionName: 'CNB - GOY (MP 95.0 - 108.0)',
        fromStationCode: 'ETW',
        toStationCode: 'GOY',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12306 Kolkata Rajdhani.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/Bridge/NYN (IR-720)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-PRYJ-107',
        blockCode: 'BLK-PRYJ-107',
        division: 'PRYJ',
        sectionName: 'PRYJ - NYN (MP 107.0 - 120.0)',
        fromStationCode: 'GOY',
        toStationCode: 'NYN',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12454 Ranchi Rajdhani.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/P-Way/ETW (IR-391)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-PRYJ-108',
        blockCode: 'BLK-PRYJ-108',
        division: 'PRYJ',
        sectionName: 'FTP - CNB (MP 119.0 - 132.0)',
        fromStationCode: 'NYN',
        toStationCode: 'FTP',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12398 Mahabodhi Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/TRD/DDU (IR-802)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-PRYJ-01', severity: 'CRITICAL', trainNumber: '12302', trainName: 'Howrah Rajdhani',
        blockId: 'SCH-PRYJ-01', location: 'ALJN - TDL Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #12302 Howrah Rajdhani. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-PRYJ-02', severity: 'WARNING', trainNumber: '12424', trainName: 'Guwahati Rajdhani',
        blockId: 'SCH-PRYJ-02', location: 'TDL - CNB Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #12424 Guwahati Rajdhani. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-PRYJ-03', severity: 'WARNING', trainNumber: '22436', trainName: 'Vande Bharat',
        blockId: 'SCH-PRYJ-03', location: 'CNB - PRYJ Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #22436 Vande Bharat. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-PRYJ-04', severity: 'MODERATE', trainNumber: '12560', trainName: 'Shiv Ganga Express',
        blockId: 'SCH-PRYJ-04', location: 'PRYJ - DDU Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12560 Shiv Ganga Express. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-PRYJ-01', type: 'ALERT', title: 'Corridor Advisory: ALJN - TDL', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for ALJN - TDL. Coordinated with COA.', section: 'ALJN - TDL', trainNumber: '12302', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-PRYJ-02', type: 'WARNING', title: 'Corridor Advisory: TDL - CNB', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for TDL - CNB. Coordinated with COA.', section: 'TDL - CNB', trainNumber: '12424', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-PRYJ-03', type: 'WARNING', title: 'Corridor Advisory: CNB - PRYJ', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for CNB - PRYJ. Coordinated with COA.', section: 'CNB - PRYJ', trainNumber: '22436', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-PRYJ-04', type: 'AI_EVENT', title: 'Corridor Advisory: PRYJ - DDU', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for PRYJ - DDU. Coordinated with COA.', section: 'PRYJ - DDU', trainNumber: '12560', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-PRYJ-05', type: 'APPROVED', title: 'Corridor Advisory: TDL - ETW', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for TDL - ETW. Coordinated with COA.', section: 'TDL - ETW', trainNumber: '12802', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-PRYJ-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Prayagraj Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/Trk/PRYJ (IR-112)', section: 'ALJN - TDL' },
      { id: 'LOG-PRYJ-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Prayagraj Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/TRD/TDL (IR-882)', section: 'TDL - CNB' },
      { id: 'LOG-PRYJ-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Prayagraj Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/CNB (IR-542)', section: 'CNB - PRYJ' }
    ]
  },
  BCT: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-BCT-01',
        sectionName: 'MMCT - DDR',
        corridor: 'Mumbai Central - Borivali Quadruple',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12951 Mumbai Rajdhani routed smoothly',
        supervisor: 'SSE/P-Way/BVI (IR-992)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-BCT-02',
        sectionName: 'DDR - BVI',
        corridor: 'Borivali - Virar Fast Suburban',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #20901 Vande Bharat Gandhinagar (+16m delay predicted)',
        supervisor: 'Sr.DEN/Lines/MMCT (IR-104)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-BCT-03',
        sectionName: 'BVI - BSR',
        corridor: 'Virar - Dahanu Road Semi-Fast',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12009 Shatabdi Express routed smoothly',
        supervisor: 'AEE/OHE/VR (IR-438)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-BCT-04',
        sectionName: 'BSR - VR',
        corridor: 'Dahanu Road - Vapi Industrial Trunk',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12925 Paschim Express',
        supervisor: 'SSE/Sig/BSR (IR-771)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-BCT-05',
        sectionName: 'VR - DRD',
        corridor: 'Vapi - Valsad - Surat 160 Corridor',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12953 August Kranti Rajdhani routed smoothly',
        supervisor: 'ADEN/P-Way/VAPI (IR-612)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-BCT-06',
        sectionName: 'DRD - VAPI',
        corridor: 'Bandra Terminus Chord Grid',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12903 Golden Temple Mail routed smoothly',
        supervisor: 'AXEN/Track/ST (IR-520)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-BCT-07',
        sectionName: 'VAPI - BL',
        corridor: 'Vasai Road Diva Bypass Link',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #22955 Kutch Express',
        supervisor: 'SSE/P-Way/BL (IR-381)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-BCT-08',
        sectionName: 'BL - ST',
        corridor: 'Udhna - Surat Cargo Bypass',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #12961 Avantika Express (+16m delay predicted)',
        supervisor: 'SSE/C&W/BDTS (IR-821)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-BCT-09',
        sectionName: 'BDTS - BVI',
        corridor: 'Andheri - Goregaon Fast Reversible',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12971 Bhavnagar Express routed smoothly',
        supervisor: 'SSE/TRD/DRD (IR-299)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-BCT-10',
        sectionName: 'VR - PLG',
        corridor: 'Palghar Port Link Route',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12933 Karnavati Express routed smoothly',
        supervisor: 'Sr.DSO/Safety/MMCT (IR-955)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-BCT-101',
        blockCode: 'BLK-BCT-101',
        division: 'BCT',
        sectionName: 'MMCT - DDR (MP 35.0 - 48.0)',
        fromStationCode: 'MMCT',
        toStationCode: 'DDR',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12951 Mumbai Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/BVI (IR-992)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-BCT-102',
        blockCode: 'BLK-BCT-102',
        division: 'BCT',
        sectionName: 'DDR - BVI (MP 47.0 - 60.0)',
        fromStationCode: 'DDR',
        toStationCode: 'BVI',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 20901 Vande Bharat Gandhinagar.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/Lines/MMCT (IR-104)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-BCT-103',
        blockCode: 'BLK-BCT-103',
        division: 'BCT',
        sectionName: 'BVI - BSR (MP 59.0 - 72.0)',
        fromStationCode: 'BVI',
        toStationCode: 'BSR',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12009 Shatabdi Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AEE/OHE/VR (IR-438)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-BCT-104',
        blockCode: 'BLK-BCT-104',
        division: 'BCT',
        sectionName: 'BSR - VR (MP 71.0 - 84.0)',
        fromStationCode: 'BSR',
        toStationCode: 'VR',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12925 Paschim Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/BSR (IR-771)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-BCT-105',
        blockCode: 'BLK-BCT-105',
        division: 'BCT',
        sectionName: 'VR - DRD (MP 83.0 - 96.0)',
        fromStationCode: 'VR',
        toStationCode: 'DRD',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12953 August Kranti Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/P-Way/VAPI (IR-612)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-BCT-106',
        blockCode: 'BLK-BCT-106',
        division: 'BCT',
        sectionName: 'DRD - VAPI (MP 95.0 - 108.0)',
        fromStationCode: 'DRD',
        toStationCode: 'VAPI',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12903 Golden Temple Mail.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/Track/ST (IR-520)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-BCT-107',
        blockCode: 'BLK-BCT-107',
        division: 'BCT',
        sectionName: 'VAPI - BL (MP 107.0 - 120.0)',
        fromStationCode: 'VAPI',
        toStationCode: 'BL',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 22955 Kutch Express.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/P-Way/BL (IR-381)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-BCT-108',
        blockCode: 'BLK-BCT-108',
        division: 'BCT',
        sectionName: 'BL - ST (MP 119.0 - 132.0)',
        fromStationCode: 'BL',
        toStationCode: 'ST',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12961 Avantika Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/C&W/BDTS (IR-821)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-BCT-01', severity: 'CRITICAL', trainNumber: '12951', trainName: 'Mumbai Rajdhani',
        blockId: 'SCH-BCT-01', location: 'MMCT - DDR Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #12951 Mumbai Rajdhani. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-BCT-02', severity: 'WARNING', trainNumber: '20901', trainName: 'Vande Bharat Gandhinagar',
        blockId: 'SCH-BCT-02', location: 'DDR - BVI Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #20901 Vande Bharat Gandhinagar. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-BCT-03', severity: 'WARNING', trainNumber: '12009', trainName: 'Shatabdi Express',
        blockId: 'SCH-BCT-03', location: 'BVI - BSR Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12009 Shatabdi Express. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-BCT-04', severity: 'MODERATE', trainNumber: '12925', trainName: 'Paschim Express',
        blockId: 'SCH-BCT-04', location: 'BSR - VR Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12925 Paschim Express. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-BCT-01', type: 'ALERT', title: 'Corridor Advisory: MMCT - DDR', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for MMCT - DDR. Coordinated with COA.', section: 'MMCT - DDR', trainNumber: '12951', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-BCT-02', type: 'WARNING', title: 'Corridor Advisory: DDR - BVI', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for DDR - BVI. Coordinated with COA.', section: 'DDR - BVI', trainNumber: '20901', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-BCT-03', type: 'WARNING', title: 'Corridor Advisory: BVI - BSR', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for BVI - BSR. Coordinated with COA.', section: 'BVI - BSR', trainNumber: '12009', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-BCT-04', type: 'AI_EVENT', title: 'Corridor Advisory: BSR - VR', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for BSR - VR. Coordinated with COA.', section: 'BSR - VR', trainNumber: '12925', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-BCT-05', type: 'APPROVED', title: 'Corridor Advisory: VR - DRD', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for VR - DRD. Coordinated with COA.', section: 'VR - DRD', trainNumber: '12953', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-BCT-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Mumbai Central Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/BVI (IR-992)', section: 'MMCT - DDR' },
      { id: 'LOG-BCT-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Mumbai Central Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/Lines/MMCT (IR-104)', section: 'DDR - BVI' },
      { id: 'LOG-BCT-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Mumbai Central Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/OHE/VR (IR-438)', section: 'BVI - BSR' }
    ]
  },
  HWH: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-HWH-01',
        sectionName: 'HWH - BDC',
        corridor: 'Howrah - Barddhaman Main Line',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12301 Kolkata Rajdhani routed smoothly',
        supervisor: 'SSE/P-Way/HWH (IR-441)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-HWH-02',
        sectionName: 'HWH - DKAE',
        corridor: 'Howrah - Barddhaman Chord (HB Chord)',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #22301 Howrah Vande Bharat (+16m delay predicted)',
        supervisor: 'Sr.DEN/Chord/BWN (IR-209)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-HWH-03',
        sectionName: 'DKAE - BWN',
        corridor: 'Barddhaman - Durgapur Industrial Corridor',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12019 Shatabdi Express routed smoothly',
        supervisor: 'SSE/TRD/DKAE (IR-781)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-HWH-04',
        sectionName: 'BWN - DGR',
        corridor: 'Durgapur - Asansol Quadruple Grid',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12313 Sealdah Rajdhani',
        supervisor: 'AEE/Sig/ASN (IR-619)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-HWH-05',
        sectionName: 'DGR - ASN',
        corridor: 'Asansol - Dhanbad Heavy Coal Link',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12321 Mumbai Mail routed smoothly',
        supervisor: 'ADEN/Track/DGR (IR-513)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-HWH-06',
        sectionName: 'ASN - DHN',
        corridor: 'Bandel - Katwa Loop Branch',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12833 Ahmedabad Express routed smoothly',
        supervisor: 'AXEN/P-Way/BDC (IR-344)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-HWH-07',
        sectionName: 'BDC - KWAE',
        corridor: 'Sheoraphuli - Tarakeswar Feeder',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #13005 Amritsar Mail',
        supervisor: 'SSE/P-Way/DHN (IR-822)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-HWH-08',
        sectionName: 'BWN - RPH',
        corridor: 'Khana - Rampurhat Loop Chord',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #12339 Coalfield Express (+16m delay predicted)',
        supervisor: 'SSE/Bridge/RPH (IR-918)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-HWH-09',
        sectionName: 'STN - ASN',
        corridor: 'Sitarampur Coal Haul Link',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12303 Poorva Express routed smoothly',
        supervisor: 'SSE/TRD/BWN (IR-402)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-HWH-10',
        sectionName: 'HWH - SHE',
        corridor: 'Rishra - Serampore Commuter Track',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #22305 Vande Bharat NJP routed smoothly',
        supervisor: 'Sr.DSTE/HWH (IR-108)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-HWH-101',
        blockCode: 'BLK-HWH-101',
        division: 'HWH',
        sectionName: 'HWH - BDC (MP 35.0 - 48.0)',
        fromStationCode: 'HWH',
        toStationCode: 'BDC',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12301 Kolkata Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/HWH (IR-441)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-HWH-102',
        blockCode: 'BLK-HWH-102',
        division: 'HWH',
        sectionName: 'HWH - DKAE (MP 47.0 - 60.0)',
        fromStationCode: 'BDC',
        toStationCode: 'DKAE',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 22301 Howrah Vande Bharat.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/Chord/BWN (IR-209)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-HWH-103',
        blockCode: 'BLK-HWH-103',
        division: 'HWH',
        sectionName: 'DKAE - BWN (MP 59.0 - 72.0)',
        fromStationCode: 'DKAE',
        toStationCode: 'BWN',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12019 Shatabdi Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/TRD/DKAE (IR-781)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-HWH-104',
        blockCode: 'BLK-HWH-104',
        division: 'HWH',
        sectionName: 'BWN - DGR (MP 71.0 - 84.0)',
        fromStationCode: 'BWN',
        toStationCode: 'DGR',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12313 Sealdah Rajdhani.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AEE/Sig/ASN (IR-619)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-HWH-105',
        blockCode: 'BLK-HWH-105',
        division: 'HWH',
        sectionName: 'DGR - ASN (MP 83.0 - 96.0)',
        fromStationCode: 'DGR',
        toStationCode: 'ASN',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12321 Mumbai Mail.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/Track/DGR (IR-513)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-HWH-106',
        blockCode: 'BLK-HWH-106',
        division: 'HWH',
        sectionName: 'ASN - DHN (MP 95.0 - 108.0)',
        fromStationCode: 'ASN',
        toStationCode: 'DHN',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12833 Ahmedabad Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/P-Way/BDC (IR-344)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-HWH-107',
        blockCode: 'BLK-HWH-107',
        division: 'HWH',
        sectionName: 'BDC - KWAE (MP 107.0 - 120.0)',
        fromStationCode: 'DHN',
        toStationCode: 'KWAE',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 13005 Amritsar Mail.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/P-Way/DHN (IR-822)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-HWH-108',
        blockCode: 'BLK-HWH-108',
        division: 'HWH',
        sectionName: 'BWN - RPH (MP 119.0 - 132.0)',
        fromStationCode: 'KWAE',
        toStationCode: 'RPH',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12339 Coalfield Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/Bridge/RPH (IR-918)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-HWH-01', severity: 'CRITICAL', trainNumber: '12301', trainName: 'Kolkata Rajdhani',
        blockId: 'SCH-HWH-01', location: 'HWH - BDC Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #12301 Kolkata Rajdhani. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-HWH-02', severity: 'WARNING', trainNumber: '22301', trainName: 'Howrah Vande Bharat',
        blockId: 'SCH-HWH-02', location: 'HWH - DKAE Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #22301 Howrah Vande Bharat. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-HWH-03', severity: 'WARNING', trainNumber: '12019', trainName: 'Shatabdi Express',
        blockId: 'SCH-HWH-03', location: 'DKAE - BWN Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12019 Shatabdi Express. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-HWH-04', severity: 'MODERATE', trainNumber: '12313', trainName: 'Sealdah Rajdhani',
        blockId: 'SCH-HWH-04', location: 'BWN - DGR Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12313 Sealdah Rajdhani. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-HWH-01', type: 'ALERT', title: 'Corridor Advisory: HWH - BDC', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for HWH - BDC. Coordinated with COA.', section: 'HWH - BDC', trainNumber: '12301', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-HWH-02', type: 'WARNING', title: 'Corridor Advisory: HWH - DKAE', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for HWH - DKAE. Coordinated with COA.', section: 'HWH - DKAE', trainNumber: '22301', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-HWH-03', type: 'WARNING', title: 'Corridor Advisory: DKAE - BWN', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for DKAE - BWN. Coordinated with COA.', section: 'DKAE - BWN', trainNumber: '12019', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-HWH-04', type: 'AI_EVENT', title: 'Corridor Advisory: BWN - DGR', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for BWN - DGR. Coordinated with COA.', section: 'BWN - DGR', trainNumber: '12313', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-HWH-05', type: 'APPROVED', title: 'Corridor Advisory: DGR - ASN', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for DGR - ASN. Coordinated with COA.', section: 'DGR - ASN', trainNumber: '12321', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-HWH-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Howrah Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/HWH (IR-441)', section: 'HWH - BDC' },
      { id: 'LOG-HWH-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Howrah Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/Chord/BWN (IR-209)', section: 'HWH - DKAE' },
      { id: 'LOG-HWH-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Howrah Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/TRD/DKAE (IR-781)', section: 'DKAE - BWN' }
    ]
  },
  MAS: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-MAS-01',
        sectionName: 'MAS - PER',
        corridor: 'Chennai Central - Arakkonam Quadruple',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #20607 Vande Bharat Mysuru routed smoothly',
        supervisor: 'SSE/P-Way/AJJ (IR-552)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-MAS-02',
        sectionName: 'PER - TRL',
        corridor: 'Arakkonam - Katpadi Fast Trunk',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #12622 Tamil Nadu Express (+16m delay predicted)',
        supervisor: 'Sr.DEN/West/MAS (IR-103)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-MAS-03',
        sectionName: 'TRL - AJJ',
        corridor: 'Katpadi - Jolarpettai High-Speed Section',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12007 Shatabdi Express routed smoothly',
        supervisor: 'AEE/OHE/KPD (IR-773)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-MAS-04',
        sectionName: 'AJJ - KPD',
        corridor: 'Chennai Beach - Tambaram Suburban',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12625 Kerala Express',
        supervisor: 'SSE/Sig/TRL (IR-481)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-MAS-05',
        sectionName: 'KPD - JTJ',
        corridor: 'Tambaram - Chengalpattu Chord',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12675 Kovai Express routed smoothly',
        supervisor: 'ADEN/Track/JTJ (IR-390)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-MAS-06',
        sectionName: 'MSB - TBM',
        corridor: 'Chennai - Gummidipundi North Line',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12615 Grand Trunk Express routed smoothly',
        supervisor: 'AXEN/P-Way/TBM (IR-619)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-MAS-07',
        sectionName: 'TBM - CGL',
        corridor: 'Arakkonam - Renigunta Chord Line',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #20643 Coimbatore Vande Bharat',
        supervisor: 'SSE/Bridge/PER (IR-811)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-MAS-08',
        sectionName: 'MAS - GPD',
        corridor: 'Tiruvallur Commuter Rapid Track',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #12601 Mangaluru Mail (+16m delay predicted)',
        supervisor: 'SSE/TRD/MAS (IR-230)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-MAS-09',
        sectionName: 'AJJ - RU',
        corridor: 'Perambur Loco Feeder Link',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12637 Pandian Express routed smoothly',
        supervisor: 'SSE/P-Way/CGL (IR-905)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-MAS-10',
        sectionName: 'KPD - WJR',
        corridor: 'Walajah Road Fast Cross-over',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12842 Coromandel Express routed smoothly',
        supervisor: 'Sr.DSTE/MAS (IR-117)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-MAS-101',
        blockCode: 'BLK-MAS-101',
        division: 'MAS',
        sectionName: 'MAS - PER (MP 35.0 - 48.0)',
        fromStationCode: 'MAS',
        toStationCode: 'PER',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 20607 Vande Bharat Mysuru.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/AJJ (IR-552)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-MAS-102',
        blockCode: 'BLK-MAS-102',
        division: 'MAS',
        sectionName: 'PER - TRL (MP 47.0 - 60.0)',
        fromStationCode: 'PER',
        toStationCode: 'TRL',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12622 Tamil Nadu Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/West/MAS (IR-103)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-MAS-103',
        blockCode: 'BLK-MAS-103',
        division: 'MAS',
        sectionName: 'TRL - AJJ (MP 59.0 - 72.0)',
        fromStationCode: 'TRL',
        toStationCode: 'AJJ',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12007 Shatabdi Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AEE/OHE/KPD (IR-773)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-MAS-104',
        blockCode: 'BLK-MAS-104',
        division: 'MAS',
        sectionName: 'AJJ - KPD (MP 71.0 - 84.0)',
        fromStationCode: 'AJJ',
        toStationCode: 'KPD',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12625 Kerala Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/TRL (IR-481)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-MAS-105',
        blockCode: 'BLK-MAS-105',
        division: 'MAS',
        sectionName: 'KPD - JTJ (MP 83.0 - 96.0)',
        fromStationCode: 'KPD',
        toStationCode: 'JTJ',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12675 Kovai Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/Track/JTJ (IR-390)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-MAS-106',
        blockCode: 'BLK-MAS-106',
        division: 'MAS',
        sectionName: 'MSB - TBM (MP 95.0 - 108.0)',
        fromStationCode: 'JTJ',
        toStationCode: 'MSB',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12615 Grand Trunk Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/P-Way/TBM (IR-619)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-MAS-107',
        blockCode: 'BLK-MAS-107',
        division: 'MAS',
        sectionName: 'TBM - CGL (MP 107.0 - 120.0)',
        fromStationCode: 'MSB',
        toStationCode: 'TBM',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 20643 Coimbatore Vande Bharat.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/Bridge/PER (IR-811)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-MAS-108',
        blockCode: 'BLK-MAS-108',
        division: 'MAS',
        sectionName: 'MAS - GPD (MP 119.0 - 132.0)',
        fromStationCode: 'TBM',
        toStationCode: 'CGL',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12601 Mangaluru Mail.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/TRD/MAS (IR-230)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-MAS-01', severity: 'CRITICAL', trainNumber: '20607', trainName: 'Vande Bharat Mysuru',
        blockId: 'SCH-MAS-01', location: 'MAS - PER Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #20607 Vande Bharat Mysuru. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-MAS-02', severity: 'WARNING', trainNumber: '12622', trainName: 'Tamil Nadu Express',
        blockId: 'SCH-MAS-02', location: 'PER - TRL Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #12622 Tamil Nadu Express. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-MAS-03', severity: 'WARNING', trainNumber: '12007', trainName: 'Shatabdi Express',
        blockId: 'SCH-MAS-03', location: 'TRL - AJJ Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12007 Shatabdi Express. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-MAS-04', severity: 'MODERATE', trainNumber: '12625', trainName: 'Kerala Express',
        blockId: 'SCH-MAS-04', location: 'AJJ - KPD Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12625 Kerala Express. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-MAS-01', type: 'ALERT', title: 'Corridor Advisory: MAS - PER', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for MAS - PER. Coordinated with COA.', section: 'MAS - PER', trainNumber: '20607', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-MAS-02', type: 'WARNING', title: 'Corridor Advisory: PER - TRL', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for PER - TRL. Coordinated with COA.', section: 'PER - TRL', trainNumber: '12622', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-MAS-03', type: 'WARNING', title: 'Corridor Advisory: TRL - AJJ', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for TRL - AJJ. Coordinated with COA.', section: 'TRL - AJJ', trainNumber: '12007', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-MAS-04', type: 'AI_EVENT', title: 'Corridor Advisory: AJJ - KPD', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for AJJ - KPD. Coordinated with COA.', section: 'AJJ - KPD', trainNumber: '12625', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-MAS-05', type: 'APPROVED', title: 'Corridor Advisory: KPD - JTJ', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for KPD - JTJ. Coordinated with COA.', section: 'KPD - JTJ', trainNumber: '12675', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-MAS-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Chennai Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/AJJ (IR-552)', section: 'MAS - PER' },
      { id: 'LOG-MAS-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Chennai Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/West/MAS (IR-103)', section: 'PER - TRL' },
      { id: 'LOG-MAS-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Chennai Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/OHE/KPD (IR-773)', section: 'TRL - AJJ' }
    ]
  },
  UMB: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-UMB-01',
        sectionName: 'UMB - RPJ',
        corridor: 'Ambala Cantt - Ludhiana Trunk',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12011 Kalka Shatabdi routed smoothly',
        supervisor: 'SSE/P-Way/UMB (IR-631)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-UMB-02',
        sectionName: 'RPJ - KNN',
        corridor: 'Ambala Cantt - Chandigarh High Speed',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #22447 Vande Bharat Amb Andaura (+16m delay predicted)',
        supervisor: 'Sr.DEN/North/UMB (IR-119)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-UMB-03',
        sectionName: 'KNN - LDH',
        corridor: 'Chandigarh - Kalka Foothills Link',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12497 Shane Punjab routed smoothly',
        supervisor: 'AEE/TRD/CDG (IR-409)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-UMB-04',
        sectionName: 'UMB - CDG',
        corridor: 'Ambala - Saharanpur Main Line',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12925 Paschim Express',
        supervisor: 'SSE/Sig/LDH (IR-820)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-UMB-05',
        sectionName: 'CDG - KLK',
        corridor: 'Ludhiana - Jalandhar Section',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12046 Chandigarh Shatabdi routed smoothly',
        supervisor: 'ADEN/Track/SRE (IR-331)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-UMB-06',
        sectionName: 'UMB - SRE',
        corridor: 'Rajpura - Bhatinda Feeder Trunk',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12460 Amritsar Intercity routed smoothly',
        supervisor: 'AXEN/P-Way/RPJ (IR-504)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-UMB-07',
        sectionName: 'LDH - JUC',
        corridor: 'Sirhind - Morinda Chord',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #14631 Dehradun Express',
        supervisor: 'SSE/C&W/KLK (IR-712)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-UMB-08',
        sectionName: 'RPJ - PTA',
        corridor: 'Khanna Grain Freight Corridor',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #12413 Pooja Express (+16m delay predicted)',
        supervisor: 'SSE/TRD/RPJ (IR-281)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-UMB-09',
        sectionName: 'SIR - MRND',
        corridor: 'Ambala Cantt Bypass Chord',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12238 Begampura Express routed smoothly',
        supervisor: 'SSE/Bridge/KNN (IR-943)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-UMB-10',
        sectionName: 'UMB - DAE',
        corridor: 'Dhuri - Jakhal Strategic Line',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12029 Swarna Shatabdi routed smoothly',
        supervisor: 'Sr.DSO/UMB (IR-105)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-UMB-101',
        blockCode: 'BLK-UMB-101',
        division: 'UMB',
        sectionName: 'UMB - RPJ (MP 35.0 - 48.0)',
        fromStationCode: 'UMB',
        toStationCode: 'RPJ',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12011 Kalka Shatabdi.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/UMB (IR-631)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-UMB-102',
        blockCode: 'BLK-UMB-102',
        division: 'UMB',
        sectionName: 'RPJ - KNN (MP 47.0 - 60.0)',
        fromStationCode: 'RPJ',
        toStationCode: 'KNN',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 22447 Vande Bharat Amb Andaura.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/North/UMB (IR-119)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-UMB-103',
        blockCode: 'BLK-UMB-103',
        division: 'UMB',
        sectionName: 'KNN - LDH (MP 59.0 - 72.0)',
        fromStationCode: 'KNN',
        toStationCode: 'LDH',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12497 Shane Punjab.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AEE/TRD/CDG (IR-409)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-UMB-104',
        blockCode: 'BLK-UMB-104',
        division: 'UMB',
        sectionName: 'UMB - CDG (MP 71.0 - 84.0)',
        fromStationCode: 'LDH',
        toStationCode: 'CDG',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12925 Paschim Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/LDH (IR-820)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-UMB-105',
        blockCode: 'BLK-UMB-105',
        division: 'UMB',
        sectionName: 'CDG - KLK (MP 83.0 - 96.0)',
        fromStationCode: 'CDG',
        toStationCode: 'KLK',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12046 Chandigarh Shatabdi.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/Track/SRE (IR-331)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-UMB-106',
        blockCode: 'BLK-UMB-106',
        division: 'UMB',
        sectionName: 'UMB - SRE (MP 95.0 - 108.0)',
        fromStationCode: 'KLK',
        toStationCode: 'SRE',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12460 Amritsar Intercity.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/P-Way/RPJ (IR-504)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-UMB-107',
        blockCode: 'BLK-UMB-107',
        division: 'UMB',
        sectionName: 'LDH - JUC (MP 107.0 - 120.0)',
        fromStationCode: 'SRE',
        toStationCode: 'JUC',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 14631 Dehradun Express.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/C&W/KLK (IR-712)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-UMB-108',
        blockCode: 'BLK-UMB-108',
        division: 'UMB',
        sectionName: 'RPJ - PTA (MP 119.0 - 132.0)',
        fromStationCode: 'JUC',
        toStationCode: 'PTA',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12413 Pooja Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/TRD/RPJ (IR-281)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-UMB-01', severity: 'CRITICAL', trainNumber: '12011', trainName: 'Kalka Shatabdi',
        blockId: 'SCH-UMB-01', location: 'UMB - RPJ Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #12011 Kalka Shatabdi. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-UMB-02', severity: 'WARNING', trainNumber: '22447', trainName: 'Vande Bharat Amb Andaura',
        blockId: 'SCH-UMB-02', location: 'RPJ - KNN Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #22447 Vande Bharat Amb Andaura. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-UMB-03', severity: 'WARNING', trainNumber: '12497', trainName: 'Shane Punjab',
        blockId: 'SCH-UMB-03', location: 'KNN - LDH Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12497 Shane Punjab. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-UMB-04', severity: 'MODERATE', trainNumber: '12925', trainName: 'Paschim Express',
        blockId: 'SCH-UMB-04', location: 'UMB - CDG Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12925 Paschim Express. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-UMB-01', type: 'ALERT', title: 'Corridor Advisory: UMB - RPJ', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for UMB - RPJ. Coordinated with COA.', section: 'UMB - RPJ', trainNumber: '12011', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-UMB-02', type: 'WARNING', title: 'Corridor Advisory: RPJ - KNN', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for RPJ - KNN. Coordinated with COA.', section: 'RPJ - KNN', trainNumber: '22447', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-UMB-03', type: 'WARNING', title: 'Corridor Advisory: KNN - LDH', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for KNN - LDH. Coordinated with COA.', section: 'KNN - LDH', trainNumber: '12497', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-UMB-04', type: 'AI_EVENT', title: 'Corridor Advisory: UMB - CDG', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for UMB - CDG. Coordinated with COA.', section: 'UMB - CDG', trainNumber: '12925', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-UMB-05', type: 'APPROVED', title: 'Corridor Advisory: CDG - KLK', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for CDG - KLK. Coordinated with COA.', section: 'CDG - KLK', trainNumber: '12046', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-UMB-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Ambala Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/UMB (IR-631)', section: 'UMB - RPJ' },
      { id: 'LOG-UMB-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Ambala Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/North/UMB (IR-119)', section: 'RPJ - KNN' },
      { id: 'LOG-UMB-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Ambala Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/TRD/CDG (IR-409)', section: 'KNN - LDH' }
    ]
  },
  LKO: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-LKO-01',
        sectionName: 'LKO - ON',
        corridor: 'Lucknow - Kanpur Fast Link',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #22425 Vande Bharat Ayodhya routed smoothly',
        supervisor: 'SSE/P-Way/LKO (IR-701)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-LKO-02',
        sectionName: 'ON - CNB',
        corridor: 'Lucknow - Ayodhya Dham Trunk',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #12004 Lucknow Shatabdi (+16m delay predicted)',
        supervisor: 'Sr.DEN/Central/LKO (IR-122)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-LKO-03',
        sectionName: 'LKO - BBK',
        corridor: 'Ayodhya - Varanasi Heritage Line',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #14258 Kashi Vishwanath routed smoothly',
        supervisor: 'AEE/OHE/AY (IR-519)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-LKO-04',
        sectionName: 'BBK - AY',
        corridor: 'Lucknow - Rae Bareli Chord',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12226 Kaifiyat Express',
        supervisor: 'SSE/Sig/CNB (IR-391)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-LKO-05',
        sectionName: 'AY - BSB',
        corridor: 'Rae Bareli - Pratapgarh Main',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #14207 Padmavat Express routed smoothly',
        supervisor: 'ADEN/Track/RBL (IR-482)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-LKO-06',
        sectionName: 'LKO - RBL',
        corridor: 'Lucknow - Barabanki Suburban 4th Line',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12533 Pushpak Express routed smoothly',
        supervisor: 'AXEN/P-Way/BBK (IR-660)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-LKO-07',
        sectionName: 'RBL - PBH',
        corridor: 'Varanasi - Sultanpur Fast Link',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #12420 Gomti Express',
        supervisor: 'SSE/TRD/ON (IR-312)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-LKO-08',
        sectionName: 'PBH - BSB',
        corridor: 'Unnao - Balamau Rural Branch',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #15008 Krishak Express (+16m delay predicted)',
        supervisor: 'SSE/Bridge/BSB (IR-845)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-LKO-09',
        sectionName: 'LKO - MKG',
        corridor: 'Alambagh Yard Cross-over',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #14236 Bareilly Express routed smoothly',
        supervisor: 'SSE/C&W/LKO (IR-774)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-LKO-10',
        sectionName: 'LKO - SLN',
        corridor: 'Manak Nagar Interlock Corridor',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #22436 Vande Bharat Varanasi routed smoothly',
        supervisor: 'Sr.DSTE/LKO (IR-116)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-LKO-101',
        blockCode: 'BLK-LKO-101',
        division: 'LKO',
        sectionName: 'LKO - ON (MP 35.0 - 48.0)',
        fromStationCode: 'LKO',
        toStationCode: 'ON',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 22425 Vande Bharat Ayodhya.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/LKO (IR-701)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-LKO-102',
        blockCode: 'BLK-LKO-102',
        division: 'LKO',
        sectionName: 'ON - CNB (MP 47.0 - 60.0)',
        fromStationCode: 'ON',
        toStationCode: 'CNB',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12004 Lucknow Shatabdi.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/Central/LKO (IR-122)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-LKO-103',
        blockCode: 'BLK-LKO-103',
        division: 'LKO',
        sectionName: 'LKO - BBK (MP 59.0 - 72.0)',
        fromStationCode: 'CNB',
        toStationCode: 'BBK',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 14258 Kashi Vishwanath.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AEE/OHE/AY (IR-519)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-LKO-104',
        blockCode: 'BLK-LKO-104',
        division: 'LKO',
        sectionName: 'BBK - AY (MP 71.0 - 84.0)',
        fromStationCode: 'BBK',
        toStationCode: 'AY',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12226 Kaifiyat Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/CNB (IR-391)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-LKO-105',
        blockCode: 'BLK-LKO-105',
        division: 'LKO',
        sectionName: 'AY - BSB (MP 83.0 - 96.0)',
        fromStationCode: 'AY',
        toStationCode: 'BSB',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 14207 Padmavat Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/Track/RBL (IR-482)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-LKO-106',
        blockCode: 'BLK-LKO-106',
        division: 'LKO',
        sectionName: 'LKO - RBL (MP 95.0 - 108.0)',
        fromStationCode: 'BSB',
        toStationCode: 'RBL',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12533 Pushpak Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/P-Way/BBK (IR-660)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-LKO-107',
        blockCode: 'BLK-LKO-107',
        division: 'LKO',
        sectionName: 'RBL - PBH (MP 107.0 - 120.0)',
        fromStationCode: 'RBL',
        toStationCode: 'PBH',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12420 Gomti Express.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/TRD/ON (IR-312)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-LKO-108',
        blockCode: 'BLK-LKO-108',
        division: 'LKO',
        sectionName: 'PBH - BSB (MP 119.0 - 132.0)',
        fromStationCode: 'PBH',
        toStationCode: 'MKG',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 15008 Krishak Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/Bridge/BSB (IR-845)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-LKO-01', severity: 'CRITICAL', trainNumber: '22425', trainName: 'Vande Bharat Ayodhya',
        blockId: 'SCH-LKO-01', location: 'LKO - ON Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #22425 Vande Bharat Ayodhya. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-LKO-02', severity: 'WARNING', trainNumber: '12004', trainName: 'Lucknow Shatabdi',
        blockId: 'SCH-LKO-02', location: 'ON - CNB Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #12004 Lucknow Shatabdi. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-LKO-03', severity: 'WARNING', trainNumber: '14258', trainName: 'Kashi Vishwanath',
        blockId: 'SCH-LKO-03', location: 'LKO - BBK Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #14258 Kashi Vishwanath. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-LKO-04', severity: 'MODERATE', trainNumber: '12226', trainName: 'Kaifiyat Express',
        blockId: 'SCH-LKO-04', location: 'BBK - AY Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12226 Kaifiyat Express. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-LKO-01', type: 'ALERT', title: 'Corridor Advisory: LKO - ON', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for LKO - ON. Coordinated with COA.', section: 'LKO - ON', trainNumber: '22425', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-LKO-02', type: 'WARNING', title: 'Corridor Advisory: ON - CNB', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for ON - CNB. Coordinated with COA.', section: 'ON - CNB', trainNumber: '12004', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-LKO-03', type: 'WARNING', title: 'Corridor Advisory: LKO - BBK', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for LKO - BBK. Coordinated with COA.', section: 'LKO - BBK', trainNumber: '14258', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-LKO-04', type: 'AI_EVENT', title: 'Corridor Advisory: BBK - AY', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for BBK - AY. Coordinated with COA.', section: 'BBK - AY', trainNumber: '12226', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-LKO-05', type: 'APPROVED', title: 'Corridor Advisory: AY - BSB', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for AY - BSB. Coordinated with COA.', section: 'AY - BSB', trainNumber: '14207', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-LKO-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Lucknow Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/LKO (IR-701)', section: 'LKO - ON' },
      { id: 'LOG-LKO-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Lucknow Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/Central/LKO (IR-122)', section: 'ON - CNB' },
      { id: 'LOG-LKO-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Lucknow Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/OHE/AY (IR-519)', section: 'LKO - BBK' }
    ]
  },
  KOTA: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-KOTA-01',
        sectionName: 'KOTA - SWM',
        corridor: 'Kota - Sawai Madhopur 160 Corridor',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12952 Mumbai Rajdhani routed smoothly',
        supervisor: 'SSE/P-Way/KOTA (IR-822)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-KOTA-02',
        sectionName: 'SWM - GGC',
        corridor: 'Sawai Madhopur - Bharatpur Trunk',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #12954 August Kranti Rajdhani (+16m delay predicted)',
        supervisor: 'Sr.DEN/Trk/KOTA (IR-115)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-KOTA-03',
        sectionName: 'GGC - BTE',
        corridor: 'Kota - Ramganj Mandi High Speed Section',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12059 Kota Jan Shatabdi routed smoothly',
        supervisor: 'AEE/TRD/SWM (IR-489)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-KOTA-04',
        sectionName: 'KOTA - RMA',
        corridor: 'Ramganj Mandi - Nagda Link',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12956 Jaipur Superfast',
        supervisor: 'SSE/Sig/GGC (IR-617)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-KOTA-05',
        sectionName: 'RMA - NAD',
        corridor: 'Nagda - Ratlam Trunk Line',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12431 Trivandrum Rajdhani routed smoothly',
        supervisor: 'ADEN/P-Way/RMA (IR-350)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-KOTA-06',
        sectionName: 'NAD - RTM',
        corridor: 'Kota - Chhabra Thermal Coal Line',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12903 Golden Temple Mail routed smoothly',
        supervisor: 'AXEN/Track/BTE (IR-711)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-KOTA-07',
        sectionName: 'KOTA - DKNT',
        corridor: 'Chanderiya - Kota Cement Feeder',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #20901 Vande Bharat',
        supervisor: 'SSE/Bridge/NAD (IR-923)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-KOTA-08',
        sectionName: 'GGC - BXN',
        corridor: 'Gangapur City Fast Bypass Chord',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #19020 Dehradun Express (+16m delay predicted)',
        supervisor: 'SSE/TRD/KOTA (IR-244)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-KOTA-09',
        sectionName: 'BTE - MTJ',
        corridor: 'Bayana - Agra Semi-Fast Loop',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12926 Paschim Express routed smoothly',
        supervisor: 'SSE/C&W/RTM (IR-580)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-KOTA-10',
        sectionName: 'KOTA - CAG',
        corridor: 'Dakaniya Talav Suburban Grid',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12415 Indore Intercity routed smoothly',
        supervisor: 'Sr.DSO/Safety/KOTA (IR-109)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-KOTA-101',
        blockCode: 'BLK-KOTA-101',
        division: 'KOTA',
        sectionName: 'KOTA - SWM (MP 35.0 - 48.0)',
        fromStationCode: 'KOTA',
        toStationCode: 'SWM',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12952 Mumbai Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/KOTA (IR-822)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-KOTA-102',
        blockCode: 'BLK-KOTA-102',
        division: 'KOTA',
        sectionName: 'SWM - GGC (MP 47.0 - 60.0)',
        fromStationCode: 'SWM',
        toStationCode: 'GGC',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12954 August Kranti Rajdhani.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/Trk/KOTA (IR-115)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-KOTA-103',
        blockCode: 'BLK-KOTA-103',
        division: 'KOTA',
        sectionName: 'GGC - BTE (MP 59.0 - 72.0)',
        fromStationCode: 'GGC',
        toStationCode: 'BTE',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12059 Kota Jan Shatabdi.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AEE/TRD/SWM (IR-489)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-KOTA-104',
        blockCode: 'BLK-KOTA-104',
        division: 'KOTA',
        sectionName: 'KOTA - RMA (MP 71.0 - 84.0)',
        fromStationCode: 'BTE',
        toStationCode: 'RMA',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12956 Jaipur Superfast.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/GGC (IR-617)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-KOTA-105',
        blockCode: 'BLK-KOTA-105',
        division: 'KOTA',
        sectionName: 'RMA - NAD (MP 83.0 - 96.0)',
        fromStationCode: 'RMA',
        toStationCode: 'NAD',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12431 Trivandrum Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/P-Way/RMA (IR-350)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-KOTA-106',
        blockCode: 'BLK-KOTA-106',
        division: 'KOTA',
        sectionName: 'NAD - RTM (MP 95.0 - 108.0)',
        fromStationCode: 'NAD',
        toStationCode: 'RTM',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12903 Golden Temple Mail.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/Track/BTE (IR-711)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-KOTA-107',
        blockCode: 'BLK-KOTA-107',
        division: 'KOTA',
        sectionName: 'KOTA - DKNT (MP 107.0 - 120.0)',
        fromStationCode: 'RTM',
        toStationCode: 'DKNT',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 20901 Vande Bharat.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/Bridge/NAD (IR-923)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-KOTA-108',
        blockCode: 'BLK-KOTA-108',
        division: 'KOTA',
        sectionName: 'GGC - BXN (MP 119.0 - 132.0)',
        fromStationCode: 'DKNT',
        toStationCode: 'BXN',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 19020 Dehradun Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/TRD/KOTA (IR-244)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-KOTA-01', severity: 'CRITICAL', trainNumber: '12952', trainName: 'Mumbai Rajdhani',
        blockId: 'SCH-KOTA-01', location: 'KOTA - SWM Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #12952 Mumbai Rajdhani. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-KOTA-02', severity: 'WARNING', trainNumber: '12954', trainName: 'August Kranti Rajdhani',
        blockId: 'SCH-KOTA-02', location: 'SWM - GGC Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #12954 August Kranti Rajdhani. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-KOTA-03', severity: 'WARNING', trainNumber: '12059', trainName: 'Kota Jan Shatabdi',
        blockId: 'SCH-KOTA-03', location: 'GGC - BTE Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12059 Kota Jan Shatabdi. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-KOTA-04', severity: 'MODERATE', trainNumber: '12956', trainName: 'Jaipur Superfast',
        blockId: 'SCH-KOTA-04', location: 'KOTA - RMA Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12956 Jaipur Superfast. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-KOTA-01', type: 'ALERT', title: 'Corridor Advisory: KOTA - SWM', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for KOTA - SWM. Coordinated with COA.', section: 'KOTA - SWM', trainNumber: '12952', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-KOTA-02', type: 'WARNING', title: 'Corridor Advisory: SWM - GGC', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for SWM - GGC. Coordinated with COA.', section: 'SWM - GGC', trainNumber: '12954', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-KOTA-03', type: 'WARNING', title: 'Corridor Advisory: GGC - BTE', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for GGC - BTE. Coordinated with COA.', section: 'GGC - BTE', trainNumber: '12059', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-KOTA-04', type: 'AI_EVENT', title: 'Corridor Advisory: KOTA - RMA', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for KOTA - RMA. Coordinated with COA.', section: 'KOTA - RMA', trainNumber: '12956', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-KOTA-05', type: 'APPROVED', title: 'Corridor Advisory: RMA - NAD', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for RMA - NAD. Coordinated with COA.', section: 'RMA - NAD', trainNumber: '12431', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-KOTA-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Kota Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/KOTA (IR-822)', section: 'KOTA - SWM' },
      { id: 'LOG-KOTA-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Kota Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/Trk/KOTA (IR-115)', section: 'SWM - GGC' },
      { id: 'LOG-KOTA-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Kota Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/TRD/SWM (IR-489)', section: 'GGC - BTE' }
    ]
  },
  BSP: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-BSP-01',
        sectionName: 'BSP - BYT',
        corridor: 'Bilaspur - Raipur Heavy Haul Coal Trunk',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #20825 Vande Bharat Bilaspur-Nagpur routed smoothly',
        supervisor: 'SSE/P-Way/BSP (IR-911)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-BSP-02',
        sectionName: 'BYT - R',
        corridor: 'Raipur - Durg Quadruple Section',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #12824 Chhattisgarh Sampark Kranti (+16m delay predicted)',
        supervisor: 'Sr.DEN/Coal/BSP (IR-107)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-BSP-03',
        sectionName: 'R - DURG',
        corridor: 'Bilaspur - Champa 4th Line',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12859 Gitanjali Express routed smoothly',
        supervisor: 'AEE/TRD/R (IR-455)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-BSP-04',
        sectionName: 'BSP - CPH',
        corridor: 'Champa - Raigarh Energy Corridor',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #12833 Ahmedabad Howrah Express',
        supervisor: 'SSE/Sig/DURG (IR-729)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-BSP-05',
        sectionName: 'CPH - RIG',
        corridor: 'Raigarh - Jharsuguda Mining Feeder',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12441 Bilaspur Rajdhani routed smoothly',
        supervisor: 'ADEN/Track/RIG (IR-381)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-BSP-06',
        sectionName: 'RIG - JSG',
        corridor: 'Korba - Champa Thermal Link',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #18237 Chhattisgarh Express routed smoothly',
        supervisor: 'AXEN/P-Way/CPH (IR-612)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-BSP-07',
        sectionName: 'CPH - KRBA',
        corridor: 'Anuppur - Bilaspur Hill Section',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #12851 Bilaspur Chennai Express',
        supervisor: 'SSE/Heavy-Haul/KRBA (IR-834)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-BSP-08',
        sectionName: 'BSP - APR',
        corridor: 'Bhatapara Cement Transit Route',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #18234 Narmada Express (+16m delay predicted)',
        supervisor: 'SSE/Bridge/BYT (IR-290)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-BSP-09',
        sectionName: 'R - BIA',
        corridor: 'Bhilai Steel Plant Dedicated Rail Net',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #12809 Mumbai Mail routed smoothly',
        supervisor: 'SSE/TRD/JSG (IR-503)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-BSP-10',
        sectionName: 'R - MNDH',
        corridor: 'Mandir Hasaud Freight Chord',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12151 Samarsata Express routed smoothly',
        supervisor: 'Sr.DSTE/BSP (IR-114)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-BSP-101',
        blockCode: 'BLK-BSP-101',
        division: 'BSP',
        sectionName: 'BSP - BYT (MP 35.0 - 48.0)',
        fromStationCode: 'BSP',
        toStationCode: 'BYT',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 20825 Vande Bharat Bilaspur-Nagpur.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/BSP (IR-911)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-BSP-102',
        blockCode: 'BLK-BSP-102',
        division: 'BSP',
        sectionName: 'BYT - R (MP 47.0 - 60.0)',
        fromStationCode: 'BYT',
        toStationCode: 'R',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12824 Chhattisgarh Sampark Kranti.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/Coal/BSP (IR-107)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-BSP-103',
        blockCode: 'BLK-BSP-103',
        division: 'BSP',
        sectionName: 'R - DURG (MP 59.0 - 72.0)',
        fromStationCode: 'R',
        toStationCode: 'DURG',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12859 Gitanjali Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AEE/TRD/R (IR-455)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-BSP-104',
        blockCode: 'BLK-BSP-104',
        division: 'BSP',
        sectionName: 'BSP - CPH (MP 71.0 - 84.0)',
        fromStationCode: 'DURG',
        toStationCode: 'CPH',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12833 Ahmedabad Howrah Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/DURG (IR-729)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-BSP-105',
        blockCode: 'BLK-BSP-105',
        division: 'BSP',
        sectionName: 'CPH - RIG (MP 83.0 - 96.0)',
        fromStationCode: 'CPH',
        toStationCode: 'RIG',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12441 Bilaspur Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/Track/RIG (IR-381)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-BSP-106',
        blockCode: 'BLK-BSP-106',
        division: 'BSP',
        sectionName: 'RIG - JSG (MP 95.0 - 108.0)',
        fromStationCode: 'RIG',
        toStationCode: 'JSG',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 18237 Chhattisgarh Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/P-Way/CPH (IR-612)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-BSP-107',
        blockCode: 'BLK-BSP-107',
        division: 'BSP',
        sectionName: 'CPH - KRBA (MP 107.0 - 120.0)',
        fromStationCode: 'JSG',
        toStationCode: 'KRBA',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12851 Bilaspur Chennai Express.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/Heavy-Haul/KRBA (IR-834)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-BSP-108',
        blockCode: 'BLK-BSP-108',
        division: 'BSP',
        sectionName: 'BSP - APR (MP 119.0 - 132.0)',
        fromStationCode: 'KRBA',
        toStationCode: 'APR',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 18234 Narmada Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/Bridge/BYT (IR-290)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-BSP-01', severity: 'CRITICAL', trainNumber: '20825', trainName: 'Vande Bharat Bilaspur-Nagpur',
        blockId: 'SCH-BSP-01', location: 'BSP - BYT Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #20825 Vande Bharat Bilaspur-Nagpur. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-BSP-02', severity: 'WARNING', trainNumber: '12824', trainName: 'Chhattisgarh Sampark Kranti',
        blockId: 'SCH-BSP-02', location: 'BYT - R Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #12824 Chhattisgarh Sampark Kranti. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-BSP-03', severity: 'WARNING', trainNumber: '12859', trainName: 'Gitanjali Express',
        blockId: 'SCH-BSP-03', location: 'R - DURG Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12859 Gitanjali Express. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-BSP-04', severity: 'MODERATE', trainNumber: '12833', trainName: 'Ahmedabad Howrah Express',
        blockId: 'SCH-BSP-04', location: 'BSP - CPH Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #12833 Ahmedabad Howrah Express. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-BSP-01', type: 'ALERT', title: 'Corridor Advisory: BSP - BYT', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for BSP - BYT. Coordinated with COA.', section: 'BSP - BYT', trainNumber: '20825', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-BSP-02', type: 'WARNING', title: 'Corridor Advisory: BYT - R', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for BYT - R. Coordinated with COA.', section: 'BYT - R', trainNumber: '12824', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-BSP-03', type: 'WARNING', title: 'Corridor Advisory: R - DURG', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for R - DURG. Coordinated with COA.', section: 'R - DURG', trainNumber: '12859', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-BSP-04', type: 'AI_EVENT', title: 'Corridor Advisory: BSP - CPH', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for BSP - CPH. Coordinated with COA.', section: 'BSP - CPH', trainNumber: '12833', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-BSP-05', type: 'APPROVED', title: 'Corridor Advisory: CPH - RIG', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for CPH - RIG. Coordinated with COA.', section: 'CPH - RIG', trainNumber: '12441', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-BSP-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Bilaspur Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/BSP (IR-911)', section: 'BSP - BYT' },
      { id: 'LOG-BSP-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Bilaspur Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/Coal/BSP (IR-107)', section: 'BYT - R' },
      { id: 'LOG-BSP-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Bilaspur Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/TRD/R (IR-455)', section: 'R - DURG' }
    ]
  },
  SDAH: {
    heatmapWeights: { NIGHT_EARLY: 1.0, MORNING_RUSH: 1.05, DAY_PEAK: 1.1, AFTERNOON: 0.95, EVENING_PEAK: 1.15, NIGHT_LATE: 1.05 },
    scheduleCards: [
      {
        id: 'SCH-SDAH-01',
        sectionName: 'SDAH - DDJ',
        corridor: 'Sealdah - Dum Dum Quadruple Suburban',
        timeSlot: '08:30 - 10:30 IST',
        trackId: 'UP Main Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #12313 Sealdah Rajdhani routed smoothly',
        supervisor: 'SSE/P-Way/SDAH (IR-871)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 88
      },
      {
        id: 'SCH-SDAH-02',
        sectionName: 'DDJ - BP',
        corridor: 'Dum Dum - Barrackpore Fast Commuter',
        timeSlot: '11:15 - 13:45 IST',
        trackId: 'DN Main Line',
        status: 'Conflict',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Clash with #22301 Vande Bharat Jalpaiguri (+16m delay predicted)',
        supervisor: 'Sr.DEN/Suburban/SDAH (IR-101)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 91
      },
      {
        id: 'SCH-SDAH-03',
        sectionName: 'BP - NH',
        corridor: 'Barrackpore - Naihati Industrial Line',
        timeSlot: '13:00 - 15:00 IST',
        trackId: '3rd Line Chord',
        status: 'Approved',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Safe window: #12377 Padatik Express routed smoothly',
        supervisor: 'AEE/TRD/NH (IR-462)',
        headwayMargin: '20 mins safe headway',
        priorityScore: 94
      },
      {
        id: 'SCH-SDAH-04',
        sectionName: 'NH - RHA',
        corridor: 'Naihati - Ranaghat Suburban Main',
        timeSlot: '15:30 - 17:30 IST',
        trackId: 'Loop Line 2',
        status: 'Pending',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Reviewing clearance window against #13185 Ganga Sagar Express',
        supervisor: 'SSE/Sig/DDJ (IR-733)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 97
      },
      {
        id: 'SCH-SDAH-05',
        sectionName: 'RHA - KNJ',
        corridor: 'Ranaghat - Krishnanagar Chord',
        timeSlot: '18:00 - 20:00 IST',
        trackId: 'UP Through Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #12343 Darjeeling Mail routed smoothly',
        supervisor: 'ADEN/Track/RHA (IR-394)',
        headwayMargin: '22 mins safe headway',
        priorityScore: 89
      },
      {
        id: 'SCH-SDAH-06',
        sectionName: 'SDAH - SPR',
        corridor: 'Sealdah - Sonarpur South Section',
        timeSlot: '21:30 - 23:30 IST',
        trackId: 'DN Through Line',
        status: 'Approved',
        workCategory: 'Track Maintenance & Tamping',
        affectedTrain: 'Safe window: #13149 Kanchan Kanya Express routed smoothly',
        supervisor: 'AXEN/P-Way/BP (IR-621)',
        headwayMargin: '23 mins safe headway',
        priorityScore: 92
      },
      {
        id: 'SCH-SDAH-07',
        sectionName: 'SPR - CAN',
        corridor: 'Sonarpur - Canning Delta Line',
        timeSlot: '01:00 - 04:00 IST',
        trackId: 'Line 4',
        status: 'Pending',
        workCategory: 'Overhead Catenary (OHE)',
        affectedTrain: 'Reviewing clearance window against #13103 Bhagirathi Express',
        supervisor: 'SSE/Bridge/SPR (IR-880)',
        headwayMargin: '12 mins safe headway buffer',
        priorityScore: 95
      },
      {
        id: 'SCH-SDAH-08',
        sectionName: 'SPR - DH',
        corridor: 'Sonarpur - Diamond Harbour Trunk',
        timeSlot: '04:30 - 06:30 IST',
        trackId: 'Loop Line',
        status: 'Conflict',
        workCategory: 'Signal & Telecom (S&T)',
        affectedTrain: 'Clash with #12373 Intercity Express (+16m delay predicted)',
        supervisor: 'SSE/TRD/SDAH (IR-215)',
        headwayMargin: 'Buffer compressed to 3 mins',
        priorityScore: 98
      },
      {
        id: 'SCH-SDAH-09',
        sectionName: 'DDJ - BT',
        corridor: 'Barasat - Bongaon Border Transit',
        timeSlot: '07:00 - 09:00 IST',
        trackId: 'UP Line',
        status: 'Approved',
        workCategory: 'Bridge & Turnout Renewal',
        affectedTrain: 'Safe window: #13175 Sealdah Silchar Express routed smoothly',
        supervisor: 'SSE/C&W/SDAH (IR-571)',
        headwayMargin: '18 mins safe headway',
        priorityScore: 90
      },
      {
        id: 'SCH-SDAH-10',
        sectionName: 'NH - BNDL',
        corridor: 'Dum Dum - Airport Rapid Transit Link',
        timeSlot: '10:00 - 12:00 IST',
        trackId: 'DN Line',
        status: 'Approved',
        workCategory: 'Ultrasonic Flaw Detection',
        affectedTrain: 'Safe window: #22305 Vande Bharat Patna routed smoothly',
        supervisor: 'Sr.DSTE/SDAH (IR-118)',
        headwayMargin: '19 mins safe headway',
        priorityScore: 93
      }
    ],
    maintenanceBlocks: [
      {
        id: 'BLK-SDAH-101',
        blockCode: 'BLK-SDAH-101',
        division: 'SDAH',
        sectionName: 'SDAH - DDJ (MP 35.0 - 48.0)',
        fromStationCode: 'SDAH',
        toStationCode: 'DDJ',
        startKm: 35, endKm: 48, trackId: 'UP Main Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 86, startTime: '08:30', endTime: '10:30', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12313 Sealdah Rajdhani.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'SSE/P-Way/SDAH (IR-871)', equipmentAssigned: 'CSM 09-32 Tamping Machine'
      },
      {
        id: 'BLK-SDAH-102',
        blockCode: 'BLK-SDAH-102',
        division: 'SDAH',
        sectionName: 'DDJ - BP (MP 47.0 - 60.0)',
        fromStationCode: 'DDJ',
        toStationCode: 'BP',
        startKm: 47, endKm: 60, trackId: 'DN Main Line', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 90, startTime: '11:15', endTime: '13:45', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 22301 Vande Bharat Jalpaiguri.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'Sr.DEN/Suburban/SDAH (IR-101)', equipmentAssigned: 'BCM Ballast Cleaner #44'
      },
      {
        id: 'BLK-SDAH-103',
        blockCode: 'BLK-SDAH-103',
        division: 'SDAH',
        sectionName: 'BP - NH (MP 59.0 - 72.0)',
        fromStationCode: 'BP',
        toStationCode: 'NH',
        startKm: 59, endKm: 72, trackId: '3rd Line Chord', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 94, startTime: '13:00', endTime: '15:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12377 Padatik Express.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'AEE/TRD/NH (IR-462)', equipmentAssigned: 'Dynamic Track Stabilizer DGS-62N'
      },
      {
        id: 'BLK-SDAH-104',
        blockCode: 'BLK-SDAH-104',
        division: 'SDAH',
        sectionName: 'NH - RHA (MP 71.0 - 84.0)',
        fromStationCode: 'NH',
        toStationCode: 'RHA',
        startKm: 71, endKm: 84, trackId: 'Loop Line 2', workCategory: 'Bridge & Turnout Renewal',
        priorityScore: 98, startTime: '15:30', endTime: '17:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 13185 Ganga Sagar Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'SSE/Sig/DDJ (IR-733)', equipmentAssigned: 'OHE Catenary Inspection Car'
      },
      {
        id: 'BLK-SDAH-105',
        blockCode: 'BLK-SDAH-105',
        division: 'SDAH',
        sectionName: 'RHA - KNJ (MP 83.0 - 96.0)',
        fromStationCode: 'RHA',
        toStationCode: 'KNJ',
        startKm: 83, endKm: 96, trackId: 'UP Through Line', workCategory: 'Ultrasonic Flaw Detection',
        priorityScore: 89, startTime: '18:00', endTime: '20:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 12343 Darjeeling Mail.', riskLevel: 'safe', coaSynced: true, supervisorBadge: 'ADEN/Track/RHA (IR-394)', equipmentAssigned: 'SPIC Ultrasonic Rail Flaw Tester'
      },
      {
        id: 'BLK-SDAH-106',
        blockCode: 'BLK-SDAH-106',
        division: 'SDAH',
        sectionName: 'SDAH - SPR (MP 95.0 - 108.0)',
        fromStationCode: 'KNJ',
        toStationCode: 'SPR',
        startKm: 95, endKm: 108, trackId: 'DN Through Line', workCategory: 'Track Maintenance & Tamping',
        priorityScore: 93, startTime: '21:30', endTime: '23:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 13149 Kanchan Kanya Express.', riskLevel: 'warning', coaSynced: false, supervisorBadge: 'AXEN/P-Way/BP (IR-621)', equipmentAssigned: 'Electronic Interlocking Rig'
      },
      {
        id: 'BLK-SDAH-107',
        blockCode: 'BLK-SDAH-107',
        division: 'SDAH',
        sectionName: 'SPR - CAN (MP 107.0 - 120.0)',
        fromStationCode: 'SPR',
        toStationCode: 'CAN',
        startKm: 107, endKm: 120, trackId: 'Line 4', workCategory: 'Overhead Catenary (OHE)',
        priorityScore: 97, startTime: '01:00', endTime: '04:00', durationMins: 120,
        status: 'SCHEDULED', riskDescription: 'Dynamic headway window optimized across 13103 Bhagirathi Express.', riskLevel: 'warning', coaSynced: true, supervisorBadge: 'SSE/Bridge/SPR (IR-880)', equipmentAssigned: 'Unomatic Rail Leveler #12'
      },
      {
        id: 'BLK-SDAH-108',
        blockCode: 'BLK-SDAH-108',
        division: 'SDAH',
        sectionName: 'SPR - DH (MP 119.0 - 132.0)',
        fromStationCode: 'CAN',
        toStationCode: 'DH',
        startKm: 119, endKm: 132, trackId: 'Loop Line', workCategory: 'Signal & Telecom (S&T)',
        priorityScore: 88, startTime: '04:30', endTime: '06:30', durationMins: 120,
        status: 'PENDING_APPROVAL', riskDescription: 'Dynamic headway window optimized across 12373 Intercity Express.', riskLevel: 'conflict', coaSynced: false, supervisorBadge: 'SSE/TRD/SDAH (IR-215)', equipmentAssigned: 'Points & Crossings Grinder'
      }
    ],
    conflicts: [
      {
        id: 'CONF-SDAH-01', severity: 'CRITICAL', trainNumber: '12313', trainName: 'Sealdah Rajdhani',
        blockId: 'SCH-SDAH-01', location: 'SDAH - DDJ Block Section', timeWindow: '08:30 - 10:30 IST',
        description: 'Track Maintenance & Tamping possession conflicts directly with #12313 Sealdah Rajdhani. Predicted transit delay 14m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-SDAH-02', severity: 'WARNING', trainNumber: '22301', trainName: 'Vande Bharat Jalpaiguri',
        blockId: 'SCH-SDAH-02', location: 'DDJ - BP Block Section', timeWindow: '11:15 - 13:45 IST',
        description: 'Overhead Catenary (OHE) possession conflicts directly with #22301 Vande Bharat Jalpaiguri. Predicted transit delay 18m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-SDAH-03', severity: 'WARNING', trainNumber: '12377', trainName: 'Padatik Express',
        blockId: 'SCH-SDAH-03', location: 'BP - NH Block Section', timeWindow: '13:00 - 15:00 IST',
        description: 'Signal & Telecom (S&T) possession conflicts directly with #12377 Padatik Express. Predicted transit delay 22m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      },
      {
        id: 'CONF-SDAH-04', severity: 'MODERATE', trainNumber: '13185', trainName: 'Ganga Sagar Express',
        blockId: 'SCH-SDAH-04', location: 'NH - RHA Block Section', timeWindow: '15:30 - 17:30 IST',
        description: 'Bridge & Turnout Renewal possession conflicts directly with #13185 Ganga Sagar Express. Predicted transit delay 26m.',
        suggestedMitigation: 'Engage alternative bypass loop or retarget slot to off-peak dispatch window.', resolved: false
      }
    ],
    notifications: [
      {
        id: 'NOTIF-SDAH-01', type: 'ALERT', title: 'Corridor Advisory: SDAH - DDJ', timestamp: '07:14 IST',
        description: 'Track possession & safety clearance updated for SDAH - DDJ. Coordinated with COA.', section: 'SDAH - DDJ', trainNumber: '12313', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-SDAH-02', type: 'WARNING', title: 'Corridor Advisory: DDJ - BP', timestamp: '08:22 IST',
        description: 'Track possession & safety clearance updated for DDJ - BP. Coordinated with COA.', section: 'DDJ - BP', trainNumber: '22301', actionable: true, resolved: false
      },
      {
        id: 'NOTIF-SDAH-03', type: 'WARNING', title: 'Corridor Advisory: BP - NH', timestamp: '09:30 IST',
        description: 'Track possession & safety clearance updated for BP - NH. Coordinated with COA.', section: 'BP - NH', trainNumber: '12377', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-SDAH-04', type: 'AI_EVENT', title: 'Corridor Advisory: NH - RHA', timestamp: '010:38 IST',
        description: 'Track possession & safety clearance updated for NH - RHA. Coordinated with COA.', section: 'NH - RHA', trainNumber: '13185', actionable: false, resolved: false
      },
      {
        id: 'NOTIF-SDAH-05', type: 'APPROVED', title: 'Corridor Advisory: RHA - KNJ', timestamp: '011:46 IST',
        description: 'Track possession & safety clearance updated for RHA - KNJ. Coordinated with COA.', section: 'RHA - KNJ', trainNumber: '12343', actionable: false, resolved: false
      }
    ],
    auditLogs: [
      { id: 'LOG-SDAH-01', timestamp: '07:10:00', actionType: 'COA_SYNC', description: 'Sealdah Division central dispatch telemetry synced with Indian Railways COA.', user: 'SSE/P-Way/SDAH (IR-871)', section: 'SDAH - DDJ' },
      { id: 'LOG-SDAH-02', timestamp: '08:25:00', actionType: 'BLOCK_APPROVED', description: 'Sealdah Division central dispatch telemetry synced with Indian Railways COA.', user: 'Sr.DEN/Suburban/SDAH (IR-101)', section: 'DDJ - BP' },
      { id: 'LOG-SDAH-03', timestamp: '09:40:00', actionType: 'AI_OPTIMIZE', description: 'Sealdah Division central dispatch telemetry synced with Indian Railways COA.', user: 'AEE/TRD/NH (IR-462)', section: 'BP - NH' }
    ]
  },
};
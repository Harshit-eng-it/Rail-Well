import { StationNode, TrackEdge, TrainParticle } from '../types';

export interface DivisionNetworkData {
  stations: StationNode[];
  tracks: TrackEdge[];
  trains: TrainParticle[];
}

export const DIVISION_NETWORKS: Record<string, DivisionNetworkData> = {
  // 1. DELHI (DLI) DIVISION - Northern Railway Core Hub
  DLI: {
    stations: [
      { code: 'NDLS', name: 'New Delhi Central', division: 'DLI', x: 8, y: 38, platforms: 16, status: 'operational' },
      { code: 'DLI', name: 'Old Delhi Jn', division: 'DLI', x: 14, y: 22, platforms: 14, status: 'operational' },
      { code: 'ANVT', name: 'Anand Vihar Term', division: 'DLI', x: 22, y: 56, platforms: 7, status: 'operational' },
      { code: 'GZB', name: 'Ghaziabad Jn', division: 'DLI', x: 28, y: 38, platforms: 6, status: 'operational' },
      { code: 'PNP', name: 'Panipat Jn', division: 'DLI', x: 18, y: 10, platforms: 5, status: 'operational' },
      { code: 'MB', name: 'Moradabad Jn', division: 'DLI', x: 50, y: 20, platforms: 7, status: 'operational' },
      { code: 'PWL', name: 'Palwal Jn', division: 'DLI', x: 32, y: 76, platforms: 5, status: 'operational' },
      { code: 'ALJN', name: 'Aligarh Jn', division: 'DLI', x: 62, y: 48, platforms: 6, status: 'restricted' },
      { code: 'TDL', name: 'Tundla Jn (Bypass)', division: 'DLI', x: 80, y: 65, platforms: 5, status: 'operational' },
      { code: 'CNB', name: 'Kanpur Central', division: 'DLI', x: 92, y: 40, platforms: 10, status: 'operational' },
      { code: 'MTC', name: 'Meerut City Jn', division: 'DLI', x: 38, y: 12, platforms: 5, status: 'operational' },
      { code: 'HPU', name: 'Hapur Junction', division: 'DLI', x: 42, y: 36, platforms: 4, status: 'operational' },
    ],
    tracks: [
      { id: 'DLI-T1', source: 'NDLS', target: 'GZB', name: 'UP Main Quad Trunk', capacity: 120, occupancy: 70, speedLimit: 130, status: 'normal' },
      { id: 'DLI-T2', source: 'NDLS', target: 'GZB', name: 'DN Main Quad Trunk', capacity: 120, occupancy: 45, speedLimit: 130, status: 'normal' },
      { id: 'DLI-T3', source: 'DLI', target: 'GZB', name: 'Yamuna Old Iron Bridge Line', capacity: 90, occupancy: 60, speedLimit: 100, status: 'normal' },
      { id: 'DLI-T4', source: 'NDLS', target: 'DLI', name: 'Delhi Suburban Connector', capacity: 110, occupancy: 50, speedLimit: 80, status: 'normal' },
      { id: 'DLI-T5', source: 'DLI', target: 'PNP', name: 'Grand Trunk Northern High Speed', capacity: 110, occupancy: 65, speedLimit: 130, status: 'normal' },
      { id: 'DLI-T6', source: 'ANVT', target: 'GZB', name: 'Anand Vihar East Feeder', capacity: 80, occupancy: 35, speedLimit: 90, status: 'normal' },
      { id: 'DLI-T7', source: 'GZB', target: 'MTC', name: 'Meerut Rapid Rail Corridor', capacity: 100, occupancy: 55, speedLimit: 120, status: 'normal' },
      { id: 'DLI-T8', source: 'GZB', target: 'HPU', name: 'Hapur Branch Line', capacity: 85, occupancy: 40, speedLimit: 100, status: 'normal' },
      { id: 'DLI-T9', source: 'HPU', target: 'MB', name: 'Moradabad East Feeder', capacity: 95, occupancy: 60, speedLimit: 110, status: 'normal' },
      { id: 'DLI-T10', source: 'GZB', target: 'MB', name: 'Moradabad Direct Trunk', capacity: 100, occupancy: 50, speedLimit: 110, status: 'normal' },
      { id: 'DLI-T11', source: 'NDLS', target: 'PWL', name: 'Delhi-Palwal 4th Line High Speed', capacity: 140, occupancy: 85, speedLimit: 160, status: 'normal' },
      { id: 'DLI-T12', source: 'GZB', target: 'PWL', name: 'Eastern DFC Freight Bypass Chord', capacity: 110, occupancy: 30, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'DLI-T13', source: 'GZB', target: 'ALJN', name: 'UP Main High Density Line', capacity: 120, occupancy: 95, speedLimit: 130, status: 'conflict', faultDescription: 'OHE Tension Overlap at Km 48' },
      { id: 'DLI-T14', source: 'GZB', target: 'ALJN', name: 'DN Main High Density Line', capacity: 120, occupancy: 30, speedLimit: 80, status: 'maintenance', faultDescription: 'TSR 80 km/h P-Way Active' },
      { id: 'DLI-T15', source: 'ALJN', target: 'TDL', name: 'Aligarh-Tundla Fast Track', capacity: 110, occupancy: 55, speedLimit: 130, status: 'normal' },
      { id: 'DLI-T16', source: 'PWL', target: 'TDL', name: 'Yamuna Western Bypass Chord', capacity: 90, occupancy: 20, speedLimit: 110, isChordLine: true, status: 'normal' },
      { id: 'DLI-T17', source: 'TDL', target: 'CNB', name: 'Tundla-Kanpur High Speed Trunk', capacity: 120, occupancy: 65, speedLimit: 130, status: 'normal' },
      { id: 'DLI-T18', source: 'ALJN', target: 'MB', name: 'Chandausi Junction Link Chord', capacity: 80, occupancy: 25, speedLimit: 100, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS (Departing primary hub NDLS/ANVT)
      { id: 'TRN-12004', name: 'Swarna Shatabdi Express', type: 'Shatabdi', source: 'NDLS', target: 'GZB', progress: 0.25, speed: 0.0038, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-22436', name: 'Vande Bharat (NDLS-BSB)', type: 'Vande Bharat', source: 'NDLS', target: 'PWL', progress: 0.45, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 160 },
      { id: 'TRN-12011', name: 'Kalka Shatabdi Express', type: 'Shatabdi', source: 'DLI', target: 'PNP', progress: 0.60, speed: 0.0042, color: '#10b981', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 120 },
      { id: 'TRN-12444', name: 'Anand Vihar Haldwani Superfast', type: 'Superfast', source: 'ANVT', target: 'GZB', progress: 0.35, speed: 0.0035, color: '#ec4899', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 100 },
      
      // 2. PASSING TRAINS (Through-trains traversing intermediate stations)
      { id: 'TRN-12302', name: 'Howrah Rajdhani (Through Run)', type: 'Rajdhani', source: 'GZB', target: 'ALJN', progress: 0.50, speed: 0.0048, color: '#ec4899', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-DLI-MB', name: 'Bareilly Intercity Express', type: 'Express', source: 'GZB', target: 'MB', progress: 0.40, speed: 0.0032, color: '#8b5cf6', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 110 },
      { id: 'TRN-GDS-01', name: 'CONCOR Freight #401 (Passing)', type: 'Freight', source: 'PWL', target: 'TDL', progress: 0.20, speed: 0.0022, color: '#f43f5e', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 75, viaIntermediate: 'Yamuna Chord' },
      { id: 'TRN-CNB-SF', name: 'Kanpur Shram Shakti (Passing)', type: 'Superfast', source: 'ALJN', target: 'TDL', progress: 0.70, speed: 0.0038, color: '#eab308', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 125 },

      // 3. CROSSING TRAINS (Down trains moving in opposite direction / crossing on parallel tracks)
      { id: 'TRN-12423', name: 'Dibrugarh Rajdhani (DOWN)', type: 'Rajdhani', source: 'GZB', target: 'NDLS', progress: 0.65, speed: 0.0045, color: '#ec4899', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-12003', name: 'Lucknow Shatabdi (DOWN Cross)', type: 'Shatabdi', source: 'ALJN', target: 'GZB', progress: 0.35, speed: 0.0042, color: '#f59e0b', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 125 },
      { id: 'TRN-12555', name: 'Gorakhdham Superfast (Crossing)', type: 'Superfast', source: 'TDL', target: 'ALJN', progress: 0.55, speed: 0.0036, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 110 },
      { id: 'TRN-CONTAINER', name: 'Mundra Port DFC Double Stack', type: 'Freight', source: 'TDL', target: 'PWL', progress: 0.80, speed: 0.0020, color: '#8b5cf6', detoured: true, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 80, viaIntermediate: 'DFC Bypass' },
    ]
  },

  // 2. PRAYAGRAJ (PRYJ) DIVISION - North Central High Density Corridor
  PRYJ: {
    stations: [
      { code: 'ALJN', name: 'Aligarh Jn', division: 'PRYJ', x: 8, y: 40, platforms: 6, status: 'operational' },
      { code: 'TDL', name: 'Tundla Jn', division: 'PRYJ', x: 22, y: 40, platforms: 5, status: 'operational' },
      { code: 'ETW', name: 'Etawah Jn', division: 'PRYJ', x: 38, y: 55, platforms: 5, status: 'operational' },
      { code: 'FZD', name: 'Firozabad', division: 'PRYJ', x: 30, y: 25, platforms: 4, status: 'operational' },
      { code: 'CNB', name: 'Kanpur Central', division: 'PRYJ', x: 56, y: 40, platforms: 10, status: 'operational' },
      { code: 'FTP', name: 'Fatehpur', division: 'PRYJ', x: 70, y: 58, platforms: 4, status: 'restricted' },
      { code: 'PRYJ', name: 'Prayagraj Jn', division: 'PRYJ', x: 84, y: 40, platforms: 12, status: 'operational' },
      { code: 'MZP', name: 'Mirzapur', division: 'PRYJ', x: 92, y: 62, platforms: 4, status: 'operational' },
      { code: 'DDU', name: 'Pt Deen Dayal Upadhyaya', division: 'PRYJ', x: 96, y: 35, platforms: 8, status: 'operational' },
      { code: 'MNQ', name: 'Mainpuri Junction', division: 'PRYJ', x: 34, y: 72, platforms: 3, status: 'operational' },
      { code: 'SFG', name: 'Subedarganj Terminal', division: 'PRYJ', x: 80, y: 26, platforms: 4, status: 'operational' },
    ],
    tracks: [
      { id: 'PRY-T1', source: 'ALJN', target: 'TDL', name: 'UP Main High Density', capacity: 130, occupancy: 88, speedLimit: 130, status: 'normal' },
      { id: 'PRY-T2', source: 'TDL', target: 'ETW', name: 'DN Main Trunk', capacity: 130, occupancy: 60, speedLimit: 130, status: 'normal' },
      { id: 'PRY-T3', source: 'TDL', target: 'FZD', name: 'Glass City Loop', capacity: 70, occupancy: 40, speedLimit: 100, status: 'normal' },
      { id: 'PRY-T4', source: 'FZD', target: 'ETW', name: 'Firozabad-Etawah Chord', capacity: 70, occupancy: 25, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'PRY-T5', source: 'ETW', target: 'MNQ', name: 'Mainpuri Agricultural Line', capacity: 60, occupancy: 20, speedLimit: 90, status: 'normal' },
      { id: 'PRY-T6', source: 'ETW', target: 'CNB', name: 'UP Main Track 1', capacity: 140, occupancy: 92, speedLimit: 130, status: 'conflict', faultDescription: 'Tamping Machine Possession Clashing' },
      { id: 'PRY-T7', source: 'ETW', target: 'CNB', name: 'DN Main Track 2', capacity: 140, occupancy: 35, speedLimit: 90, status: 'maintenance', faultDescription: 'Point 104 Overhaul Active' },
      { id: 'PRY-T8', source: 'CNB', target: 'FTP', name: 'Kanpur-Fatehpur Section 3rd Line', capacity: 130, occupancy: 65, speedLimit: 130, status: 'normal' },
      { id: 'PRY-T9', source: 'FTP', target: 'PRYJ', name: 'Prayagraj Approach Quad', capacity: 130, occupancy: 75, speedLimit: 130, status: 'normal' },
      { id: 'PRY-T10', source: 'PRYJ', target: 'SFG', name: 'Subedarganj Terminal Bypass', capacity: 90, occupancy: 30, speedLimit: 100, status: 'normal' },
      { id: 'PRY-T11', source: 'SFG', target: 'FTP', name: 'North Bypass Freight Chord', capacity: 85, occupancy: 22, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'PRY-T12', source: 'PRYJ', target: 'MZP', name: 'Ganga Southern Corridor', capacity: 120, occupancy: 50, speedLimit: 120, status: 'normal' },
      { id: 'PRY-T13', source: 'MZP', target: 'DDU', name: 'East Junction Approach Track', capacity: 130, occupancy: 70, speedLimit: 120, status: 'normal' },
      { id: 'PRY-T14', source: 'PRYJ', target: 'DDU', name: 'Grand Chord Trunk Bypass', capacity: 150, occupancy: 85, speedLimit: 130, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-12418', name: 'Prayagraj Express', type: 'Superfast', source: 'PRYJ', target: 'FTP', progress: 0.30, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-SFG-EXP', name: 'Subedarganj Dehradun Special', type: 'Express', source: 'SFG', target: 'FTP', progress: 0.20, speed: 0.0035, color: '#06b6d4', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 110 },
      
      // 2. PASSING TRAINS
      { id: 'TRN-22435', name: 'Vande Bharat (BSB-NDLS)', type: 'Vande Bharat', source: 'CNB', target: 'ETW', progress: 0.60, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 160 },
      { id: 'TRN-12424', name: 'Dibrugarh Rajdhani (Through)', type: 'Rajdhani', source: 'ALJN', target: 'TDL', progress: 0.45, speed: 0.0045, color: '#ec4899', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-COAL-01', name: 'Singrauli Coal Freight', type: 'Freight', source: 'PRYJ', target: 'DDU', progress: 0.70, speed: 0.0020, color: '#8b5cf6', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 75 },
      { id: 'TRN-MAGADH', name: 'Magadh Express', type: 'Express', source: 'FTP', target: 'PRYJ', progress: 0.45, speed: 0.0035, color: '#10b981', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 110 },

      // 3. CROSSING TRAINS (DOWN direction passing oncoming traffic)
      { id: 'TRN-12301', name: 'Kolkata Rajdhani (DOWN Cross)', type: 'Rajdhani', source: 'CNB', target: 'ETW', progress: 0.40, speed: 0.0048, color: '#ec4899', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-12560', name: 'Shiv Ganga Express (Crossing)', type: 'Superfast', source: 'PRYJ', target: 'FTP', progress: 0.65, speed: 0.0042, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 120 },
      { id: 'TRN-PETRO', name: 'IOCL Mathura Refined Tanker', type: 'Freight', source: 'DDU', target: 'PRYJ', progress: 0.35, speed: 0.0022, color: '#f43f5e', detoured: true, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 70 },
      { id: 'TRN-14163', name: 'Sangam Express (Crossing)', type: 'Express', source: 'TDL', target: 'ALJN', progress: 0.75, speed: 0.0034, color: '#eab308', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 105 },
    ]
  },

  // 3. MUMBAI WESTERN (BCT) DIVISION - Western Railway 6-Line Network
  BCT: {
    stations: [
      { code: 'MMCT', name: 'Mumbai Central', division: 'BCT', x: 8, y: 70, platforms: 9, status: 'operational' },
      { code: 'DDR', name: 'Dadar Western', division: 'BCT', x: 18, y: 55, platforms: 7, status: 'operational' },
      { code: 'BDTS', name: 'Bandra Terminus', division: 'BCT', x: 22, y: 68, platforms: 8, status: 'operational' },
      { code: 'BVI', name: 'Borivali', division: 'BCT', x: 30, y: 40, platforms: 10, status: 'operational' },
      { code: 'BSR', name: 'Vasai Road Jn', division: 'BCT', x: 44, y: 35, platforms: 7, status: 'operational' },
      { code: 'VR', name: 'Virar Terminus', division: 'BCT', x: 55, y: 25, platforms: 8, status: 'operational' },
      { code: 'PLG', name: 'Palghar', division: 'BCT', x: 68, y: 20, platforms: 4, status: 'operational' },
      { code: 'DRD', name: 'Dahanu Road', division: 'BCT', x: 80, y: 35, platforms: 5, status: 'restricted' },
      { code: 'VAPI', name: 'Vapi Industrial', division: 'BCT', x: 88, y: 55, platforms: 5, status: 'operational' },
      { code: 'ST', name: 'Surat Central', division: 'BCT', x: 96, y: 70, platforms: 6, status: 'operational' },
      { code: 'BIRD', name: 'Bhiwandi Road Link', division: 'BCT', x: 40, y: 65, platforms: 4, status: 'operational' },
    ],
    tracks: [
      { id: 'BCT-T1', source: 'MMCT', target: 'DDR', name: 'Suburban UP Fast Local', capacity: 200, occupancy: 85, speedLimit: 105, status: 'normal' },
      { id: 'BCT-T2', source: 'MMCT', target: 'DDR', name: 'Suburban DN Fast Local', capacity: 200, occupancy: 65, speedLimit: 105, status: 'normal' },
      { id: 'BCT-T3', source: 'BDTS', target: 'BVI', name: 'Bandra Express Direct Feeder', capacity: 170, occupancy: 70, speedLimit: 110, status: 'normal' },
      { id: 'BCT-T4', source: 'DDR', target: 'BVI', name: 'Suburban Quad Trunk', capacity: 200, occupancy: 90, speedLimit: 110, status: 'normal' },
      { id: 'BCT-T5', source: 'BVI', target: 'BSR', name: 'Bassein Creek Quad Track', capacity: 180, occupancy: 75, speedLimit: 120, status: 'normal' },
      { id: 'BCT-T6', source: 'BSR', target: 'BIRD', name: 'Vasai-Diva Trans-Harbour Link', capacity: 120, occupancy: 45, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'BCT-T7', source: 'BSR', target: 'VR', name: 'Virar 5th & 6th Lines', capacity: 160, occupancy: 80, speedLimit: 110, status: 'normal' },
      { id: 'BCT-T8', source: 'VR', target: 'PLG', name: 'Coastal Trunk Main', capacity: 140, occupancy: 95, speedLimit: 130, status: 'conflict', faultDescription: 'Turnout #22 Jammed at Saphale' },
      { id: 'BCT-T9', source: 'VR', target: 'PLG', name: 'Coastal Freight Dedicated Line', capacity: 140, occupancy: 40, speedLimit: 80, status: 'maintenance', faultDescription: 'USFD Rail Flaw Testing' },
      { id: 'BCT-T10', source: 'PLG', target: 'DRD', name: 'Dahanu Semi-Fast Double', capacity: 130, occupancy: 60, speedLimit: 130, status: 'normal' },
      { id: 'BCT-T11', source: 'DRD', target: 'VAPI', name: 'Gujarat Border Double Main', capacity: 140, occupancy: 70, speedLimit: 130, status: 'normal' },
      { id: 'BCT-T12', source: 'VAPI', target: 'ST', name: 'Surat High Speed Raftaar Corridor', capacity: 160, occupancy: 88, speedLimit: 160, status: 'normal' },
      { id: 'BCT-T13', source: 'BSR', target: 'DRD', name: 'Western DFC Coastal Bypass', capacity: 100, occupancy: 15, speedLimit: 110, isChordLine: true, status: 'normal' },
      { id: 'BCT-T14', source: 'PLG', target: 'ST', name: 'Surat Coastal Fast Express Bypass', capacity: 110, occupancy: 35, speedLimit: 130, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-12951', name: 'Mumbai Rajdhani Express', type: 'Rajdhani', source: 'MMCT', target: 'BVI', progress: 0.30, speed: 0.0045, color: '#ec4899', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-20901', name: 'Vande Bharat (BCT-GNC)', type: 'Vande Bharat', source: 'MMCT', target: 'BSR', progress: 0.50, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 160 },
      { id: 'TRN-BDTS-DEE', name: 'Garib Rath Express', type: 'Superfast', source: 'BDTS', target: 'BVI', progress: 0.20, speed: 0.0038, color: '#10b981', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 110 },
      
      // 2. PASSING TRAINS
      { id: 'TRN-12009', name: 'Ahmedabad Shatabdi (Through)', type: 'Shatabdi', source: 'BVI', target: 'BSR', progress: 0.60, speed: 0.0042, color: '#f59e0b', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-EMU-01', name: 'Virar Fast 15-Car Local', type: 'Local EMU', source: 'DDR', target: 'BVI', progress: 0.75, speed: 0.0035, color: '#10b981', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 100 },
      { id: 'TRN-JNPT-01', name: 'JNPT Intermodal Container Rake', type: 'Freight', source: 'BSR', target: 'DRD', progress: 0.25, speed: 0.0022, color: '#8b5cf6', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 75, viaIntermediate: 'DFC Chord' },
      { id: 'TRN-12925', name: 'Paschim Superfast (Passing)', type: 'Superfast', source: 'VAPI', target: 'ST', progress: 0.55, speed: 0.0038, color: '#f43f5e', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 130 },

      // 3. CROSSING TRAINS (Inbound trains traveling DOWN toward Mumbai)
      { id: 'TRN-12952', name: 'August Kranti (DOWN Inbound)', type: 'Rajdhani', source: 'BVI', target: 'MMCT', progress: 0.40, speed: 0.0045, color: '#ec4899', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-12904', name: 'Golden Temple Mail (Crossing)', type: 'Superfast', source: 'VR', target: 'BSR', progress: 0.65, speed: 0.0038, color: '#eab308', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 110 },
      { id: 'TRN-EMU-DN', name: 'Churchgate Galloping Local', type: 'Local EMU', source: 'BSR', target: 'BVI', progress: 0.35, speed: 0.0035, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 100 },
      { id: 'TRN-AMUL-MILK', name: 'Amul Gujarat Dairy Express', type: 'Freight', source: 'DRD', target: 'BSR', progress: 0.80, speed: 0.0024, color: '#8b5cf6', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 80 },
    ]
  },

  // 4. HOWRAH (HWH) DIVISION - Eastern & South Eastern Gateway
  HWH: {
    stations: [
      { code: 'HWH', name: 'Howrah Terminal', division: 'HWH', x: 8, y: 50, platforms: 23, status: 'operational' },
      { code: 'SRC', name: 'Santragachi Jn', division: 'HWH', x: 18, y: 70, platforms: 6, status: 'operational' },
      { code: 'SHE', name: 'Seoraphuli Jn', division: 'HWH', x: 25, y: 35, platforms: 6, status: 'operational' },
      { code: 'BWN', name: 'Barddhaman Jn', division: 'HWH', x: 45, y: 45, platforms: 8, status: 'operational' },
      { code: 'BHP', name: 'Bolpur Santiniketan', division: 'HWH', x: 60, y: 20, platforms: 3, status: 'operational' },
      { code: 'DGR', name: 'Durgapur Industrial', division: 'HWH', x: 68, y: 55, platforms: 5, status: 'restricted' },
      { code: 'ASN', name: 'Asansol Jn', division: 'HWH', x: 85, y: 45, platforms: 7, status: 'operational' },
      { code: 'KGP', name: 'Kharagpur Jn', division: 'HWH', x: 40, y: 80, platforms: 12, status: 'operational' },
      { code: 'DHN', name: 'Dhanbad Jn', division: 'HWH', x: 95, y: 30, platforms: 8, status: 'operational' },
      { code: 'DKAE', name: 'Dankuni Junction', division: 'HWH', x: 22, y: 48, platforms: 5, status: 'operational' },
    ],
    tracks: [
      { id: 'HWH-T1', source: 'HWH', target: 'DKAE', name: 'Dankuni Freight Chord Approach', capacity: 170, occupancy: 85, speedLimit: 110, status: 'normal' },
      { id: 'HWH-T2', source: 'DKAE', target: 'BWN', name: 'Dankuni High Speed Chord UP', capacity: 160, occupancy: 88, speedLimit: 130, isChordLine: true, status: 'normal' },
      { id: 'HWH-T3', source: 'HWH', target: 'SHE', name: 'UP Main Suburban Line', capacity: 160, occupancy: 82, speedLimit: 110, status: 'normal' },
      { id: 'HWH-T4', source: 'SHE', target: 'BWN', name: 'Howrah-Barddhaman Main Twin', capacity: 150, occupancy: 70, speedLimit: 130, status: 'normal' },
      { id: 'HWH-T5', source: 'BWN', target: 'DGR', name: 'Grand Chord Trunk UP', capacity: 140, occupancy: 95, speedLimit: 130, status: 'conflict', faultDescription: 'Deep Ballast Screening (BCM) Clashing' },
      { id: 'HWH-T6', source: 'BWN', target: 'DGR', name: 'Steel Express Corridor DN', capacity: 140, occupancy: 40, speedLimit: 90, status: 'maintenance', faultDescription: 'OHE Drop Arm Repair Active' },
      { id: 'HWH-T7', source: 'DGR', target: 'ASN', name: 'Coal Belt Quad Corridor', capacity: 150, occupancy: 78, speedLimit: 120, status: 'normal' },
      { id: 'HWH-T8', source: 'ASN', target: 'DHN', name: 'Dhanbad Grand Link High Speed', capacity: 140, occupancy: 65, speedLimit: 130, status: 'normal' },
      { id: 'HWH-T9', source: 'BWN', target: 'BHP', name: 'Sahibganj Loop Branch', capacity: 80, occupancy: 45, speedLimit: 110, status: 'normal' },
      { id: 'HWH-T10', source: 'HWH', target: 'SRC', name: 'South Eastern Trunk 3rd Line', capacity: 140, occupancy: 75, speedLimit: 100, status: 'normal' },
      { id: 'HWH-T11', source: 'SRC', target: 'KGP', name: 'Kharagpur Superfast Express Main', capacity: 160, occupancy: 80, speedLimit: 130, status: 'normal' },
      { id: 'HWH-T12', source: 'DGR', target: 'KGP', name: 'South Bengal Freight Bypass Chord', capacity: 100, occupancy: 20, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'HWH-T13', source: 'BHP', target: 'ASN', name: 'Andal Mineral Loop Link', capacity: 90, occupancy: 35, speedLimit: 100, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-12301', name: 'Howrah Rajdhani Express', type: 'Rajdhani', source: 'HWH', target: 'BWN', progress: 0.35, speed: 0.0045, color: '#ec4899', detoured: true, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130, viaIntermediate: 'Dankuni Chord' },
      { id: 'TRN-22301', name: 'Vande Bharat (HWH-NJP)', type: 'Vande Bharat', source: 'HWH', target: 'BHP', progress: 0.50, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 140 },
      { id: 'TRN-12860', name: 'Gitanjali Superfast', type: 'Superfast', source: 'HWH', target: 'SRC', progress: 0.20, speed: 0.0038, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 100 },

      // 2. PASSING TRAINS
      { id: 'TRN-12339', name: 'Coal Python Freight (Passing)', type: 'Freight', source: 'ASN', target: 'DHN', progress: 0.70, speed: 0.0020, color: '#8b5cf6', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 65 },
      { id: 'TRN-DGR-STL', name: 'Durgapur Steel Express', type: 'Express', source: 'BWN', target: 'DGR', progress: 0.60, speed: 0.0035, color: '#10b981', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 110 },
      { id: 'TRN-12810', name: 'Howrah Mail (Through KGP)', type: 'Superfast', source: 'KGP', target: 'SRC', progress: 0.30, speed: 0.0038, color: '#f59e0b', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 120 },

      // 3. CROSSING TRAINS (DOWN trains moving towards Howrah)
      { id: 'TRN-12306', name: 'Kolkata Rajdhani (DOWN Cross)', type: 'Rajdhani', source: 'DGR', target: 'BWN', progress: 0.45, speed: 0.0046, color: '#ec4899', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-12314', name: 'Sealdah Rajdhani (Crossing)', type: 'Rajdhani', source: 'ASN', target: 'DGR', progress: 0.70, speed: 0.0045, color: '#06b6d4', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-COROMANDEL', name: 'Coromandel Express (Crossing)', type: 'Superfast', source: 'SRC', target: 'HWH', progress: 0.85, speed: 0.0036, color: '#eab308', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 95 },
      { id: 'TRN-IRON-ORE', name: 'Barbil Iron Ore Rake', type: 'Freight', source: 'KGP', target: 'DGR', progress: 0.25, speed: 0.0022, color: '#f43f5e', detoured: true, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 70 },
    ]
  },

  // 5. CHENNAI (MAS) DIVISION - Southern Railway Quadrilateral
  MAS: {
    stations: [
      { code: 'MAS', name: 'Chennai Central', division: 'MAS', x: 8, y: 40, platforms: 15, status: 'operational' },
      { code: 'MS', name: 'Chennai Egmore', division: 'MAS', x: 12, y: 65, platforms: 11, status: 'operational' },
      { code: 'PER', name: 'Perambur Works', division: 'MAS', x: 22, y: 40, platforms: 4, status: 'operational' },
      { code: 'TBM', name: 'Tambaram Terminal', division: 'MAS', x: 25, y: 78, platforms: 8, status: 'operational' },
      { code: 'AJJ', name: 'Arakkonam Jn', division: 'MAS', x: 46, y: 40, platforms: 8, status: 'operational' },
      { code: 'TRT', name: 'Tiruttani', division: 'MAS', x: 60, y: 24, platforms: 3, status: 'operational' },
      { code: 'KPD', name: 'Katpadi Jn', division: 'MAS', x: 74, y: 40, platforms: 5, status: 'restricted' },
      { code: 'JTJ', name: 'Jolarpettai Jn', division: 'MAS', x: 92, y: 40, platforms: 6, status: 'operational' },
      { code: 'CGL', name: 'Chengalpattu Jn', division: 'MAS', x: 45, y: 78, platforms: 6, status: 'operational' },
      { code: 'RU', name: 'Renigunta Jn', division: 'MAS', x: 72, y: 16, platforms: 5, status: 'operational' },
    ],
    tracks: [
      { id: 'MAS-T1', source: 'MAS', target: 'PER', name: 'UP Main Quad 1st Line', capacity: 180, occupancy: 85, speedLimit: 110, status: 'normal' },
      { id: 'MAS-T2', source: 'PER', target: 'AJJ', name: 'South West Trunk Fast Main', capacity: 170, occupancy: 78, speedLimit: 130, status: 'normal' },
      { id: 'MAS-T3', source: 'MS', target: 'TBM', name: 'Grand Southern Chord Twin', capacity: 160, occupancy: 90, speedLimit: 100, status: 'normal' },
      { id: 'MAS-T4', source: 'TBM', target: 'CGL', name: 'Chengalpattu Fast Suburban', capacity: 140, occupancy: 65, speedLimit: 110, status: 'normal' },
      { id: 'MAS-T5', source: 'CGL', target: 'AJJ', name: 'Kanchipuram Heritage Link', capacity: 90, occupancy: 35, speedLimit: 90, status: 'normal' },
      { id: 'MAS-T6', source: 'AJJ', target: 'TRT', name: 'Renigunta Southern Branch', capacity: 90, occupancy: 50, speedLimit: 110, status: 'normal' },
      { id: 'MAS-T7', source: 'TRT', target: 'RU', name: 'Tirupati Pilgrimage Quad', capacity: 110, occupancy: 70, speedLimit: 120, status: 'normal' },
      { id: 'MAS-T8', source: 'AJJ', target: 'KPD', name: 'UP Main Bengaluru Raftaar Link', capacity: 140, occupancy: 96, speedLimit: 130, status: 'conflict', faultDescription: 'Turnout Renewal T-28 at Walajah Road' },
      { id: 'MAS-T9', source: 'AJJ', target: 'KPD', name: 'DN Main Bengaluru Raftaar Link', capacity: 140, occupancy: 35, speedLimit: 85, status: 'maintenance', faultDescription: 'OHE Cantilever Realignment' },
      { id: 'MAS-T10', source: 'KPD', target: 'JTJ', name: 'Jolarpettai High Speed Double', capacity: 150, occupancy: 70, speedLimit: 130, status: 'normal' },
      { id: 'MAS-T11', source: 'TBM', target: 'KPD', name: 'Chengalpattu Bypass Chord', capacity: 90, occupancy: 20, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'MAS-T12', source: 'PER', target: 'RU', name: 'Northwest Direct Freight Link', capacity: 100, occupancy: 30, speedLimit: 100, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-20607', name: 'Vande Bharat (MAS-MYS)', type: 'Vande Bharat', source: 'MAS', target: 'PER', progress: 0.35, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-12626', name: 'Kerala Express (MAS-TVC)', type: 'Superfast', source: 'MAS', target: 'AJJ', progress: 0.20, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 120 },
      { id: 'TRN-12635', name: 'Vaigai Express', type: 'Superfast', source: 'MS', target: 'TBM', progress: 0.25, speed: 0.0038, color: '#ec4899', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 100 },

      // 2. PASSING TRAINS
      { id: 'TRN-12675', name: 'Kovai Express (Passing)', type: 'Express', source: 'AJJ', target: 'KPD', progress: 0.60, speed: 0.0040, color: '#ec4899', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 120 },
      { id: 'TRN-AUTO-01', name: 'Hyundai Auto Freight Rake', type: 'Freight', source: 'TBM', target: 'KPD', progress: 0.30, speed: 0.0020, color: '#8b5cf6', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 75, viaIntermediate: 'CGL Chord' },
      { id: 'TRN-12615', name: 'Grand Trunk Express (Passing)', type: 'Superfast', source: 'KPD', target: 'JTJ', progress: 0.75, speed: 0.0038, color: '#10b981', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 130 },

      // 3. CROSSING TRAINS (DOWN trains running towards Chennai)
      { id: 'TRN-20608', name: 'Vande Bharat (MYS-MAS Inbound)', type: 'Vande Bharat', source: 'JTJ', target: 'KPD', progress: 0.40, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-12602', name: 'Mangalore Mail (Crossing)', type: 'Superfast', source: 'KPD', target: 'AJJ', progress: 0.65, speed: 0.0042, color: '#eab308', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 120 },
      { id: 'TRN-12634', name: 'Kanyakumari Express (Crossing)', type: 'Superfast', source: 'TBM', target: 'MS', progress: 0.80, speed: 0.0035, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 90 },
      { id: 'TRN-COAL-MAS', name: 'Ennore Port Thermal Coal Rake', type: 'Freight', source: 'AJJ', target: 'PER', progress: 0.30, speed: 0.0022, color: '#f43f5e', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 70 },
    ]
  },

  // 6. AMBALA (UMB) DIVISION - Northern Rail Grain & Foothills Corridor
  UMB: {
    stations: [
      { code: 'UMB', name: 'Ambala Cantt', division: 'UMB', x: 10, y: 50, platforms: 8, status: 'operational' },
      { code: 'CDG', name: 'Chandigarh Jn', division: 'UMB', x: 28, y: 25, platforms: 6, status: 'operational' },
      { code: 'KLK', name: 'Kalka (Foothills)', division: 'UMB', x: 42, y: 15, platforms: 4, status: 'operational' },
      { code: 'SRE', name: 'Saharanpur Jn', division: 'UMB', x: 30, y: 75, platforms: 6, status: 'operational' },
      { code: 'KNN', name: 'Khanna Grain Hub', division: 'UMB', x: 50, y: 50, platforms: 3, status: 'restricted' },
      { code: 'LDH', name: 'Ludhiana Jn', division: 'UMB', x: 70, y: 50, platforms: 7, status: 'operational' },
      { code: 'JUC', name: 'Jalandhar City', division: 'UMB', x: 88, y: 40, platforms: 5, status: 'operational' },
      { code: 'BTI', name: 'Bathinda Junction', division: 'UMB', x: 80, y: 80, platforms: 7, status: 'operational' },
      { code: 'RPJ', name: 'Rajpura Junction', division: 'UMB', x: 32, y: 50, platforms: 4, status: 'operational' },
    ],
    tracks: [
      { id: 'UMB-T1', source: 'UMB', target: 'CDG', name: 'Chandigarh High Speed Line', capacity: 110, occupancy: 70, speedLimit: 130, status: 'normal' },
      { id: 'UMB-T2', source: 'CDG', target: 'KLK', name: 'Shivalik Foothill Corridor', capacity: 80, occupancy: 55, speedLimit: 100, status: 'normal' },
      { id: 'UMB-T3', source: 'UMB', target: 'RPJ', name: 'Rajpura Quad Connection', capacity: 130, occupancy: 60, speedLimit: 120, status: 'normal' },
      { id: 'UMB-T4', source: 'RPJ', target: 'KNN', name: 'Amritsar Grand Trunk Main UP', capacity: 140, occupancy: 95, speedLimit: 130, status: 'conflict', faultDescription: 'TSR 40 km/h due to Track Settling' },
      { id: 'UMB-T5', source: 'RPJ', target: 'KNN', name: 'Amritsar Grand Trunk Main DN', capacity: 140, occupancy: 35, speedLimit: 90, status: 'maintenance', faultDescription: 'Turnout Testing Point 32' },
      { id: 'UMB-T6', source: 'KNN', target: 'LDH', name: 'Ludhiana Industrial Approach', capacity: 130, occupancy: 50, speedLimit: 120, status: 'normal' },
      { id: 'UMB-T7', source: 'LDH', target: 'JUC', name: 'Jalandhar Double Main', capacity: 120, occupancy: 60, speedLimit: 130, status: 'normal' },
      { id: 'UMB-T8', source: 'LDH', target: 'BTI', name: 'Malwa Express Chord', capacity: 90, occupancy: 30, speedLimit: 110, isChordLine: true, status: 'normal' },
      { id: 'UMB-T9', source: 'UMB', target: 'SRE', name: 'Saharanpur UP Trunk Line', capacity: 120, occupancy: 65, speedLimit: 110, status: 'normal' },
      { id: 'UMB-T10', source: 'CDG', target: 'LDH', name: 'New Morinda Direct Line', capacity: 100, occupancy: 40, speedLimit: 120, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-12012', name: 'Kalka Shatabdi Express', type: 'Shatabdi', source: 'KLK', target: 'CDG', progress: 0.25, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 120 },
      { id: 'TRN-12046', name: 'Chandigarh Shatabdi', type: 'Shatabdi', source: 'CDG', target: 'UMB', progress: 0.40, speed: 0.0042, color: '#ec4899', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },

      // 2. PASSING TRAINS
      { id: 'TRN-22440', name: 'Vande Bharat (Katra-NDLS Through)', type: 'Vande Bharat', source: 'JUC', target: 'LDH', progress: 0.60, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 140 },
      { id: 'TRN-12926', name: 'Paschim Superfast (Passing)', type: 'Superfast', source: 'UMB', target: 'KNN', progress: 0.40, speed: 0.0040, color: '#ec4899', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 120 },
      { id: 'TRN-WHEAT', name: 'Punjab FCI Grain Special', type: 'Freight', source: 'LDH', target: 'BTI', progress: 0.70, speed: 0.0020, color: '#8b5cf6', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 70 },

      // 3. CROSSING TRAINS (DOWN trains heading South/East)
      { id: 'TRN-12460', name: 'Amritsar Intercity (DOWN Cross)', type: 'Express', source: 'LDH', target: 'KNN', progress: 0.35, speed: 0.0038, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 110 },
      { id: 'TRN-12920', name: 'Malwa Superfast (Crossing)', type: 'Superfast', source: 'KNN', target: 'RPJ', progress: 0.55, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 120 },
      { id: 'TRN-OIL-BTI', name: 'HMEL Bathinda Refinery Petroleum', type: 'Freight', source: 'BTI', target: 'LDH', progress: 0.80, speed: 0.0022, color: '#f43f5e', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 75 },
    ]
  },

  // 7. LUCKNOW (LKO) DIVISION - Northern & North Eastern Railway Network
  LKO: {
    stations: [
      { code: 'LKO', name: 'Lucknow Charbagh', division: 'LKO', x: 10, y: 45, platforms: 9, status: 'operational' },
      { code: 'LJN', name: 'Lucknow Jn NER', division: 'LKO', x: 15, y: 65, platforms: 6, status: 'operational' },
      { code: 'ON', name: 'Unnao Junction', division: 'LKO', x: 30, y: 45, platforms: 5, status: 'operational' },
      { code: 'CNB', name: 'Kanpur Central', division: 'LKO', x: 45, y: 45, platforms: 10, status: 'operational' },
      { code: 'RBL', name: 'Rae Bareli Jn', division: 'LKO', x: 35, y: 75, platforms: 4, status: 'operational' },
      { code: 'AY', name: 'Ayodhya Dham', division: 'LKO', x: 65, y: 25, platforms: 6, status: 'operational' },
      { code: 'BSB', name: 'Varanasi Cantt', division: 'LKO', x: 88, y: 45, platforms: 9, status: 'restricted' },
      { code: 'GD', name: 'Gonda Junction', division: 'LKO', x: 75, y: 75, platforms: 5, status: 'operational' },
      { code: 'SLN', name: 'Sultanpur Junction', division: 'LKO', x: 60, y: 55, platforms: 4, status: 'operational' },
    ],
    tracks: [
      { id: 'LKO-T1', source: 'LKO', target: 'ON', name: 'Lucknow-Unnao Quad Line', capacity: 160, occupancy: 85, speedLimit: 130, status: 'normal' },
      { id: 'LKO-T2', source: 'ON', target: 'CNB', name: 'Ganga Bridge Twin Line', capacity: 160, occupancy: 92, speedLimit: 100, status: 'normal' },
      { id: 'LKO-T3', source: 'LKO', target: 'AY', name: 'Ayodhya High Speed Express UP', capacity: 120, occupancy: 95, speedLimit: 130, status: 'conflict', faultDescription: 'Signal Relay Interlocking Testing Active' },
      { id: 'LKO-T4', source: 'AY', target: 'BSB', name: 'Ganga Heritage Corridor DN', capacity: 110, occupancy: 50, speedLimit: 110, status: 'maintenance', faultDescription: 'Bridge Pier Ultrasonic Check' },
      { id: 'LKO-T5', source: 'LKO', target: 'RBL', name: 'Rae Bareli Branch Line', capacity: 90, occupancy: 40, speedLimit: 110, status: 'normal' },
      { id: 'LKO-T6', source: 'RBL', target: 'SLN', name: 'Sultanpur Industrial Cross', capacity: 85, occupancy: 30, speedLimit: 100, status: 'normal' },
      { id: 'LKO-T7', source: 'SLN', target: 'BSB', name: 'Varanasi Fast Intercity Chord', capacity: 110, occupancy: 55, speedLimit: 120, isChordLine: true, status: 'normal' },
      { id: 'LKO-T8', source: 'AY', target: 'GD', name: 'Saryu River Link', capacity: 80, occupancy: 35, speedLimit: 100, status: 'normal' },
      { id: 'LKO-T9', source: 'LKO', target: 'SLN', name: 'Sultanpur Direct High Speed Link', capacity: 110, occupancy: 60, speedLimit: 120, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-82501', name: 'Lucknow Tejas Express', type: 'Express', source: 'LJN', target: 'ON', progress: 0.30, speed: 0.0050, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-22425', name: 'Vande Bharat (AY-ANVT)', type: 'Vande Bharat', source: 'AY', target: 'LKO', progress: 0.55, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },

      // 2. PASSING TRAINS
      { id: 'TRN-14257', name: 'Kashi Vishwanath Express', type: 'Superfast', source: 'AY', target: 'BSB', progress: 0.70, speed: 0.0035, color: '#ec4899', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 110 },
      { id: 'TRN-FERT', name: 'IFFCO Phulpur Fertilizer Special', type: 'Freight', source: 'RBL', target: 'SLN', progress: 0.20, speed: 0.0020, color: '#8b5cf6', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 70 },

      // 3. CROSSING TRAINS (DOWN trains moving toward Charbagh)
      { id: 'TRN-14207', name: 'Padmavat Express (DOWN Cross)', type: 'Express', source: 'BSB', target: 'SLN', progress: 0.40, speed: 0.0038, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 110 },
      { id: 'TRN-12230', name: 'Lucknow Mail (Crossing)', type: 'Superfast', source: 'CNB', target: 'ON', progress: 0.65, speed: 0.0042, color: '#f59e0b', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 120 },
      { id: 'TRN-GRAIN-LKO', name: 'UP Food Grain Rake', type: 'Freight', source: 'GD', target: 'AY', progress: 0.80, speed: 0.0022, color: '#f43f5e', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 75 },
    ]
  },

  // 8. KOTA (KOTA) DIVISION - Western Central 160 km/h Mission Raftaar
  KOTA: {
    stations: [
      { code: 'KOTA', name: 'Kota Junction', division: 'KOTA', x: 10, y: 50, platforms: 6, status: 'operational' },
      { code: 'SWM', name: 'Sawai Madhopur', division: 'KOTA', x: 30, y: 25, platforms: 5, status: 'operational' },
      { code: 'GGC', name: 'Gangapur City', division: 'KOTA', x: 50, y: 20, platforms: 4, status: 'operational' },
      { code: 'BTE', name: 'Bharatpur Jn', division: 'KOTA', x: 75, y: 25, platforms: 4, status: 'operational' },
      { code: 'RMA', name: 'Ramganj Mandi', division: 'KOTA', x: 30, y: 70, platforms: 3, status: 'restricted' },
      { code: 'BWM', name: 'Bhawani Mandi', division: 'KOTA', x: 50, y: 75, platforms: 3, status: 'operational' },
      { code: 'SGZ', name: 'Shamgarh', division: 'KOTA', x: 70, y: 70, platforms: 3, status: 'operational' },
      { code: 'RTM', name: 'Ratlam Junction', division: 'KOTA', x: 92, y: 65, platforms: 7, status: 'operational' },
      { code: 'MTJ', name: 'Mathura Junction Link', division: 'KOTA', x: 95, y: 25, platforms: 8, status: 'operational' },
    ],
    tracks: [
      { id: 'KOT-T1', source: 'KOTA', target: 'SWM', name: 'Mission Raftaar 160 km/h Main UP', capacity: 150, occupancy: 80, speedLimit: 160, status: 'normal' },
      { id: 'KOT-T2', source: 'SWM', target: 'GGC', name: 'Chambal High Speed Trunk', capacity: 140, occupancy: 70, speedLimit: 160, status: 'normal' },
      { id: 'KOT-T3', source: 'GGC', target: 'BTE', name: 'Mathura Entry Trunk', capacity: 130, occupancy: 85, speedLimit: 130, status: 'normal' },
      { id: 'KOT-T4', source: 'BTE', target: 'MTJ', name: 'Mathura Northern Interchange', capacity: 140, occupancy: 65, speedLimit: 130, status: 'normal' },
      { id: 'KOT-T5', source: 'KOTA', target: 'RMA', name: 'Malwa Descent Line UP', capacity: 130, occupancy: 96, speedLimit: 130, status: 'conflict', faultDescription: 'Tamping Machine #14 Possession' },
      { id: 'KOT-T6', source: 'RMA', target: 'BWM', name: 'Rajasthan-MP Border Main DN', capacity: 120, occupancy: 35, speedLimit: 80, status: 'maintenance', faultDescription: 'Bridge Painting Active' },
      { id: 'KOT-T7', source: 'BWM', target: 'SGZ', name: 'Shamgarh Curve High Speed Route', capacity: 120, occupancy: 60, speedLimit: 130, status: 'normal' },
      { id: 'KOT-T8', source: 'SGZ', target: 'RTM', name: 'Ratlam Western Entry Double', capacity: 140, occupancy: 75, speedLimit: 130, status: 'normal' },
      { id: 'KOT-T9', source: 'SWM', target: 'RTM', name: 'Hadoti Desert Bypass Chord', capacity: 90, occupancy: 20, speedLimit: 110, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-12059', name: 'Kota Jan Shatabdi', type: 'Shatabdi', source: 'KOTA', target: 'SWM', progress: 0.35, speed: 0.0042, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      
      // 2. PASSING TRAINS
      { id: 'TRN-12953', name: 'August Kranti Rajdhani (Through 160)', type: 'Rajdhani', source: 'SWM', target: 'GGC', progress: 0.50, speed: 0.0060, color: '#ec4899', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 160 },
      { id: 'TRN-20958', name: 'Vande Bharat (INDB-NZM Passing)', type: 'Vande Bharat', source: 'SGZ', target: 'RTM', progress: 0.30, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 150 },
      { id: 'TRN-BTPN', name: 'Koyali Petroleum Tanker Rake', type: 'Freight', source: 'SWM', target: 'RTM', progress: 0.20, speed: 0.0020, color: '#8b5cf6', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 75, viaIntermediate: 'Desert Chord' },

      // 3. CROSSING TRAINS (DOWN trains running toward Mumbai/Ratlam)
      { id: 'TRN-12954', name: 'August Kranti (DOWN 160 Cross)', type: 'Rajdhani', source: 'BTE', target: 'GGC', progress: 0.40, speed: 0.0060, color: '#ec4899', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 160 },
      { id: 'TRN-12432', name: 'Trivandrum Rajdhani (Crossing)', type: 'Rajdhani', source: 'GGC', target: 'SWM', progress: 0.65, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 150 },
      { id: 'TRN-CONTAINER-KOT', name: 'Western DFC Container Special', type: 'Freight', source: 'BWM', target: 'RMA', progress: 0.75, speed: 0.0022, color: '#f43f5e', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 80 },
    ]
  },

  // 9. BILASPUR (BSP) DIVISION - South East Central Heavy Haul Mineral Belt
  BSP: {
    stations: [
      { code: 'BSP', name: 'Bilaspur Jn', division: 'BSP', x: 10, y: 45, platforms: 8, status: 'operational' },
      { code: 'BYT', name: 'Bhatapara', division: 'BSP', x: 28, y: 65, platforms: 4, status: 'operational' },
      { code: 'R', name: 'Raipur Jn', division: 'BSP', x: 45, y: 75, platforms: 7, status: 'operational' },
      { code: 'DURG', name: 'Durg Jn', division: 'BSP', x: 62, y: 75, platforms: 6, status: 'operational' },
      { code: 'CPH', name: 'Champa Jn', division: 'BSP', x: 35, y: 25, platforms: 4, status: 'restricted' },
      { code: 'RIG', name: 'Raigarh Coal Hub', division: 'BSP', x: 60, y: 20, platforms: 4, status: 'operational' },
      { code: 'JSG', name: 'Jharsuguda Jn', division: 'BSP', x: 85, y: 30, platforms: 5, status: 'operational' },
      { code: 'APR', name: 'Anuppur Jn', division: 'BSP', x: 80, y: 65, platforms: 4, status: 'operational' },
      { code: 'KRBA', name: 'Korba Super Thermal', division: 'BSP', x: 45, y: 12, platforms: 4, status: 'operational' },
    ],
    tracks: [
      { id: 'BSP-T1', source: 'BSP', target: 'BYT', name: 'SECR Main Trunk 3rd Line UP', capacity: 170, occupancy: 85, speedLimit: 130, status: 'normal' },
      { id: 'BSP-T2', source: 'BYT', target: 'R', name: 'Raipur Industrial High Speed Link', capacity: 160, occupancy: 78, speedLimit: 130, status: 'normal' },
      { id: 'BSP-T3', source: 'R', target: 'DURG', name: 'Bhilai Steel Corridor Quad', capacity: 170, occupancy: 90, speedLimit: 120, status: 'normal' },
      { id: 'BSP-T4', source: 'BSP', target: 'CPH', name: 'Korba Coal Line UP Heavy Haul', capacity: 180, occupancy: 98, speedLimit: 110, status: 'conflict', faultDescription: 'Heavy Python Train Stalled at Baradwar' },
      { id: 'BSP-T5', source: 'CPH', target: 'KRBA', name: 'Korba Pithead Dedicated Track', capacity: 160, occupancy: 75, speedLimit: 90, status: 'normal' },
      { id: 'BSP-T6', source: 'CPH', target: 'RIG', name: 'Raigarh Heavy Haul Section DN', capacity: 180, occupancy: 40, speedLimit: 75, status: 'maintenance', faultDescription: 'Turnout Renewal 60kg Rail' },
      { id: 'BSP-T7', source: 'RIG', target: 'JSG', name: 'Odisha Trunk Connect 4th Line', capacity: 160, occupancy: 70, speedLimit: 120, status: 'normal' },
      { id: 'BSP-T8', source: 'CPH', target: 'JSG', name: 'Mahanadi Heavy Coal Chord', capacity: 120, occupancy: 25, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'BSP-T9', source: 'DURG', target: 'APR', name: 'Amarkantak Mineral Link', capacity: 100, occupancy: 50, speedLimit: 100, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-20826', name: 'Vande Bharat (BSP-NGP)', type: 'Vande Bharat', source: 'BSP', target: 'BYT', progress: 0.35, speed: 0.0055, color: '#06b6d4', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-BSP-HWH', name: 'Bilaspur Howrah Superfast', type: 'Superfast', source: 'BSP', target: 'CPH', progress: 0.20, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 120 },

      // 2. PASSING TRAINS
      { id: 'TRN-PYTHON-01', name: 'Anaconda Coal Rake (300 Wagons)', type: 'Freight', source: 'CPH', target: 'RIG', progress: 0.60, speed: 0.0018, color: '#8b5cf6', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 60 },
      { id: 'TRN-12824', name: 'Chhattisgarh Nizamuddin Express', type: 'Superfast', source: 'R', target: 'DURG', progress: 0.80, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 110 },
      { id: 'TRN-STEEL', name: 'Bhilai Steel Slabs Special', type: 'Freight', source: 'CPH', target: 'JSG', progress: 0.30, speed: 0.0020, color: '#f43f5e', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 65, viaIntermediate: 'Mahanadi Chord' },

      // 3. CROSSING TRAINS (DOWN trains crossing westbound)
      { id: 'TRN-12859', name: 'Gitanjali Express (DOWN Cross)', type: 'Superfast', source: 'JSG', target: 'RIG', progress: 0.45, speed: 0.0042, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 120 },
      { id: 'TRN-12441', name: 'Bilaspur Rajdhani (Crossing)', type: 'Rajdhani', source: 'DURG', target: 'R', progress: 0.65, speed: 0.0045, color: '#ec4899', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-EMPTY-COAL', name: 'BOXN Empty Rake (Korba Bound)', type: 'Freight', source: 'BYT', target: 'BSP', progress: 0.40, speed: 0.0022, color: '#8b5cf6', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 70 },
    ]
  },

  // 10. SEALDAH (SDAH) DIVISION - Eastern Railway Suburban & International
  SDAH: {
    stations: [
      { code: 'SDAH', name: 'Sealdah South & North', division: 'SDAH', x: 8, y: 50, platforms: 21, status: 'operational' },
      { code: 'KOAA', name: 'Kolkata Chitpur', division: 'SDAH', x: 18, y: 35, platforms: 5, status: 'operational' },
      { code: 'DDJ', name: 'Dum Dum Jn', division: 'SDAH', x: 26, y: 50, platforms: 5, status: 'operational' },
      { code: 'BP', name: 'Barrackpore', division: 'SDAH', x: 40, y: 50, platforms: 4, status: 'operational' },
      { code: 'NH', name: 'Naihati Junction', division: 'SDAH', x: 55, y: 50, platforms: 6, status: 'restricted' },
      { code: 'BNDL', name: 'Bandel Jn (Jubilee Bridge)', division: 'SDAH', x: 62, y: 25, platforms: 7, status: 'operational' },
      { code: 'RHA', name: 'Ranaghat Jn', division: 'SDAH', x: 78, y: 50, platforms: 6, status: 'operational' },
      { code: 'KB', name: 'Krishnanagar City', division: 'SDAH', x: 92, y: 35, platforms: 4, status: 'operational' },
      { code: 'GEDE', name: 'Gede Border Terminus', division: 'SDAH', x: 96, y: 70, platforms: 3, status: 'operational' },
      { code: 'BT', name: 'Barasat Junction', division: 'SDAH', x: 38, y: 72, platforms: 5, status: 'operational' },
    ],
    tracks: [
      { id: 'SDAH-T1', source: 'SDAH', target: 'DDJ', name: 'Suburban Galloping Quad 1st Line', capacity: 220, occupancy: 92, speedLimit: 100, status: 'normal' },
      { id: 'SDAH-T2', source: 'DDJ', target: 'BP', name: 'Hooghly East Corridor Double', capacity: 200, occupancy: 85, speedLimit: 110, status: 'normal' },
      { id: 'SDAH-T3', source: 'DDJ', target: 'BT', name: 'Hasnabad-Bangaon East Branch', capacity: 160, occupancy: 70, speedLimit: 95, status: 'normal' },
      { id: 'SDAH-T4', source: 'BP', target: 'NH', name: 'Naihati Main 4th Line UP', capacity: 180, occupancy: 96, speedLimit: 110, status: 'conflict', faultDescription: 'Cable Severance during P-Way Works' },
      { id: 'SDAH-T5', source: 'NH', target: 'BNDL', name: 'Jubilee Bridge Hooghly Connect DN', capacity: 110, occupancy: 40, speedLimit: 60, status: 'maintenance', faultDescription: 'Bridge Girder Ultrasonic Check' },
      { id: 'SDAH-T6', source: 'NH', target: 'RHA', name: 'Ranaghat Fast Quad Corridor', capacity: 160, occupancy: 70, speedLimit: 120, status: 'normal' },
      { id: 'SDAH-T7', source: 'RHA', target: 'KB', name: 'Nadia District High Speed Branch', capacity: 90, occupancy: 45, speedLimit: 100, status: 'normal' },
      { id: 'SDAH-T8', source: 'RHA', target: 'GEDE', name: 'Maitree International Track', capacity: 70, occupancy: 30, speedLimit: 100, status: 'normal' },
      { id: 'SDAH-T9', source: 'KOAA', target: 'NH', name: 'Kolkata Freight Bypass Chord', capacity: 120, occupancy: 20, speedLimit: 100, isChordLine: true, status: 'normal' },
      { id: 'SDAH-T10', source: 'BT', target: 'RHA', name: 'Ranaghat East Chord Bypass', capacity: 95, occupancy: 35, speedLimit: 95, isChordLine: true, status: 'normal' },
    ],
    trains: [
      // 1. ORIGINATING TRAINS
      { id: 'TRN-12313', name: 'Sealdah Rajdhani Express', type: 'Rajdhani', source: 'SDAH', target: 'DDJ', progress: 0.30, speed: 0.0045, color: '#ec4899', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 130 },
      { id: 'TRN-13181', name: 'Kaziranga Express', type: 'Superfast', source: 'KOAA', target: 'NH', progress: 0.20, speed: 0.0038, color: '#f59e0b', detoured: true, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 110 },
      { id: 'TRN-EMU-SDAH', name: 'Ranaghat Galloping 12-Car Local', type: 'Local EMU', source: 'DDJ', target: 'BP', progress: 0.50, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'ORIGINATING', direction: 'UP', currentSpeedKmh: 95 },

      // 2. PASSING TRAINS
      { id: 'TRN-13107', name: 'Maitree Express (Dhaka Int’l)', type: 'Express', source: 'RHA', target: 'GEDE', progress: 0.65, speed: 0.0035, color: '#10b981', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 100 },
      { id: 'TRN-JUTE-01', name: 'Hooghly Jute & Grain Special', type: 'Freight', source: 'KOAA', target: 'NH', progress: 0.25, speed: 0.0020, color: '#8b5cf6', detoured: true, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 65, viaIntermediate: 'Bypass Chord' },
      { id: 'TRN-BHAGIRATHI', name: 'Bhagirathi Express (Passing)', type: 'Express', source: 'RHA', target: 'KB', progress: 0.40, speed: 0.0038, color: '#06b6d4', detoured: false, movementType: 'PASSING', direction: 'UP', currentSpeedKmh: 105 },

      // 3. CROSSING TRAINS (DOWN inbound local and international traffic)
      { id: 'TRN-12314', name: 'Sealdah Rajdhani (DOWN Cross)', type: 'Rajdhani', source: 'NH', target: 'BP', progress: 0.40, speed: 0.0045, color: '#ec4899', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 130 },
      { id: 'TRN-13108', name: 'Maitree Express (Inbound Cross)', type: 'Express', source: 'GEDE', target: 'RHA', progress: 0.55, speed: 0.0035, color: '#10b981', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 100 },
      { id: 'TRN-EMU-DN-SDAH', name: 'Sealdah Galloping Fast Local', type: 'Local EMU', source: 'BP', target: 'DDJ', progress: 0.70, speed: 0.0040, color: '#f59e0b', detoured: false, movementType: 'CROSSING', direction: 'DN', currentSpeedKmh: 95 },
    ]
  }
};

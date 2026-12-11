export type WorkCategory = 
  | 'Overhead Catenary (OHE)'
  | 'Track Maintenance & Tamping'
  | 'Signal & Telecom (S&T)'
  | 'Bridge & Turnout Renewal'
  | 'Ultrasonic Flaw Detection';

export type BlockStatus = 'PENDING_APPROVAL' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'EMERGENCY_ENFORCED';

export type RiskLevel = 'safe' | 'warning' | 'conflict';

export type TrackType = 
  | 'UP Main Line' 
  | 'DN Main Line' 
  | '3rd Line Chord' 
  | 'Loop Line 2' 
  | 'Emergency Possession'
  | 'UP Through Line'
  | 'DN Through Line'
  | 'Line 4'
  | 'Loop Line'
  | 'UP Line'
  | 'DN Line'
  | 'Siding Line';

export interface Station {
  id: string;
  code: string;
  name: string;
  km: number;
  platforms: number;
  tracks: string[];
}

export interface TrainTrajectoryPoint {
  stationCode: string;
  timeMinutes: number; // minutes from 00:00 (e.g. 360 for 06:00)
}

export interface TrainTrajectory {
  id: string;
  number: string;
  name: string;
  type: 'Vande Bharat' | 'Rajdhani' | 'Shatabdi' | 'Express' | 'Freight Goods';
  direction: 'DOWN' | 'UP'; // DOWN: NDLS -> CNB, UP: CNB -> NDLS
  origin: string;
  destination: string;
  speedKmH: number;
  status: 'ON_TIME' | 'DELAYED';
  delayMin: number;
  color: string;
  points: TrainTrajectoryPoint[];
  currentSection?: string;
  headwayMargin?: number;
}

export interface MaintenanceBlock {
  id: string;
  blockCode: string;
  division: string;
  sectionName: string;
  fromStationCode: string;
  toStationCode: string;
  startKm: number;
  endKm: number;
  trackId: TrackType;
  workCategory: WorkCategory;
  priorityScore: number;
  startTime: string; // "08:30"
  endTime: string;   // "10:30"
  durationMins: number;
  status: BlockStatus;
  riskDescription: string;
  riskLevel: RiskLevel;
  isEmergency?: boolean;
  coaSynced: boolean;
  supervisorBadge?: string;
  equipmentAssigned?: string;
  reason?: string;
  flagged?: boolean;
  flagReason?: string;
  assignedCrew?: string;
}

export type ConflictType = 'Direct Overlap' | 'Headway Violation' | 'Cascading Delay';

export interface ConflictAlert {
  id: string;
  severity: 'CRITICAL' | 'WARNING' | 'MODERATE';
  conflict_type?: ConflictType;
  trainNumber: string;
  trainName: string;
  blockId: string;
  block_id?: string;
  involved_entities?: string[];
  location: string;
  timeWindow: string;
  overlap_minutes?: number;
  plain_english_reason?: string;
  recommended_fix?: string;
  delay_impact_minutes?: number;
  triggered_by_shift_of?: string | null;
  description: string;
  suggestedMitigation: string;
  resolved: boolean;
}

export interface KpiSnapshot {
  total_conflicts: number;
  total_train_delay_mins: number;
  maintenance_window_preserved_pct: number;
}

export interface KpiSummary {
  before: KpiSnapshot;
  after: KpiSnapshot;
  is_demo?: boolean;
}

export interface CoaAuditLog {
  id: string;
  timestamp: string;
  actionType: 'BLOCK_APPROVED' | 'EMERGENCY_ENFORCED' | 'CONFLICT_RESOLVED' | 'COA_SYNC' | 'AI_OPTIMIZE' | 'BLOCK_MODIFIED';
  description: string;
  user: string;
  section: string;
}

export interface ScheduleCardItem {
  id: string;
  sectionName: string;
  corridor: string;
  timeSlot: string;
  trackId: string;
  status: 'Approved' | 'Pending' | 'Conflict';
  workCategory: string;
  affectedTrain?: string;
  supervisor?: string;
  headwayMargin?: string;
  priorityScore?: number;
}

export interface SystemNotification {
  id: string;
  type: 'ALERT' | 'WARNING' | 'AI_EVENT' | 'APPROVED';
  title: string;
  timestamp: string;
  description: string;
  section?: string;
  trainNumber?: string;
  actionable?: boolean;
  resolved?: boolean;
}

export interface Division {
  id: string;
  name: string;
  zone: string;
  corridor: string;
  activeBlocks: number;
  efficiencyRate: number;
}

export interface StationNode {
  code: string;
  name: string;
  division: string;
  x: number; // 0 - 100 percentage
  y: number; // 0 - 100 percentage
  platforms: number;
  status: 'operational' | 'restricted' | 'maintenance';
}

export interface TrackEdge {
  id: string;
  source: string;
  target: string;
  name: string;
  capacity: number;
  occupancy: number;
  speedLimit: number;
  isChordLine?: boolean;
  status: 'normal' | 'conflict' | 'maintenance' | 'mitigated';
  faultDescription?: string;
}

export interface TrainParticle {
  id: string;
  name: string;
  type: string;
  source: string;
  target: string;
  progress: number;
  speed: number;
  color: string;
  detoured: boolean;
  movementType?: 'ORIGINATING' | 'PASSING' | 'CROSSING';
  direction?: 'UP' | 'DN';
  currentSpeedKmh?: number;
  viaIntermediate?: string;
}


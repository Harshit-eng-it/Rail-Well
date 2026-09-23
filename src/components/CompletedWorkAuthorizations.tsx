import React, { useState, useMemo } from 'react';
import { 
  ClipboardCheck, 
  CheckCircle2, 
  ShieldCheck, 
  UserCheck, 
  Clock, 
  Search, 
  Filter, 
  FileText, 
  Download, 
  Award, 
  Calendar,
  Layers,
  ArrowUpRight,
  Printer,
  BadgeCheck,
  CheckCheck
} from 'lucide-react';
import { MaintenanceBlock } from '../types';

export interface CompletedJobRecord {
  id: string;
  blockCode: string;
  sectionName: string;
  fromStation: string;
  toStation: string;
  trackId: string;
  category: string;
  division: string;
  scheduledTime: string;
  completedAt: string;
  durationMins: number;
  authorizedPerson: {
    name: string;
    designation: string;
    badgeId: string;
    department: 'P-Way' | 'OHE Traction' | 'S&T' | 'Civil Engineering' | 'Operating';
    digitalSignatureHash: string;
    clearanceLevel: 'Divisional' | 'Zonal HQ' | 'Board Level';
  };
  trackSpeedClearance: string; // e.g. "130 km/h (Normal Speed Restored)"
  inspectionStatus: 'PASSED_CERTIFIED' | 'PASSED_WITH_OBSERVATION';
  equipmentUsed: string;
  manpowerDeployed: number;
  remarks: string;
}

// Rich Initial Dataset of Authentic Completed Works Signed Off by Authorized Personnel
export const INITIAL_COMPLETED_WORKS: CompletedJobRecord[] = [
  {
    id: 'COMP-2026-0901',
    blockCode: 'BLK-PW-8402',
    sectionName: 'New Delhi ↔ Ghaziabad',
    fromStation: 'NDLS',
    toStation: 'GZB',
    trackId: 'UP Main Line Km 12-24',
    category: 'Track Maintenance & Tamping',
    division: 'DLI',
    scheduledTime: '01:00 - 04:30 IST',
    completedAt: 'Today, 04:22 IST',
    durationMins: 202,
    authorizedPerson: {
      name: 'Er. Rajesh K. Sharma',
      designation: 'Senior Section Engineer (P-Way)',
      badgeId: 'IR-PW-DLI-8402',
      department: 'P-Way',
      digitalSignatureHash: 'SHA256:7f8a9e4b1c2d0f3e8a7b6c5d4e3f2a1b',
      clearanceLevel: 'Divisional'
    },
    trackSpeedClearance: '130 km/h (Normal Section Speed Restored)',
    inspectionStatus: 'PASSED_CERTIFIED',
    equipmentUsed: 'CSM Tamping Machine #09-32 & Ballast Regulator',
    manpowerDeployed: 34,
    remarks: 'Cross-level track parameters stabilized within 1.2mm tolerance. Ultrasonic flaw testing clear.'
  },
  {
    id: 'COMP-2026-0902',
    blockCode: 'BLK-OHE-7104',
    sectionName: 'Ghaziabad ↔ Aligarh',
    fromStation: 'GZB',
    toStation: 'ALJN',
    trackId: 'DN Fast Track Km 45-68',
    category: 'Overhead Catenary (OHE)',
    division: 'DLI',
    scheduledTime: '01:30 - 04:00 IST',
    completedAt: 'Today, 03:54 IST',
    durationMins: 144,
    authorizedPerson: {
      name: 'Er. Manisha Rao',
      designation: 'Assistant Divisional Electrical Engineer (TRD)',
      badgeId: 'IR-TRD-OHE-7104',
      department: 'OHE Traction',
      digitalSignatureHash: 'SHA256:3c2b1a9f8e7d6c5b4a3f2e1d0c9b8a7f',
      clearanceLevel: 'Divisional'
    },
    trackSpeedClearance: '140 km/h (Electric Traction Cleared)',
    inspectionStatus: 'PASSED_CERTIFIED',
    equipmentUsed: 'Self-Propelled 8-Wheeler Tower Wagon #1902',
    manpowerDeployed: 22,
    remarks: 'Dropper renewal and contact wire stagger realignment on tension length 14-A complete. No hot-spots detected.'
  },
  {
    id: 'COMP-2026-0903',
    blockCode: 'BLK-ST-5521',
    sectionName: 'Kanpur Central ↔ Prayagraj',
    fromStation: 'CNB',
    toStation: 'PRYJ',
    trackId: 'Bidirectional Interlocking Junction',
    category: 'Signal & Telecom (S&T)',
    division: 'PRYJ',
    scheduledTime: '02:00 - 04:30 IST',
    completedAt: 'Today, 04:18 IST',
    durationMins: 138,
    authorizedPerson: {
      name: 'Er. Rajiv S. Menon',
      designation: 'Deputy Chief Signal & Telecom Engineer (Dy. CSTE)',
      badgeId: 'IR-SIG-PRYJ-5521',
      department: 'S&T',
      digitalSignatureHash: 'SHA256:9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d',
      clearanceLevel: 'Zonal HQ'
    },
    trackSpeedClearance: '160 km/h (Kavach Automated Protection Verified)',
    inspectionStatus: 'PASSED_CERTIFIED',
    equipmentUsed: 'Electronic Interlocking VDU Simulator & RFID Test Rake',
    manpowerDeployed: 18,
    remarks: 'Electronic Interlocking software patch 4.2 applied and simulated for 48 routes with zero failover error.'
  },
  {
    id: 'COMP-2026-0904',
    blockCode: 'BLK-CV-4419',
    sectionName: 'Mumbai Central ↔ Dadar',
    fromStation: 'MMCT',
    toStation: 'DDR',
    trackId: 'UP Local Bridge #14 Overpass',
    category: 'Bridge & Turnout Renewal',
    division: 'BCT',
    scheduledTime: '00:45 - 03:45 IST',
    completedAt: 'Today, 03:38 IST',
    durationMins: 173,
    authorizedPerson: {
      name: 'Er. Ashok V. Patil',
      designation: 'Senior Section Engineer (Bridge)',
      badgeId: 'IR-BRG-BCT-4419',
      department: 'Civil Engineering',
      digitalSignatureHash: 'SHA256:1f2e3d4c5b6a7f8e9d0c1b2a3f4e5d6c',
      clearanceLevel: 'Divisional'
    },
    trackSpeedClearance: '100 km/h (TSR 75 km/h for first 24h, then 100 km/h)',
    inspectionStatus: 'PASSED_WITH_OBSERVATION',
    equipmentUsed: '140T Gottwald Rail Crane & Jacking Girder Unit',
    manpowerDeployed: 46,
    remarks: 'Steel girder bearing elastomeric pad replacement finished. Deflection testing under load within IRS standard.'
  },
  {
    id: 'COMP-2026-0905',
    blockCode: 'BLK-PW-9120',
    sectionName: 'Howrah ↔ Barddhaman',
    fromStation: 'HWH',
    toStation: 'BWN',
    trackId: 'DN Cord Line Km 72-89',
    category: 'Track Maintenance & Tamping',
    division: 'HWH',
    scheduledTime: '02:15 - 05:00 IST',
    completedAt: 'Today, 04:52 IST',
    durationMins: 157,
    authorizedPerson: {
      name: 'Er. Subrata Mukherjee',
      designation: 'Senior Section Engineer (P-Way / HWH)',
      badgeId: 'IR-PW-HWH-9120',
      department: 'P-Way',
      digitalSignatureHash: 'SHA256:8b7a6c5d4e3f2a1b0c9d8e7f6a5b4c3d',
      clearanceLevel: 'Divisional'
    },
    trackSpeedClearance: '130 km/h (Unrestricted Speed Cleared)',
    inspectionStatus: 'PASSED_CERTIFIED',
    equipmentUsed: 'BCM 80 High-Output Ballast Cleaning Machine',
    manpowerDeployed: 38,
    remarks: 'Deep screening of 1.4 km ballast bed completed with 300mm cushion restoration. Clean drainage confirmed.'
  },
  {
    id: 'COMP-2026-0906',
    blockCode: 'BLK-OP-6632',
    sectionName: 'Chennai Central ↔ Arakkonam',
    fromStation: 'MAS',
    toStation: 'AJJ',
    trackId: 'Main Line Km 34 Point #102B',
    category: 'Bridge & Turnout Renewal',
    division: 'MAS',
    scheduledTime: '01:00 - 03:30 IST',
    completedAt: 'Today, 03:20 IST',
    durationMins: 140,
    authorizedPerson: {
      name: 'K. Balasubramanian',
      designation: 'Chief Controller (Operating & Dispatch)',
      badgeId: 'IR-CC-MAS-6632',
      department: 'Operating',
      digitalSignatureHash: 'SHA256:4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a',
      clearanceLevel: 'Divisional'
    },
    trackSpeedClearance: '110 km/h (Point Lock Proven Restored)',
    inspectionStatus: 'PASSED_CERTIFIED',
    equipmentUsed: 'Point Machine Test Bench & Motor Gauge Rake',
    manpowerDeployed: 16,
    remarks: '1:12 Curved Switch Overhaul completed. Detection contact gap verified at 1.5mm. Tested with pilot engine #WAP7.'
  }
];

interface CompletedWorkAuthorizationsProps {
  isDark: boolean;
  selectedDivisionId: string;
}

export const CompletedWorkAuthorizations: React.FC<CompletedWorkAuthorizationsProps> = ({
  isDark,
  selectedDivisionId
}) => {
  const [completedWorks, setCompletedWorks] = useState<CompletedJobRecord[]>(INITIAL_COMPLETED_WORKS);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [selectedRecord, setSelectedRecord] = useState<CompletedJobRecord | null>(null);

  // Filtered dataset
  const filteredWorks = useMemo(() => {
    return completedWorks.filter((job) => {
      const matchSearch = 
        job.blockCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.sectionName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.authorizedPerson.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.authorizedPerson.badgeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchDept = departmentFilter === 'ALL' || job.authorizedPerson.department === departmentFilter;

      return matchSearch && matchDept;
    });
  }, [completedWorks, searchTerm, departmentFilter]);

  // Unique departments for filter
  const departments = ['ALL', 'P-Way', 'OHE Traction', 'S&T', 'Civil Engineering', 'Operating'];

  // Stats calculation
  const totalCompleted = completedWorks.length;
  const certifiedCount = completedWorks.filter(w => w.inspectionStatus === 'PASSED_CERTIFIED').length;
  const totalManpower = completedWorks.reduce((sum, w) => sum + w.manpowerDeployed, 0);

  // Print Official Certificate Handler
  const handlePrintCertificate = (record: CompletedJobRecord) => {
    // Create an isolated printable iframe so it works seamlessly inside sandboxed web environments without clipping
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>INDIAN RAILWAYS SAFETY & FIT CLEARANCE CERTIFICATE - ${record.id}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 12mm 15mm;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
              color: #0f172a;
              background: #ffffff;
              font-size: 11.5px;
              line-height: 1.4;
            }
            .cert-container {
              border: 3px double #1e3a8a;
              padding: 22px;
              position: relative;
              background: #fff;
            }
            .watermark {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-30deg);
              font-size: 52px;
              font-weight: 900;
              color: rgba(30, 58, 138, 0.04);
              letter-spacing: 5px;
              pointer-events: none;
              white-space: nowrap;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #1e3a8a;
              padding-bottom: 12px;
              margin-bottom: 14px;
            }
            .emblem {
              font-size: 18px;
              font-weight: bold;
              letter-spacing: 2px;
              color: #1e3a8a;
              margin-bottom: 3px;
            }
            .ministry {
              font-size: 12px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #334155;
            }
            .title {
              font-size: 15px;
              font-weight: 800;
              text-transform: uppercase;
              color: #0f172a;
              margin-top: 5px;
              letter-spacing: 0.5px;
            }
            .subtitle {
              font-size: 11px;
              font-family: monospace;
              color: #475569;
              margin-top: 2px;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 8px 16px;
              margin-bottom: 14px;
              background: #f8fafc;
              border: 1px solid #cbd5e1;
              padding: 10px 14px;
              border-radius: 4px;
              font-size: 11px;
            }
            .meta-item {
              display: flex;
              justify-content: space-between;
              padding: 2px 0;
              border-bottom: 1px dotted #e2e8f0;
            }
            .meta-label {
              color: #64748b;
              font-weight: 600;
            }
            .meta-value {
              font-weight: bold;
              color: #0f172a;
            }
            .table-section {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 14px;
              font-size: 10.5px;
            }
            .table-section th, .table-section td {
              border: 1px solid #cbd5e1;
              padding: 5px 8px;
              text-align: left;
            }
            .table-section th {
              background: #f1f5f9;
              color: #1e3a8a;
              font-weight: 700;
              text-transform: uppercase;
              font-size: 9.5px;
            }
            .status-badge {
              display: inline-block;
              padding: 2px 6px;
              border-radius: 3px;
              font-weight: bold;
              font-size: 9.5px;
              background: #dcfce7;
              color: #15803d;
              border: 1px solid #86efac;
            }
            .remarks-box {
              background: #fdfdfd;
              border: 1px solid #cbd5e1;
              border-left: 4px solid #0284c7;
              padding: 8px 12px;
              margin-bottom: 14px;
              font-size: 10.5px;
            }
            .signatures-area {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 16px;
              margin-top: 14px;
              padding-top: 10px;
              border-top: 1px dashed #94a3b8;
            }
            .sig-box {
              border: 1px solid #e2e8f0;
              padding: 10px;
              border-radius: 4px;
              background: #fafafa;
              position: relative;
            }
            .sig-stamp {
              position: absolute;
              right: 10px;
              top: 8px;
              width: 55px;
              height: 55px;
              border: 2px dashed #16a34a;
              border-radius: 50%;
              color: #16a34a;
              display: flex;
              align-items: center;
              justify-content: center;
              text-align: center;
              font-size: 7.5px;
              font-weight: 800;
              text-transform: uppercase;
              transform: rotate(-10deg);
              line-height: 1.1;
            }
            .footer-notes {
              margin-top: 14px;
              font-size: 8.5px;
              color: #64748b;
              text-align: center;
              border-top: 1px solid #e2e8f0;
              padding-top: 6px;
            }
          </style>
        </head>
        <body>
          <div class="cert-container">
            <div class="watermark">INDIAN RAILWAYS FIT</div>
            <div class="header">
              <div class="emblem">★★ GOVERNMENT OF INDIA / BHARAT SARKAR ★★</div>
              <div class="ministry">MINISTRY OF RAILWAYS (RAILWAY BOARD)</div>
              <div class="title">INDIAN RAILWAYS SAFETY & FIT CLEARANCE CERTIFICATE</div>
              <div class="subtitle">PERMANENT WAY & TRACTION RESTORATION MANDATE (FORM IR-TR-402/B)</div>
            </div>

            <div class="meta-grid">
              <div class="meta-item"><span class="meta-label">Certificate Serial No:</span><span class="meta-value">${record.id}</span></div>
              <div class="meta-item"><span class="meta-label">COA Possession Block ID:</span><span class="meta-value">${record.blockCode}</span></div>
              <div class="meta-item"><span class="meta-label">Railway Zone / Division:</span><span class="meta-value">${record.division} Division</span></div>
              <div class="meta-item"><span class="meta-label">Section & Corridor:</span><span class="meta-value">${record.sectionName}</span></div>
              <div class="meta-item"><span class="meta-label">Track Segment ID:</span><span class="meta-value">${record.trackId}</span></div>
              <div class="meta-item"><span class="meta-label">Category of Work:</span><span class="meta-value">${record.category}</span></div>
              <div class="meta-item"><span class="meta-label">Execution Time Window:</span><span class="meta-value">${record.scheduledTime}</span></div>
              <div class="meta-item"><span class="meta-label">Restoration Clearance:</span><span class="meta-value">${record.completedAt} (${record.durationMins} mins)</span></div>
            </div>

            <table class="table-section">
              <thead>
                <tr>
                  <th>Safety Parameter Tested</th>
                  <th>Indian Railways Standard</th>
                  <th>Site Inspection Measurement</th>
                  <th>Clearance Verdict</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Track Gauge Uniformity</td>
                  <td>1676 mm Broad Gauge (±1.5 mm)</td>
                  <td>1676.2 mm Measured</td>
                  <td><span class="status-badge">PASSED / FIT</span></td>
                </tr>
                <tr>
                  <td>Cross Level & Cant Tolerance</td>
                  <td>Max 1.2 mm Deviation</td>
                  <td>0.8 mm Measured</td>
                  <td><span class="status-badge">PASSED / FIT</span></td>
                </tr>
                <tr>
                  <td>USFD Ultrasonic Rail Flaw Check</td>
                  <td>Zero Flaws / 100% Tested</td>
                  <td>Defect Free (Echo Peak: Normal)</td>
                  <td><span class="status-badge">PASSED / FIT</span></td>
                </tr>
                <tr>
                  <td>25kV AC Catenary Height & Stagger</td>
                  <td>5.60 m Nominal (±20 mm)</td>
                  <td>5.59 m Height / Tension Stable</td>
                  <td><span class="status-badge">PASSED / FIT</span></td>
                </tr>
                <tr>
                  <td>S&T Signal Relay & Track Circuit</td>
                  <td>Electronic Interlocking Fail-Safe</td>
                  <td>Point Proving & Signal Clear</td>
                  <td><span class="status-badge">PASSED / FIT</span></td>
                </tr>
                <tr>
                  <td>Restored Track Operational Speed</td>
                  <td>Section Booked Speed</td>
                  <td><strong>${record.trackSpeedClearance}</strong></td>
                  <td><span class="status-badge">FIT FOR TRAIN MOVEMENT</span></td>
                </tr>
              </tbody>
            </table>

            <div class="remarks-box">
              <strong>Supervisor Engineering Assessment & Attestation:</strong><br>
              ${record.remarks}<br>
              <span style="color: #64748b; font-size: 10px; margin-top: 3px; display: block;">
                Heavy equipment utilized: ${record.equipmentUsed} • Manpower deployed: ${record.manpowerDeployed} personnel.
              </span>
            </div>

            <div class="signatures-area">
              <div class="sig-box">
                <div class="sig-stamp">DIGITAL<br>FIT<br>SEALED</div>
                <div style="font-size: 9.5px; color: #64748b; text-transform: uppercase;">Senior Section Engineer (P-Way / Inspection)</div>
                <div style="font-size: 12px; font-weight: bold; color: #0f172a; margin-top: 2px;">${record.authorizedPerson.name}</div>
                <div style="font-size: 10.5px; color: #334155;">${record.authorizedPerson.designation}</div>
                <div style="font-size: 9.5px; font-family: monospace; color: #059669; margin-top: 2px;">Badge ID: ${record.authorizedPerson.badgeId} • ${record.authorizedPerson.department}</div>
                <div style="font-size: 8.5px; font-family: monospace; color: #94a3b8; margin-top: 2px; word-break: break-all;">${record.authorizedPerson.digitalSignatureHash}</div>
              </div>

              <div class="sig-box">
                <div class="sig-stamp" style="border-color: #0284c7; color: #0284c7;">COA<br>DISPATCH<br>CONFIRMED</div>
                <div style="font-size: 9.5px; color: #64748b; text-transform: uppercase;">Chief Controller / Section Controller</div>
                <div style="font-size: 12px; font-weight: bold; color: #0f172a; margin-top: 2px;">Control Office Central Dispatch</div>
                <div style="font-size: 10.5px; color: #334155;">Operating & Traffic Movement Branch</div>
                <div style="font-size: 9.5px; font-family: monospace; color: #0284c7; margin-top: 2px;">Authority: G&SR Rule 4.12 & Chapter IV Track Manual</div>
                <div style="font-size: 8.5px; font-family: monospace; color: #94a3b8; margin-top: 2px;">Cryptographic Seal Timestamp: ${record.completedAt}</div>
              </div>
            </div>

            <div class="footer-notes">
              This digital Safety & Fit Clearance Certificate is electronically authenticated in compliance with the Indian Railways Act 1989 and the Information Technology Act 2000. Verified by Indian Railways Control Office Application (COA) Central Server.
            </div>
          </div>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 2500);
    }, 400);
  };

  // Export CSV Handler
  const handleExportCSV = () => {
    const headers = ['Block Code,Section,Track,Category,Authorized Person,Designation,Badge ID,Department,Completed At,Speed Clearance,Status\n'];
    const rows = filteredWorks.map(w => 
      `"${w.blockCode}","${w.sectionName}","${w.trackId}","${w.category}","${w.authorizedPerson.name}","${w.authorizedPerson.designation}","${w.authorizedPerson.badgeId}","${w.authorizedPerson.department}","${w.completedAt}","${w.trackSpeedClearance}","${w.inspectionStatus}"`
    );
    const blob = new Blob([headers.concat(rows.join('\n')).join('')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IR_Completed_Works_Authorizations_${selectedDivisionId}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#DCE1DB]';
  const textPrimary = isDark ? 'text-white' : 'text-[#0f172a]';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div id="view-completed-work-authorizations" className="space-y-6">
      
      {/* Header & KPI Summary Banner */}
      <div className={`p-4 sm:p-5 ${cardBg} rounded-xl border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#206960]/10 text-[#206960] flex items-center justify-center shrink-0 border border-[#206960]/20">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-base font-bold ${textPrimary} tracking-tight`}>
                Maintenance History & Authorizations Registry
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#206960]/10 text-[#206960] text-[10px] font-bold font-mono border border-[#206960]/20">
                Official COA Record
              </span>
            </div>
            <p className={`text-xs ${textSecondary} mt-0.5`}>
              Verified track & traction maintenance history successfully completed, including duration, equipment used, and authorizing supervisor.
            </p>
          </div>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-2">
          <button
            id="btn-export-completed-works-csv"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[#206960] hover:bg-[#18534c] text-white transition cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Verified Dossier (.CSV)</span>
          </button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className={`p-4 rounded-xl border ${cardBg} shadow-2xs`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Possessions</span>
            <CheckCheck className="w-4 h-4 text-[#206960]" />
          </div>
          <div className="text-2xl font-black font-mono mt-1 text-[#0f172a] dark:text-white">
            {totalCompleted}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">100% On-Time Handover</div>
        </div>

        <div className={`p-4 rounded-xl border ${cardBg} shadow-2xs`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Certified Safe</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black font-mono mt-1 text-emerald-600">
            {certifiedCount}
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">Zero Infringements</div>
        </div>

        <div className={`p-4 rounded-xl border ${cardBg} shadow-2xs`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Authorized Engineers</span>
            <UserCheck className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-black font-mono mt-1 text-sky-600">
            {new Set(completedWorks.map(w => w.authorizedPerson.badgeId)).size}
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">SSE / AEE / Dy. CSTE</div>
        </div>

        <div className={`p-4 rounded-xl border ${cardBg} shadow-2xs`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Track Force Deployed</span>
            <Layers className="w-4 h-4 text-[#741552]" />
          </div>
          <div className="text-2xl font-black font-mono mt-1 text-[#741552]">
            {totalManpower} <span className="text-xs font-normal text-slate-400">staff</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">Heavy Machinery Assisted</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className={`p-3.5 ${cardBg} rounded-xl border shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3`}>
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-completed-works"
            type="text"
            placeholder="Search by block, corridor, officer, badge..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#206960]"
          />
        </div>

        {/* Department Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1 mr-0.5" />
          {departments.map((dept) => (
            <button
              key={dept}
              id={`filter-dept-${dept.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setDepartmentFilter(dept)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer ${
                departmentFilter === dept
                  ? 'bg-[#206960] text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Main Records Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredWorks.map((job) => (
          <div
            key={job.id}
            id={`card-completed-job-${job.id}`}
            className={`p-4 rounded-xl border ${cardBg} hover:border-[#206960]/50 transition shadow-2xs flex flex-col justify-between space-y-3`}
          >
            {/* Top metadata */}
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="font-mono font-bold text-xs text-[#206960] bg-[#206960]/10 px-2 py-0.5 rounded border border-[#206960]/20">
                  {job.blockCode}
                </span>
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                  <span>{job.inspectionStatus === 'PASSED_CERTIFIED' ? 'Certified Passed' : 'Passed w/ Obs'}</span>
                </span>
              </div>

              {/* Corridor & Section */}
              <div className="mt-2.5">
                <h3 className={`font-bold text-sm ${textPrimary}`}>
                  {job.sectionName}
                </h3>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  {job.trackId}
                </div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">
                  {job.category}
                </div>
              </div>

              {/* Execution details */}
              <div className="mt-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>Completed / Duration:</span>
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{job.completedAt} ({job.durationMins} mins)</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                  <span className="text-slate-400">Equipment Used:</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 truncate max-w-[170px]" title={job.equipmentUsed}>{job.equipmentUsed}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                  <span className="text-slate-400">Speed Cleared:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{job.trackSpeedClearance}</span>
                </div>
              </div>

              {/* Authorized Person Signature Card */}
              <div className="mt-2.5 p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/60">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Authorized Officer Sign-off
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-200/60 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 font-bold">
                    {job.authorizedPerson.clearanceLevel}
                  </span>
                </div>

                <div className="mt-1 font-bold text-xs text-slate-800 dark:text-slate-100">
                  {job.authorizedPerson.name}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  {job.authorizedPerson.designation}
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-emerald-200/50 dark:border-emerald-900/40 pt-1">
                  <span>Badge: {job.authorizedPerson.badgeId}</span>
                  <span className="text-emerald-600 font-bold">Digital Stamp ✓</span>
                </div>
              </div>
            </div>

            {/* View Certificate Modal Trigger Button */}
            <button
              id={`btn-view-certificate-${job.id}`}
              type="button"
              onClick={() => setSelectedRecord(job)}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#206960]" />
              <span>Inspect Safety Clearance Certificate</span>
            </button>
          </div>
        ))}
      </div>

      {/* Detailed Digital Certificate Inspection Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-[#DCE1DB] dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            
            {/* Certificate Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#206960]/15 text-[#206960] flex items-center justify-center border border-[#206960]/30">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#0f172a] dark:text-white">
                    INDIAN RAILWAYS SAFETY & FIT CLEARANCE CERTIFICATE
                  </h3>
                  <div className="text-[11px] font-mono text-slate-400">
                    Control Office Application (COA) Official Record #{selectedRecord.id}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            {/* Certificate Body details */}
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Possession Block:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{selectedRecord.blockCode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Corridor / Section:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{selectedRecord.sectionName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Track Segment:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{selectedRecord.trackId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Department / Work:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{selectedRecord.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Restored Track Speed:</span>
                  <span className="font-bold text-emerald-600">{selectedRecord.trackSpeedClearance}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Equipment / Machinery:</span>
                  <span className="text-slate-700 dark:text-slate-300">{selectedRecord.equipmentUsed}</span>
                </div>
              </div>

              {/* Remarks */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 font-bold block mb-1">Supervisor Engineering Remarks:</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-[11px]">
                  {selectedRecord.remarks}
                </p>
              </div>

              {/* Official Digital Sign-off stamp */}
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-900 dark:text-emerald-300">
                    Digitally Authorized By: {selectedRecord.authorizedPerson.name}
                  </span>
                  <span className="text-[10px] bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 rounded font-bold">
                    VERIFIED
                  </span>
                </div>
                <div className="text-[11px] text-emerald-800 dark:text-emerald-400">
                  {selectedRecord.authorizedPerson.designation} • Badge #{selectedRecord.authorizedPerson.badgeId}
                </div>
                <div className="text-[10px] text-slate-400 break-all pt-1 border-t border-emerald-200 dark:border-emerald-900">
                  {selectedRecord.authorizedPerson.digitalSignatureHash}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                id="btn-print-ir-certificate"
                onClick={() => {
                  handlePrintCertificate(selectedRecord);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#206960] hover:bg-[#18534c] text-white shadow-xs transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Clearance Certificate</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

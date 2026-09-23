import React from 'react';
import { 
  Milestone, 
  Database, 
  Cpu, 
  ShieldCheck, 
  Workflow, 
  Layers, 
  ArrowRight, 
  AlertTriangle,
  Boxes,
  Compass,
  CheckCircle2,
  Calendar,
  Network,
  Users,
  Gauge
} from 'lucide-react';

interface ProductionRoadmapProps {
  isDark: boolean;
}

export const ProductionRoadmap: React.FC<ProductionRoadmapProps> = ({ isDark }) => {
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#DCE1DB]';
  const textPrimary = isDark ? 'text-white' : 'text-[#0f172a]';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div id="view-production-roadmap" className="space-y-6">
      
      {/* 0. Top Hero Block / Overview Card */}
      <div className={`p-5 ${cardBg} rounded-xl border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#206960]/10 text-[#206960] flex items-center justify-center shrink-0 border border-[#206960]/20">
            <Milestone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-base font-bold ${textPrimary} tracking-tight`}>
                Enterprise Production Roadmap & Target Architecture
              </h2>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-[#741552]/10 text-[#741552] border border-[#741552]/20">
                PROPOSAL DOCUMENT
              </span>
            </div>
            <p className={`text-xs ${textSecondary} mt-0.5`}>
              Blueprint for transitioning from our fully functional single-division prototype to an enterprise-wide, microservices-backed production system.
            </p>
          </div>
        </div>
      </div>

      {/* 1. Comparison Table: Prototype vs Production Target */}
      <div className={`${cardBg} rounded-xl border shadow-xs overflow-hidden`}>
        <div className="p-4 border-b border-[#DCE1DB] dark:border-slate-800 bg-[#f8fafc] dark:bg-slate-900/50">
          <h3 className={`text-xs font-black uppercase tracking-wider ${textPrimary} flex items-center gap-2`}>
            <Compass className="w-4 h-4 text-[#206960]" />
            Architecture Shift: Sandbox Prototype vs. Production Enterprise
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#DCE1DB] dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 font-bold text-slate-500 uppercase text-[10px]">
                <th className="py-3 px-4 w-1/5">Engineering Pillar</th>
                <th className="py-3 px-4 w-2/5 text-[#206960] bg-[#206960]/5">Sandbox Prototype (Current)</th>
                <th className="py-3 px-4 w-2/5 text-[#741552] bg-[#741552]/5">Target Production Environment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr className="hover:bg-[#f8fafc] dark:hover:bg-slate-900/10">
                <td className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">Data Persistence</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#206960]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">In-Memory Application State</div>
                  <div className="mt-0.5">Telemetry arrays stored in React state with basic local storage synchronicity.</div>
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#741552]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">PostgreSQL Relational Cluster</div>
                  <div className="mt-0.5">High-availability SQL database with replication logs and historical timeseries tracking.</div>
                </td>
              </tr>
              <tr className="hover:bg-[#f8fafc] dark:hover:bg-slate-900/10">
                <td className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">Routing & Networks</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#206960]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Python NetworkX Graph Topology</div>
                  <div className="mt-0.5">Dijkstra algorithm detours and static station layouts loaded via network data files.</div>
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#741552]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Dynamic GIS Network Integration</div>
                  <div className="mt-0.5">1:1 geographic coordinates from Indian Railways map server with live signal block coordinates.</div>
                </td>
              </tr>
              <tr className="hover:bg-[#f8fafc] dark:hover:bg-slate-900/10">
                <td className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">Optimization Engine</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#206960]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Rule-Based Conflict Mitigation</div>
                  <div className="mt-0.5">Heuristics-driven priority sorting and prompt-engineered Gemini model recommendations.</div>
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#741552]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Google OR-Tools CP-SAT / MILP</div>
                  <div className="mt-0.5">Mathematical solver executing global optimal linear programming to resolve complex track clashing.</div>
                </td>
              </tr>
              <tr className="hover:bg-[#f8fafc] dark:hover:bg-slate-900/10">
                <td className="py-3 px-4 font-bold text-slate-700 dark:text-slate-300">Deployment & Scaling</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#206960]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Vite React Frontend Host</div>
                  <div className="mt-0.5">Single-bundle client-side app showcasing divisions through static data structures.</div>
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 bg-[#741552]/2">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Dockerized Microservices (Kubernetes)</div>
                  <div className="mt-0.5">Autoscaling containers exposing APIs to communicate directly with division headquarters.</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. DARC Pipeline Diagram (Data, Asset, Resources, Constraints) */}
      <div className={`${cardBg} rounded-xl border p-5 shadow-xs`}>
        <div className="pb-3 border-b border-[#DCE1DB] dark:border-slate-800 mb-5">
          <h3 className={`text-xs font-black uppercase tracking-wider ${textPrimary} flex items-center gap-2`}>
            <Workflow className="w-4 h-4 text-[#206960]" />
            DARC Pipeline: Production Flow Architecture
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">
            How target assets, human schedules, and operational restrictions feed systematically into the core planning dashboards.
          </p>
        </div>

        {/* 4 Inputs (D-A-R-C) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 text-center">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto flex items-center justify-center font-black text-slate-800 dark:text-white text-xs mb-2">
              D
            </div>
            <div className="font-bold text-xs text-slate-800 dark:text-slate-100">Data Feed</div>
            <div className="text-[11px] text-slate-500 mt-1">Track occupancy profiles, layout dimensions &amp; current section capacity rules.</div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 text-center">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto flex items-center justify-center font-black text-slate-800 dark:text-white text-xs mb-2">
              A
            </div>
            <div className="font-bold text-xs text-slate-800 dark:text-slate-100">Asset Registries</div>
            <div className="text-[11px] text-slate-500 mt-1">Tamping machines, tower wagons, dynamic vehicle diagnostics &amp; live telemetry.</div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 text-center">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto flex items-center justify-center font-black text-slate-800 dark:text-white text-xs mb-2">
              R
            </div>
            <div className="font-bold text-xs text-slate-800 dark:text-slate-100">Resources Pool</div>
            <div className="text-[11px] text-slate-500 mt-1">Authorized engineering teams, supervisory staff assignments, and work rosters.</div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 text-center">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto flex items-center justify-center font-black text-slate-800 dark:text-white text-xs mb-2">
              C
            </div>
            <div className="font-bold text-xs text-slate-800 dark:text-slate-100">Constraints Desk</div>
            <div className="text-[11px] text-slate-500 mt-1">Headway safety buffers, line speed restrictions, station signals &amp; weather reports.</div>
          </div>
        </div>

        {/* Arrow to Next Blocks */}
        <div className="flex justify-center my-4">
          <ArrowRight className="w-5 h-5 text-[#206960] rotate-90 md:rotate-0" />
        </div>

        {/* Middle Stage: AI & Optimization Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/10 rounded-xl border border-emerald-200/60 dark:border-emerald-800/40 text-center">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto mb-2">
              <Boxes className="w-4 h-4" />
            </div>
            <div className="font-bold text-xs text-emerald-800 dark:text-emerald-300">Predictive Modeling</div>
            <div className="text-[11px] text-slate-500 mt-1">Neural networks forecasting exact block duration requirements, track wearing indexes, and failure risk coefficients.</div>
          </div>

          <div className="p-4 bg-[#741552]/5 rounded-xl border border-[#741552]/15 text-center">
            <div className="w-7 h-7 rounded-lg bg-[#741552]/10 text-[#741552] flex items-center justify-center mx-auto mb-2">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="font-bold text-xs text-[#741552] dark:text-[#a22f77]">Optimization Core</div>
            <div className="text-[11px] text-slate-500 mt-1">Constraint Programming (Google OR-Tools CP-SAT) solving mathematical formulations for optimal multi-line track allocation.</div>
          </div>

          <div className="p-4 bg-teal-50/50 dark:bg-teal-950/10 rounded-xl border border-teal-200/60 dark:border-teal-800/40 text-center">
            <div className="w-7 h-7 rounded-lg bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 flex items-center justify-center mx-auto mb-2">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="font-bold text-xs text-teal-800 dark:text-teal-300">Safety & Rules Validator</div>
            <div className="text-[11px] text-slate-500 mt-1">Rigid validator module inspecting generated plans against absolute signaling distance and train headway collision rules.</div>
          </div>
        </div>

        {/* Arrow to Dashboard */}
        <div className="flex justify-center my-4">
          <ArrowRight className="w-5 h-5 text-[#206960] rotate-90 md:rotate-0" />
        </div>

        {/* Output Block */}
        <div className="p-3 bg-[#f8fafc] dark:bg-slate-900/40 rounded-xl border border-[#DCE1DB] dark:border-slate-800 text-center font-bold text-xs text-slate-700 dark:text-slate-200">
          🎯 Real-Time Operational Planner Dashboard &amp; Division Dispatch Terminal
        </div>
      </div>

      {/* 3. Horizontal Stepper for Pilot Rollout */}
      <div className={`${cardBg} rounded-xl border p-5 shadow-xs`}>
        <div className="pb-3 border-b border-[#DCE1DB] dark:border-slate-800 mb-5">
          <h3 className={`text-xs font-black uppercase tracking-wider ${textPrimary} flex items-center gap-2`}>
            <Layers className="w-4 h-4 text-[#206960]" />
            Pilot Rollout Stepper Phase
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          
          {/* Phase 1 */}
          <div className="relative space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-[#206960] text-white flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h4 className="font-bold text-xs text-[#206960] uppercase tracking-wider">Simulate</h4>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              Benchmarking of CP-SAT optimization mathematical solvers against historical division dispatcher databases and synthetic workload models.
            </p>
          </div>

          {/* Phase 2 */}
          <div className="relative space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-[#206960] text-white flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h4 className="font-bold text-xs text-[#206960] uppercase tracking-wider">Pilot Deployment</h4>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              Shadow-testing running real-time recommendation overlays for a single busy trunk corridor (e.g., Delhi Ghaziabad section) for dispatch verification.
            </p>
          </div>

          {/* Phase 3 */}
          <div className="relative space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-[#206960] text-white flex items-center justify-center font-bold text-xs">
                3
              </div>
              <h4 className="font-bold text-xs text-[#206960] uppercase tracking-wider">Scale Zone-Wide</h4>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
              Full API-driven microservices rollout supporting multi-division coordination with live synchronization to COA systems.
            </p>
          </div>

        </div>
      </div>

      {/* 4. Strict Safety Principle Callout Box */}
      <div className="p-4 rounded-xl border-2 border-[#741552]/40 bg-[#741552]/2 dark:bg-[#741552]/5 text-xs">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#741552] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-[#741552]">Strict Safety Principle Directive</h4>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-[11px]">
              Optimizer suggestions are never allowed to violate encoded safety/possession rules. Infeasible runs automatically fall back to a rule-based feasible plan. The system remains decision-support only — human approval is always required before execution.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

import React from 'react';
import {
  LayoutDashboard,
  Activity,
  BrainCircuit,
  SprayCan,
  Droplets,
  ClipboardList,
  RotateCcw,
  X,
  LogOut,
} from 'lucide-react';
import NemaGuardLogo from './NemaGuardLogo';
import { useNemaGuard } from '../context/NemaGuardContext';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
  { id: 'sensors', label: 'Live Sensor Monitoring', icon: Activity },
  { id: 'ai-risk', label: 'AI Risk Analysis', icon: BrainCircuit },
  { id: 'sprayer', label: 'Nematode Sprayer Control', icon: SprayCan },
  { id: 'irrigation', label: 'Smart Irrigation', icon: Droplets },
  { id: 'history', label: 'Treatment History', icon: ClipboardList },
];

export default function Sidebar({ mobileOpen, setMobileOpen, onLogout }) {
  const { activeTab, setActiveTab, stats, resetDemoData } = useNemaGuard();

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-forest-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-forest-800 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-limeaccent-400 shadow-lg shadow-limeaccent-400/20">
              <NemaGuardLogo className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">NemaGuard</h1>
              <p className="text-[11px] font-medium text-limeaccent-400">
                Precision Bio-Pest Control
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-slate-300 hover:bg-forest-800 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/60">
            Control Modules
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const hotspotBadge =
              item.id === 'sprayer'
                ? stats.potentialHotspots + stats.highRiskZones
                : 0;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-limeaccent-400 text-forest-950 shadow-md shadow-limeaccent-400/15'
                    : 'text-emerald-100/80 hover:bg-forest-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-forest-950' : 'text-limeaccent-400/80 group-hover:text-limeaccent-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {hotspotBadge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-forest-950 text-limeaccent-400'
                        : 'bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    {hotspotBadge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* System Status & Reset */}
        <div className="border-t border-forest-800 p-4 space-y-3">
          <div className="rounded-xl bg-forest-900/90 p-3 border border-forest-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-200/80">Simulated IoT Mesh</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-limeaccent-400">
                <span className="h-2 w-2 rounded-full bg-limeaccent-400 animate-pulse" />
                {stats.activeSensors}/{stats.totalZones} Active
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-200/60">
              Synthetic soil telemetry active. No external hardware or APIs required.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={resetDemoData}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-forest-700 bg-forest-900 px-2.5 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-forest-800 hover:text-limeaccent-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data
            </button>
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-forest-700 bg-forest-900 px-2.5 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-red-950/60 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

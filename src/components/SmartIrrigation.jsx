import React, { useState } from 'react';
import {
  Droplets,
  AlertTriangle,
  Power,
  Waves,
  CheckCircle2,
  ShieldAlert,
  Clock,
} from 'lucide-react';
import { useNemaGuard } from '../context/NemaGuardContext';

export default function SmartIrrigation() {
  const { state, stats, triggerIrrigation, toggleAutoIrrigation } = useNemaGuard();
  const [feedback, setFeedback] = useState(null);
  const [confirmZone, setConfirmZone] = useState(null);

  const dryZones = state.zones.filter(
    (z) => z.moisture < state.thresholds.irrigationTrigger
  );
  const excessZones = state.zones.filter(
    (z) => z.moisture >= state.thresholds.excessWaterBlock
  );

  const getWaterRequirement = (moisture) => {
    if (moisture < state.thresholds.moistureDryWarning) {
      return { label: 'High Water Need', badge: 'bg-red-100 text-red-700' };
    }
    if (moisture < state.thresholds.irrigationTrigger) {
      return { label: 'Irrigation Recommended', badge: 'bg-amber-100 text-amber-800' };
    }
    if (moisture < state.thresholds.excessWaterBlock) {
      return { label: 'Optimal Moisture', badge: 'bg-emerald-100 text-emerald-700' };
    }
    return { label: 'Excess Moisture — Do Not Irrigate', badge: 'bg-sky-100 text-sky-800' };
  };

  const handleManualApprove = (zone) => {
    if (zone.moisture >= state.thresholds.excessWaterBlock) {
      const res = triggerIrrigation(zone.id, 'Manual Blocked', 150);
      setFeedback({ type: 'warning', text: res.message });
      return;
    }
    setConfirmZone(zone);
  };

  const executeApprovedIrrigation = () => {
    if (!confirmZone) return;
    const res = triggerIrrigation(confirmZone.id, 'Manual Approved', 150);
    setFeedback({
      type: res.ok ? 'success' : 'warning',
      text: res.message,
    });
    setConfirmZone(null);
  };

  const runAutoSimulation = () => {
    if (!state.autoIrrigationEnabled) {
      setFeedback({
        type: 'warning',
        text: 'Automatic irrigation mode is currently OFF. Turn it ON to run automatic zone checks.',
      });
      return;
    }
    if (dryZones.length === 0) {
      setFeedback({
        type: 'success',
        text: 'All zones are currently above the configured irrigation threshold. No water dispensed.',
      });
      return;
    }
    const target = dryZones[0];
    const res = triggerIrrigation(target.id, 'Automatic Simulation', 140);
    setFeedback({
      type: res.ok ? 'success' : 'warning',
      text: `Auto-controller checked dry zones: ${res.message}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Summary & Auto Control */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Water Consumption</p>
          <p className="mt-1.5 text-2xl font-bold text-forest-950">
            {stats.totalWaterConsumption.toLocaleString()} L
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Across {state.irrigationHistory.length} recorded cycles
          </p>
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Zones Needing Water</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-600">{dryZones.length}</p>
          <p className="mt-1 text-[11px] text-slate-500">
            Below {state.thresholds.irrigationTrigger}% moisture threshold
          </p>
        </div>

        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Over-Watering Locked</p>
          <p className="mt-1.5 text-2xl font-bold text-sky-700">{excessZones.length}</p>
          <p className="mt-1 text-[11px] text-slate-500">
            Blocked above {state.thresholds.excessWaterBlock}% moisture
          </p>
        </div>

        <div className="rounded-2xl border border-forest-800/20 bg-forest-900 p-5 text-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-limeaccent-400">
              Auto-Irrigation Mode
            </span>
            <button
              onClick={toggleAutoIrrigation}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                state.autoIrrigationEnabled
                  ? 'bg-limeaccent-400 text-forest-950'
                  : 'bg-forest-800 text-slate-300'
              }`}
            >
              <Power className="h-3 w-3" />
              {state.autoIrrigationEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <button
            onClick={runAutoSimulation}
            className="mt-3 w-full rounded-xl bg-forest-800 py-2 text-xs font-semibold text-white hover:bg-forest-700 transition"
          >
            Simulate Auto-Check Cycle
          </button>
        </div>
      </div>

      {/* Excess Watering Warning Banner */}
      {excessZones.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
          <div>
            <p className="font-bold">
              Excess Moisture Protection Active ({excessZones.map((z) => z.id).join(', ')})
            </p>
            <p className="mt-0.5 text-sky-900/90">
              Moisture exceeds {state.thresholds.excessWaterBlock}%. Manual and automatic
              irrigation controls are locked on these zones to prevent root hypoxia and
              runoff.
            </p>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold ${
            feedback.type === 'warning'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.type === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Zone-wise Irrigation Table */}
      <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-forest-950">
              Zone-Wise Soil Moisture & Valve Control
            </h3>
            <p className="text-xs text-slate-500">
              Approve simulated irrigation when moisture drops below{' '}
              {state.thresholds.irrigationTrigger}%
            </p>
          </div>
          <Waves className="h-5 w-5 text-sky-600" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-3 font-semibold">Zone ID</th>
                <th className="pb-3 font-semibold">Crop Plot</th>
                <th className="pb-3 font-semibold">Soil Moisture</th>
                <th className="pb-3 font-semibold">Water Requirement</th>
                <th className="pb-3 font-semibold text-right">Valve Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.zones.map((zone) => {
                const req = getWaterRequirement(zone.moisture);
                const isOverWet = zone.moisture >= state.thresholds.excessWaterBlock;
                const needsWater = zone.moisture < state.thresholds.irrigationTrigger;

                return (
                  <tr key={zone.id} className="hover:bg-cream-50/70">
                    <td className="py-3 font-bold text-forest-950">{zone.id}</td>
                    <td className="py-3 text-slate-600">{zone.cropBlock}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full ${
                              isOverWet
                                ? 'bg-sky-500'
                                : needsWater
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, zone.moisture)}%` }}
                          />
                        </div>
                        <span className="font-bold text-forest-950">{zone.moisture}%</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${req.badge}`}
                      >
                        {req.label}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleManualApprove(zone)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                          isOverWet
                            ? 'bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-700'
                            : needsWater
                              ? 'bg-limeaccent-400 text-forest-950 hover:bg-limeaccent-500'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-cream-50'
                        }`}
                      >
                        <Droplets className="h-3.5 w-3.5" />
                        {isOverWet
                          ? 'Locked (High Moisture)'
                          : needsWater
                            ? 'Approve Irrigation'
                            : 'Manual Pulse (ON)'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Irrigation History */}
      <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-base font-bold text-forest-950">Irrigation History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-3 font-semibold">Cycle ID</th>
                <th className="pb-3 font-semibold">Zone</th>
                <th className="pb-3 font-semibold">Mode</th>
                <th className="pb-3 font-semibold">Volume</th>
                <th className="pb-3 font-semibold">Moisture Change</th>
                <th className="pb-3 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.irrigationHistory.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 font-mono font-semibold text-slate-700">
                    {item.id}
                  </td>
                  <td className="py-2.5 font-bold text-forest-950">{item.zoneId}</td>
                  <td className="py-2.5 text-slate-700">{item.mode}</td>
                  <td className="py-2.5 font-semibold text-sky-700">
                    {item.litersUsed} L
                  </td>
                  <td className="py-2.5 text-emerald-700 font-semibold">
                    {item.moistureBefore}% → {item.moistureAfter}%
                  </td>
                  <td className="py-2.5 text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(item.timestamp).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Farmer Irrigation Approval Modal */}
      {confirmZone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-forest-950">
              Approve Simulated Irrigation — {confirmZone.id}
            </h3>
            <p className="text-xs text-slate-600">
              Current soil moisture is <strong>{confirmZone.moisture}%</strong>. Approve
              dispensing <strong>150 Liters</strong> of simulated drip irrigation?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmZone(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={executeApprovedIrrigation}
                className="rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-limeaccent-400"
              >
                Confirm & Irrigate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  SprayCan,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  OctagonAlert,
  Bug,
  Info,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useNemaGuard } from '../context/NemaGuardContext';
import { NEMATODE_SPECIES } from '../utils/riskEngine';

export default function NematodeSprayerControl() {
  const {
    state,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    createTreatmentRecord,
    finalizeTreatmentRecord,
    navigateTo,
  } = useNemaGuard();

  const hotspots = state.zones.filter((z) => z.status !== 'Normal');

  const [selectedSpeciesId, setSelectedSpeciesId] = useState(
    selectedZone.lastAnalysis?.recommendedSpecies?.id || NEMATODE_SPECIES[2].id
  );
  const [sprayLiters, setSprayLiters] = useState(45);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Active spraying simulation state
  const [sprayingState, setSprayingState] = useState({
    active: false,
    treatmentId: null,
    zoneId: null,
    progress: 0,
    completed: false,
    stopped: false,
    timestamp: null,
  });

  const intervalRef = useRef(null);

  useEffect(() => {
    const recId = selectedZone.lastAnalysis?.recommendedSpecies?.id;
    if (recId) setSelectedSpeciesId(recId);
  }, [selectedZone.id]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const chosenSpecies =
    NEMATODE_SPECIES.find((s) => s.id === selectedSpeciesId) || NEMATODE_SPECIES[2];

  const handleConfirmAndStartSpray = () => {
    setShowConfirmModal(false);

    const trtId = createTreatmentRecord({
      zoneId: selectedZone.id,
      speciesName: chosenSpecies.name,
      quantityLiters: Number(sprayLiters),
      nematodeDose: chosenSpecies.dosageRange,
      notes: `Targeted bio-control for ${selectedZone.status} (Score ${selectedZone.riskScore}/100).`,
    });

    setSprayingState({
      active: true,
      treatmentId: trtId,
      zoneId: selectedZone.id,
      progress: 0,
      completed: false,
      stopped: false,
      timestamp: new Date().toISOString(),
    });

    if (intervalRef.current) clearInterval(intervalRef.current);
    let currentProgress = 0;

    intervalRef.current = setInterval(() => {
      currentProgress += 10;
      if (currentProgress >= 100) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        finalizeTreatmentRecord(trtId, { emergencyStopped: false });
        setSprayingState((prev) => ({
          ...prev,
          active: false,
          progress: 100,
          completed: true,
          stopped: false,
        }));
      } else {
        setSprayingState((prev) => ({
          ...prev,
          progress: currentProgress,
        }));
      }
    }, 350);
  };

  const handleEmergencyStop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (sprayingState.treatmentId) {
      finalizeTreatmentRecord(sprayingState.treatmentId, { emergencyStopped: true });
    }
    setSprayingState((prev) => ({
      ...prev,
      active: false,
      completed: false,
      stopped: true,
    }));
  };

  const currentTreatmentStatus = sprayingState.active
    ? 'Spraying in Progress'
    : sprayingState.stopped
      ? 'Emergency Stopped'
      : sprayingState.completed
        ? 'Completed'
        : 'Pending Farmer Approval';

  return (
    <div className="space-y-6">
      {/* Important Safety & Biological Control Notice */}
      <div className="rounded-2xl border border-forest-800/20 bg-emerald-50 p-4 text-xs text-forest-950">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
          <div>
            <p className="font-bold">
              Human-in-the-Loop Biological Sprayer Safeguard
            </p>
            <p className="mt-0.5 leading-relaxed text-slate-700">
              NemaGuard never activates nematode spraying automatically. Explicit farmer
              approval is mandatory.{' '}
              <strong>
                Sensor readings alone do not identify the exact nematode species or dosage
              </strong>
              —species selection depends on the confirmed target underground pest and soil
              application suitability.
            </p>
          </div>
        </div>
      </div>

      {/* Main Layout: Left Hotspot List, Right Sprayer Console */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Step 1 & 2: Detected Hotspots List */}
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-forest-950">
                Detected Hotspot Zones
              </h3>
              <p className="text-xs text-slate-500">
                Select a suspected or confirmed hotspot
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {hotspots.length} Active
            </span>
          </div>

          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {hotspots.map((z) => {
              const isSelected = z.id === selectedZoneId;
              return (
                <button
                  key={z.id}
                  onClick={() => setSelectedZoneId(z.id)}
                  disabled={sprayingState.active}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-forest-800 bg-forest-900 text-white shadow-md'
                      : 'border-slate-200 bg-cream-50 hover:border-forest-700/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{z.id}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        z.status === 'High-Risk Hotspot'
                          ? 'bg-red-500 text-white'
                          : 'bg-amber-400 text-forest-950'
                      }`}
                    >
                      {z.status}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-xs ${
                      isSelected ? 'text-emerald-100' : 'text-slate-600'
                    }`}
                  >
                    {z.cropBlock}
                  </p>
                  <div
                    className={`mt-2 flex items-center justify-between text-[11px] font-semibold ${
                      isSelected ? 'text-limeaccent-400' : 'text-slate-500'
                    }`}
                  >
                    <span>Risk Score: {z.riskScore}/100</span>
                    <span>
                      M: {z.moisture}% • {z.temperature}°C
                    </span>
                  </div>
                </button>
              );
            })}

            {hotspots.length === 0 && (
              <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center text-xs text-emerald-800">
                All zones are currently within Normal thresholds. You can still inspect any
                zone in Live Sensor Monitoring or Reset Demo Data.
              </div>
            )}
          </div>
        </div>

        {/* Step 3–11: Sprayer Control & Biological Species Guide */}
        <div className="xl:col-span-2 space-y-6">
          {/* Selected Zone Control Card */}
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Precision Nematode Sprayer Unit
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-forest-950">
                  {selectedZone.id} — {selectedZone.cropBlock}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  AI Risk Assessment: <strong>{selectedZone.riskLevel}</strong> (Score{' '}
                  {selectedZone.riskScore}/100) • Moisture {selectedZone.moisture}%, Temp{' '}
                  {selectedZone.temperature}°C
                </p>
              </div>

              <div className="text-right">
                <span className="text-[11px] font-semibold uppercase text-slate-400 block">
                  Treatment Status
                </span>
                <span
                  className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                    currentTreatmentStatus === 'Completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : currentTreatmentStatus === 'Spraying in Progress'
                        ? 'bg-limeaccent-400 text-forest-950 animate-pulse'
                        : currentTreatmentStatus === 'Emergency Stopped'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {currentTreatmentStatus}
                </span>
              </div>
            </div>

            {/* Control Parameters */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Biological Agent (Farmer Confirmed Species)
                </label>
                <select
                  value={selectedSpeciesId}
                  onChange={(e) => setSelectedSpeciesId(e.target.value)}
                  disabled={sprayingState.active}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-cream-50 px-3.5 py-2.5 text-sm font-semibold text-forest-950 focus:border-forest-700 focus:outline-none"
                >
                  {NEMATODE_SPECIES.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name} ({sp.genus})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Simulated Spraying Quantity (Liters Suspension)
                </label>
                <div className="mt-1.5 flex items-center gap-3">
                  <input
                    type="range"
                    min="20"
                    max="80"
                    step="5"
                    value={sprayLiters}
                    onChange={(e) => setSprayLiters(e.target.value)}
                    disabled={sprayingState.active}
                    className="flex-1 accent-forest-800"
                  />
                  <span className="w-16 rounded-xl bg-cream-100 py-2 text-center text-sm font-bold text-forest-950">
                    {sprayLiters} L
                  </span>
                </div>
              </div>
            </div>

            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-[11px] text-slate-500">Selected Zone</p>
                <p className="mt-0.5 text-sm font-bold text-forest-950">
                  {selectedZone.id}
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-[11px] text-slate-500">Risk Level</p>
                <p className="mt-0.5 text-sm font-bold text-forest-950">
                  {selectedZone.riskLevel}
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-[11px] text-slate-500">Simulated Quantity</p>
                <p className="mt-0.5 text-sm font-bold text-forest-950">{sprayLiters} L</p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-[11px] text-slate-500">Timestamp</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-forest-950">
                  <Clock className="h-3.5 w-3.5 text-forest-700" />
                  {sprayingState.timestamp
                    ? new Date(sprayingState.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })
                    : 'Ready'}
                </p>
              </div>
            </div>

            {/* Spraying Progress Bar */}
            {(sprayingState.active || sprayingState.completed || sprayingState.stopped) && (
              <div
                className={`rounded-2xl border p-4 space-y-3 ${
                  sprayingState.stopped
                    ? 'border-red-300 bg-red-50'
                    : sprayingState.completed
                      ? 'border-emerald-300 bg-emerald-50'
                      : 'border-limeaccent-500 bg-forest-950 text-white'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>
                    {sprayingState.active &&
                      `Spraying ${chosenSpecies.name} in ${sprayingState.zoneId}...`}
                    {sprayingState.completed &&
                      `Completed! ${sprayingState.zoneId} biological treatment logged in Treatment History.`}
                    {sprayingState.stopped &&
                      `Emergency Stop activated! Sprayer halted at ${sprayingState.progress}% in ${sprayingState.zoneId}.`}
                  </span>
                  <span>{sprayingState.progress}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-black/15">
                  <div
                    className={`h-full transition-all duration-300 ${
                      sprayingState.stopped
                        ? 'bg-red-600'
                        : sprayingState.completed
                          ? 'bg-emerald-600'
                          : 'bg-limeaccent-400'
                    }`}
                    style={{ width: `${sprayingState.progress}%` }}
                  />
                </div>
                {sprayingState.completed && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => navigateTo('history')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-forest-900 px-3 py-1.5 text-xs font-bold text-limeaccent-400 hover:bg-forest-800"
                    >
                      View Treatment History
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons: Approve Treatment & Emergency Stop */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                onClick={() => setShowConfirmModal(true)}
                disabled={sprayingState.active}
                className="inline-flex items-center gap-2 rounded-xl bg-limeaccent-400 px-6 py-3 text-sm font-extrabold text-forest-950 shadow-sm transition hover:bg-limeaccent-500 disabled:opacity-50"
              >
                <SprayCan className="h-4 w-4" />
                Approve Treatment
              </button>

              <button
                onClick={handleEmergencyStop}
                disabled={!sprayingState.active}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-red-700 disabled:bg-red-200 disabled:text-red-400"
              >
                <OctagonAlert className="h-4 w-4" />
                Emergency Stop
              </button>
            </div>
          </div>

          {/* Beneficial Entomopathogenic Nematode Reference Cards */}
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-forest-950">
                  Entomopathogenic Nematode Species Guide
                </h3>
                <p className="text-xs text-slate-500">
                  Species selection depends on target underground insect pest and soil
                  application suitability (Steinernema & Heterorhabditis).
                </p>
              </div>
              <Bug className="h-5 w-5 text-forest-700 shrink-0" />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {NEMATODE_SPECIES.map((sp) => {
                const isChosen = sp.id === selectedSpeciesId;
                return (
                  <div
                    key={sp.id}
                    onClick={() => !sprayingState.active && setSelectedSpeciesId(sp.id)}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      isChosen
                        ? 'border-forest-800 bg-emerald-50/70 ring-1 ring-forest-700'
                        : 'border-slate-200 bg-cream-50 hover:border-forest-700/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-forest-900 px-2 py-0.5 text-[10px] font-bold text-limeaccent-400">
                        {sp.genus}
                      </span>
                      {isChosen && (
                        <CheckCircle2 className="h-4 w-4 text-forest-700" />
                      )}
                    </div>
                    <h4 className="mt-2 text-sm font-bold italic text-forest-950">
                      {sp.name}
                    </h4>
                    <p className="mt-1 text-[11px] font-semibold text-slate-700">
                      {sp.strategy}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-600">
                      <strong>Targets:</strong> {sp.targetPests.join(', ')}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      <strong>Window:</strong> {sp.optimalTemp}, {sp.optimalMoisture}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      {sp.notes}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-cream-100 px-3.5 py-2.5 text-[11px] text-slate-700">
              <Info className="h-4 w-4 shrink-0 text-forest-700" />
              <span>
                Advisory note: Soil moisture/temperature telemetry guides application
                timing, not definitive pest identification. Always verify target pest
                before selecting <em>Steinernema</em> vs. <em>Heterorhabditis</em>.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Farmer Approval Confirmation Popup */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-forest-950">
                  Confirm Biological Treatment Activation
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Explicit farmer approval is required before activating the simulated
                  nematode sprayer in <strong>{selectedZone.id}</strong>.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-cream-50 p-4 text-xs space-y-2 border border-cream-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Target Zone:</span>
                <span className="font-bold text-forest-950">{selectedZone.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">AI Risk Level:</span>
                <span className="font-bold text-forest-950">
                  {selectedZone.riskLevel} ({selectedZone.riskScore}/100)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Selected Species:</span>
                <span className="font-bold italic text-forest-950">
                  {chosenSpecies.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Simulated Volume:</span>
                <span className="font-bold text-forest-950">{sprayLiters} Liters</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAndStartSpray}
                className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-xs font-bold text-limeaccent-400 hover:bg-forest-800"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm & Start Spraying
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

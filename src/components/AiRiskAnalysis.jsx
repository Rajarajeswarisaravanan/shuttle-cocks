import React, { useState } from 'react';
import {
  BrainCircuit,
  Sliders,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Droplets,
  Thermometer,
  Wind,
  SprayCan,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { useNemaGuard } from '../context/NemaGuardContext';
import { DEFAULT_THRESHOLDS } from '../utils/riskEngine';

export default function AiRiskAnalysis() {
  const {
    state,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    runAiAnalysis,
    updateThresholds,
    navigateTo,
  } = useNemaGuard();

  const [showSettings, setShowSettings] = useState(false);
  const [draftThresholds, setDraftThresholds] = useState(state.thresholds);
  const [analysisJustRan, setAnalysisJustRan] = useState(false);

  const analysis = selectedZone.lastAnalysis;

  const handleRunAnalysis = () => {
    runAiAnalysis(selectedZone.id);
    setAnalysisJustRan(true);
    setTimeout(() => setAnalysisJustRan(false), 1800);
  };

  const handleSaveThresholds = (e) => {
    e.preventDefault();
    updateThresholds({
      moistureDryWarning: Number(draftThresholds.moistureDryWarning),
      moistureModerateMax: Number(draftThresholds.moistureModerateMax),
      moistureSuitableMax: Number(draftThresholds.moistureSuitableMax),
      tempLowWarning: Number(draftThresholds.tempLowWarning),
      tempNormalMax: Number(draftThresholds.tempNormalMax),
      irrigationTrigger: Number(draftThresholds.irrigationTrigger),
      excessWaterBlock: Number(draftThresholds.excessWaterBlock),
    });
    setShowSettings(false);
  };

  const handleResetThresholds = () => {
    setDraftThresholds(DEFAULT_THRESHOLDS);
    updateThresholds(DEFAULT_THRESHOLDS);
  };

  const getScoreColor = (score) => {
    if (score >= 61) return 'text-red-600';
    if (score >= 31) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const getScoreBarColor = (score) => {
    if (score >= 61) return 'bg-red-500';
    if (score >= 31) return 'bg-amber-400';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6">
      {/* Prototype Threshold Disclaimer */}
      <div className="rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-xs text-amber-950">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">
              Prototype Demonstration Thresholds — Advisory Risk Logic Only
            </p>
            <p className="mt-0.5 leading-relaxed text-amber-900/90">
              These are prototype demonstration thresholds, not scientifically validated pest
              detection thresholds. Abnormal sensor readings indicate environmental risk
              (suspected pest pressure), not proof of underground pest infestation. No
              external AI APIs or keys are used; all scoring runs locally via deterministic
              threshold rules.
            </p>
          </div>
        </div>
      </div>

      {/* Control Bar: Zone Selector + Run AI Analysis + Threshold Settings */}
      <div className="flex flex-col gap-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="ai-zone-select"
            className="text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            Target Zone:
          </label>
          <select
            id="ai-zone-select"
            value={selectedZoneId}
            onChange={(e) => setSelectedZoneId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-cream-50 px-4 py-2.5 text-sm font-bold text-forest-950 focus:border-forest-700 focus:outline-none"
          >
            {state.zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.id} — {z.cropBlock} ({z.status})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setDraftThresholds(state.thresholds);
              setShowSettings((v) => !v);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-cream-50"
          >
            <Sliders className="h-4 w-4" />
            Threshold Settings
          </button>

          <button
            onClick={handleRunAnalysis}
            className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-bold text-limeaccent-400 shadow-md transition hover:bg-forest-800"
          >
            <BrainCircuit className="h-4 w-4" />
            Run AI Analysis
          </button>
        </div>
      </div>

      {/* Configurable Threshold Settings Panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveThresholds}
          className="rounded-2xl border border-forest-700/20 bg-white p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-forest-950">
                Configurable Risk & Irrigation Thresholds
              </h3>
              <p className="text-xs text-slate-500">
                Adjust prototype thresholds and immediately recalculate risk across all 20 zones
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetThresholds}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cream-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-cream-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Defaults
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Dry Soil Warning (&lt; %)
              </label>
              <input
                type="number"
                value={draftThresholds.moistureDryWarning}
                onChange={(e) =>
                  setDraftThresholds({
                    ...draftThresholds,
                    moistureDryWarning: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Suitable Moisture Min (%)
              </label>
              <input
                type="number"
                value={draftThresholds.moistureModerateMax}
                onChange={(e) =>
                  setDraftThresholds({
                    ...draftThresholds,
                    moistureModerateMax: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Excess Moisture Warning (&gt; %)
              </label>
              <input
                type="number"
                value={draftThresholds.moistureSuitableMax}
                onChange={(e) =>
                  setDraftThresholds({
                    ...draftThresholds,
                    moistureSuitableMax: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Irrigation Trigger (&lt; %)
              </label>
              <input
                type="number"
                value={draftThresholds.irrigationTrigger}
                onChange={(e) =>
                  setDraftThresholds({
                    ...draftThresholds,
                    irrigationTrigger: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Low Temp Warning (&lt; °C)
              </label>
              <input
                type="number"
                value={draftThresholds.tempLowWarning}
                onChange={(e) =>
                  setDraftThresholds({
                    ...draftThresholds,
                    tempLowWarning: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                High Temp Warning (&gt; °C)
              </label>
              <input
                type="number"
                value={draftThresholds.tempNormalMax}
                onChange={(e) =>
                  setDraftThresholds({
                    ...draftThresholds,
                    tempNormalMax: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Over-Water Lock (&gt; %)
              </label>
              <input
                type="number"
                value={draftThresholds.excessWaterBlock}
                onChange={(e) =>
                  setDraftThresholds({
                    ...draftThresholds,
                    excessWaterBlock: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-limeaccent-400 px-4 py-2 text-xs font-bold text-forest-950 hover:bg-limeaccent-500"
              >
                Apply & Recalculate
              </button>
            </div>
          </div>
        </form>
      )}

      {analysisJustRan && (
        <div className="flex items-center gap-2 rounded-xl border border-limeaccent-500 bg-limeaccent-400/20 px-4 py-3 text-xs font-bold text-forest-950">
          <Sparkles className="h-4 w-4 text-forest-700" />
          AI Risk Analysis refreshed for {selectedZone.id}: Risk Score {selectedZone.riskScore}/100 (
          {selectedZone.status}) — Alerts and dashboard statistics updated.
        </div>
      )}

      {/* Analysis Result Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Risk Score Card & Sensor Snapshot */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Selected Zone Assessment
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-forest-950">
                  {selectedZone.id}
                </h3>
                <p className="text-xs text-slate-500">{selectedZone.cropBlock}</p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  selectedZone.riskScore >= 61
                    ? 'bg-red-100 text-red-700'
                    : selectedZone.riskScore >= 31
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {analysis.classification}
              </span>
            </div>

            {/* Score Gauge */}
            <div className="mt-6 rounded-2xl bg-cream-50 p-5 text-center border border-cream-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Composite Risk Score
              </p>
              <p className={`mt-1 text-5xl font-black ${getScoreColor(analysis.score)}`}>
                {analysis.score}
                <span className="text-xl font-semibold text-slate-400"> / 100</span>
              </p>
              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all duration-500 ${getScoreBarColor(
                    analysis.score
                  )}`}
                  style={{ width: `${analysis.score}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[10px] font-semibold text-slate-500">
                <span>0–30 Low</span>
                <span>31–60 Moderate</span>
                <span>61–100 High</span>
              </div>
            </div>

            {/* Sensor Readings Snapshot */}
            <div className="mt-5 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Evaluated Sensor Readings
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-slate-100 bg-cream-50 p-3">
                  <Droplets className="mx-auto h-4 w-4 text-sky-600" />
                  <p className="mt-1 text-sm font-bold text-forest-950">
                    {selectedZone.moisture}%
                  </p>
                  <p className="text-[10px] text-slate-500">Moisture</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-cream-50 p-3">
                  <Thermometer className="mx-auto h-4 w-4 text-orange-600" />
                  <p className="mt-1 text-sm font-bold text-forest-950">
                    {selectedZone.temperature}°C
                  </p>
                  <p className="text-[10px] text-slate-500">Temp</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-cream-50 p-3">
                  <Wind className="mx-auto h-4 w-4 text-teal-600" />
                  <p className="mt-1 text-sm font-bold text-forest-950">
                    {selectedZone.humidity}%
                  </p>
                  <p className="text-[10px] text-slate-500">Humidity</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recommended Next Action */}
          <div className="rounded-2xl border border-forest-800/20 bg-forest-900 p-5 text-white shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-limeaccent-400">
              Recommended Next Action
            </h4>
            <p className="text-xs leading-relaxed text-emerald-50">
              {analysis.recommendedAction}
            </p>
            {selectedZone.status !== 'Normal' && (
              <button
                onClick={() => navigateTo('sprayer', selectedZone.id)}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-limeaccent-400 px-4 py-2.5 text-xs font-bold text-forest-950 transition hover:bg-limeaccent-500"
              >
                <SprayCan className="h-4 w-4" />
                Review & Approve Treatment in Sprayer Control
              </button>
            )}
          </div>
        </div>

        {/* Right 2 cols: Reasons & Suitability Checks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Threshold Rule Breakdown */}
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-forest-950">
              Reasons for Risk Assessment (Threshold Rule Breakdown)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Multi-sensor threshold logic combining soil moisture, temperature, and pore humidity
            </p>

            <div className="mt-4 space-y-3">
              {analysis.reasons.map((reason, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 ${
                    reason.severity === 'critical'
                      ? 'border-red-200 bg-red-50/70'
                      : reason.severity === 'warning'
                        ? 'border-amber-200 bg-amber-50/70'
                        : reason.severity === 'caution'
                          ? 'border-yellow-200 bg-yellow-50/60'
                          : 'border-emerald-200 bg-emerald-50/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {reason.severity === 'critical' ? (
                        <ShieldAlert className="h-4 w-4 text-red-600" />
                      ) : reason.severity === 'warning' || reason.severity === 'caution' ? (
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                      <span className="text-sm font-bold text-forest-950">
                        {reason.metric}: {reason.value}
                      </span>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-forest-900 shadow-sm">
                      {reason.points} pts
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-700">{reason.rule}</p>
                  <p className="mt-1 text-xs text-slate-600">{reason.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Treatment Suitability Checks */}
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-forest-950">
              Biological Treatment Suitability Checks
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Pre-application verification before recommending entomopathogenic nematodes
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {analysis.suitabilityChecks.map((chk, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-100 bg-cream-50 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-forest-950">{chk.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        chk.passed
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {chk.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{chk.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

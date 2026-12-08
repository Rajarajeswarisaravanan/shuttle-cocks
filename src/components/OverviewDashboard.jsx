import React, { useState } from 'react';
import {
  ArrowRight,
  Droplets,
  Plus,
  X,
  CheckCircle2,
  MessageSquarePlus,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  ReferenceLine,
} from 'recharts';
import { useNemaGuard } from '../context/NemaGuardContext';

const DAILY_WATER_LIMIT_L = 1000;

export default function OverviewDashboard({ farmer }) {
  const { state, stats, navigateTo, addZone, raiseQuery } = useNemaGuard();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showQueryModal, setShowQueryModal] = useState(false);
  const [queryForm, setQueryForm] = useState({
    zoneId: 'Zone 08',
    category: 'Pest / Hotspot Advice',
    subject: '',
    message: '',
  });
  const [queryError, setQueryError] = useState('');
  const nextZoneNum = String(state.zones.length + 1).padStart(2, '0');
  const [formState, setFormState] = useState({
    zoneId: `Zone ${nextZoneNum}`,
    cropBlock: '',
    moisture: 55,
    temperature: 23.0,
    humidity: 60,
    online: true,
  });
  const [formError, setFormError] = useState('');
  const [addedBanner, setAddedBanner] = useState('');

  const openAddModal = () => {
    const num = String(state.zones.length + 1).padStart(2, '0');
    setFormState({
      zoneId: `Zone ${num}`,
      cropBlock: '',
      moisture: 55,
      temperature: 23.0,
      humidity: 60,
      online: true,
    });
    setFormError('');
    setShowAddModal(true);
  };

  const handleCreateZone = (e) => {
    e.preventDefault();
    const res = addZone(formState);
    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setShowAddModal(false);
    setAddedBanner(
      `${res.zone.id} (${res.zone.cropBlock}) added — Risk Score: ${res.zone.riskScore}/100 (${res.zone.status}).`
    );
    setTimeout(() => setAddedBanner(''), 4000);
  };

  const handleRaiseQuery = (e) => {
    e.preventDefault();
    const res = raiseQuery({
      farmerUsername: farmer?.username || 'farm',
      farmerName: farmer?.displayName || 'Farmer (farm)',
      ...queryForm,
    });
    if (!res.ok) {
      setQueryError(res.message);
      return;
    }
    setQueryForm({
      zoneId: 'Zone 08',
      category: 'Pest / Hotspot Advice',
      subject: '',
      message: '',
    });
    setQueryError('');
    setShowQueryModal(false);
    setAddedBanner(
      `Support query ${res.query.id} submitted to Admin ("${res.query.subject}").`
    );
    setTimeout(() => setAddedBanner(''), 4500);
  };

  const zoneDistributionData = [
    { name: 'Healthy Zones', count: stats.healthyZones, color: '#16a34a' },
    { name: 'Potential Hotspots', count: stats.potentialHotspots, color: '#eab308' },
    { name: 'High-Risk Zones', count: stats.highRiskZones, color: '#dc2626' },
  ];

  // Live water usage for the last 10 days, updating today's bar when new irrigations occur
  const extraIrrigationToday = state.irrigationHistory
    .slice(0, Math.max(0, state.irrigationHistory.length - 5))
    .reduce((sum, item) => sum + (item.litersUsed || 0), 0);

  const waterLimitChartData = state.historical30Days.slice(-10).map((day, idx, arr) => {
    const usage =
      idx === arr.length - 1
        ? day.waterConsumptionL + extraIrrigationToday
        : day.waterConsumptionL;
    return {
      label: day.label,
      waterUsed: usage,
      limit: DAILY_WATER_LIMIT_L,
      overLimit: usage > DAILY_WATER_LIMIT_L,
    };
  });

  const latestDayUsage =
    waterLimitChartData[waterLimitChartData.length - 1]?.waterUsed || 0;

  return (
    <div className="space-y-6">
      {/* Guided Demonstration Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-forest-800/20 bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 p-5 text-white shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-limeaccent-400/15 px-3 py-1 text-xs font-semibold text-limeaccent-400">
            <span className="h-2 w-2 rounded-full bg-limeaccent-400" />
            Underground Root-Pest Precision Biological Control
          </div>
          <h2 className="text-lg font-bold">
            Suspected Root-Zone Hotspots Detected ({stats.potentialHotspots} Potential,{' '}
            {stats.highRiskZones} High-Risk)
          </h2>
          <p className="text-xs text-emerald-100/80 max-w-2xl">
            IoT soil anomalies indicate environmental risk—not confirmed pest infestation.
            Inspect flagged plots such as <strong>Zone 08</strong>, run AI Risk Analysis,
            or add a new agricultural monitoring zone.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-forest-950 shadow-sm transition hover:bg-cream-100"
          >
            <Plus className="h-4 w-4 text-forest-800" />
            Add New Zone
          </button>
          <button
            onClick={() => navigateTo('sensors', 'Zone 08')}
            className="inline-flex items-center gap-2 rounded-xl bg-limeaccent-400 px-4 py-2.5 text-xs font-bold text-forest-950 transition hover:bg-limeaccent-500"
          >
            Inspect Sensors (Zone 08)
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigateTo('ai-risk', 'Zone 08')}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-700"
          >
            Run AI Analysis
          </button>
        </div>
      </div>

      {addedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>{addedBanner}</span>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Zone Health Distribution */}
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-forest-950">
                Zone Health Distribution
              </h3>
              <p className="text-xs text-slate-500">
                Live breakdown across all {stats.totalZones} agricultural zones
              </p>
            </div>
            <span className="rounded-lg bg-cream-100 px-2.5 py-1 text-xs font-semibold text-forest-800">
              {stats.totalZones} Zones Total
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneDistributionData} barSize={52}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Zones" radius={[8, 8, 0, 0]}>
                  {zoneDistributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Water Usage Limit Chart */}
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-forest-950">
                Water Usage vs. Daily Limit
              </h3>
              <p className="text-xs text-slate-500">
                10-day irrigation usage (L) against{' '}
                {DAILY_WATER_LIMIT_L.toLocaleString()} L/day threshold
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                  latestDayUsage > DAILY_WATER_LIMIT_L
                    ? 'bg-red-100 text-red-700'
                    : 'bg-sky-100 text-sky-800'
                }`}
              >
                <Droplets className="h-3.5 w-3.5" />
                Today: {latestDayUsage.toLocaleString()} /{' '}
                {DAILY_WATER_LIMIT_L.toLocaleString()} L
              </span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterLimitChartData} barSize={26}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  formatter={(value) => [`${value} L`, 'Water Used']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  y={DAILY_WATER_LIMIT_L}
                  stroke="#dc2626"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  label={{
                    value: `Limit (${DAILY_WATER_LIMIT_L} L)`,
                    position: 'insideTopRight',
                    fill: '#dc2626',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                />
                <Bar dataKey="waterUsed" name="Water Used (L)" radius={[6, 6, 0, 0]}>
                  {waterLimitChartData.map((entry) => (
                    <Cell
                      key={entry.label}
                      fill={entry.overLimit ? '#dc2626' : '#0284c7'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Add New Zone Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-forest-950">
                  Add New Agricultural Zone
                </h3>
                <p className="text-xs text-slate-500">
                  Configure initial simulated soil sensor values for this zone
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateZone} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700">Zone ID</label>
                  <input
                    type="text"
                    required
                    value={formState.zoneId}
                    onChange={(e) =>
                      setFormState({ ...formState, zoneId: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">
                    Crop / Root Block
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Carrot Plot K1"
                    value={formState.cropBlock}
                    onChange={(e) =>
                      setFormState({ ...formState, cropBlock: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm text-forest-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700">Moisture (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={formState.moisture}
                    onChange={(e) =>
                      setFormState({ ...formState, moisture: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="-5"
                    max="50"
                    required
                    value={formState.temperature}
                    onChange={(e) =>
                      setFormState({ ...formState, temperature: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Humidity (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={formState.humidity}
                    onChange={(e) =>
                      setFormState({ ...formState, humidity: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={formState.online}
                  onChange={(e) =>
                    setFormState({ ...formState, online: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-forest-800"
                />
                Simulated IoT Sensor Online
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-5 py-2 font-bold text-limeaccent-400 hover:bg-forest-800"
                >
                  <Plus className="h-4 w-4" />
                  Create Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Farmer Support Queries Status Section */}
      <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-forest-950">
              My Support Queries &amp; Admin Responses
            </h3>
            <p className="text-xs text-slate-500">
              Raise a zone or sensor query for Admin support and track responses here
            </p>
          </div>
          <button
            onClick={() => {
              setQueryError('');
              setShowQueryModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-3.5 py-2 text-xs font-bold text-limeaccent-400 hover:bg-forest-800"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            Raise Query
          </button>
        </div>

        <div className="space-y-3">
          {state.farmerQueries.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-100 bg-cream-50 p-3.5 text-xs space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-forest-900">{q.id}</span>
                  <span className="rounded bg-white px-2 py-0.5 font-bold text-forest-800 border border-slate-200">
                    {q.zoneId}
                  </span>
                  <span className="font-bold text-forest-950">{q.subject}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    q.status === 'Resolved'
                      ? 'bg-emerald-100 text-emerald-700'
                      : q.status === 'In Progress'
                        ? 'bg-sky-100 text-sky-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {q.status === 'Resolved' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {q.status}
                </span>
              </div>
              <p className="text-slate-600">{q.message}</p>
              {q.adminReply && (
                <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-950">
                  <span className="font-bold">Admin Reply:</span> {q.adminReply}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Raise Query Modal */}
      {showQueryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-forest-950">
                  Raise Query to Admin
                </h3>
                <p className="text-xs text-slate-500">
                  Report a sensor issue, hotspot question, or treatment request
                </p>
              </div>
              <button
                onClick={() => setShowQueryModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {queryError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {queryError}
              </div>
            )}

            <form onSubmit={handleRaiseQuery} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700">Zone</label>
                  <select
                    value={queryForm.zoneId}
                    onChange={(e) =>
                      setQueryForm({ ...queryForm, zoneId: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                  >
                    <option value="General">General / Farm-Wide</option>
                    {state.zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.id}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Category</label>
                  <select
                    value={queryForm.category}
                    onChange={(e) =>
                      setQueryForm({ ...queryForm, category: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm font-semibold text-forest-950"
                  >
                    <option value="Pest / Hotspot Advice">Pest / Hotspot Advice</option>
                    <option value="Sensor Issue">Sensor Issue</option>
                    <option value="Sprayer / Dosage">Sprayer / Dosage</option>
                    <option value="Irrigation">Irrigation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700">Subject</label>
                <input
                  type="text"
                  required
                  value={queryForm.subject}
                  onChange={(e) =>
                    setQueryForm({ ...queryForm, subject: e.target.value })
                  }
                  placeholder="Brief summary of your issue or question"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm text-forest-950"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700">Details</label>
                <textarea
                  rows="3"
                  required
                  value={queryForm.message}
                  onChange={(e) =>
                    setQueryForm({ ...queryForm, message: e.target.value })
                  }
                  placeholder="Describe what you observed in the zone or sensor..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm text-forest-950"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQueryModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-5 py-2 font-bold text-limeaccent-400 hover:bg-forest-800"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  Submit Query
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

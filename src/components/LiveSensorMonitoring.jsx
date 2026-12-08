import React, { useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Wifi,
  WifiOff,
  Droplets,
  Thermometer,
  Wind,
  Clock,
  BrainCircuit,
  Info,
  Power,
  X,
  SprayCan,
} from 'lucide-react';
import { useNemaGuard } from '../context/NemaGuardContext';

export default function LiveSensorMonitoring() {
  const {
    state,
    setSelectedZoneId,
    refreshSensorReadings,
    toggleSensorOnline,
    toggleInfestationConfirmed,
    navigateTo,
  } = useNemaGuard();

  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [inspectedZoneId, setInspectedZoneId] = useState(null);

  const filteredZones = useMemo(() => {
    return state.zones.filter((zone) => {
      const matchesSearch =
        zone.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        zone.cropBlock.toLowerCase().includes(searchQuery.toLowerCase()) ||
        zone.sensorId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRisk = riskFilter === 'All' || zone.status === riskFilter;
      return matchesSearch && matchesRisk;
    });
  }, [state.zones, searchQuery, riskFilter]);

  const inspectedZone = useMemo(
    () => state.zones.find((z) => z.id === inspectedZoneId) || null,
    [state.zones, inspectedZoneId]
  );

  const handleCardClick = (zoneId) => {
    if (inspectedZoneId === zoneId) {
      setInspectedZoneId(null);
    } else {
      setInspectedZoneId(zoneId);
      setSelectedZoneId(zoneId);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshSensorReadings();
    setTimeout(() => setIsRefreshing(false), 350);
  };

  const getStatusBadge = (status) => {
    if (status === 'High-Risk Hotspot') {
      return 'bg-red-100 text-red-700 border-red-200';
    }
    if (status === 'Potential Hotspot') {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    }
    return 'bg-emerald-100 text-emerald-700 border-emerald-200';
  };

  return (
    <div className="space-y-6">
      {/* Simulated Hardware Notice */}
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
          <div>
            <p className="text-sm font-bold text-forest-950">
              Live Zone Sensor Mesh (20 Simulated Underground Probes)
            </p>
            <p className="text-xs text-slate-600">
              Click any zone card (e.g., <strong>Zone 08</strong>) to view full zone data
              on the right. Click the selected card again or press <strong>Deselect</strong>{' '}
              to close the panel.
            </p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-900 px-4 py-2.5 text-xs font-bold text-limeaccent-400 shadow-sm transition hover:bg-forest-800"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Sensor Readings
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Zone ID (e.g. Zone 08), sensor ID, or crop block..."
            className="w-full rounded-xl border border-slate-200 bg-cream-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:border-forest-700 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Normal', 'Potential Hotspot', 'High-Risk Hotspot'].map((filter) => (
            <button
              key={filter}
              onClick={() => setRiskFilter(filter)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                riskFilter === filter
                  ? 'bg-forest-900 text-limeaccent-400'
                  : 'bg-cream-100 text-slate-600 hover:bg-cream-200'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid + Conditional Right-Side Zone Data Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div
          className={
            inspectedZone
              ? 'xl:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2'
              : 'xl:col-span-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
          }
        >
          {filteredZones.map((zone) => {
            const isSelected = zone.id === inspectedZoneId;
            return (
              <div
                key={zone.id}
                onClick={() => handleCardClick(zone.id)}
                className={`cursor-pointer rounded-2xl border bg-white p-4 transition-all ${
                  isSelected
                    ? 'border-forest-700 ring-2 ring-limeaccent-400 shadow-md'
                    : 'border-cream-200 hover:border-forest-700/40 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-forest-950">{zone.id}</h3>
                      <span className="rounded bg-cream-100 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-600">
                        {zone.sensorId}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{zone.cropBlock}</p>
                  </div>

                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusBadge(
                      zone.status
                    )}`}
                  >
                    {zone.status}
                  </span>
                </div>

                {/* Card Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-cream-50 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Droplets className="h-3.5 w-3.5 text-sky-600" />
                      Moisture
                    </div>
                    <p
                      className={`mt-1 text-sm font-bold ${
                        zone.moisture < state.thresholds.moistureDryWarning ||
                        zone.moisture > state.thresholds.moistureSuitableMax
                          ? 'text-red-600'
                          : 'text-forest-950'
                      }`}
                    >
                      {zone.moisture}%
                    </p>
                  </div>

                  <div className="rounded-xl bg-cream-50 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Thermometer className="h-3.5 w-3.5 text-orange-600" />
                      Temp
                    </div>
                    <p
                      className={`mt-1 text-sm font-bold ${
                        zone.temperature < state.thresholds.tempLowWarning ||
                        zone.temperature > state.thresholds.tempNormalMax
                          ? 'text-red-600'
                          : 'text-forest-950'
                      }`}
                    >
                      {zone.temperature}°C
                    </p>
                  </div>

                  <div className="rounded-xl bg-cream-50 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Wind className="h-3.5 w-3.5 text-teal-600" />
                      Humidity
                    </div>
                    <p className="mt-1 text-sm font-bold text-forest-950">
                      {zone.humidity}%
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      zone.online ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {zone.online ? (
                      <>
                        <Wifi className="h-3.5 w-3.5" />
                        Online
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-3.5 w-3.5" />
                        Offline
                      </>
                    )}
                  </span>

                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="h-3 w-3" />
                    {new Date(zone.lastUpdated).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            );
          })}

          {filteredZones.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No agricultural zones match your current search or filter.
            </div>
          )}
        </div>

        {/* Right-Side Zone Data Panel (Shown only when a card is selected) */}
        {inspectedZone && (
          <div className="xl:col-span-1">
            <div className="sticky top-6 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-forest-700">
                    Selected Zone Data
                  </span>
                  <h3 className="mt-0.5 text-xl font-bold text-forest-950">
                    {inspectedZone.id}
                  </h3>
                  <p className="text-xs text-slate-500">{inspectedZone.cropBlock}</p>
                </div>

                <button
                  onClick={() => setInspectedZoneId(null)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  title="Deselect zone"
                >
                  <X className="h-3.5 w-3.5" />
                  Deselect
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${getStatusBadge(
                    inspectedZone.status
                  )}`}
                >
                  {inspectedZone.status}
                </span>
                <span className="text-xs font-bold text-forest-950">
                  Risk Score: {inspectedZone.riskScore} / 100
                </span>
              </div>

              {inspectedZone.status !== 'Normal' && (
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    inspectedZone.infestationConfirmed
                      ? 'border-red-200 bg-red-50 text-red-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">
                      {inspectedZone.infestationConfirmed
                        ? 'Confirmed Infestation'
                        : 'Suspected Hotspot'}
                    </span>
                    <button
                      onClick={() => toggleInfestationConfirmed(inspectedZone.id)}
                      className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold shadow-sm hover:bg-slate-50"
                    >
                      {inspectedZone.infestationConfirmed
                        ? 'Mark Suspected'
                        : 'Confirm Scout Find'}
                    </button>
                  </div>
                  <p className="mt-1 opacity-85">
                    {inspectedZone.infestationConfirmed
                      ? 'Field scout verified underground root-damaging larvae.'
                      : 'Environmental threshold anomaly detected; field scouting advised.'}
                  </p>
                </div>
              )}

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5">
                  <span className="text-slate-600">Simulated Sensor ID</span>
                  <span className="font-mono font-semibold text-forest-950">
                    {inspectedZone.sensorId}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5">
                  <span className="text-slate-600">Soil Moisture</span>
                  <span className="font-bold text-forest-950">
                    {inspectedZone.moisture}%
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5">
                  <span className="text-slate-600">Soil Temperature</span>
                  <span className="font-bold text-forest-950">
                    {inspectedZone.temperature}°C
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5">
                  <span className="text-slate-600">Soil Pore Humidity</span>
                  <span className="font-bold text-forest-950">
                    {inspectedZone.humidity}%
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5">
                  <span className="text-slate-600">Connectivity</span>
                  <button
                    onClick={() => toggleSensorOnline(inspectedZone.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      inspectedZone.online
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    <Power className="h-3 w-3" />
                    {inspectedZone.online ? 'Online (Toggle)' : 'Offline (Toggle)'}
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  onClick={() => navigateTo('ai-risk', inspectedZone.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-4 py-3 text-xs font-bold text-limeaccent-400 shadow-sm transition hover:bg-forest-800"
                >
                  <BrainCircuit className="h-4 w-4" />
                  Run AI Risk Analysis for {inspectedZone.id}
                </button>
                {inspectedZone.status !== 'Normal' && (
                  <button
                    onClick={() => navigateTo('sprayer', inspectedZone.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-limeaccent-400 px-4 py-2.5 text-xs font-bold text-forest-950 transition hover:bg-limeaccent-500"
                  >
                    <SprayCan className="h-4 w-4" />
                    Open Nematode Sprayer Control
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

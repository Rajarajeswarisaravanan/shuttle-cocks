import React, { useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  OctagonAlert,
  Clock,
  Eye,
  X,
  SprayCan,
} from 'lucide-react';
import { useNemaGuard } from '../context/NemaGuardContext';

export default function TreatmentHistory() {
  const { state, navigateTo } = useNemaGuard();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const filtered = useMemo(() => {
    return state.treatmentHistory.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.zoneId.toLowerCase().includes(search.toLowerCase()) ||
        item.recommendedSpecies.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === 'All' || item.sprayingStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [state.treatmentHistory, search, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Treatment ID, Zone ID, or species..."
            className="w-full rounded-xl border border-slate-200 bg-cream-50 py-2.5 pl-10 pr-4 text-sm focus:border-forest-700 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Completed', 'Awaiting Approval', 'Emergency Stopped'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-forest-900 text-limeaccent-400'
                  : 'bg-cream-100 text-slate-600 hover:bg-cream-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-forest-950">
              Biological Treatment History
            </h3>
            <p className="text-xs text-slate-500">
              Click any <strong>Awaiting Approval</strong> zone to open it directly in
              Nematode Sprayer Control
            </p>
          </div>
          <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-bold text-forest-900">
            {filtered.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-3 font-semibold">Treatment ID</th>
                <th className="pb-3 font-semibold">Zone ID</th>
                <th className="pb-3 font-semibold">Risk Level</th>
                <th className="pb-3 font-semibold">Recommended Nematode Species</th>
                <th className="pb-3 font-semibold">Approval Status</th>
                <th className="pb-3 font-semibold">Spraying Status</th>
                <th className="pb-3 font-semibold">Date & Time</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((trt) => {
                const isAwaiting = trt.sprayingStatus === 'Awaiting Approval';
                return (
                  <tr
                    key={trt.id}
                    onClick={() => {
                      if (isAwaiting) navigateTo('sprayer', trt.zoneId);
                    }}
                    className={
                      isAwaiting
                        ? 'cursor-pointer bg-amber-50/40 hover:bg-amber-50 transition'
                        : 'hover:bg-cream-50/80'
                    }
                  >
                    <td className="py-3 font-mono font-bold text-forest-950">{trt.id}</td>
                    <td className="py-3 font-bold text-forest-900">
                      {isAwaiting ? (
                        <span className="inline-flex items-center gap-1 underline decoration-amber-500 underline-offset-2">
                          {trt.zoneId}
                        </span>
                      ) : (
                        trt.zoneId
                      )}
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          trt.riskLevel === 'High Risk'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {trt.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 italic font-medium text-slate-700">
                      {trt.recommendedSpecies}
                    </td>
                    <td className="py-3 text-slate-700">{trt.approvalStatus}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                          trt.sprayingStatus === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : trt.sprayingStatus === 'Emergency Stopped'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {trt.sprayingStatus === 'Completed' && (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {trt.sprayingStatus === 'Emergency Stopped' && (
                          <OctagonAlert className="h-3 w-3" />
                        )}
                        {isAwaiting && <Clock className="h-3 w-3" />}
                        {trt.sprayingStatus}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(trt.timestamp).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td
                      className="py-3 text-right space-x-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isAwaiting && (
                        <button
                          onClick={() => navigateTo('sprayer', trt.zoneId)}
                          className="inline-flex items-center gap-1 rounded-lg bg-forest-900 px-2.5 py-1 font-bold text-limeaccent-400 hover:bg-forest-800"
                        >
                          <SprayCan className="h-3 w-3" />
                          Sprayer
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedRecord(trt)}
                        className="inline-flex items-center gap-1 rounded-lg bg-cream-100 px-2.5 py-1 font-semibold text-forest-900 hover:bg-cream-200"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-500">
                    No treatment records match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-mono font-bold text-forest-700">
                  {selectedRecord.id}
                </p>
                <h3 className="text-lg font-bold text-forest-950">
                  Treatment Details — {selectedRecord.zoneId}
                </h3>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Species Applied</p>
                <p className="mt-0.5 font-bold italic text-forest-950">
                  {selectedRecord.recommendedSpecies}
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Quantity & Dose</p>
                <p className="mt-0.5 font-bold text-forest-950">
                  {selectedRecord.quantityLiters} L • {selectedRecord.nematodeDose}
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Before Treatment</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  M: {selectedRecord.beforeReading?.moisture}% • T:{' '}
                  {selectedRecord.beforeReading?.temperature}°C • Score:{' '}
                  {selectedRecord.beforeReading?.riskScore}
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">After Treatment</p>
                <p className="mt-0.5 font-bold text-emerald-700">
                  {selectedRecord.afterReading
                    ? `M: ${selectedRecord.afterReading.moisture}% • T: ${selectedRecord.afterReading.temperature}°C • Score: ${selectedRecord.afterReading.riskScore}`
                    : 'Pending completion'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-cream-50 p-3 text-xs">
              <p className="font-bold text-slate-700">Operator Notes</p>
              <p className="mt-1 text-slate-600">{selectedRecord.notes}</p>
            </div>

            <div className="flex justify-end gap-2">
              {selectedRecord.sprayingStatus === 'Awaiting Approval' && (
                <button
                  onClick={() => {
                    const zoneId = selectedRecord.zoneId;
                    setSelectedRecord(null);
                    navigateTo('sprayer', zoneId);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-limeaccent-400 px-4 py-2 text-xs font-bold text-forest-950 hover:bg-limeaccent-500"
                >
                  <SprayCan className="h-3.5 w-3.5" />
                  Open Sprayer Control
                </button>
              )}
              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-limeaccent-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

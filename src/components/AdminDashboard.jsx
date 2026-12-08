import React, { useMemo, useState } from 'react';
import {
  Users,
  Radio,
  MessageSquareMore,
  LogOut,
  RotateCcw,
  Plus,
  RefreshCw,
  Wifi,
  WifiOff,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  Power,
  Send,
  X,
  Menu,
} from 'lucide-react';
import NemaGuardLogo from './NemaGuardLogo';
import { useNemaGuard } from '../context/NemaGuardContext';

export default function AdminDashboard({ adminUser, onLogout }) {
  const {
    state,
    stats,
    refreshSensorReadings,
    toggleSensorOnline,
    addZone,
    addFarmer,
    toggleFarmerStatus,
    removeFarmer,
    respondToQuery,
    resetDemoData,
  } = useNemaGuard();

  const [activeSection, setActiveSection] = useState('sensors');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [zoneSearch, setZoneSearch] = useState('');
  const [queryFilter, setQueryFilter] = useState('All');

  // Add Farmer Modal
  const [showFarmerModal, setShowFarmerModal] = useState(false);
  const [farmerForm, setFarmerForm] = useState({
    name: '',
    username: '',
    farmName: '',
    location: '',
    assignedZones: '',
  });
  const [farmerError, setFarmerError] = useState('');

  // Add Zone Modal
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [zoneForm, setZoneForm] = useState({
    zoneId: '',
    cropBlock: '',
    moisture: 55,
    temperature: 23,
    humidity: 60,
    online: true,
  });
  const [zoneError, setZoneError] = useState('');

  // Query reply drafts
  const [replyDrafts, setReplyDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});
  const [savedNotice, setSavedNotice] = useState('');

  const filteredZones = useMemo(() => {
    return state.zones.filter(
      (z) =>
        z.id.toLowerCase().includes(zoneSearch.toLowerCase()) ||
        z.sensorId.toLowerCase().includes(zoneSearch.toLowerCase()) ||
        z.cropBlock.toLowerCase().includes(zoneSearch.toLowerCase())
    );
  }, [state.zones, zoneSearch]);

  const filteredQueries = useMemo(() => {
    return state.farmerQueries.filter(
      (q) => queryFilter === 'All' || q.status === queryFilter
    );
  }, [state.farmerQueries, queryFilter]);

  const openQueriesCount = state.farmerQueries.filter(
    (q) => q.status !== 'Resolved'
  ).length;

  const handleAddFarmer = (e) => {
    e.preventDefault();
    const res = addFarmer(farmerForm);
    if (!res.ok) {
      setFarmerError(res.message);
      return;
    }
    setShowFarmerModal(false);
    setFarmerForm({
      name: '',
      username: '',
      farmName: '',
      location: '',
      assignedZones: '',
    });
    setFarmerError('');
  };

  const openAddZoneModal = () => {
    const num = String(state.zones.length + 1).padStart(2, '0');
    setZoneForm({
      zoneId: `Zone ${num}`,
      cropBlock: '',
      moisture: 55,
      temperature: 23,
      humidity: 60,
      online: true,
    });
    setZoneError('');
    setShowZoneModal(true);
  };

  const handleAddZone = (e) => {
    e.preventDefault();
    const res = addZone(zoneForm);
    if (!res.ok) {
      setZoneError(res.message);
      return;
    }
    setShowZoneModal(false);
  };

  const handleSaveQueryResponse = (query) => {
    const reply =
      replyDrafts[query.id] !== undefined ? replyDrafts[query.id] : query.adminReply;
    const nextStatus = statusDrafts[query.id] || (reply.trim() ? 'Resolved' : query.status);
    respondToQuery(query.id, { adminReply: reply, status: nextStatus });
    setSavedNotice(`Updated ${query.id} (${nextStatus}).`);
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const navItems = [
    { id: 'sensors', label: 'Track Zones & Sensors', icon: Radio },
    { id: 'farmers', label: 'Farmers Management', icon: Users },
    { id: 'queries', label: 'Farmer Queries', icon: MessageSquareMore, badge: openQueriesCount },
  ];

  return (
    <div className="flex min-h-screen bg-cream-50 text-slate-800">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-forest-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-forest-800 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-limeaccent-400 shadow-lg">
              <NemaGuardLogo className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">NemaGuard</h1>
              <p className="text-[11px] font-semibold text-limeaccent-400">
                Admin Control Center
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-slate-300 hover:bg-forest-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/60">
            Administration
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  isActive
                    ? 'bg-limeaccent-400 text-forest-950 font-bold'
                    : 'text-emerald-100/80 hover:bg-forest-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-forest-950 text-limeaccent-400'
                        : 'bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-forest-800 p-4 space-y-3">
          <div className="rounded-xl bg-forest-900/90 p-3 border border-forest-800 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-emerald-200/80">Sensor Mesh</span>
              <span className="font-bold text-limeaccent-400">
                {stats.activeSensors}/{stats.totalZones} Online
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={resetDemoData}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-forest-700 bg-forest-900 px-2.5 py-2 text-xs font-semibold text-emerald-100 hover:bg-forest-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data
            </button>
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-forest-700 bg-forest-900 px-2.5 py-2 text-xs font-semibold text-emerald-100 hover:bg-red-950/60 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-forest-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-forest-950 sm:text-xl">
                {navItems.find((n) => n.id === activeSection)?.label}
              </h1>
              <p className="text-[11px] text-slate-500">
                NemaGuard Admin Portal • Logged in as{' '}
                <strong>{adminUser?.username || 'admin'}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-xl bg-cream-100 px-3 py-1.5 text-forest-900">
              Farmers: {state.farmers.length}
            </span>
            <span className="rounded-xl bg-emerald-100 px-3 py-1.5 text-emerald-800">
              Sensors: {stats.activeSensors}/{stats.totalZones}
            </span>
            <span className="rounded-xl bg-amber-100 px-3 py-1.5 text-amber-800">
              Open Queries: {openQueriesCount}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {/* SECTION 1: TRACK ZONES & SENSORS */}
            {activeSection === 'sensors' && (
              <>
                <div className="flex flex-col gap-3 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={zoneSearch}
                      onChange={(e) => setZoneSearch(e.target.value)}
                      placeholder="Search zone ID, sensor ID, or crop block..."
                      className="w-full rounded-xl border border-slate-200 bg-cream-50 py-2.5 pl-10 pr-4 text-sm focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={refreshSensorReadings}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-forest-900 hover:bg-cream-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Refresh Telemetry
                    </button>
                    <button
                      onClick={openAddZoneModal}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-limeaccent-400 hover:bg-forest-800"
                    >
                      <Plus className="h-4 w-4" />
                      Add New Zone
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-bold text-forest-950">
                      All Agricultural Zones &amp; Sensor Probes ({filteredZones.length})
                    </h2>
                    <span className="text-xs text-slate-500">
                      Click connectivity pill to toggle online/offline
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="pb-3 font-semibold">Zone ID</th>
                          <th className="pb-3 font-semibold">Sensor ID</th>
                          <th className="pb-3 font-semibold">Moisture</th>
                          <th className="pb-3 font-semibold">Temp</th>
                          <th className="pb-3 font-semibold">Humidity</th>
                          <th className="pb-3 font-semibold">Risk Score</th>
                          <th className="pb-3 font-semibold">Status</th>
                          <th className="pb-3 font-semibold text-right">Sensor Health</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredZones.map((zone) => (
                          <tr key={zone.id} className="hover:bg-cream-50">
                            <td className="py-3 pr-3">
                              <p className="font-bold text-forest-950">{zone.id}</p>
                              <p className="text-[11px] text-slate-500">{zone.cropBlock}</p>
                            </td>
                            <td className="py-3 pr-3 font-mono text-slate-600">
                              {zone.sensorId}
                            </td>
                            <td className="py-3 pr-3 font-bold">{zone.moisture}%</td>
                            <td className="py-3 pr-3 font-bold">{zone.temperature}°C</td>
                            <td className="py-3 pr-3">{zone.humidity}%</td>
                            <td className="py-3 pr-3 font-bold">{zone.riskScore}/100</td>
                            <td className="py-3 pr-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  zone.status === 'High-Risk Hotspot'
                                    ? 'bg-red-100 text-red-700'
                                    : zone.status === 'Potential Hotspot'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {zone.status}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                onClick={() => toggleSensorOnline(zone.id)}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                  zone.online
                                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                }`}
                              >
                                {zone.online ? (
                                  <>
                                    <Wifi className="h-3 w-3" /> Online
                                  </>
                                ) : (
                                  <>
                                    <WifiOff className="h-3 w-3" /> Offline
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* SECTION 2: FARMERS MANAGEMENT */}
            {activeSection === 'farmers' && (
              <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-forest-950">
                      Registered Farmers Management
                    </h2>
                    <p className="text-xs text-slate-500">
                      Manage farmer accounts, assigned agricultural zones, and portal access
                    </p>
                  </div>
                  <button
                    onClick={() => setShowFarmerModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-limeaccent-400 hover:bg-forest-800"
                  >
                    <Plus className="h-4 w-4" />
                    Add Farmer
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="pb-3 font-semibold">ID</th>
                        <th className="pb-3 font-semibold">Farmer Name</th>
                        <th className="pb-3 font-semibold">Username</th>
                        <th className="pb-3 font-semibold">Farm &amp; Location</th>
                        <th className="pb-3 font-semibold">Assigned Zones</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {state.farmers.map((f) => (
                        <tr key={f.id} className="hover:bg-cream-50">
                          <td className="py-3 font-mono font-semibold text-slate-600">
                            {f.id}
                          </td>
                          <td className="py-3 font-bold text-forest-950">{f.name}</td>
                          <td className="py-3 font-mono text-forest-800">@{f.username}</td>
                          <td className="py-3">
                            <p className="font-medium text-slate-800">{f.farmName}</p>
                            <p className="text-[11px] text-slate-500">{f.location}</p>
                          </td>
                          <td className="py-3 font-semibold text-slate-700">
                            {f.assignedZones}
                          </td>
                          <td className="py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                f.status === 'Active'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {f.status}
                            </span>
                          </td>
                          <td className="py-3 text-right space-x-2">
                            <button
                              onClick={() => toggleFarmerStatus(f.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              <Power className="h-3 w-3" />
                              {f.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => removeFarmer(f.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3 w-3" />
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION 3: FARMER QUERIES HANDLING */}
            {activeSection === 'queries' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm">
                  <div>
                    <h2 className="text-base font-bold text-forest-950">
                      Farmer Support Queries
                    </h2>
                    <p className="text-xs text-slate-500">
                      Respond to issues raised by farmers and update resolution status
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['All', 'Open', 'In Progress', 'Resolved'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setQueryFilter(st)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                          queryFilter === st
                            ? 'bg-forest-900 text-limeaccent-400'
                            : 'bg-cream-100 text-slate-600 hover:bg-cream-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {savedNotice && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    {savedNotice}
                  </div>
                )}

                <div className="space-y-4">
                  {filteredQueries.map((q) => {
                    const replyValue =
                      replyDrafts[q.id] !== undefined ? replyDrafts[q.id] : q.adminReply;
                    const statusValue = statusDrafts[q.id] || q.status;

                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-cream-100 px-2 py-0.5 font-mono text-[11px] font-bold text-forest-900">
                                {q.id}
                              </span>
                              <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-forest-800">
                                {q.zoneId}
                              </span>
                              <span className="text-xs font-semibold text-slate-500">
                                {q.category} • By {q.farmerName} (@{q.farmerUsername})
                              </span>
                            </div>
                            <h3 className="mt-1.5 text-base font-bold text-forest-950">
                              {q.subject}
                            </h3>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                              q.status === 'Resolved'
                                ? 'bg-emerald-100 text-emerald-700'
                                : q.status === 'In Progress'
                                  ? 'bg-sky-100 text-sky-700'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {q.status === 'Resolved' ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            {q.status}
                          </span>
                        </div>

                        <p className="rounded-xl bg-cream-50 p-3.5 text-xs leading-relaxed text-slate-700">
                          {q.message}
                        </p>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                          <div className="md:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-600">
                              Admin Response
                            </label>
                            <textarea
                              rows="2"
                              value={replyValue}
                              onChange={(e) =>
                                setReplyDrafts({ ...replyDrafts, [q.id]: e.target.value })
                              }
                              placeholder="Type instructions or resolution details for the farmer..."
                              className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 p-2.5 text-xs text-forest-950 focus:border-forest-700 focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col justify-between gap-2">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-600">
                                Status
                              </label>
                              <select
                                value={statusValue}
                                onChange={(e) =>
                                  setStatusDrafts({
                                    ...statusDrafts,
                                    [q.id]: e.target.value,
                                  })
                                }
                                className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-xs font-bold text-forest-950"
                              >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                              </select>
                            </div>
                            <button
                              onClick={() => handleSaveQueryResponse(q)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest-900 px-3 py-2 text-xs font-bold text-limeaccent-400 hover:bg-forest-800"
                            >
                              <Send className="h-3.5 w-3.5" />
                              Send &amp; Update
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {filteredQueries.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                      No farmer queries in this filter.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Add Farmer Modal */}
      {showFarmerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-forest-950">Add New Farmer</h3>
              <button
                onClick={() => setShowFarmerModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {farmerError && (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {farmerError}
              </div>
            )}

            <form onSubmit={handleAddFarmer} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700">Farmer Name</label>
                <input
                  type="text"
                  required
                  value={farmerForm.name}
                  onChange={(e) => setFarmerForm({ ...farmerForm, name: e.target.value })}
                  placeholder="e.g. Meera Krishnan"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700">Username</label>
                <input
                  type="text"
                  required
                  value={farmerForm.username}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, username: e.target.value })
                  }
                  placeholder="e.g. meera_farm"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700">Farm Name</label>
                  <input
                    type="text"
                    value={farmerForm.farmName}
                    onChange={(e) =>
                      setFarmerForm({ ...farmerForm, farmName: e.target.value })
                    }
                    placeholder="SunRoot Farm"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Location</label>
                  <input
                    type="text"
                    value={farmerForm.location}
                    onChange={(e) =>
                      setFarmerForm({ ...farmerForm, location: e.target.value })
                    }
                    placeholder="Pune Block D"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700">Assigned Zones</label>
                <input
                  type="text"
                  value={farmerForm.assignedZones}
                  onChange={(e) =>
                    setFarmerForm({ ...farmerForm, assignedZones: e.target.value })
                  }
                  placeholder="e.g. Zone 21 – Zone 24"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFarmerModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-forest-900 px-5 py-2 font-bold text-limeaccent-400"
                >
                  Add Farmer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Zone Modal */}
      {showZoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-forest-950">Add New Zone</h3>
              <button
                onClick={() => setShowZoneModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {zoneError && (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {zoneError}
              </div>
            )}
            <form onSubmit={handleAddZone} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700">Zone ID</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.zoneId}
                    onChange={(e) =>
                      setZoneForm({ ...zoneForm, zoneId: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Crop Block</label>
                  <input
                    type="text"
                    value={zoneForm.cropBlock}
                    onChange={(e) =>
                      setZoneForm({ ...zoneForm, cropBlock: e.target.value })
                    }
                    placeholder="Plot K1"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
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
                    value={zoneForm.moisture}
                    onChange={(e) =>
                      setZoneForm({ ...zoneForm, moisture: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={zoneForm.temperature}
                    onChange={(e) =>
                      setZoneForm({ ...zoneForm, temperature: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Humidity (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={zoneForm.humidity}
                    onChange={(e) =>
                      setZoneForm({ ...zoneForm, humidity: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-cream-50 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowZoneModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-forest-900 px-5 py-2 font-bold text-limeaccent-400"
                >
                  Create Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

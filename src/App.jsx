import React, { useState } from 'react';
import { Menu, MapPin, Shield, UserCheck } from 'lucide-react';
import { NemaGuardProvider, useNemaGuard } from './context/NemaGuardContext';
import Sidebar, { NAV_ITEMS } from './components/Sidebar';
import OverviewDashboard from './components/OverviewDashboard';
import LiveSensorMonitoring from './components/LiveSensorMonitoring';
import AiRiskAnalysis from './components/AiRiskAnalysis';
import NematodeSprayerControl from './components/NematodeSprayerControl';
import SmartIrrigation from './components/SmartIrrigation';
import TreatmentHistory from './components/TreatmentHistory';
import HomeScreen from './components/HomeScreen';
import FarmerLogin from './components/FarmerLogin';
import AdminDashboard from './components/AdminDashboard';

const SESSION_KEY = 'nemaguard_auth_session_v2';

function FarmerDashboardShell({ session, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { activeTab, selectedZone, stats } = useNemaGuard();

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewDashboard farmer={session} />;
      case 'sensors':
        return <LiveSensorMonitoring />;
      case 'ai-risk':
        return <AiRiskAnalysis />;
      case 'sprayer':
        return <NematodeSprayerControl />;
      case 'irrigation':
        return <SmartIrrigation />;
      case 'history':
        return <TreatmentHistory />;
      default:
        return <OverviewDashboard farmer={session} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-cream-50 text-slate-800">
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogout={onLogout}
      />

      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-forest-900 hover:bg-cream-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-forest-950 sm:text-xl">
                {currentNav.label}
              </h1>
              <p className="text-[11px] text-slate-500">
                NemaGuard • AI-Powered IoT-Based Precision Biological Pest Control
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {session?.displayName && (
              <div className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-forest-900">
                <UserCheck className="h-3.5 w-3.5 text-forest-700" />
                {session.displayName}
              </div>
            )}

            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-cream-200 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-forest-900">
              <MapPin className="h-3.5 w-3.5 text-forest-700" />
              Selected: <strong>{selectedZone.id}</strong> ({selectedZone.status})
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-3 py-1.5 text-xs font-bold text-limeaccent-400">
              <Shield className="h-3.5 w-3.5" />
              {stats.potentialHotspots + stats.highRiskZones} Active Hotspots
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loginRole, setLoginRole] = useState('farmer');
  const [authScreen, setAuthScreen] = useState(() => {
    if (!session) return 'home';
    return session.role === 'admin' ? 'admin-dashboard' : 'farmer-dashboard';
  });

  const handleGoToLogin = (role = 'farmer') => {
    setLoginRole(role);
    setAuthScreen('login');
  };

  const handleLoginSuccess = (sessionData) => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    } catch {
      // Ignore storage errors
    }
    setSession(sessionData);
    setAuthScreen(
      sessionData.role === 'admin' ? 'admin-dashboard' : 'farmer-dashboard'
    );
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setSession(null);
    setAuthScreen('home');
  };

  return (
    <NemaGuardProvider>
      {authScreen === 'home' && <HomeScreen onGoToLogin={handleGoToLogin} />}
      {authScreen === 'login' && (
        <FarmerLogin
          initialRole={loginRole}
          onBackHome={() => setAuthScreen('home')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
      {authScreen === 'farmer-dashboard' && (
        <FarmerDashboardShell session={session} onLogout={handleLogout} />
      )}
      {authScreen === 'admin-dashboard' && (
        <AdminDashboard adminUser={session} onLogout={handleLogout} />
      )}
    </NemaGuardProvider>
  );
}

import React, { useState } from 'react';
import { ArrowLeft, LogIn, User, Shield } from 'lucide-react';
import NemaGuardLogo from './NemaGuardLogo';

const FALLING_LEAVES = [
  { left: '4%', delay: '0s', duration: '9s', size: 22, color: '#22c55e', opacity: 0.38 },
  { left: '12%', delay: '2.2s', duration: '11.5s', size: 28, color: '#15803d', opacity: 0.3 },
  { left: '21%', delay: '4.5s', duration: '10s', size: 20, color: '#84cc16', opacity: 0.42 },
  { left: '30%', delay: '1.1s', duration: '12.5s', size: 26, color: '#166534', opacity: 0.28 },
  { left: '41%', delay: '3.6s', duration: '9.5s', size: 18, color: '#65a30d', opacity: 0.35 },
  { left: '52%', delay: '0.6s', duration: '13s', size: 30, color: '#15803d', opacity: 0.26 },
  { left: '61%', delay: '5.1s', duration: '10.5s', size: 22, color: '#84cc16', opacity: 0.4 },
  { left: '70%', delay: '1.8s', duration: '11s', size: 25, color: '#166534', opacity: 0.32 },
  { left: '79%', delay: '3.9s', duration: '9.8s', size: 20, color: '#22c55e', opacity: 0.36 },
  { left: '87%', delay: '0.9s', duration: '12s', size: 27, color: '#65a30d', opacity: 0.34 },
  { left: '94%', delay: '4.2s', duration: '10.2s', size: 21, color: '#15803d', opacity: 0.3 },
  { left: '16%', delay: '6.4s', duration: '11.8s', size: 24, color: '#84cc16', opacity: 0.35 },
  { left: '47%', delay: '7.2s', duration: '10.8s', size: 23, color: '#22c55e', opacity: 0.32 },
  { left: '74%', delay: '6.0s', duration: '12.2s', size: 19, color: '#166534', opacity: 0.28 },
];

export default function FarmerLogin({
  initialRole = 'farmer',
  onBackHome,
  onLoginSuccess,
}) {
  const [role, setRole] = useState(initialRole);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setUsername('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = username.trim().toLowerCase();

    if (!cleaned) {
      setError('Please enter your username.');
      return;
    }

    if (role === 'farmer') {
      if (cleaned !== 'farm') {
        setError('Invalid farmer username. Use "farm" for Farmer login.');
        return;
      }
      setError('');
      onLoginSuccess({
        role: 'farmer',
        username: 'farm',
        displayName: 'Farmer (farm)',
      });
      return;
    }

    if (role === 'admin') {
      if (cleaned !== 'admin') {
        setError('Invalid admin username. Use "admin" for Admin login.');
        return;
      }
      setError('');
      onLoginSuccess({
        role: 'admin',
        username: 'admin',
        displayName: 'System Admin',
      });
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-cream-50 via-emerald-50/60 to-cream-100 flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
      {/* Falling Leaves Background Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        {FALLING_LEAVES.map((leaf, idx) => (
          <div
            key={idx}
            className="absolute -top-12 animate-leaf-fall"
            style={{
              left: leaf.left,
              animationDelay: leaf.delay,
              animationDuration: leaf.duration,
              opacity: leaf.opacity,
            }}
          >
            <svg
              width={leaf.size}
              height={leaf.size}
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 26C5 16 12 7 27 5C26 18 19 26 8 26H6Z"
                fill={leaf.color}
              />
              <path
                d="M5 28C10 22 17 15 25 8"
                stroke="#0a1f14"
                strokeOpacity="0.35"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Foreground Sign-In Card */}
      <div className="relative z-10 mx-auto w-full max-w-md space-y-6">
        <button
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-bold text-forest-800 hover:text-forest-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home Screen
        </button>

        <div className="rounded-3xl border border-cream-200/90 bg-white/95 p-8 shadow-xl backdrop-blur-md space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-limeaccent-400 shadow-md">
              <NemaGuardLogo className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-forest-950">
                {role === 'admin' ? 'Admin Login' : 'Farmer Login'}
              </h1>
              <p className="text-xs text-slate-500">
                NemaGuard Precision Biological Control Portal
              </p>
            </div>
          </div>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-cream-100 p-1.5">
            <button
              type="button"
              onClick={() => handleRoleSwitch('farmer')}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                role === 'farmer'
                  ? 'bg-forest-900 text-limeaccent-400 shadow-sm'
                  : 'text-slate-600 hover:text-forest-950'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Farmer
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('admin')}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                role === 'admin'
                  ? 'bg-forest-900 text-limeaccent-400 shadow-sm'
                  : 'text-slate-600 hover:text-forest-950'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Username
              </label>
              <div className="relative mt-1.5">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoComplete="off"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    role === 'admin'
                      ? 'Enter admin username'
                      : 'Enter farmer username'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-cream-50 py-3 pl-10 pr-4 text-sm font-medium text-forest-950 placeholder-slate-400 focus:border-forest-700 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-5 py-3 text-sm font-extrabold text-limeaccent-400 shadow-md transition hover:bg-forest-800"
            >
              <LogIn className="h-4 w-4" />
              {role === 'admin' ? 'Sign In as Admin' : 'Sign In as Farmer'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

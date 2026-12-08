import React from 'react';
import {
  ArrowRight,
  Activity,
  BrainCircuit,
  SprayCan,
  Droplets,
  LogIn,
  Shield,
} from 'lucide-react';
import NemaGuardLogo from './NemaGuardLogo';

export default function HomeScreen({ onGoToLogin }) {
  return (
    <div className="min-h-screen bg-forest-950 text-white flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-forest-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-limeaccent-400 shadow-lg shadow-limeaccent-400/20">
              <NemaGuardLogo className="h-7 w-7" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                NemaGuard
              </span>
              <p className="text-[11px] font-medium text-limeaccent-400">
                Precision Biological Pest Control
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => onGoToLogin('admin')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <Shield className="h-3.5 w-3.5 text-limeaccent-400" />
              Admin Login
            </button>
            <button
              onClick={() => onGoToLogin('farmer')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-limeaccent-400 px-4 py-2 text-xs font-extrabold text-forest-950 shadow-lg shadow-limeaccent-400/20 transition hover:bg-limeaccent-500"
            >
              <LogIn className="h-3.5 w-3.5" />
              Farmer Login
            </button>
          </div>
        </div>
      </header>

      {/* Blended Split-Screen Hero with Clear Video & Glass Effect */}
      <section className="relative flex flex-1 items-center overflow-hidden bg-forest-950 min-h-[82vh]">
        {/* Right-Side Video (Enhanced Brightness/Contrast & Smooth Left Feathering) */}
        <div
          className="absolute inset-y-0 right-0 w-full lg:w-[66%]"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 16%, rgba(0,0,0,0.92) 38%, black 60%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 16%, rgba(0,0,0,0.92) 38%, black 60%)',
          }}
        >
          <video
            src={`${import.meta.env.BASE_URL}video.mp4`}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover brightness-125 contrast-110 saturate-110"
          >
            <source src={`${import.meta.env.BASE_URL}video.mp4`} type="video/mp4" />
          </video>
        </div>

        {/* Light Left-to-Right Blend Overlay (keeps right video vivid & unblurred) */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/65 via-40% to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/85 via-transparent to-forest-950/45" />

        {/* Split-Screen Content Container (Left-aligned) */}
        <div className="relative z-10 grid w-full grid-cols-1 items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:px-14">
          {/* Left Side: Borderless Blended Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-limeaccent-400/35 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-limeaccent-400 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-limeaccent-400 animate-pulse" />
              AI-Powered IoT Underground Soil Intelligence
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl leading-[1.12]">
              Protect Root Zones Early with{' '}
              <span className="text-limeaccent-400">Precision Nematode Defense</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              NemaGuard monitors underground soil moisture, temperature, and pore
              humidity across agricultural zones to flag suspected root-pest hotspots,
              evaluate threshold-based AI risk scores, and coordinate farmer-approved
              biological spraying using beneficial <em>Steinernema</em> and{' '}
              <em>Heterorhabditis</em> nematodes.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                onClick={() => onGoToLogin('farmer')}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-limeaccent-400 px-7 py-3.5 text-sm font-extrabold text-forest-950 shadow-xl shadow-limeaccent-400/25 transition hover:bg-limeaccent-500"
              >
                Farmer Login
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => onGoToLogin('admin')}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <Shield className="h-4 w-4 text-limeaccent-400" />
                Admin Login
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6 max-w-lg">
              <div>
                <p className="text-lg font-extrabold text-limeaccent-400">20+ Zones</p>
                <p className="text-[11px] text-emerald-100/80">Soil probe telemetry</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-limeaccent-400">0–100 AI</p>
                <p className="text-[11px] text-emerald-100/80">Threshold risk engine</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-limeaccent-400">Bio-Safe</p>
                <p className="text-[11px] text-emerald-100/80">Farmer-approved spray</p>
              </div>
            </div>
          </div>

          {/* Right Side: Clear Video Stage with Subtle Floating Glass Pill */}
          <div className="hidden lg:flex lg:col-span-7 justify-end items-end min-h-[400px]">
            <div className="rounded-2xl border border-white/25 bg-forest-950/35 px-5 py-4 backdrop-blur-md shadow-2xl max-w-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-limeaccent-400">
                <span className="h-2 w-2 rounded-full bg-limeaccent-400 animate-pulse" />
                Live Soil Bio-Control
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/95">
                Underground environmental sensing &amp; precision irrigation without
                chemical runoff.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Strip */}
      <section
        id="capabilities"
        className="border-t border-white/10 bg-forest-950 px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl grid grid-cols-1 gap-5 md:grid-cols-4">
          <div className="rounded-2xl border border-forest-800 bg-forest-900/60 p-5">
            <Activity className="h-6 w-6 text-limeaccent-400" />
            <h3 className="mt-3 text-sm font-bold text-white">Live Soil Telemetry</h3>
            <p className="mt-1 text-xs text-emerald-100/75">
              Track soil moisture, temperature, and humidity per root zone and add new
              zones anytime.
            </p>
          </div>
          <div className="rounded-2xl border border-forest-800 bg-forest-900/60 p-5">
            <BrainCircuit className="h-6 w-6 text-limeaccent-400" />
            <h3 className="mt-3 text-sm font-bold text-white">Threshold AI Scoring</h3>
            <p className="mt-1 text-xs text-emerald-100/75">
              Distinguishes suspected environmental hotspots from scout-confirmed pest
              infestations.
            </p>
          </div>
          <div className="rounded-2xl border border-forest-800 bg-forest-900/60 p-5">
            <SprayCan className="h-6 w-6 text-limeaccent-400" />
            <h3 className="mt-3 text-sm font-bold text-white">Precision Bio-Sprayer</h3>
            <p className="mt-1 text-xs text-emerald-100/75">
              Targeted <em>Steinernema</em> &amp; <em>Heterorhabditis</em> application
              with emergency stop.
            </p>
          </div>
          <div className="rounded-2xl border border-forest-800 bg-forest-900/60 p-5">
            <Droplets className="h-6 w-6 text-limeaccent-400" />
            <h3 className="mt-3 text-sm font-bold text-white">Smart Irrigation</h3>
            <p className="mt-1 text-xs text-emerald-100/75">
              Zone-wise water management with automated over-watering locks above safe
              limits.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

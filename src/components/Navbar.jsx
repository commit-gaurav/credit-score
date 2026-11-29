import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { isAppTarget } from '../native/platform';
import { ShieldCheck, HelpCircle, User, Home, Landmark, Database, Layers, Settings } from 'lucide-react';

export default function Navbar({ onOpenAbout }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  // Detect Android App build vs. normal Website build
  const appMode = isAppTarget();

  // Shared primary navigation links across Website and App
  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/loan', label: 'Loan', icon: Landmark },
    { to: '/your-data', label: 'Your Data', icon: Database },
    { to: '/ledger', label: 'Ledger', icon: Layers },
  ];

  // App uses Settings as the 5th bottom tab (drills down to Profile); Website keeps Profile directly
  const mobileNavItems = [
    ...navItems,
    appMode
      ? { to: '/settings', label: 'Settings', icon: Settings }
      : { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Top Navbar Header (Desktop >= 768px & Mobile Compact Top Bar) */}
      <header className="sticky top-2 sm:top-3 z-40 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 select-none">
        <div className="rounded-2xl sm:rounded-[22px] px-4 sm:px-6 py-3 flex items-center justify-between bg-[#D9DDD8]/92 backdrop-blur-md border border-[rgba(63,111,88,0.22)] shadow-[0_6px_18px_rgba(145,142,134,0.28)]">
          {/* Left: Brand Identity */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#2F5D8A] shadow-[inset_1px_1px_2px_rgba(255,255,255,0.35),2px_3px_8px_rgba(47,93,138,0.35)] group-hover:scale-105 transition-transform shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#FAF8F5]" strokeWidth={2.4} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black tracking-tight">
                  <span className="text-[#1C2026]">Cred</span>
                  <span className="text-[#2F5D8A]">Mitra</span>
                </span>
                <span className="neu-pill px-2.5 py-0.5 text-[10px] font-extrabold text-[#2F5D8A] bg-[#DEE3E8] border border-[rgba(59,103,144,0.24)] hidden lg:inline-flex">
                  On-Device
                </span>
              </div>
              <span className="text-[11px] text-[#575D66] font-medium hidden sm:block leading-none">
                Alternative Credit Intelligence
              </span>
            </div>
          </NavLink>

          {/* Center: Main Page Navigation Links (Home, Loan, Your Data, Ledger) */}
          <nav className="hidden md:flex items-center gap-1.5 p-1.5 rounded-full bg-[#CFD4CE] shadow-[inset_2px_2px_5px_rgba(178,173,164,0.6),inset_-2px_-2px_5px_rgba(255,255,255,0.75)] border border-white/40">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `px-4 sm:px-5 py-2 rounded-full text-xs transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#2F5D8A] text-[#FAF8F5] font-extrabold shadow-[2px_3px_8px_rgba(47,93,138,0.35)]'
                      : 'text-[#3D434C] font-bold hover:bg-[#E6E4DF] hover:text-[#1C2026]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        isActive ? 'text-[#FAF8F5]' : 'text-[#575D66]'
                      }`}
                      strokeWidth={isActive ? 2.4 : 2}
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: About (?) button placed DIRECTLY BESIDE Profile button */}
          <div className="flex items-center gap-2.5">
            {/* About / Help Button: Soft Ochre-tinted Neumorphic button */}
            <button
              onClick={onOpenAbout}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-[#EAE4D7] text-[#B87D28] border border-[rgba(197,139,50,0.3)] shadow-[-3px_-3px_8px_rgba(255,254,250,0.85),3px_3px_8px_rgba(178,173,164,0.45)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="About CredMitra & Scoring Methodology"
              aria-label="About CredMitra"
            >
              <HelpCircle className="w-5 h-5 text-[#B87D28]" strokeWidth={2.3} />
            </button>

            {/* Right Action Button: Always opens User Profile (Settings stays exclusively in the bottom dock on App) */}
            <button
              onClick={() => navigate('/profile')}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-[#DFE5DF] text-[#3F6F58] border border-[rgba(79,122,101,0.24)] ring-2 ring-[#3F6F58]/40 hover:ring-[#3F6F58]/70 shadow-[-3px_-3px_8px_rgba(255,254,250,0.85),3px_3px_8px_rgba(178,173,164,0.45)] hover:scale-105 active:scale-95 transition-all relative group cursor-pointer"
              title="User Profile & Account"
              aria-label="User Profile"
            >
              {isAuthenticated && user?.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-[#3F6F58]" strokeWidth={2.3} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating iPhone-Style Liquid Glass Bottom Navigation Dock (< 768px) */}
      <div className="md:hidden fixed bottom-3 inset-x-3 z-40 pointer-events-none flex justify-center select-none">
        <LayoutGroup id="mobile-liquid-glass-nav">
          <nav
            aria-label="Mobile Navigation"
            className="pointer-events-auto w-full max-w-[430px] p-1.5 rounded-[28px] bg-[#F2F1EC]/65 backdrop-blur-xl backdrop-saturate-150 border border-white/75 ring-1 ring-black/[0.04] shadow-[0_12px_32px_rgba(28,32,38,0.16),0_2px_8px_rgba(47,93,138,0.10),inset_0_1.5px_1px_rgba(255,255,255,0.92)] flex items-center justify-between gap-1 relative overflow-hidden"
          >
            {/* Subtle Liquid Specular Top Edge Highlight */}
            <div
              className="pointer-events-none absolute inset-x-4 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/95 to-transparent"
              aria-hidden="true"
            />

            {mobileNavItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className="flex-1 min-h-[48px] py-1.5 px-1 rounded-[22px] flex flex-col items-center justify-center relative transition-transform active:scale-95"
              >
                {({ isActive }) => (
                  <>
                    {/* Sliding Frosted Liquid Glass Active Capsule */}
                    {isActive && (
                      <motion.span
                        layoutId="liquidGlassActiveTab"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                          mass: 0.85,
                        }}
                        className="absolute inset-0 rounded-[22px] bg-gradient-to-b from-white/85 via-[#DFE6EC]/72 to-[#D4DDE6]/62 backdrop-blur-md border border-white/90 shadow-[0_4px_14px_rgba(47,93,138,0.18),inset_0_1px_2px_rgba(255,255,255,0.95)]"
                        aria-hidden="true"
                      />
                    )}

                    <motion.div
                      animate={{
                        scale: isActive ? 1.06 : 1,
                        y: isActive ? -1 : 0,
                      }}
                      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                      className="relative z-10 flex flex-col items-center justify-center gap-0.5"
                    >
                      <Icon
                        className={`w-[18px] h-[18px] transition-colors ${
                          isActive ? 'text-[#2F5D8A]' : 'text-[#575D66]'
                        }`}
                        strokeWidth={isActive ? 2.4 : 2}
                      />
                      <span
                        className={`text-[10px] leading-none tracking-tight whitespace-nowrap ${
                          isActive ? 'text-[#2F5D8A] font-extrabold' : 'text-[#575D66] font-semibold'
                        }`}
                      >
                        {label}
                      </span>
                    </motion.div>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </LayoutGroup>
      </div>
    </>
  );
}

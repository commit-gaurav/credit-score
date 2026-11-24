import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, HelpCircle, User, Home, Landmark, Database, Layers } from 'lucide-react';

export default function Navbar({ onOpenAbout }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/loan', label: 'Loan', icon: Landmark },
    { to: '/your-data', label: 'Your Data', icon: Database },
    { to: '/ledger', label: 'Ledger', icon: Layers },
  ];

  const mobileNavItems = [
    ...navItems,
    { to: '/profile', label: 'Profile', icon: User },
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
                  <span className="text-[#1C2026]">AltScore</span>{' '}
                  <span className="text-[#2F5D8A]">AI</span>
                </span>
                <span className="neu-pill px-2 py-0.5 text-[10px] font-extrabold text-[#2F5D8A] bg-[#DEE3E8] border border-[rgba(59,103,144,0.24)] hidden lg:inline-block">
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
              title="About AltScore AI & Scoring Methodology"
              aria-label="About AltScore AI"
            >
              <HelpCircle className="w-5 h-5 text-[#B87D28]" strokeWidth={2.3} />
            </button>

            {/* Profile Avatar / Icon Button: Sage-ringed Neumorphic button */}
            <button
              onClick={() => navigate('/profile')}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-[#DFE5DF] text-[#3F6F58] border border-[rgba(79,122,101,0.24)] ring-2 ring-[#3F6F58]/40 hover:ring-[#3F6F58]/70 shadow-[-3px_-3px_8px_rgba(255,254,250,0.85),3px_3px_8px_rgba(178,173,164,0.45)] hover:scale-105 active:scale-95 transition-all relative group cursor-pointer"
              title="User Profile & Settings"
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

      {/* Mobile Sticky Bottom Navigation Bar (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#D9DDD8]/94 backdrop-blur-md border-t border-[rgba(63,111,88,0.24)] px-2 py-1.5 flex items-center justify-around select-none shadow-[0_-6px_20px_rgba(145,142,134,0.3)]">
        {mobileNavItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex-1 min-h-[48px] py-1 flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all relative ${
                isActive
                  ? 'text-[#2F5D8A] font-extrabold'
                  : 'text-[#575D66] hover:text-[#1C2026] font-semibold'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {/* Active Top Indicator Pill */}
                {isActive && (
                  <span className="absolute top-0 w-8 h-1 rounded-full bg-[#2F5D8A] shadow-xs" />
                )}

                {/* Icon Tile with Soft Slate Blue Background on Active */}
                <div
                  className={`w-8 h-7 rounded-lg flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-[#DEE3E8] shadow-[inset_1px_1px_3px_rgba(59,103,144,0.25),inset_-1px_-1px_3px_rgba(255,255,255,0.7)] text-[#2F5D8A]'
                      : 'text-[#575D66]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={isActive ? 2.4 : 2} />
                </div>

                <span className="text-[10px] tracking-tight">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

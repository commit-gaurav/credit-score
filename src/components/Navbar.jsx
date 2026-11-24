import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, HelpCircle, User, Home, Landmark, Database, Layers } from 'lucide-react';

export default function Navbar({ onOpenAbout }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {/* Desktop & Tablet Top Navbar (>= 768px) */}
      <header className="sticky top-2 sm:top-3 z-40 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 select-none">
        <div className="neu-raised rounded-2xl sm:rounded-[22px] px-4 sm:px-6 py-3 flex items-center justify-between border border-white/70 bg-[#E6E4DF]/95 backdrop-blur-md">
          {/* Left: Brand Identity */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-accent-blue group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5 text-accent-blue" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black tracking-tight text-text-main">
                  AltScore AI
                </span>
                <span className="neu-pill px-2 py-0.5 text-[10px] font-bold text-accent-blue bg-blue-50/60 border border-blue-200/40 hidden lg:inline-block">
                  On-Device
                </span>
              </div>
              <span className="text-[11px] text-text-muted hidden sm:block leading-none">
                Alternative Credit Intelligence
              </span>
            </div>
          </NavLink>

          {/* Center: Main Page Navigation Links (Home, Loan, Your Data, Ledger) */}
          <nav className="hidden md:flex items-center gap-2 p-1 rounded-full neu-inset">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  isActive
                    ? 'neu-raised bg-canvas text-accent-blue font-extrabold shadow-sm'
                    : 'text-text-muted hover:text-text-main'
                }`
              }
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </NavLink>

            <NavLink
              to="/loan"
              className={({ isActive }) =>
                `px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  isActive
                    ? 'neu-raised bg-canvas text-accent-blue font-extrabold shadow-sm'
                    : 'text-text-muted hover:text-text-main'
                }`
              }
            >
              <Landmark className="w-3.5 h-3.5" />
              <span>Loan</span>
            </NavLink>

            <NavLink
              to="/your-data"
              className={({ isActive }) =>
                `px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  isActive
                    ? 'neu-raised bg-canvas text-accent-blue font-extrabold shadow-sm'
                    : 'text-text-muted hover:text-text-main'
                }`
              }
            >
              <Database className="w-3.5 h-3.5" />
              <span>Your Data</span>
            </NavLink>

            <NavLink
              to="/ledger"
              className={({ isActive }) =>
                `px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  isActive
                    ? 'neu-raised bg-canvas text-accent-blue font-extrabold shadow-sm'
                    : 'text-text-muted hover:text-text-main'
                }`
              }
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Ledger</span>
            </NavLink>
          </nav>

          {/* Right: About (?) button placed DIRECTLY BESIDE Profile button */}
          <div className="flex items-center gap-2.5">
            {/* About / Help Button */}
            <button
              onClick={onOpenAbout}
              className="w-10 h-10 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-accent-blue transition-colors cursor-pointer"
              title="About AltScore AI & On-Device Privacy"
              aria-label="About AltScore AI"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* Profile Avatar / Icon Button (Directly beside About) */}
            <button
              onClick={() => navigate('/profile')}
              className="w-10 h-10 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-accent-blue transition-colors relative group cursor-pointer"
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
                <User className="w-5 h-5 text-accent-blue group-hover:scale-105 transition-transform" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sticky Bottom Navigation Bar (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#E6E4DF]/95 backdrop-blur-md border-t border-white/60 px-2 py-1.5 flex items-center justify-around select-none shadow-[0_-4px_16px_rgba(178,173,164,0.2)]">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex-1 min-h-[48px] py-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all ${
              isActive
                ? 'neu-inset text-accent-blue font-extrabold bg-[#E2DFD9]'
                : 'text-text-muted hover:text-text-main'
            }`
          }
        >
          <Home className="w-4 h-4" />
          <span className="text-[10px]">Home</span>
        </NavLink>

        <NavLink
          to="/loan"
          className={({ isActive }) =>
            `flex-1 min-h-[48px] py-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all ${
              isActive
                ? 'neu-inset text-accent-blue font-extrabold bg-[#E2DFD9]'
                : 'text-text-muted hover:text-text-main'
            }`
          }
        >
          <Landmark className="w-4 h-4" />
          <span className="text-[10px]">Loan</span>
        </NavLink>

        <NavLink
          to="/your-data"
          className={({ isActive }) =>
            `flex-1 min-h-[48px] py-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all ${
              isActive
                ? 'neu-inset text-accent-blue font-extrabold bg-[#E2DFD9]'
                : 'text-text-muted hover:text-text-main'
            }`
          }
        >
          <Database className="w-4 h-4" />
          <span className="text-[10px]">Your Data</span>
        </NavLink>

        <NavLink
          to="/ledger"
          className={({ isActive }) =>
            `flex-1 min-h-[48px] py-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all ${
              isActive
                ? 'neu-inset text-accent-blue font-extrabold bg-[#E2DFD9]'
                : 'text-text-muted hover:text-text-main'
            }`
          }
        >
          <Layers className="w-4 h-4" />
          <span className="text-[10px]">Ledger</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex-1 min-h-[48px] py-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all ${
              isActive
                ? 'neu-inset text-accent-blue font-extrabold bg-[#E2DFD9]'
                : 'text-text-muted hover:text-text-main'
            }`
          }
        >
          <User className="w-4 h-4" />
          <span className="text-[10px]">Profile</span>
        </NavLink>
      </nav>
    </>
  );
}
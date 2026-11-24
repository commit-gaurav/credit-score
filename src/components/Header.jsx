import React from 'react';
import { ShieldCheck, HelpCircle, Lock } from 'lucide-react';

export default function Header({ onOpenInfo }) {
  return (
    <header className="w-full bg-canvas border-b border-white/50 sticky top-0 z-30 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 sm:gap-4 select-none">
          {/* Embossed Cobalt Blue Credit Shield Icon */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl neu-raised flex items-center justify-center text-accent-blue shrink-0 shadow-neu-raised">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-text-main tracking-tight leading-none">
                AltScore AI
              </h1>
              <span className="hidden sm:inline-block neu-pill px-2.5 py-0.5 text-[11px] font-bold text-accent-blue uppercase tracking-wider bg-blue-50/40">
                v2.0
              </span>
            </div>
            <p className="hidden md:block text-xs sm:text-[13px] text-text-muted font-medium mt-1 tracking-normal">
              Explainable Alternative Credit Intelligence & Algorithmic Fairness Platform
            </p>
          </div>
        </div>

        {/* Right: Privacy Pill Badge & Circular (?) Help Button */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          
          {/* Privacy Badge: Full pill on PC (>=640px), compact status dot on mobile */}
          <div className="hidden sm:flex items-center gap-2 neu-pill neu-inset px-3.5 py-1.5 text-xs font-semibold text-text-main select-none">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>On-Device Engine • Zero Cloud Privacy Leakage</span>
          </div>

          {/* Mobile-only compact privacy icon with pulsing green status */}
          <div
            className="flex sm:hidden items-center justify-center w-10 h-10 rounded-full neu-inset text-emerald-600 relative"
            title="100% On-Device Engine: Zero Cloud Privacy Leakage"
          >
            <Lock className="w-4 h-4" />
            <span className="absolute top-2 right-2 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>

          {/* Circular Embossed (?) Help Button */}
          <button
            onClick={onOpenInfo}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full neu-btn flex items-center justify-center text-text-main hover:text-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/30 active:scale-95"
            aria-label="Information & Documentation"
            title="How AltScore Works & Privacy Info"
          >
            <HelpCircle className="w-5 h-5 stroke-[2.2]" />
          </button>

        </div>

      </div>
    </header>
  );
}

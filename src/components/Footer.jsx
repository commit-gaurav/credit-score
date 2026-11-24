import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full bg-canvas border-t border-white/50 py-6 sm:py-8 mt-12 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
        
        {/* Left: Branding & Research Info */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <span className="font-extrabold text-text-main tracking-tight">AltScore AI</span>
          <span className="hidden sm:inline text-white/60">•</span>
          <span>Open Research Prototype for Financial Inclusion</span>
        </div>

        {/* Right: Version & Disclaimers */}
        <div className="flex items-center gap-3">
          <span className="neu-pill neu-inset px-2.5 py-0.5 text-[11px] font-bold text-text-main">
            React v2.0-SPA
          </span>
          <span>On-Device Engine</span>
        </div>

      </div>
    </footer>
  );
}

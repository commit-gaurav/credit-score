import React from 'react';
import { useCredit } from '../context/CreditContext';
import RollingNumber from './RollingNumber';
import {
  CreditCard,
  TrendingUp,
  TrendingDown,
  Activity,
  IndianRupee,
} from 'lucide-react';

export default function StickyKpiStrip() {
  const { simulatedData, baselineData, deltas } = useCredit();

  const { score, probability, riskTier, riskTierLabel, riskTierColor, microLine, eligibilityStatus, statusColor } =
    simulatedData;
  const { scoreDelta, probabilityDelta, microLineDelta, hasChanged } = deltas;

  // Gauge percentage from 300 to 900
  const gaugePercent = Math.max(0, Math.min(100, ((score - 300) / 600) * 100));

  // Determine gauge color based on risk tier
  const getGaugeColor = (tier) => {
    if (tier === 'Prime') return 'bg-emerald-600';
    if (tier === 'Near-Prime') return 'bg-amber-600';
    return 'bg-red-600';
  };

  return (
    <div className="sticky top-0 z-30 w-full py-2.5 sm:py-3.5 backdrop-blur-md bg-[#E6E4DF]/95 border-b border-white/50 transition-all select-none">
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-6">
          {/* CARD 1: ILLUSTRATIVE CREDIT SCORE */}
          <div className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-white/60 transition-all hover:border-white/80">
            {/* Top Row: Label & Live Delta */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                  <CreditCard className="w-4 h-4 text-accent-blue" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider block">
                    Illustrative Credit Score
                  </span>
                  <span className="text-[10px] text-text-muted/80">300–900 Calibrated Bureau Scale</span>
                </div>
              </div>

              {/* Live Delta Badge */}
              {hasChanged && scoreDelta !== 0 ? (
                <span
                  className={`neu-pill px-2.5 py-0.5 text-xs font-black flex items-center gap-1 ${
                    scoreDelta > 0
                      ? 'text-emerald-700 bg-emerald-50/80 border-emerald-500/40'
                      : 'text-red-700 bg-red-50/80 border-red-500/40'
                  }`}
                >
                  {scoreDelta > 0 ? (
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-red-600" />
                  )}
                  <span>
                    {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} pts
                  </span>
                </span>
              ) : (
                <span className="neu-pill px-2 py-0.5 text-[10px] font-semibold text-text-muted bg-stone-100/50">
                  Baseline
                </span>
              )}
            </div>

            {/* Score Number & Risk Tier Pill */}
            <div className="flex items-baseline justify-between mt-3">
              <div className="flex items-baseline gap-1.5">
                <RollingNumber
                  value={score}
                  format={(v) => Math.round(v).toString()}
                  className="text-3xl sm:text-4xl font-black text-text-main"
                />
                <span className="text-sm font-bold text-text-muted">/ 900</span>
              </div>

              <span className={`neu-pill px-3 py-1 text-xs font-black border ${riskTierColor}`}>
                {riskTierLabel}
              </span>
            </div>

            {/* Debossed Progress Gauge */}
            <div className="mt-3">
              <div className="neu-inset h-2 w-full rounded-full overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${getGaugeColor(riskTier)}`}
                  style={{ width: `${gaugePercent}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[9px] font-bold text-text-muted/70 mt-1">
                <span>300 (High Risk)</span>
                <span>720 (Near-Prime)</span>
                <span>810 (Prime)</span>
                <span>900</span>
              </div>
            </div>
          </div>

          {/* CARD 2: REPAYMENT PROBABILITY */}
          <div className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-white/60 transition-all hover:border-white/80">
            {/* Top Row: Label & Sigmoid Badge */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                  <Activity className="w-4 h-4 text-accent-blue" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider block">
                    Repayment Probability
                  </span>
                  <span className="text-[10px] text-text-muted/80">Calibrated Logistic Sigmoid</span>
                </div>
              </div>

              {/* Probability Live Delta */}
              {hasChanged && Math.abs(probabilityDelta) > 0.001 ? (
                <span
                  className={`neu-pill px-2.5 py-0.5 text-xs font-black flex items-center gap-1 ${
                    probabilityDelta > 0
                      ? 'text-emerald-700 bg-emerald-50/80 border-emerald-500/40'
                      : 'text-red-700 bg-red-50/80 border-red-500/40'
                  }`}
                >
                  {probabilityDelta > 0 ? (
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-red-600" />
                  )}
                  <span>
                    {probabilityDelta > 0 ? '+' : ''}
                    {(probabilityDelta * 100).toFixed(1)}%
                  </span>
                </span>
              ) : (
                <span className="neu-pill px-2 py-0.5 text-[10px] font-semibold text-text-muted bg-stone-100/50">
                  Sigmoid
                </span>
              )}
            </div>

            {/* Large Percentage */}
            <div className="flex items-baseline justify-between mt-3">
              <div className="flex items-baseline gap-1">
                <RollingNumber
                  value={probability * 100}
                  format={(v) => v.toFixed(1)}
                  className="text-3xl sm:text-4xl font-black text-text-main"
                />
                <span className="text-xl font-extrabold text-text-muted">%</span>
              </div>

              <span className="neu-pill px-2.5 py-1 text-[11px] font-bold text-text-muted bg-stone-100/60 border border-stone-200/50">
                P(Settlement | X)
              </span>
            </div>

            {/* Subtext description */}
            <div className="mt-3 text-[11px] text-text-muted leading-tight">
              Likelihood of zero 90+ DPD default over 6 consecutive cycles.
            </div>
          </div>

          {/* CARD 3: PRE-APPROVED MICRO-LINE */}
          <div className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-white/60 transition-all hover:border-white/80">
            {/* Top Row: Label & Micro-Line Delta */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                  <IndianRupee className="w-4 h-4 text-accent-blue" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider block">
                    Pre-Approved Micro-Line
                  </span>
                  <span className="text-[10px] text-text-muted/80">Cash-Flow Sized Credit Facility</span>
                </div>
              </div>

              {/* MicroLine Live Delta */}
              {hasChanged && microLineDelta !== 0 ? (
                <span
                  className={`neu-pill px-2.5 py-0.5 text-xs font-black flex items-center gap-1 ${
                    microLineDelta > 0
                      ? 'text-emerald-700 bg-emerald-50/80 border-emerald-500/40'
                      : 'text-red-700 bg-red-50/80 border-red-500/40'
                  }`}
                >
                  {microLineDelta > 0 ? (
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-red-600" />
                  )}
                  <span>
                    {microLineDelta > 0
                      ? `+₹${microLineDelta.toLocaleString('en-IN')}`
                      : `-₹${Math.abs(microLineDelta).toLocaleString('en-IN')}`}
                  </span>
                </span>
              ) : (
                <span className="neu-pill px-2 py-0.5 text-[10px] font-semibold text-text-muted bg-stone-100/50">
                  Pre-Approved
                </span>
              )}
            </div>

            {/* Large Rupee Amount & Eligibility Status */}
            <div className="flex items-baseline justify-between mt-3">
              <RollingNumber
                value={microLine}
                format={(v) => '₹' + Math.round(v).toLocaleString('en-IN')}
                className="text-3xl sm:text-4xl font-black text-text-main"
              />

              <span className={`neu-pill px-3 py-1 text-xs font-black border ${statusColor}`}>
                {eligibilityStatus}
              </span>
            </div>

            {/* Subtext description */}
            <div className="mt-3 text-[11px] text-text-muted leading-tight">
              Instant revolving limit based on verified periodic cash turnover.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

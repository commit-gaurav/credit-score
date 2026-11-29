import React, { useState, memo } from 'react';
import { useCredit } from '../context/CreditContext';
import { FEATURE_INFO } from '../utils/creditEngine';
import RollingNumber from './RollingNumber';
import {
  Sliders,
  RotateCcw,
  Sparkles,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  IndianRupee,
} from 'lucide-react';

// Rich Warm Earthy Accent Palette for the 4 behavioral pillars
const FEATURE_THEMES = {
  incomeStability: {
    name: 'Income Flow Stability',
    colorHex: '#2F5D8A', // Slate-Cobalt
    accentText: 'text-[#2F5D8A]',
    accentBg: 'bg-[#2F5D8A]',
    washBg: 'bg-[#DEE3E8]',
    tintBg: 'bg-[#DEE3E8]',
    borderColor: 'border-[#2F5D8A]/30',
    icon: TrendingUp,
    impactBadge: 'High Impact',
  },
  billConsistency: {
    name: 'Bill Payment Consistency',
    colorHex: '#3F6F58', // Deep Sage Green
    accentText: 'text-[#3F6F58]',
    accentBg: 'bg-[#3F6F58]',
    washBg: 'bg-[#DFE5DF]',
    tintBg: 'bg-[#DFE5DF]',
    borderColor: 'border-[#3F6F58]/30',
    icon: ShieldCheck,
    impactBadge: 'Highest Impact',
  },
  paymentRegularity: {
    name: 'Payment Regularity',
    colorHex: '#B87D28', // Warm Ochre
    accentText: 'text-[#B87D28]',
    accentBg: 'bg-[#B87D28]',
    washBg: 'bg-[#EAE4D7]',
    tintBg: 'bg-[#EAE4D7]',
    borderColor: 'border-[#B87D28]/30',
    icon: Sparkles,
    impactBadge: 'Steady Habit',
  },
  liquidityBuffer: {
    name: 'Emergency Liquidity Buffer',
    colorHex: '#B85D40', // Warm Terracotta
    accentText: 'text-[#B85D40]',
    accentBg: 'bg-[#B85D40]',
    washBg: 'bg-[#EAE0DC]',
    tintBg: 'bg-[#EAE0DC]',
    borderColor: 'border-[#B85D40]/30',
    icon: IndianRupee,
    impactBadge: 'Safety Runway',
  },
};

/**
 * Individual Zero-Lag Slider Item
 * Hardware-accelerated with will-change, zero CSS duration transitions on track fill,
 * floating live readout pill, and active thumb scaling (scale 1.12).
 */
const SingleSliderCard = memo(function SingleSliderCard({
  metricKey,
  meta,
  theme,
  currentVal,
  deltaVal,
  onUpdate,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const Icon = theme.icon;
  const pct = Math.max(0, Math.min(100, ((currentVal - meta.min) / (meta.max - meta.min)) * 100));

  const formattedActiveVal =
    meta.unit === '%'
      ? `${Math.round(currentVal * 100)}%`
      : `${currentVal.toFixed(1)} mo`;

  return (
    <div className="neu-inset-sm rounded-2xl p-4 flex flex-col justify-between gap-3 border border-white/40 bg-[#E6E4DF]/70 transition-all hover:border-white/60 group">
      {/* Metric Label & Distinct Soft-Tinted Icon Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div
            className={`w-7 h-7 rounded-lg neu-inset flex items-center justify-center ${theme.washBg} ${theme.accentText} shrink-0`}
          >
            <Icon className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs sm:text-sm font-extrabold text-text-main block leading-tight">
              {meta.shortName}
            </span>
            <span className="text-[10px] text-text-muted font-normal block">
              {meta.description}
            </span>
          </div>
        </div>

        <span
          className={`neu-pill px-2.5 py-1 text-[10px] font-extrabold ${theme.tintBg} ${theme.accentText} border ${theme.borderColor} whitespace-nowrap shrink-0`}
        >
          {theme.impactBadge}
        </span>
      </div>

      {/* Live Value Readout & Live Delta Badge */}
      <div className="flex items-baseline justify-between pt-1">
        <div className="flex items-baseline gap-1">
          {meta.unit === '%' ? (
            <div className="flex items-baseline">
              <RollingNumber
                value={currentVal * 100}
                format={(v) => Math.round(v).toString()}
                className="text-2xl font-black text-text-main"
              />
              <span className="text-sm font-bold text-text-muted ml-0.5">%</span>
            </div>
          ) : (
            <div className="flex items-baseline">
              <RollingNumber
                value={currentVal}
                format={(v) => v.toFixed(1)}
                className="text-2xl font-black text-text-main"
              />
              <span className="text-sm font-bold text-text-muted ml-1">months</span>
            </div>
          )}
        </div>

        {/* Delta Pill from Baseline (Sage for positive, Terracotta for negative) */}
        <div className="flex items-center">
          {Math.abs(deltaVal) > (meta.unit === '%' ? 0.005 : 0.05) ? (
            <span
              className={`neu-pill px-2.5 py-0.5 text-[11px] font-black flex items-center gap-1 border ${
                deltaVal > 0
                  ? 'text-[#4F7A65] bg-[#DCE6DF] border-[#4F7A65]/40'
                  : 'text-[#C46D4E] bg-[#EFE0DA] border-[#C46D4E]/40'
              }`}
            >
              {deltaVal > 0 ? (
                <TrendingUp className="w-3 h-3 text-[#4F7A65]" />
              ) : (
                <TrendingDown className="w-3 h-3 text-[#C46D4E]" />
              )}
              <span>
                {deltaVal > 0 ? '+' : ''}
                {meta.unit === '%'
                  ? `${Math.round(deltaVal * 100)}%`
                  : `${deltaVal.toFixed(1)} mo`}
              </span>
            </span>
          ) : (
            <span className="neu-pill px-2 py-0.5 text-[10px] font-semibold text-text-muted bg-stone-100/60 border border-black/5">
              Baseline
            </span>
          )}
        </div>
      </div>

      {/* Custom Neumorphic Slider Track with Zero-Lag Performance (48px mobile touch height) */}
      <div className="relative w-full h-12 flex items-center select-none touch-none">
        {/* Debossed Grey Inset Trough (#D4D1CA) so active fill pops cleanly */}
        <div className="h-2.5 w-full rounded-full neu-inset relative overflow-hidden pointer-events-none bg-[#D4D1CA]">
          {/* Distinct Earthy Active Fill Bar (Zero CSS transitions while dragging = Zero lag) */}
          <div
            className="absolute left-0 top-0 bottom-0 rounded-full"
            style={{
              width: `${pct}%`,
              backgroundColor: theme.colorHex,
              willChange: 'width',
            }}
          />
        </div>

        {/* Tactile Raised Thumb Knob with scale(1.14) on active press/drag */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full neu-raised border border-white/95 bg-canvas pointer-events-none shadow-md flex items-center justify-center transition-transform duration-75 ${
            isDragging ? 'scale-[1.14] shadow-lg' : 'scale-100'
          }`}
          style={{
            left: `${pct}%`,
            willChange: 'left, transform',
          }}
        >
          <div
            className="w-2.5 h-2.5 rounded-full transition-transform duration-75"
            style={{
              backgroundColor: theme.colorHex,
              transform: isDragging ? 'scale(1.2)' : 'scale(1)',
            }}
          />
        </div>

        {/* Native Range Input (single onChange handler prevents duplicate per-tick re-renders) */}
        <input
          type="range"
          min={meta.min}
          max={meta.max}
          step={meta.step}
          value={currentVal}
          onPointerDown={() => setIsDragging(true)}
          onPointerUp={() => setIsDragging(false)}
          onPointerCancel={() => setIsDragging(false)}
          onBlur={() => setIsDragging(false)}
          onChange={(e) => onUpdate(metricKey, parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 touch-none"
          aria-label={meta.name}
        />
      </div>

      {/* Min / Max Range Markers */}
      <div className="flex justify-between items-center text-[10px] font-semibold text-text-muted/70 px-0.5">
        <span>{meta.unit === '%' ? '0%' : '0.0 mo'}</span>
        <span>{meta.unit === '%' ? '100%' : '6.0 mo'}</span>
      </div>
    </div>
  );
});

export default function WhatIfCoach() {
  const {
    simulatedMetrics,
    updateSimulatedMetric,
    resetToBaseline,
    deltas,
  } = useCredit();

  // Helper to get proactive coaching guidance
  const getCoachingInsight = () => {
    const { incomeStability, billConsistency, paymentRegularity, liquidityBuffer } = simulatedMetrics;

    if (liquidityBuffer < 2.5) {
      return {
        title: 'Expand Emergency Liquidity Buffer',
        text: `Increasing your liquid buffer to 3.0+ months adds resilient buffer runway and protects against seasonal cash-flow dips.`,
        theme: FEATURE_THEMES.liquidityBuffer,
      };
    }
    if (billConsistency < 0.95) {
      return {
        title: 'Prioritize On-Time Bill Payments',
        text: 'Reaching 100% on-time utility settlements delivers the highest credit score boost, elevating your repayment probability to prime levels.',
        theme: FEATURE_THEMES.billConsistency,
      };
    }
    if (incomeStability < 0.85) {
      return {
        title: 'Smooth Month-over-Month Inflows',
        text: 'Consolidating payout cycles to reduce variance builds algorithmic income confidence across institutional lenders.',
        theme: FEATURE_THEMES.incomeStability,
      };
    }
    return {
      title: 'Prime Alternative Credit Readiness',
      text: 'Your current behavioral indicators demonstrate robust cash-flow discipline, qualifying for maximum pre-approved lines.',
      theme: FEATURE_THEMES.paymentRegularity,
    };
  };

  const insight = getCoachingInsight();
  const sliderKeys = ['incomeStability', 'billConsistency', 'paymentRegularity', 'liquidityBuffer'];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 w-full select-none">
      {/* Header with Title and Reset Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-[#3B6790] bg-[#3B6790]/10">
            <Sliders className="w-5 h-5 text-[#3B6790]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-main tracking-tight">
              Interactive What-If Scenario Coach
            </h2>
            <p className="text-xs text-text-muted">
              Simulate cash-flow habit improvements and watch your score adjust live.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetToBaseline}
          disabled={!deltas.hasChanged}
          className={`neu-btn neu-pill min-h-[44px] w-full sm:w-auto px-4 py-2 text-xs font-extrabold flex items-center justify-center gap-2 transition-all shrink-0 ${
            deltas.hasChanged
              ? 'text-[#3B6790] cursor-pointer hover:border-[#3B6790]/40 bg-canvas'
              : 'text-text-muted/50 opacity-60 cursor-not-allowed bg-canvas'
          }`}
          title="Reset all 4 sliders to active profile baseline"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${deltas.hasChanged ? 'animate-spin-once' : ''}`} />
          <span>Reset to Baseline</span>
        </button>
      </div>

      {/* Main Neumorphic Card Containing Sliders */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-6 flex flex-col gap-5 border border-white/70 bg-[#E6E4DF]">
        {/* Sliders Grid: 2x2 on Desktop, 1-col on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {sliderKeys.map((key) => {
            const meta = FEATURE_INFO[key];
            const theme = FEATURE_THEMES[key];
            const currentVal = simulatedMetrics[key];
            const deltaVal = deltas.featureDeltas ? deltas.featureDeltas[key] : 0;

            return (
              <SingleSliderCard
                key={key}
                metricKey={key}
                meta={meta}
                theme={theme}
                currentVal={currentVal}
                deltaVal={deltaVal}
                onUpdate={updateSimulatedMetric}
              />
            );
          })}
        </div>

        {/* Proactive Plain-English Habit Opportunity Callout */}
        <div className="rounded-xl p-3.5 neu-inset bg-[#E0DED9]/70 border border-white/50 flex items-start gap-3">
          <div
            className={`w-8 h-8 rounded-lg neu-inset flex items-center justify-center ${insight.theme.washBg} ${insight.theme.accentText} shrink-0 mt-0.5`}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-xs leading-relaxed">
            <span className="font-extrabold text-text-main block mb-0.5">
              Priority Habit Opportunity: {insight.title}
            </span>
            <span className="text-text-muted">{insight.text}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

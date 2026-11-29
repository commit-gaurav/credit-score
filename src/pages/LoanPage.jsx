import React, { useState, useMemo, useCallback } from 'react';
import { useCredit } from '../context/CreditContext';
import { useAuth } from '../context/AuthContext';
import { NavLink } from 'react-router-dom';
import RollingNumber from '../components/RollingNumber';
import { generateUserReportPDF } from '../utils/pdfGenerators';
import {
  calculateLoanEmi,
  getScoreNeededForLoan,
  getImprovementRoadmap,
} from '../utils/creditEngine';
import {
  Landmark,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Download,
  IndianRupee,
  Clock,
  Calendar,
  Zap,
  Percent,
  Layers,
  ChevronRight,
  HelpCircle,
  FileCheck2,
} from 'lucide-react';

export default function LoanPage() {
  const { user } = useAuth();
  const {
    simulatedData,
    simulatedMetrics,
    liquidBalance,
    selectedAccount,
    transactions,
  } = useCredit();

  const applicantName = user?.name || 'Verified Applicant';
  const { score, microLine, riskTier, riskTierColor } = simulatedData;

  // Section 1: Tenure Selection (in months)
  const [selectedTenure, setSelectedTenure] = useState(12);

  // Current loan parameters
  const currentAnnualRate = score >= 810 ? 10.5 : score >= 720 ? 13.5 : 16.5;
  const currentEmiData = useMemo(() => {
    return calculateLoanEmi(microLine, currentAnnualRate, selectedTenure);
  }, [microLine, currentAnnualRate, selectedTenure]);

  // Section 2: Target Loan Goal Planner State
  const [targetAmount, setTargetAmount] = useState(Math.min(100000, Math.max(25000, microLine)));
  const [isDraggingGoal, setIsDraggingGoal] = useState(false);

  // Goal Planner calculations
  const targetLoanInfo = useMemo(() => {
    return getScoreNeededForLoan(targetAmount);
  }, [targetAmount]);

  const roadmap = useMemo(() => {
    return getImprovementRoadmap(simulatedMetrics, targetLoanInfo.requiredScore, liquidBalance);
  }, [simulatedMetrics, targetLoanInfo.requiredScore, liquidBalance]);

  // Target loan EMI estimate
  const targetEmiData = useMemo(() => {
    const tenure = targetLoanInfo.eligibleTenures.includes(selectedTenure)
      ? selectedTenure
      : targetLoanInfo.eligibleTenures[targetLoanInfo.eligibleTenures.length - 1];
    return calculateLoanEmi(targetAmount, targetLoanInfo.interestRate, tenure);
  }, [targetAmount, targetLoanInfo, selectedTenure]);

  // Handle PDF report download
  const handleDownloadLoanReport = () => {
    generateUserReportPDF({
      applicantName,
      accountNumber: selectedAccount,
      dateRange: 'Last 6 Months',
      score,
      probability: simulatedData.probability,
      riskTier,
      microLine,
      liquidBalance,
      metrics: simulatedMetrics,
      transactions,
    });
  };

  // Slider progress percentage
  const goalSliderPct = Math.max(
    0,
    Math.min(100, ((targetAmount - 10000) / (150000 - 10000)) * 100)
  );

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full max-w-7xl mx-auto select-none pb-28 md:pb-12">
      {/* 1. Page Header */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
            <Landmark className="w-6 h-6 text-accent-blue" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl md:text-2xl font-black text-text-main tracking-tight">
                Loan Eligibility & Goal Planner
              </h1>
              <span className="neu-pill px-3 py-1 text-[10px] font-bold text-accent-blue bg-blue-50/70 border border-blue-200/50 whitespace-nowrap shrink-0">
                100% On-Device
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Explore your pre-approved credit limits, calculate monthly EMIs, and plan target loan goals.
            </p>
          </div>
        </div>

        <NavLink
          to="/"
          className="neu-btn neu-pill min-h-[44px] px-4 py-2 text-xs font-bold text-accent-blue flex items-center justify-center gap-1.5 w-full sm:w-auto shrink-0 bg-canvas"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span>Back to Home</span>
        </NavLink>
      </div>

      {/* =========================================================================
          SECTION 1: YOUR CURRENT LOAN ELIGIBILITY & TERMS
         ========================================================================= */}
      <div className="neu-surface-sage rounded-2xl sm:rounded-[26px] p-6 sm:p-8 flex flex-col gap-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-[#3F6F58] bg-white/60">
              <ShieldCheck className="w-5 h-5 text-[#3F6F58]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-text-main">
                Your Current Loan Terms & Repayment Breakdown
              </h2>
              <p className="text-xs text-text-muted">
                Calculated strictly from your verified 6-month transaction turnover
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className="neu-pill px-3 py-1 text-xs font-black text-text-main bg-white/70 tabular-nums whitespace-nowrap">
              {score} / 900
            </span>
            <span className={`neu-pill px-3 py-1 text-xs font-black border whitespace-nowrap ${riskTierColor}`}>
              {riskTier}
            </span>
          </div>
        </div>

        {/* 4-Card Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {/* Card 1: Max Eligible Limit */}
          <div className="neu-inset rounded-2xl p-4 bg-stone-100/50 flex flex-col justify-between border border-white/40">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
              Pre-Approved Facility
            </span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-sm font-black text-text-muted">₹</span>
              <RollingNumber
                value={microLine}
                format={(v) => Math.round(v).toLocaleString('en-IN')}
                className="text-xl sm:text-2xl font-black text-[#2F5D8A]"
              />
            </div>
            <span className="text-[10px] text-text-muted mt-1 block">
              Instant revolving micro-line
            </span>
          </div>

          {/* Card 2: Status */}
          <div className="neu-inset rounded-2xl p-4 bg-stone-100/50 flex flex-col justify-between border border-white/40">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
              Eligibility Status
            </span>
            <span
              className={`text-sm sm:text-base font-black mt-2 block truncate ${
                score >= 810
                  ? 'text-[#3F6F58]'
                  : score >= 720
                  ? 'text-[#B87D28]'
                  : 'text-[#B85D40]'
              }`}
            >
              {score >= 810
                ? 'Pre-Approved (Prime)'
                : score >= 720
                ? 'Conditional Approval'
                : 'Credit Builder Line'}
            </span>
            <span className="text-[10px] text-text-muted mt-1 block">
              Automated institutional tier
            </span>
          </div>

          {/* Card 3: Indicative Interest Rate */}
          <div className="neu-inset rounded-2xl p-4 bg-stone-100/50 flex flex-col justify-between border border-white/40">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
              Indicative Interest Rate
            </span>
            <span className="text-xl sm:text-2xl font-black text-text-main mt-2 block tabular-nums">
              {currentAnnualRate.toFixed(1)}% <span className="text-xs font-semibold text-text-muted">p.a.</span>
            </span>
            <span className="text-[10px] text-text-muted mt-1 block">
              Reducing balance method
            </span>
          </div>

          {/* Card 4: Processing Fee */}
          <div className="neu-inset rounded-2xl p-4 bg-stone-100/50 flex flex-col justify-between border border-white/40">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
              Processing Charges
            </span>
            <span className="text-xl sm:text-2xl font-black text-[#3F6F58] mt-2 block tabular-nums">
              ₹0 <span className="text-xs font-bold text-[#3F6F58]">(Nil)</span>
            </span>
            <span className="text-[10px] text-[#3F6F58] font-semibold mt-1 block">
              100% On-Device Verified
            </span>
          </div>
        </div>

        {/* Interactive Tenure & Monthly EMI Breakdown Pill Selector */}
        <div className="neu-inset rounded-2xl p-5 sm:p-6 bg-stone-100/40 flex flex-col gap-5 border border-white/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs sm:text-sm font-extrabold text-text-main block">
                Select Repayment Tenure
              </span>
              <span className="text-[11px] text-text-muted">
                Choose a tenure to inspect your exact monthly installment (EMI)
              </span>
            </div>

            {/* Tenure Selector Pills with Slate-Cobalt Active Fill */}
            <div className="flex items-center justify-between sm:justify-start gap-1.5 p-1 rounded-full neu-inset bg-stone-100/80 w-full sm:w-auto">
              {[6, 12, 18, 24].map((tenure) => (
                <button
                  key={tenure}
                  type="button"
                  onClick={() => setSelectedTenure(tenure)}
                  className={`flex-1 sm:flex-none px-3.5 py-2 rounded-full text-xs font-extrabold transition-all text-center ${
                    selectedTenure === tenure
                      ? 'bg-[#2F5D8A] text-[#FAF8F5] font-black shadow-[2px_3px_8px_rgba(47,93,138,0.35)]'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  {tenure}M
                </button>
              ))}
            </div>
          </div>

          {/* EMI Calculation Figures */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-black/5">
            <div>
              <span className="text-[10px] font-bold text-text-muted uppercase block">
                Monthly Installment (EMI)
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-black text-text-muted">₹</span>
                <RollingNumber
                  value={currentEmiData.emi}
                  format={(v) => Math.round(v).toLocaleString('en-IN')}
                  className="text-2xl sm:text-3xl font-black text-[#3B6790]"
                />
                <span className="text-xs font-bold text-text-muted">/ month</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-text-muted uppercase block">
                Total Interest Payable
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-black text-text-muted">₹</span>
                <RollingNumber
                  value={currentEmiData.totalInterest}
                  format={(v) => Math.round(v).toLocaleString('en-IN')}
                  className="text-2xl sm:text-3xl font-black text-[#C58B32]"
                />
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-text-muted uppercase block">
                Total Repayment Amount
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-black text-text-muted">₹</span>
                <RollingNumber
                  value={currentEmiData.totalPayable}
                  format={(v) => Math.round(v).toLocaleString('en-IN')}
                  className="text-2xl sm:text-3xl font-black text-text-main"
                />
              </div>
            </div>
          </div>

          {/* Visual Share Bar: Principal vs Interest */}
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#4F7A65]">
                Principal: ₹{microLine.toLocaleString('en-IN')} (
                {Math.round((microLine / (currentEmiData.totalPayable || 1)) * 100)}%)
              </span>
              <span className="text-[#C58B32]">
                Interest: ₹{currentEmiData.totalInterest.toLocaleString('en-IN')} (
                {Math.round((currentEmiData.totalInterest / (currentEmiData.totalPayable || 1)) * 100)}%)
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-stone-200/80 overflow-hidden flex">
              <div
                className="h-full bg-[#4F7A65] transition-all duration-300"
                style={{
                  width: `${Math.round((microLine / (currentEmiData.totalPayable || 1)) * 100)}%`,
                }}
              />
              <div
                className="h-full bg-[#C58B32] transition-all duration-300"
                style={{
                  width: `${Math.round((currentEmiData.totalInterest / (currentEmiData.totalPayable || 1)) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Institutional Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-[11px] text-text-muted border-t border-black/5">
            <div className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4F7A65] shrink-0" />
              <span>Zero physical collateral needed</span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4F7A65] shrink-0" />
              <span>Instant 24x7 UPI direct disbursal</span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4F7A65] shrink-0" />
              <span>Certified under RBI digital guidelines</span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 2: TARGET LOAN GOAL PLANNER
         ========================================================================= */}
      <div className="neu-surface-slate rounded-2xl sm:rounded-[26px] p-6 sm:p-8 flex flex-col gap-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-[#2F5D8A] bg-white/60">
              <Sparkles className="w-5 h-5 text-[#2F5D8A]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-text-main">
                Target Loan Goal Planner
              </h2>
              <p className="text-xs text-text-muted">
                Slide to choose the loan amount you need—see the exact credit score required and how to reach it.
              </p>
            </div>
          </div>

          <span className="neu-pill px-3 py-1 text-xs font-bold text-[#2F5D8A] bg-blue-50/70 border border-blue-200/50 self-start sm:self-auto whitespace-nowrap">
            Goal Planner Mode
          </span>
        </div>

        {/* Goal Slider Box with Prominent Numeric Readout */}
        <div className="neu-inset rounded-2xl p-5 sm:p-7 bg-stone-100/50 flex flex-col gap-4 border border-white/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold text-text-muted uppercase tracking-wider block">
                Target Loan Amount
              </span>
              <span className="text-[11px] text-text-muted">
                Drag to plan for business working capital, inventory, or equipment
              </span>
            </div>

            {/* Prominent Numeric Readout (NO duplicate floating thumb bubble per GEMINI.md Rule 9) */}
            <div className="flex items-baseline gap-1 self-start sm:self-auto">
              <span className="text-lg font-black text-[#2F5D8A]">₹</span>
              <RollingNumber
                value={targetAmount}
                format={(v) => Math.round(v).toLocaleString('en-IN')}
                className="text-3xl sm:text-4xl font-black text-[#2F5D8A]"
              />
            </div>
          </div>

          {/* Neumorphic 60fps Slider Track (48px mobile touch target + touch-none) */}
          <div className="relative w-full h-12 flex items-center select-none touch-none mt-1">
            <div className="h-2.5 w-full rounded-full neu-inset relative overflow-hidden pointer-events-none bg-[#D4D1CA]">
              <div
                className="absolute left-0 top-0 bottom-0 rounded-full bg-[#2F5D8A]"
                style={{
                  width: `${goalSliderPct}%`,
                  willChange: 'width',
                }}
              />
            </div>

            {/* Native Slider Input with touch-none so page scroll never interrupts drag */}
            <input
              type="range"
              min={10000}
              max={150000}
              step={5000}
              value={targetAmount}
              onPointerDown={() => setIsDraggingGoal(true)}
              onPointerUp={() => setIsDraggingGoal(false)}
              onPointerCancel={() => setIsDraggingGoal(false)}
              onBlur={() => setIsDraggingGoal(false)}
              onChange={(e) => setTargetAmount(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20 m-0 p-0 touch-none"
              aria-label="Target Loan Amount Slider"
            />

            {/* Tactile Raised Thumb Knob (No duplicate floating bubble) */}
            <div
              className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white neu-raised border border-white flex items-center justify-center shadow-lg pointer-events-none transition-transform duration-75 z-10 ${
                isDraggingGoal ? 'scale-125 shadow-xl' : 'scale-100'
              }`}
              style={{
                left: `${goalSliderPct}%`,
                willChange: 'left, transform',
              }}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-[#2F5D8A]" />
            </div>
          </div>

          {/* Min / Max Labels */}
          <div className="flex items-center justify-between text-[11px] font-bold text-text-muted px-1">
            <span>₹10,000 (Starter)</span>
            <span>₹75,000</span>
            <span>₹1,50,000 (Maximum)</span>
          </div>
        </div>

        {/* Live Score Comparison Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          {/* Tile 1: Current Score */}
          <div className="neu-inset rounded-xl p-4 bg-stone-100/40">
            <span className="text-[10px] font-bold text-text-muted uppercase block">
              Your Current Standing
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <RollingNumber
                value={score}
                format={(v) => Math.round(v).toString()}
                className="text-2xl sm:text-3xl font-black text-text-main"
              />
              <span className="text-xs font-bold text-text-muted">/ 900</span>
            </div>
            <span className="text-[11px] text-text-muted block mt-0.5">
              Verified 6-month turnover
            </span>
          </div>

          {/* Tile 2: Score Needed for Target */}
          <div className="neu-inset rounded-xl p-4 bg-stone-100/40">
            <span className="text-[10px] font-bold text-text-muted uppercase block">
              Score Needed for Target
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <RollingNumber
                value={targetLoanInfo.requiredScore}
                format={(v) => Math.round(v).toString()}
                className="text-2xl sm:text-3xl font-black text-[#2F5D8A]"
              />
              <span className="text-xs font-bold text-text-muted">/ 900</span>
            </div>
            <span className="text-[11px] text-text-muted block mt-0.5">
              {targetLoanInfo.tier} benchmark
            </span>
          </div>

          {/* Tile 3: Score Gap */}
          <div className="neu-inset rounded-xl p-4 bg-stone-100/40">
            <span className="text-[10px] font-bold text-text-muted uppercase block">
              Qualification Status
            </span>
            <div className="mt-1 flex items-baseline gap-1">
              {roadmap.alreadyEligible ? (
                <span className="text-xl sm:text-2xl font-black text-[#3F6F58]">
                  0 pts — You Qualify!
                </span>
              ) : (
                <span className="text-xl sm:text-2xl font-black text-[#B87D28]">
                  +{roadmap.scoreGap} pts needed
                </span>
              )}
            </div>
            <span className="text-[11px] text-text-muted block mt-0.5">
              {roadmap.alreadyEligible
                ? 'Eligible for instant disbursal'
                : 'Follow the roadmap below'}
            </span>
          </div>
        </div>

        {/* Dynamic Actionable Improvement Roadmap OR Qualification Card */}
        {roadmap.alreadyEligible ? (
          /* State 1: User Already Qualifies for the Target Loan */
          <div className="neu-inset rounded-2xl p-6 sm:p-7 bg-[#DCE6DF]/50 border border-[#4F7A65]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl neu-raised flex items-center justify-center text-[#4F7A65] bg-canvas shrink-0">
                <CheckCircle2 className="w-7 h-7 text-[#4F7A65]" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#1C2026]">
                  Congratulations! You Already Qualify for ₹{targetAmount.toLocaleString('en-IN')}
                </h3>
                <p className="text-xs text-text-muted mt-0.5 max-w-xl leading-relaxed">
                  Your current credit score of {score} surpasses the minimum requirement ({targetLoanInfo.requiredScore}) for this target facility. Estimated EMI at {targetLoanInfo.interestRate}% p.a. is ₹{targetEmiData.emi.toLocaleString('en-IN')}/mo.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadLoanReport}
              className="neu-btn-primary neu-pill min-h-[48px] w-full sm:w-auto px-5 py-3 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md shrink-0 text-center cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Download Loan Report (PDF)</span>
            </button>
          </div>
        ) : (
          /* State 2: Score Gap Exists — Render Concrete Actionable Improvement Cards */
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-black text-text-main">
                  Personalized Roadmap to Bridge Your +{roadmap.scoreGap} Point Gap
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Achievable targets calculated from your transaction profile. No raw formulas—just concrete banking habits.
                </p>
              </div>

              <span className="neu-pill px-3 py-1 text-[10px] font-bold text-[#C58B32] bg-[#F0E6D2] border border-[#C58B32]/30 hidden sm:inline-flex whitespace-nowrap">
                {roadmap.recommendations.length} Actionable Steps
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roadmap.recommendations.map((rec) => (
                <div
                  key={rec.key}
                  className="neu-inset rounded-2xl p-5 bg-stone-100/50 flex flex-col justify-between gap-3 border border-white/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-text-main">
                      {rec.title}
                    </span>
                    <span
                      className={`neu-pill px-2.5 py-1 text-[11px] font-black whitespace-nowrap ${rec.tintBg} ${rec.textAccent} border ${rec.borderAccent}`}
                    >
                      +{rec.pointsGain} pts potential
                    </span>
                  </div>

                  {/* Progress: Current vs Target */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-text-muted">
                        Current: <strong className="text-text-main">{rec.currentVal}</strong>
                      </span>
                      <span className={rec.textAccent}>
                        Target: <strong>{rec.targetVal}</strong>
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-stone-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.round((rec.targetRaw / rec.maxVal) * 100))}%`,
                          backgroundColor: rec.colorHex,
                        }}
                      />
                    </div>
                  </div>

                  {/* Plain-English Action Step */}
                  <p className="text-xs text-text-muted leading-relaxed pt-1 border-t border-black/5">
                    {rec.actionStep}
                  </p>
                </div>
              ))}
            </div>

            {/* Estimated Timeline Footnote */}
            <div className="p-3.5 rounded-xl neu-inset bg-stone-100/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-text-muted">
              <span>Estimated timeline to close gap: <strong>30–60 days</strong> of disciplined banking habits.</span>
              <button
                type="button"
                onClick={handleDownloadLoanReport}
                className="min-h-[44px] sm:min-h-0 px-4 py-2 sm:px-0 sm:py-0 rounded-full sm:rounded-none neu-btn sm:bg-transparent sm:shadow-none sm:border-0 text-xs font-bold text-accent-blue hover:underline flex items-center justify-center gap-1.5 w-full sm:w-auto cursor-pointer shrink-0"
              >
                <span>Save Roadmap as PDF</span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
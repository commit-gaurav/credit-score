import React, { useState, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCredit } from '../context/CreditContext';
import { NavLink } from 'react-router-dom';
import RollingNumber from '../components/RollingNumber';
import WhatIfCoach from '../components/WhatIfCoach';
import PassbookPrintModal from '../components/PassbookPrintModal';
import SmsPasteModal from '../components/SmsPasteModal';
import { generateBankAppealHtml, downloadPassbookFile } from '../utils/passbookExport';
import { generateUserReportPDF } from '../utils/pdfGenerators';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  MessageSquare,
  FileText,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Eye,
  EyeOff,
  Zap,
  Lock,
  Download,
  Printer,
  Sparkles,
  CreditCard,
  Activity,
  IndianRupee,
  RefreshCw,
  Sliders,
  AlertCircle,
} from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();
  const {
    isIngested,
    selectedAccount,
    liquidBalance,
    setLiquidBalance,
    handleFileUpload,
    handleSmsParse,
    simulatedData,
    baselineData,
    simulatedMetrics,
    transactions,
    deltas,
  } = useCredit();

  // State A: Ingestion form states
  const [selectedFile, setSelectedFile] = useState(null);
  const [pdfPasswordInput, setPdfPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isReuploadOpen, setIsReuploadOpen] = useState(false);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const fileInputRef = useRef(null);

  const firstName = user?.name ? user.name.split(' ')[0] : 'there';
  const { score, probability, riskTier, riskTierLabel, riskTierColor, microLine } = simulatedData;
  const { scoreDelta, probabilityDelta, hasChanged } = deltas;

  // Gauge percentage (300 to 900)
  const gaugePercent = Math.max(0, Math.min(100, ((score - 300) / 600) * 100));

  const getGaugeColor = (tier) => {
    if (tier === 'Prime') return 'bg-[#4F7A65]';
    if (tier === 'Near-Prime') return 'bg-[#C58B32]';
    return 'bg-[#C46D4E]';
  };

  // Eligibility Status Pill (Earthy Palette)
  const getEligibilityBadge = (scoreVal) => {
    if (scoreVal >= 810) {
      return {
        label: 'Eligible (Prime Line)',
        color: 'text-[#4F7A65] bg-[#DCE6DF] border-[#4F7A65]/40',
        interest: '10.5% p.a.',
      };
    }
    if (scoreVal >= 720) {
      return {
        label: 'Review Needed (Near-Prime)',
        color: 'text-[#C58B32] bg-[#F0E6D2] border-[#C58B32]/40',
        interest: '13.5% p.a.',
      };
    }
    return {
      label: 'Not Eligible (Builder Line)',
      color: 'text-[#C46D4E] bg-[#EFE0DA] border-[#C46D4E]/40',
      interest: '18.0% p.a.',
    };
  };

  const eligibility = getEligibilityBadge(score);

  // Loan decision explanation
  const getDecisionNarrative = () => {
    if (score >= 810) {
      return {
        title: 'Pre-Approved for Prime Cash-Flow Facility',
        text: 'Your verified 6-month digital turnover and disciplined on-time bill repayments qualify you for automated instant loan disbursal without requiring salary slips or physical collateral.',
        badge: 'Priority Disbursal',
      };
    }
    if (score >= 720) {
      return {
        title: 'Conditional Approval with Cash-Flow Verification',
        text: 'Your account demonstrates solid payment consistency and regular turnover. Maintaining a slightly higher emergency liquidity buffer (₹5,000–₹10,000) will swiftly elevate your terms to prime pricing.',
        badge: 'Standard Micro-Line',
      };
    }
    return {
      title: 'Credit Builder Micro-Line Recommended',
      text: 'You have active transaction volume, but irregular income intervals or low liquidity reserves require structured underwriting. A smaller revolving builder credit line is recommended.',
      badge: 'Credit Builder',
    };
  };

  const decision = getDecisionNarrative();

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  // Submission handler for State A (Bank Statement upload)
  const handleAnalyze = () => {
    if (selectedFile) {
      handleFileUpload(selectedFile, pdfPasswordInput);
    } else {
      // Fallback: analyze default verified statement
      handleFileUpload({ name: 'Bank_Statement_6M_Verified.csv' }, pdfPasswordInput);
    }
    setIsReuploadOpen(false);
  };

  // Lazy Bank Appeal Passbook HTML generation (only executed when user previews or downloads)
  const [activePassbookContent, setActivePassbookContent] = useState('');

  const generateCurrentPassbookHtml = () => {
    return generateBankAppealHtml({
      applicantName: user?.name || 'Verified Applicant',
      applicantRole: 'Alternative Credit Loan Applicant',
      accountNumber: selectedAccount,
      score,
      probability,
      riskTier,
      microLine,
      interestRate: eligibility.interest,
      tenure: '12–24 Months',
      metrics: simulatedMetrics,
      transactions,
    });
  };

  const handleOpenPrintModal = () => {
    setActivePassbookContent(generateCurrentPassbookHtml());
    setIsPrintModalOpen(true);
  };

  const handleDownloadUserReport = () => {
    generateUserReportPDF({
      applicantName: user?.name || 'Verified Applicant',
      accountNumber: selectedAccount,
      dateRange: 'Last 6 Months',
      score,
      probability,
      riskTier,
      microLine,
      liquidBalance,
      metrics: simulatedMetrics,
      transactions,
    });
  };

  const handleDownloadPassbook = () => {
    const html = generateCurrentPassbookHtml();
    downloadPassbookFile(html, `AltScore_Passbook_${firstName}.html`);
  };

  return (
    <div className="flex flex-col gap-8 w-full select-none pb-24 md:pb-12 max-w-6xl mx-auto">
      {/* =========================================================================
          STATE A: NO DATA UPLOADED YET (OR RE-UPLOAD MODAL OPEN)
         ========================================================================= */}
      {(!isIngested || isReuploadOpen) ? (
        <div className="flex flex-col items-center gap-6 sm:gap-8 pt-4 sm:pt-8 w-full">
          {/* Centered Welcome Header */}
          <div className="flex flex-col items-center text-center gap-2 max-w-xl">
            <div className="w-14 h-14 rounded-2xl neu-raised flex items-center justify-center text-accent-blue shadow-lg border border-white/80">
              <ShieldCheck className="w-8 h-8 text-accent-blue" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-text-main tracking-tight mt-2">
              Hi {firstName}, let's check your loan eligibility
            </h1>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              Upload your 6-month bank statement or paste your bank SMS alerts to calculate your explainable alternative credit score in seconds.
            </p>
          </div>

          {/* Prominent Neumorphic Ingestion Card */}
          <div className="w-full max-w-2xl neu-raised rounded-[26px] p-6 sm:p-8 border border-white/80 shadow-xl flex flex-col gap-6 bg-[#E6E4DF]">
            {/* Clean Primary Focus: Statement Upload Dropzone */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm sm:text-base font-black text-text-main">
                    Upload 6-Month Bank Statement
                  </h2>
                  <p className="text-xs text-text-muted mt-0.5">
                    Evaluates official CSV or PDF transaction turnover 100% on-device
                  </p>
                </div>
                <span className="neu-pill px-2.5 py-0.5 text-[10px] font-bold text-accent-blue bg-blue-50/70 border border-blue-200/50">
                  CSV / PDF
                </span>
              </div>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`neu-inset rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-3 border border-dashed transition-all cursor-pointer ${
                  isDragging
                    ? 'border-accent-blue bg-blue-50/20'
                    : 'border-black/15 bg-stone-100/40'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => e.target.files?.[0] && setSelectedFile(e.target.files[0])}
                  accept=".csv, .pdf"
                  className="hidden"
                />

                <div className="w-12 h-12 rounded-2xl neu-raised flex items-center justify-center text-accent-blue">
                  <FileText className="w-6 h-6" />
                </div>

                <div>
                  <span className="text-xs sm:text-sm font-extrabold text-text-main block">
                    {selectedFile
                      ? selectedFile.name
                      : 'Drag and drop your 6-month bank statement file here'}
                  </span>
                  <span className="text-[11px] text-text-muted mt-1 block">
                    Supports official .CSV or .PDF statements (Max 25MB)
                  </span>
                </div>

                <button
                  type="button"
                  className="neu-btn neu-pill px-4 py-2 text-xs font-bold text-accent-blue bg-canvas mt-1 cursor-pointer"
                >
                  {selectedFile ? 'Change File' : 'Browse Files'}
                </button>
              </div>

              {/* Optional PDF Password Field */}
              <div className="neu-inset rounded-xl p-3 flex items-center justify-between gap-3 bg-stone-100/40">
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-text-muted block uppercase">
                    Optional PDF Password
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={pdfPasswordInput}
                    onChange={(e) => setPdfPasswordInput(e.target.value)}
                    placeholder="e.g. DOB DDMMYYYY or PAN (if protected)"
                    className="w-full bg-transparent text-xs text-text-main focus:outline-none placeholder-text-muted mt-0.5"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-text-muted hover:text-text-main p-1 cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Compact Liquid Savings Balance Input */}
            <div className="neu-inset rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-100/40">
              <div>
                <span className="text-xs font-bold text-text-main block">
                  Current Liquid Savings Balance (₹)
                </span>
                <span className="text-[10px] text-text-muted">
                  Used to calculate your emergency reserve runway
                </span>
              </div>
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span className="text-sm font-extrabold text-text-muted">₹</span>
                <input
                  type="number"
                  value={liquidBalance}
                  onChange={(e) => setLiquidBalance(Number(e.target.value) || 0)}
                  className="neu-inset-sm rounded-lg px-3 py-1.5 w-32 text-xs font-bold tabular-nums text-text-main bg-white/50 focus:outline-none"
                />
              </div>
            </div>

            {/* Findable SMS / Email Paste Link in bottom-right corner */}
            <div className="flex justify-end -mt-2">
              <button
                type="button"
                onClick={() => setIsSmsModalOpen(true)}
                className="text-xs font-semibold text-text-muted hover:text-accent-blue transition-colors flex items-center gap-1 cursor-pointer py-1 px-2 rounded-lg hover:bg-white/40"
              >
                <span>Have 6 months of bank SMS or emails instead?</span>
                <span className="font-bold underline text-accent-blue">Paste here →</span>
              </button>
            </div>

            {/* Primary Action Button (Extruded Slate Blue Neumorphic) */}
            <button
              type="button"
              onClick={handleAnalyze}
              className="neu-btn-primary neu-pill w-full py-3.5 text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Analyze 6-Month Transactions</span>
            </button>

            {/* Re-upload Cancel button if already ingested */}
            {isIngested && isReuploadOpen && (
              <button
                type="button"
                onClick={() => setIsReuploadOpen(false)}
                className="neu-btn neu-pill w-full py-2 text-xs font-bold text-text-muted"
              >
                Back to Live Dashboard
              </button>
            )}
          </div>

          {/* Trust Reassurance Pill */}
          <div className="neu-pill px-4 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50/80 border border-emerald-500/30 flex items-center gap-2 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>100% On-Device • Zero Cloud Exposure • PII Scrubbed Locally</span>
          </div>
        </div>
      ) : (
        /* =========================================================================
            STATE B: DASHBOARD VIEW (ONCE STATEMENT / SMS IS ANALYZED)
           ========================================================================= */
        <div className="flex flex-col gap-6 sm:gap-8 w-full">
          {/* TOP ROW: 3-CARD KPI STRIP (PC 3-cols, Phone stacked) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Card 1: Credit Score (Slate Blue Accent) */}
            <div className="neu-raised rounded-2xl p-5 flex flex-col justify-between gap-3 border border-white/70 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#3B6790]" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center text-[#3B6790] bg-[#3B6790]/10 shrink-0">
                    <CreditCard className="w-4 h-4 text-[#3B6790]" />
                  </div>
                  <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    Credit Score
                  </span>
                </div>

                {hasChanged && scoreDelta !== 0 ? (
                  <span
                    className={`neu-pill px-2.5 py-0.5 text-xs font-black flex items-center gap-1 ${
                      scoreDelta > 0
                        ? 'text-[#4F7A65] bg-[#DCE6DF] border border-[#4F7A65]/40'
                        : 'text-[#C46D4E] bg-[#EFE0DA] border border-[#C46D4E]/40'
                    }`}
                  >
                    {scoreDelta > 0 ? (
                      <TrendingUp className="w-3.5 h-3.5 text-[#4F7A65]" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-[#C46D4E]" />
                    )}
                    <span>{scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} pts</span>
                  </span>
                ) : (
                  <span className="neu-pill px-2 py-0.5 text-[10px] font-semibold text-text-muted bg-stone-100/50">
                    Baseline
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between mt-1">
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

              {/* Progress Bar Gauge */}
              <div className="mt-1">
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

            {/* Card 2: Loan Eligibility & Pre-Approved Limit (Sage Green Accent) */}
            <div className="neu-raised rounded-2xl p-5 flex flex-col justify-between gap-3 border border-white/70 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#4F7A65]" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center text-[#4F7A65] bg-[#4F7A65]/10 shrink-0">
                    <IndianRupee className="w-4 h-4 text-[#4F7A65]" />
                  </div>
                  <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    Loan Eligibility & Limit
                  </span>
                </div>
                <span className="neu-pill px-2.5 py-0.5 text-[10px] font-bold text-[#4F7A65] bg-[#DCE6DF] border border-[#4F7A65]/30">
                  Instant Facility
                </span>
              </div>

              <div className="flex items-baseline justify-between mt-1">
                <RollingNumber
                  value={microLine}
                  format={(v) => '₹' + Math.round(v).toLocaleString('en-IN')}
                  className="text-3xl sm:text-4xl font-black text-text-main"
                />

                <span className={`neu-pill px-3 py-1 text-xs font-black border ${eligibility.color}`}>
                  {eligibility.label}
                </span>
              </div>

              <p className="text-[11px] text-text-muted leading-tight mt-1">
                Indicative rate: <strong className="text-text-main">{eligibility.interest}</strong> • Tenure 12–24 Months
              </p>
            </div>

            {/* Card 3: Repayment Probability (Warm Ochre Accent) */}
            <div className="neu-raised rounded-2xl p-5 flex flex-col justify-between gap-3 border border-white/70 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#C58B32]" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center text-[#C58B32] bg-[#C58B32]/10 shrink-0">
                    <Activity className="w-4 h-4 text-[#C58B32]" />
                  </div>
                  <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    Repayment Probability
                  </span>
                </div>
                <span className="neu-pill px-2.5 py-0.5 text-[10px] font-bold text-[#C58B32] bg-[#F0E6D2] border border-[#C58B32]/30">
                  Calibrated Sigmoid
                </span>
              </div>

              <div className="flex items-baseline gap-1 mt-1">
                <RollingNumber
                  value={probability * 100}
                  format={(v) => v.toFixed(1)}
                  className="text-3xl sm:text-4xl font-black text-text-main"
                />
                <span className="text-xl font-bold text-text-muted">%</span>
              </div>

              <p className="text-[11px] text-text-muted leading-tight mt-1">
                Estimated statistical likelihood of zero default over 6 consecutive cycles.
              </p>
            </div>
          </div>

          {/* MIDDLE ROW: 2-COLUMN CLEAN SPLIT (Left: Loan Decision Summary, Right: What-If Simulator) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Column: Loan Decision Summary Card */}
            <div className="neu-raised rounded-[22px] p-6 sm:p-7 border border-white/70 flex flex-col justify-between gap-5 bg-[#E6E4DF]">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-black/5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                      <ShieldCheck className="w-5 h-5 text-accent-blue" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-text-main">
                        Loan Decision Summary
                      </h3>
                      <p className="text-xs text-text-muted">
                        Explainable credit qualification analysis
                      </p>
                    </div>
                  </div>
                  <span className="neu-pill px-2.5 py-0.5 text-[10px] font-bold text-accent-blue bg-blue-50">
                    {decision.badge}
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  <h4 className="text-sm sm:text-base font-extrabold text-text-main">
                    {decision.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {decision.text}
                  </p>
                </div>
              </div>

              {/* Pre-Approved Terms Box */}
              <div className="neu-inset rounded-2xl p-4 sm:p-5 flex flex-col gap-3 bg-stone-100/40">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Pre-Approved Micro-Line</span>
                  <span className="font-black text-text-main text-sm tabular-nums">
                    ₹{microLine.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Indicative Interest Rate</span>
                  <span className="font-extrabold text-text-main tabular-nums">
                    {eligibility.interest}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Repayment Tenure</span>
                  <span className="font-extrabold text-text-main">
                    12–24 Months (Flexible EMI)
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">Disbursal Channel</span>
                  <span className="font-bold text-accent-blue">
                    Instant 24x7 UPI Disbursal
                  </span>
                </div>
              </div>

              {/* Secondary Navigation Button to Your Data */}
              <NavLink
                to="/your-data"
                className="neu-btn neu-pill py-3 px-5 text-xs sm:text-sm font-extrabold text-accent-blue flex items-center justify-center gap-2 hover:border-accent-blue/40 mt-1"
              >
                <span>View Your Data & Health Signals</span>
                <ArrowRight className="w-4 h-4" />
              </NavLink>
            </div>

            {/* Right Column: Interactive What-If Simulator */}
            <div className="w-full">
              <WhatIfCoach />
            </div>
          </div>

          {/* BOTTOM COMPACT BAR: QUICK ACTION CARDS */}
          <div className="neu-raised rounded-2xl p-4 sm:p-5 border border-white/70 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#E6E4DF]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-extrabold text-text-main block">
                  Bank Appeal Credit Passbook
                </span>
                <span className="text-[11px] text-text-muted block">
                  Export formal memorandum with 100% verified cash-flow proof for bank managers
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setIsReuploadOpen(true)}
                className="neu-btn neu-pill flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold text-text-main bg-canvas flex items-center justify-center gap-1.5"
                title="Upload an updated 6-month bank statement"
              >
                <UploadCloud className="w-3.5 h-3.5 text-accent-blue" />
                <span>Upload Updated Statement</span>
              </button>

              <button
                type="button"
                onClick={handleOpenPrintModal}
                className="neu-btn neu-pill flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold text-accent-blue bg-canvas flex items-center justify-center gap-1.5 cursor-pointer"
                title="Preview printable credit memorandum"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Preview Passbook</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadUserReport}
                className="neu-btn-primary neu-pill flex-1 sm:flex-none px-4 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                title="Download official PDF report"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download My Credit Report (PDF)</span>
              </button>
            </div>
          </div>

          {/* Print Preview Modal */}
          <PassbookPrintModal
            isOpen={isPrintModalOpen}
            onClose={() => setIsPrintModalOpen(false)}
            htmlContent={activePassbookContent}
            applicantName={user?.name || 'Verified Applicant'}
          />
        </div>
      )}

      {/* SMS / Email Alert Paste Modal (Accessible in both State A and State B) */}
      <SmsPasteModal
        isOpen={isSmsModalOpen}
        onClose={() => setIsSmsModalOpen(false)}
      />
    </div>
  );
}

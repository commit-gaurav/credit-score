import React, { useRef, useState, useMemo } from 'react';
import { useCredit } from '../context/CreditContext';
import { useAuth } from '../context/AuthContext';
import { NavLink } from 'react-router-dom';
import SmsPasteModal from '../components/SmsPasteModal';
import { generateUserReportPDF } from '../utils/pdfGenerators';
import { isAppTarget } from '../native/platform';
import { syncBankSms } from '../native/smsBridge';
import { syncBankEmails, parseOfflineEmailText } from '../native/emailBridge';
import {
  Database,
  Building2,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  UploadCloud,
  FileText,
  Layers,
  Download,
  ArrowRight,
  Sparkles,
  IndianRupee,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  FileCheck2,
  MessageSquare,
  Mail,
  RefreshCw,
  AlertTriangle,
  WifiOff,
} from 'lucide-react';

export default function YourDataPage() {
  const { user } = useAuth();
  const {
    transactions,
    selectedAccount,
    uploadedFileName,
    liquidBalance,
    simulatedMetrics,
    simulatedData,
    handleFileUpload,
    mergeSyncedTransactions,
  } = useCredit();

  const fileInputRef = useRef(null);
  const emlInputRef = useRef(null);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [reportDownloadToast, setReportDownloadToast] = useState(false);

  // App-only One-Tap SMS & Email Sync states
  const appMode = isAppTarget();
  const [isSyncingSms, setIsSyncingSms] = useState(false);
  const [isSyncingEmails, setIsSyncingEmails] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState(null); // { status: 'success' | 'warning' | 'error', message: string }

  const { score, riskTier, microLine } = simulatedData;

  // Compute date range from transactions
  const dateRange = useMemo(() => {
    if (!transactions || transactions.length === 0) return 'Last 6 Months';
    const dates = transactions
      .map((t) => t.date)
      .filter(Boolean)
      .sort();
    if (dates.length === 0) return 'Last 6 Months';
    return `${dates[0]} to ${dates[dates.length - 1]}`;
  }, [transactions]);

  // Financial Health Signals with Earthy Colors
  const healthSignals = [
    {
      id: 'income',
      title: 'Income Stability',
      value: `${(simulatedMetrics.incomeStability * 100).toFixed(0)}%`,
      percentage: Math.min(100, Math.max(0, simulatedMetrics.incomeStability * 100)),
      surfaceClass: 'neu-surface-slate',
      rating:
        simulatedMetrics.incomeStability >= 0.85
          ? 'Strong'
          : simulatedMetrics.incomeStability >= 0.7
          ? 'Steady'
          : 'Needs Attention',
      ratingColor:
        simulatedMetrics.incomeStability >= 0.85
          ? 'text-[#2F5D8A] bg-[#DEE3E8] border-[#2F5D8A]/35'
          : simulatedMetrics.incomeStability >= 0.7
          ? 'text-[#B87D28] bg-[#EAE4D7] border-[#B87D28]/35'
          : 'text-[#B85D40] bg-[#EAE0DC] border-[#B85D40]/35',
      colorHex: '#2F5D8A', // Slate-Cobalt
      icon: TrendingUp,
      explanation:
        'Consistent month-over-month inflow amounts demonstrate dependable earning power without sudden seasonal dips.',
    },
    {
      id: 'bills',
      title: 'Bill Discipline',
      value: `${(simulatedMetrics.billConsistency * 100).toFixed(0)}%`,
      percentage: Math.min(100, Math.max(0, simulatedMetrics.billConsistency * 100)),
      surfaceClass: 'neu-surface-sage',
      rating:
        simulatedMetrics.billConsistency >= 0.95
          ? 'Strong'
          : simulatedMetrics.billConsistency >= 0.8
          ? 'Steady'
          : 'Needs Attention',
      ratingColor:
        simulatedMetrics.billConsistency >= 0.95
          ? 'text-[#3F6F58] bg-[#DFE5DF] border-[#3F6F58]/35'
          : simulatedMetrics.billConsistency >= 0.8
          ? 'text-[#B87D28] bg-[#EAE4D7] border-[#B87D28]/35'
          : 'text-[#B85D40] bg-[#EAE0DC] border-[#B85D40]/35',
      colorHex: '#3F6F58', // Deep Sage Green
      icon: ShieldCheck,
      explanation:
        'Disciplined on-time utility and telecom settlements prove your commitment to honoring fixed living obligations.',
    },
    {
      id: 'deposits',
      title: 'Deposit Regularity',
      value: `${(simulatedMetrics.paymentRegularity * 100).toFixed(0)}%`,
      percentage: Math.min(100, Math.max(0, simulatedMetrics.paymentRegularity * 100)),
      surfaceClass: 'neu-surface-ochre',
      rating:
        simulatedMetrics.paymentRegularity >= 0.9
          ? 'Strong'
          : simulatedMetrics.paymentRegularity >= 0.75
          ? 'Steady'
          : 'Needs Attention',
      ratingColor:
        simulatedMetrics.paymentRegularity >= 0.9
          ? 'text-[#B87D28] bg-[#EAE4D7] border-[#B87D28]/35'
          : simulatedMetrics.paymentRegularity >= 0.75
          ? 'text-[#3F6F58] bg-[#DFE5DF] border-[#3F6F58]/35'
          : 'text-[#B85D40] bg-[#EAE0DC] border-[#B85D40]/35',
      colorHex: '#B87D28', // Warm Ochre
      icon: Sparkles,
      explanation:
        'Active digital deposit months with zero non-earning calendar gaps prove ongoing operational solvency.',
    },
    {
      id: 'cushion',
      title: 'Savings Cushion',
      value: `${simulatedMetrics.liquidityBuffer.toFixed(1)} months`,
      percentage: Math.min(100, Math.max(0, (simulatedMetrics.liquidityBuffer / 6.0) * 100)),
      surfaceClass: 'neu-surface-terracotta',
      rating:
        simulatedMetrics.liquidityBuffer >= 3.0
          ? 'Strong'
          : simulatedMetrics.liquidityBuffer >= 1.5
          ? 'Steady'
          : 'Needs Attention',
      ratingColor:
        simulatedMetrics.liquidityBuffer >= 3.0
          ? 'text-[#3F6F58] bg-[#DFE5DF] border-[#3F6F58]/35'
          : simulatedMetrics.liquidityBuffer >= 1.5
          ? 'text-[#B87D28] bg-[#EAE4D7] border-[#B87D28]/35'
          : 'text-[#B85D40] bg-[#EAE0DC] border-[#B85D40]/35',
      colorHex: '#B85D40', // Warm Terracotta
      icon: IndianRupee,
      explanation:
        'Emergency liquid savings buffer in months protecting your household against unexpected income interruptions.',
    },
  ];

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  /**
   * App-Only One-Tap SMS Sync:
   * 1. Calls smsBridge.syncBankSms() (asks READ_SMS permission on Android & scans last 6 months).
   * 2. Deduplicates & merges parsed alerts into CreditContext (saving to SQLite & recalculating scores).
   * 3. Displays exact count of newly added records or friendly error/permission guidance.
   */
  const handleSyncMessages = async () => {
    setIsSyncingSms(true);
    setSyncFeedback(null);
    try {
      const result = await syncBankSms({ months: 6 });

      if (!result.success) {
        setSyncFeedback({
          status: result.permissionDenied ? 'warning' : 'error',
          message: result.message,
        });
        return;
      }

      if (!result.transactions || result.transactions.length === 0) {
        setSyncFeedback({
          status: 'warning',
          message: result.message,
        });
        return;
      }

      const { addedCount } = mergeSyncedTransactions(result.transactions, 'Android SMS Sync');
      setSyncFeedback({
        status: 'success',
        message:
          addedCount > 0
            ? `Synced ${addedCount} new verified transactions from bank SMS alerts.`
            : 'Messages checked — all recent bank SMS alerts are already synced (no duplicates added).',
      });
    } catch (err) {
      setSyncFeedback({
        status: 'error',
        message: err?.message || 'Could not complete SMS sync.',
      });
    } finally {
      setIsSyncingSms(false);
    }
  };

  /**
   * App-Only One-Tap Email Sync:
   * 1. Calls emailBridge.syncBankEmails() (checks offline status + fetches bank alerts in small batches).
   * 2. If offline or OAuth token isn't connected yet, guides user cleanly & offers offline .eml import.
   */
  const handleSyncEmails = async () => {
    setIsSyncingEmails(true);
    setSyncFeedback(null);
    try {
      // Optional cached Gmail read-only token if connected via Google Sign-In
      const cachedGmailToken = sessionStorage.getItem('altscore_gmail_token') || '';
      const result = await syncBankEmails({ accessToken: cachedGmailToken });

      if (!result.success) {
        setSyncFeedback({
          status: result.offline || result.needsAuth ? 'warning' : 'error',
          offline: Boolean(result.offline),
          offerEmlFallback: Boolean(result.offline || result.needsAuth),
          message: result.message,
        });
        return;
      }

      if (!result.transactions || result.transactions.length === 0) {
        setSyncFeedback({
          status: 'warning',
          message: result.message,
        });
        return;
      }

      const { addedCount } = mergeSyncedTransactions(result.transactions, 'On-Device Email Sync');
      setSyncFeedback({
        status: 'success',
        message:
          addedCount > 0
            ? `Synced ${addedCount} new transactions from your bank alert emails.`
            : 'Emails checked — all recent bank email alerts are already synced (no duplicates added).',
      });
    } catch (err) {
      setSyncFeedback({
        status: 'error',
        message: err?.message || 'Could not complete Email sync.',
      });
    } finally {
      setIsSyncingEmails(false);
    }
  };

  /**
   * Offline .eml Email File Fallback:
   * Lets users import an exported .eml email file directly in Airplane Mode.
   */
  const handleEmlFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const rawText = evt.target?.result;
      if (typeof rawText === 'string') {
        const parsed = parseOfflineEmailText(rawText);
        if (parsed.length === 0) {
          setSyncFeedback({
            status: 'warning',
            message: 'No bank transaction alerts were detected inside that .eml file.',
          });
          return;
        }
        const { addedCount } = mergeSyncedTransactions(parsed, `Email Import (${file.name})`);
        setSyncFeedback({
          status: 'success',
          message:
            addedCount > 0
              ? `Imported ${addedCount} new transactions from ${file.name} offline.`
              : `All transactions in ${file.name} were already in your ledger.`,
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadReport = () => {
    generateUserReportPDF({
      applicantName: user?.name || 'Verified Borrower',
      accountNumber: selectedAccount,
      dateRange,
      score,
      probability: simulatedData.probability,
      riskTier,
      microLine,
      liquidBalance,
      metrics: simulatedMetrics,
      transactions,
    });
    setReportDownloadToast(true);
    setTimeout(() => setReportDownloadToast(false), 4000);
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full select-none pb-28 md:pb-12 max-w-7xl mx-auto">
      {/* 1. Page Header */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
            <Database className="w-6 h-6 text-accent-blue" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl md:text-2xl font-black text-text-main tracking-tight">
                Your Data & Financial Health Signals
              </h1>
              <span className="neu-pill px-3 py-1 text-[10px] font-bold text-accent-blue bg-blue-50/70 border border-blue-200/50 whitespace-nowrap shrink-0">
                100% Plain-English
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Sanitized overview of your uploaded bank statements and plain-English cash-flow metrics.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center justify-center gap-1.5 text-xs text-[#4F7A65] font-semibold neu-pill px-3 py-1.5 bg-[#DCE6DF]/80 border border-[#4F7A65]/30 self-start sm:self-auto whitespace-nowrap shrink-0">
          <CheckCircle2 className="w-4 h-4 text-[#4F7A65] shrink-0" />
          <span>On-Device • PII Scrubbed</span>
        </div>
      </div>

      {/* 2. Uploaded Sources Card */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
              <Building2 className="w-5 h-5 text-accent-blue" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-text-main">
                Uploaded Statement & Cash-Flow Sources
              </h2>
              <p className="text-xs text-text-muted">
                Sanitized on-device data streams used to compute your credit score
              </p>
            </div>
          </div>

          <span className="neu-pill px-3 py-1 text-xs font-bold text-accent-blue bg-blue-50/70 border border-blue-200/50 self-start sm:self-auto whitespace-nowrap shrink-0">
            {transactions.length} Verified Transactions
          </span>
        </div>

        {/* 4 Ingested Data Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="neu-inset rounded-xl p-3.5 bg-stone-100/50">
            <span className="text-[10px] font-bold text-text-muted uppercase block">
              Active Source File
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-text-main block mt-1 truncate">
              {uploadedFileName || 'Primary Periodic Inflow Feed'}
            </span>
            <span className="text-[10px] text-text-muted mt-0.5 block">
              CSV / PDF Statement
            </span>
          </div>

          <div className="neu-inset rounded-xl p-3.5 bg-stone-100/50">
            <span className="text-[10px] font-bold text-text-muted uppercase block">
              Masked Account Reference
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-accent-blue block mt-1 truncate">
              {selectedAccount}
            </span>
            <span className="text-[10px] text-text-muted mt-0.5 block">
              Automated PII Redacted
            </span>
          </div>

          <div className="neu-inset rounded-xl p-3.5 bg-stone-100/50">
            <span className="text-[10px] font-bold text-text-muted uppercase block">
              Date Period Range
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-text-main block mt-1 truncate">
              {dateRange}
            </span>
            <span className="text-[10px] text-text-muted mt-0.5 block">
              6 Consecutive Months
            </span>
          </div>

          <div className="neu-inset rounded-xl p-3.5 bg-stone-100/50">
            <span className="text-[10px] font-bold text-text-muted uppercase block">
              Verified Liquid Reserve
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-[#4F7A65] block mt-1 tabular-nums">
              ₹{liquidBalance.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-text-muted mt-0.5 block">
              Cash Survival Runway
            </span>
          </div>
        </div>

        {/* App-Only One-Tap Native Sync Panel (Hidden on Website build) */}
        {appMode && (
          <div className="p-4 rounded-2xl neu-surface-slate flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[#1C2026]">
                  One-Tap On-Device Sync
                </h3>
                <p className="text-[11px] text-[#575D66] mt-0.5">
                  Pull the last 6 months of bank alerts straight into encrypted phone storage.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleSyncMessages}
                  disabled={isSyncingSms || isSyncingEmails}
                  className="min-h-[48px] px-4 py-2.5 rounded-full neu-btn-primary text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSyncingSms ? (
                    <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <MessageSquare className="w-4 h-4 shrink-0" />
                  )}
                  <span>{isSyncingSms ? 'Syncing SMS...' : 'Sync Messages'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSyncEmails}
                  disabled={isSyncingSms || isSyncingEmails}
                  className="min-h-[48px] px-4 py-2.5 rounded-full neu-surface-sage text-xs font-extrabold text-[#3F6F58] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSyncingEmails ? (
                    <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Mail className="w-4 h-4 shrink-0" />
                  )}
                  <span>{isSyncingEmails ? 'Syncing Emails...' : 'Sync Emails'}</span>
                </button>
              </div>
            </div>

            {/* Hidden .eml picker for offline email import fallback */}
            <input
              ref={emlInputRef}
              type="file"
              accept=".eml,.txt"
              onChange={handleEmlFileImport}
              className="hidden"
            />

            {/* Sync Status / Feedback Banner */}
            {syncFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  syncFeedback.status === 'success'
                    ? 'neu-surface-sage text-[#3F6F58]'
                    : syncFeedback.status === 'warning'
                    ? 'neu-surface-ochre text-[#B87D28]'
                    : 'neu-surface-terracotta text-[#B85D40]'
                }`}
              >
                <div className="flex items-start gap-2">
                  {syncFeedback.status === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : syncFeedback.offline ? (
                    <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span className="text-[#1C2026]">{syncFeedback.message}</span>
                </div>

                {syncFeedback.offerEmlFallback && (
                  <button
                    type="button"
                    onClick={() => emlInputRef.current?.click()}
                    className="min-h-[40px] px-3 py-1.5 rounded-full neu-btn text-[11px] font-extrabold text-[#2F5D8A] shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    Import .eml Offline
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bottom Actions Row */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 pt-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="neu-btn neu-pill min-h-[48px] px-4 py-2.5 text-xs font-bold text-accent-blue bg-canvas flex items-center justify-center gap-2 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4 shrink-0" />
              <span>Upload New Statement</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSmsModalOpen(true)}
              className="neu-pill min-h-[48px] px-4 py-2.5 text-xs font-bold text-text-muted hover:text-accent-blue bg-white/50 hover:bg-white border border-black/5 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>Paste 6-Month SMS/Emails</span>
            </button>
          </div>

          <NavLink
            to="/ledger"
            className="neu-btn neu-pill min-h-[48px] px-4 py-2.5 text-xs font-extrabold text-text-main flex items-center justify-center gap-2 bg-canvas hover:text-accent-blue"
          >
            <span>View Full 6-Month Ledger</span>
            <ArrowRight className="w-4 h-4 text-accent-blue shrink-0" />
          </NavLink>
        </div>
      </div>

      {/* 3. Your 4 Financial Health Signals (2x2 Earthy-Accented Grid) */}
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-black text-text-main">
            Your 4 Financial Health Signals
          </h2>
          <p className="text-xs text-text-muted">
            Plain-English evaluation of your 6-month cash-flow discipline, savings cushion, and credit readiness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {healthSignals.map((signal) => {
            const Icon = signal.icon;
            return (
              <div
                key={signal.id}
                className={`${signal.surfaceClass} rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4`}
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center shrink-0 bg-white/60"
                      style={{
                        color: signal.colorHex,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-text-main block">
                        {signal.title}
                      </h3>
                      <span className="text-lg font-black text-text-main tabular-nums block mt-0.5">
                        {signal.value}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`neu-pill px-3 py-1 text-xs font-extrabold border whitespace-nowrap shrink-0 ${signal.ratingColor}`}
                  >
                    {signal.rating}
                  </span>
                </div>

                {/* Progress Bar with Debossed Grey Track */}
                <div className="flex flex-col gap-1.5">
                  <div className="h-2 w-full rounded-full neu-inset relative overflow-hidden bg-[#D4D1CA]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${signal.percentage}%`,
                        backgroundColor: signal.colorHex,
                      }}
                    />
                  </div>
                </div>

                {/* Plain-English Explanation */}
                <p className="text-xs text-text-muted leading-relaxed pt-1 border-t border-black/5">
                  {signal.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Personalized Report CTA Card */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-6 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
            <FileCheck2 className="w-6 h-6 text-accent-blue" />
          </div>
          <div>
            <h3 className="text-base font-black text-text-main">
              Personalized Credit & Measurement Report
            </h3>
            <p className="text-xs text-text-muted mt-0.5 max-w-xl leading-relaxed">
              Download your complete plain-English borrower report explaining your credit standing ({score} Score, {riskTier}), pre-approved line (₹{microLine.toLocaleString('en-IN')}), and cash-flow health metrics.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadReport}
          className="neu-btn-primary neu-pill min-h-[48px] w-full sm:w-auto px-5 py-3 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Download My Credit Report (PDF)</span>
        </button>
      </div>

      {reportDownloadToast && (
        <div className="p-3.5 rounded-xl bg-[#DCE6DF] border border-[#4F7A65]/40 text-[#4F7A65] text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Your personalized Credit Report PDF has been generated and downloaded 100% on-device!</span>
        </div>
      )}

      {/* SMS Paste Modal */}
      <SmsPasteModal
        isOpen={isSmsModalOpen}
        onClose={() => setIsSmsModalOpen(false)}
      />
    </div>
  );
}

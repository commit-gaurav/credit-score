import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCredit } from '../context/CreditContext';
import { useNavigate, NavLink } from 'react-router-dom';
import PassbookPrintModal from '../components/PassbookPrintModal';
import { generateBankAppealHtml, downloadPassbookFile } from '../utils/passbookExport';
import { generateUserReportPDF } from '../utils/pdfGenerators';
import { isAppTarget } from '../native/platform';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Building2,
  UploadCloud,
  FileText,
  Printer,
  Download,
  Trash2,
  LogOut,
  Lock,
  Edit3,
  Save,
  IndianRupee,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Database,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const {
    selectedAccount,
    setSelectedAccount,
    accounts,
    liquidBalance,
    setLiquidBalance,
    transactions,
    uploadedFileName,
    handleFileUpload,
    simulatedData,
    simulatedMetrics,
    clearAllData,
  } = useCredit();

  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // User Profile Form States
  const [phone, setPhone] = useState(user?.phone || '9876543210');
  const [city, setCity] = useState(user?.city || 'Bengaluru, Karnataka');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Liquid Balance Form States
  const [liquidInput, setLiquidInput] = useState(liquidBalance.toString());
  const [liquidSavedToast, setLiquidSavedToast] = useState(false);

  // Sync liquidInput with context liquidBalance whenever it changes
  useEffect(() => {
    setLiquidInput(liquidBalance.toString());
  }, [liquidBalance]);

  // Passbook & Purge States
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [purgeSuccess, setPurgeSuccess] = useState(false);
  const [uploadSuccessToast, setUploadSuccessToast] = useState(false);

  const { score, probability, riskTier, microLine } = simulatedData;
  const applicantName = user?.name || 'Verified Applicant';

  // Fallback initials for avatar
  const initials = useMemo(() => {
    if (!applicantName) return 'VA';
    const parts = applicantName.split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return applicantName.slice(0, 2).toUpperCase();
  }, [applicantName]);

  // Save profile updates (Phone / City) locally
  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({ phone, city });
    setIsEditingProfile(false);
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 3000);
  };

  // Save Liquid Savings Balance & trigger recalculation
  const handleSaveLiquidBalance = (e) => {
    e.preventDefault();
    const val = parseFloat(liquidInput);
    if (!isNaN(val) && val >= 0) {
      setLiquidBalance(val);
      setLiquidSavedToast(true);
      setTimeout(() => setLiquidSavedToast(false), 3000);
    }
  };

  const handleSetLiquidPreset = (amount) => {
    setLiquidInput(amount.toString());
    setLiquidBalance(amount);
    setLiquidSavedToast(true);
    setTimeout(() => setLiquidSavedToast(false), 3000);
  };

  // Handle Statement File Upload directly from Profile
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
      setUploadSuccessToast(true);
      setTimeout(() => setUploadSuccessToast(false), 4000);
    }
  };

  // Passbook HTML generation
  const passbookHtml = useMemo(() => {
    return generateBankAppealHtml({
      applicantName,
      applicantRole: 'Verified Thin-File Borrower',
      accountNumber: selectedAccount,
      score,
      probability,
      riskTier,
      microLine,
      metrics: simulatedMetrics,
      transactions,
    });
  }, [applicantName, selectedAccount, score, probability, riskTier, microLine, simulatedMetrics, transactions]);

  const handleDownloadUserReport = () => {
    generateUserReportPDF({
      applicantName,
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
    downloadPassbookFile(passbookHtml, applicantName);
  };

  // Danger zone: Wipe all local financial data
  const handlePurge = () => {
    clearAllData();
    setConfirmPurge(false);
    setPurgeSuccess(true);
    setLiquidInput('28500');
    setTimeout(() => setPurgeSuccess(false), 3500);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full max-w-7xl mx-auto select-none pb-28 md:pb-12">
      {/* Page Header */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
            <User className="w-6 h-6 text-accent-blue" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl md:text-2xl font-black text-text-main tracking-tight">
                Profile & Financial Settings
              </h1>
              <span className="neu-pill px-3 py-1 text-[10px] font-bold text-accent-blue bg-blue-50/70 border border-blue-200/50 whitespace-nowrap shrink-0">
                100% On-Device
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Manage your user identity, verified bank accounts, liquid savings runway, and privacy controls.
            </p>
          </div>
        </div>

        {/* On Android App, Profile is drilled down from /settings; on Website it returns to / */}
        <NavLink
          to={isAppTarget() ? '/settings' : '/'}
          className="neu-btn neu-pill px-4 py-2.5 min-h-[44px] text-xs font-bold text-text-main flex items-center justify-center gap-1.5 w-full sm:w-auto shrink-0 bg-canvas"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-accent-blue shrink-0" />
          <span>{isAppTarget() ? 'Back to Settings' : 'Back to Home'}</span>
        </NavLink>
      </div>

      {/* 2-Column Split on PC (4 / 8), Stacked on Phone */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: USER IDENTITY CARD (lg:col-span-4)                           */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="neu-raised rounded-2xl sm:rounded-[24px] p-6 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col items-center text-center gap-5 relative overflow-hidden">
            {/* Subtle Slate-Sage Header Banner behind Avatar */}
            <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-r from-[#DEE3E8] via-[#DFE5DF] to-[#DEE3E8] border-b border-[rgba(79,122,101,0.22)]" />

            {/* Avatar */}
            <div className="relative mt-2 z-10">
              <div className="w-24 h-24 rounded-full neu-inset p-1.5 flex items-center justify-center shadow-inner bg-white/40">
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt={applicantName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-canvas flex items-center justify-center text-[#2F5D8A] font-black text-2xl tracking-wider neu-raised">
                    {initials}
                  </div>
                )}
              </div>
              <span
                className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#3F6F58] border-2 border-white flex items-center justify-center text-white shadow-xs"
                title="Verified Session"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Name & Primary Badges */}
            <div className="w-full z-10">
              <h2 className="text-lg sm:text-xl font-black text-text-main tracking-tight">
                {applicantName}
              </h2>
              <p className="text-xs text-text-muted mt-0.5 truncate max-w-[280px] mx-auto">
                {user?.identifier || user?.email || 'Local Account'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                <span className="neu-pill px-3 py-1 text-[10px] font-black text-[#3F6F58] bg-[#DFE5DF] border border-[#3F6F58]/35 inline-flex items-center justify-center gap-1 shadow-xs whitespace-nowrap">
                  <ShieldCheck className="w-3 h-3 text-[#3F6F58] shrink-0" />
                  <span>{user?.sub ? 'Google Verified' : 'On-Device Account'}</span>
                </span>

                <span className="neu-pill px-3 py-1 text-[10px] font-semibold text-text-muted bg-white/70 border border-black/5 inline-flex items-center justify-center gap-1 whitespace-nowrap">
                  <Calendar className="w-3 h-3 text-text-muted shrink-0" />
                  <span>Member since {user?.memberSince || 'Nov 2026'}</span>
                </span>
              </div>
            </div>

            {/* Account Reference */}
            <div className="w-full py-2.5 px-3 rounded-xl neu-inset bg-stone-100/50 border border-white/50 text-left">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
                Local Account Reference
              </span>
              <span className="font-mono text-xs font-bold text-accent-blue block mt-0.5">
                {user?.accountId || 'ALT-884920'}
              </span>
            </div>

            {/* Editable Display Fields (Phone / City) */}
            <div className="w-full text-left pt-3 border-t border-black/5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-text-main flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-accent-blue" />
                  <span>Personal Contact Info</span>
                </span>
                {!isEditingProfile ? (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(true)}
                    className="text-[11px] font-bold text-accent-blue hover:underline"
                  >
                    Edit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-[11px] font-bold text-text-muted hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>

              {!isEditingProfile ? (
                <div className="flex flex-col gap-2 text-xs">
                  <div className="flex items-center gap-2 text-text-muted">
                    <Phone className="w-3.5 h-3.5 shrink-0 text-text-muted" />
                    <span className="font-semibold text-text-main">
                      {user?.phone ? `+91 ${user.phone}` : '+91 98765 43210'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-text-muted">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-text-muted" />
                    <span className="font-semibold text-text-main">
                      {user?.city || 'Bengaluru, Karnataka'}
                    </span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} className="flex flex-col gap-2.5">
                  <div>
                    <label className="text-[10px] font-bold text-text-muted block mb-1">
                      Phone Number (Optional)
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-xs font-bold text-text-muted">+91</span>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full pl-11 pr-3 py-1.5 rounded-xl neu-inset bg-stone-100/60 text-xs font-semibold text-text-main focus:outline-none focus:ring-1 focus:ring-accent-blue"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-text-muted block mb-1">
                      City / Region (Optional)
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Bengaluru, Karnataka"
                      className="w-full px-3 py-1.5 rounded-xl neu-inset bg-stone-100/60 text-xs font-semibold text-text-main focus:outline-none focus:ring-1 focus:ring-accent-blue"
                    />
                  </div>

                  <button
                    type="submit"
                    className="neu-btn-primary neu-pill py-2 px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm mt-1 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Contact Details</span>
                  </button>
                </form>
              )}

              {profileSavedToast && (
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-500/30 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Profile updated in local storage!</span>
                </div>
              )}
            </div>

            {/* Clean Raised Sign Out Button */}
            <div className="w-full pt-2">
              <button
                type="button"
                onClick={handleLogout}
                className="neu-btn neu-pill min-h-[48px] w-full py-3 px-4 text-xs sm:text-sm font-extrabold text-red-700 hover:text-red-800 bg-canvas flex items-center justify-center gap-2 border border-red-300/40 shadow-sm transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-red-600 shrink-0" />
                <span>Sign Out of CredMitra</span>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: FINANCIAL PROFILE & ACCOUNT MANAGEMENT (lg:col-span-8)      */}
        {/* ========================================================================= */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* ----------------------------------------------------------------------- */}
          {/* CARD 1: LINKED BANK ACCOUNTS & STATEMENTS                               */}
          {/* ----------------------------------------------------------------------- */}
          <div className="neu-raised rounded-2xl sm:rounded-[24px] p-6 sm:p-7 border border-white/60 bg-[#E6E4DF] flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                  <Building2 className="w-5 h-5 text-accent-blue" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-text-main">
                    Linked Bank Accounts & Statements
                  </h3>
                  <p className="text-xs text-text-muted">
                    Detected primary account feeds and statement ingestion history
                  </p>
                </div>
              </div>

              <span className="neu-pill px-3 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-500/30 self-start sm:self-auto whitespace-nowrap shrink-0">
                {transactions.length} Records Ingested
              </span>
            </div>

            {/* Account Switcher / Active Account Pill */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-text-muted">
                Active Scoring Account:
              </label>
              <div className="flex flex-wrap gap-2">
                {accounts.map((acc) => (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => setSelectedAccount(acc)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all text-left flex items-center gap-2 ${
                      selectedAccount === acc
                        ? 'neu-inset text-accent-blue bg-stone-100 font-black border border-accent-blue/40 shadow-inner'
                        : 'neu-btn text-text-muted bg-canvas hover:text-text-main'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-[240px]">{acc}</span>
                    {selectedAccount === acc && (
                      <span className="w-2 h-2 rounded-full bg-accent-blue shrink-0 ml-1" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Ingestion Details Box */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="neu-inset rounded-xl p-3 bg-stone-100/50">
                <span className="text-[10px] font-bold text-text-muted uppercase block">
                  Last Statement Feed
                </span>
                <span className="text-xs font-extrabold text-text-main block mt-0.5 truncate">
                  {uploadedFileName || 'Standard Periodic Inflow'}
                </span>
              </div>

              <div className="neu-inset rounded-xl p-3 bg-stone-100/50">
                <span className="text-[10px] font-bold text-text-muted uppercase block">
                  Periodic History Window
                </span>
                <span className="text-xs font-extrabold text-text-main block mt-0.5">
                  6 Calendar Months
                </span>
              </div>

              <div className="neu-inset rounded-xl p-3 bg-stone-100/50">
                <span className="text-[10px] font-bold text-text-muted uppercase block">
                  Ingestion Mode
                </span>
                <span className="text-xs font-extrabold text-emerald-700 block mt-0.5">
                  100% In-Memory
                </span>
              </div>
            </div>

            {/* Action: Upload New Statement Button */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="neu-btn neu-pill min-h-[48px] px-4 py-2.5 text-xs font-extrabold text-accent-blue bg-canvas flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
              >
                <UploadCloud className="w-4 h-4 text-accent-blue shrink-0" />
                <span>Upload New 6-Month Statement</span>
              </button>

              <NavLink
                to="/your-data"
                className="text-xs font-bold text-text-muted hover:text-accent-blue flex items-center gap-1"
              >
                <span>View Your Data & Health Signals</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>

            {uploadSuccessToast && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>New statement ingested on-device! Credit metrics recalculated instantly.</span>
              </div>
            )}
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* CARD 2: LIQUID SAVINGS & BASELINE SETTINGS                             */}
          {/* ----------------------------------------------------------------------- */}
          <div className="neu-raised rounded-2xl sm:rounded-[24px] p-6 sm:p-7 border border-white/60 bg-[#E6E4DF] flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-black/5 pb-3">
              <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                <IndianRupee className="w-5 h-5 text-accent-blue" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-text-main">
                  Liquid Savings & Baseline Settings
                </h3>
                <p className="text-xs text-text-muted">
                  Calibrate your verified emergency liquidity buffer and survival runway
                </p>
              </div>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              Your verified liquid savings balance is divided by your monthly essential outflow burn rate to calculate your <strong>Emergency Liquidity Buffer</strong> runway in months. Each month of emergency buffer strengthens your cash-flow resilience and directly elevates your credit score.
            </p>

            {/* Live Buffer & Runway Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl neu-inset bg-stone-100/50 border border-white/50">
                <span className="text-[10px] font-bold text-text-muted uppercase block">
                  Current Cash Runway
                </span>
                <span className="text-base sm:text-lg font-black text-[#B85D40] block mt-0.5 tabular-nums">
                  {simulatedMetrics.liquidityBuffer.toFixed(1)} Months
                </span>
                <span className="text-[10px] text-text-muted block mt-0.5">
                  Survival reserve buffer
                </span>
              </div>

              <div className="p-3 rounded-xl neu-inset bg-stone-100/50 border border-white/50">
                <span className="text-[10px] font-bold text-text-muted uppercase block">
                  Calculated Score Impact
                </span>
                <span className="text-base sm:text-lg font-black text-[#2F5D8A] block mt-0.5 tabular-nums">
                  {score} / 900
                </span>
                <span className="text-[10px] text-text-muted block mt-0.5">
                  Live credit standing
                </span>
              </div>

              <div className="p-3 rounded-xl neu-inset bg-stone-100/50 border border-white/50">
                <span className="text-[10px] font-bold text-text-muted uppercase block">
                  Pre-Approved Limit
                </span>
                <span className="text-base sm:text-lg font-black text-[#3F6F58] block mt-0.5 tabular-nums">
                  ₹{microLine.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-text-muted block mt-0.5">
                  Instant borrowing capacity
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveLiquidBalance} className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-2.5 text-sm font-black text-text-main">₹</span>
                  <input
                    type="number"
                    value={liquidInput}
                    onChange={(e) => setLiquidInput(e.target.value)}
                    min="0"
                    step="500"
                    placeholder="28500"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl neu-inset bg-stone-100/60 text-sm font-black text-text-main tabular-nums focus:outline-none focus:ring-1 focus:ring-accent-blue border border-white/50"
                  />
                </div>

                <button
                  type="submit"
                  className="neu-btn-primary neu-pill min-h-[48px] w-full sm:w-auto px-5 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>Save & Recalculate</span>
                </button>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-bold text-text-muted">Quick Presets:</span>
                {[15000, 28500, 50000, 100000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleSetLiquidPreset(amt)}
                    className="neu-pill px-2.5 py-1 text-[11px] font-bold text-text-muted hover:text-accent-blue bg-white/60 hover:bg-white border border-black/5 tabular-nums transition-colors"
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </form>

            {liquidSavedToast && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Liquid balance updated! Liquidity Buffer feature recalculation applied.</span>
              </div>
            )}
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* CARD 3: OFFICIAL BANK APPEAL PASSBOOK                                   */}
          {/* ----------------------------------------------------------------------- */}
          <div className="neu-raised rounded-2xl sm:rounded-[24px] p-6 sm:p-7 border border-white/60 bg-[#E6E4DF] flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                  <FileText className="w-5 h-5 text-accent-blue" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-text-main">
                    Official Bank Appeal Passbook
                  </h3>
                  <p className="text-xs text-text-muted">
                    Formal credit memorandum for branch managers and underwriting officers
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                <span className="neu-pill px-3 py-1 text-xs font-black text-text-main bg-white/70 tabular-nums whitespace-nowrap">
                  {score} / 900
                </span>
                <span
                  className={`neu-pill px-3 py-1 text-[10px] font-extrabold whitespace-nowrap ${
                    riskTier === 'Prime'
                      ? 'text-emerald-700 bg-emerald-50'
                      : riskTier === 'Near-Prime'
                      ? 'text-amber-700 bg-amber-50'
                      : 'text-red-700 bg-red-50'
                  }`}
                >
                  {riskTier}
                </span>
              </div>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              Export a certified, print-ready document addressed to your bank manager. Includes your verified 6-month transaction turnover, cash flow surplus proof, and behavioral health metrics to support your loan application without traditional payslips.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsPrintModalOpen(true)}
                className="neu-btn neu-pill min-h-[48px] px-4 py-2.5 text-xs font-bold text-accent-blue bg-canvas flex items-center justify-center gap-2 w-full sm:w-auto cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Preview Printable Passbook</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadUserReport}
                className="neu-btn-primary neu-pill min-h-[48px] px-5 py-2.5 text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm w-full sm:w-auto cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Download My Credit Report (PDF)</span>
              </button>
            </div>
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* CARD 4: PRIVACY & DATA CONTROLS                                         */}
          {/* ----------------------------------------------------------------------- */}
          <div className="neu-raised rounded-2xl sm:rounded-[24px] p-6 sm:p-7 border border-white/60 bg-[#E6E4DF] flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-black/5 pb-3">
              <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                <Lock className="w-5 h-5 text-accent-blue" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-text-main">
                  Privacy & On-Device Data Controls
                </h3>
                <p className="text-xs text-text-muted">
                  Client-side sandbox integrity, zero telemetry, and local cache controls
                </p>
              </div>
            </div>

            {/* Privacy Guarantee Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl neu-inset bg-stone-100/50">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>On-Device Only</span>
                </span>
                <span className="text-xs text-text-muted mt-1 block">
                  100% in-memory processing. Zero bank statements are uploaded to cloud servers.
                </span>
              </div>

              <div className="p-3 rounded-xl neu-inset bg-stone-100/50">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Indian PII Scrubbed</span>
                </span>
                <span className="text-xs text-text-muted mt-1 block">
                  PAN, Aadhaar, account numbers, and phone numbers are scrubbed before evaluation.
                </span>
              </div>

              <div className="p-3 rounded-xl neu-inset bg-stone-100/50">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>DPDP Act Compliant</span>
                </span>
                <span className="text-xs text-text-muted mt-1 block">
                  Full right to erasure. No third-party tracking cookies or marketing analytics.
                </span>
              </div>
            </div>

            {/* Danger Zone: Clear Local Financial Data */}
            <div className="pt-3 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold text-red-900 block">
                  Clear Local Financial Data
                </span>
                <span className="text-[11px] text-text-muted block">
                  Permanently wipe uploaded statements, transaction records, and What-If simulator state from this browser.
                </span>
              </div>

              {!confirmPurge ? (
                <button
                  type="button"
                  onClick={() => setConfirmPurge(true)}
                  className="neu-btn neu-pill min-h-[48px] w-full sm:w-auto px-4 py-2.5 text-xs font-bold text-red-700 bg-canvas border border-red-300/40 hover:bg-red-50 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Clear Local Data</span>
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handlePurge}
                    className="neu-btn neu-pill min-h-[48px] px-4 py-2.5 text-xs font-black text-white bg-red-600 hover:bg-red-700 flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <span>Yes, Permanently Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmPurge(false)}
                    className="neu-btn neu-pill min-h-[48px] px-4 py-2.5 text-xs font-bold text-text-muted bg-canvas flex items-center justify-center cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {purgeSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>All local financial records wiped and reset successfully.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Print Preview Modal */}
      <PassbookPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        htmlContent={passbookHtml}
        applicantName={applicantName}
      />
    </div>
  );
}

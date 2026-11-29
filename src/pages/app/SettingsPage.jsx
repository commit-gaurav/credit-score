import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCredit } from '../../context/CreditContext';
import ModalContainer from '../../components/ModalContainer';
import {
  CURRENT_APP_VERSION,
  checkForAppUpdate,
  downloadAndInstallUpdate,
} from '../../native/updateBridge';
import { isNativeApp } from '../../native/storageBridge';
import {
  ChevronRight,
  Trash2,
  RefreshCw,
  Download,
  LogOut,
  ShieldCheck,
  Database,
  AlertTriangle,
  CheckCircle2,
  WifiOff,
  Smartphone,
} from 'lucide-react';

/**
 * SettingsPage — Mobile App Settings hub (/settings).
 *
 * Replaces the top-level Profile tab on the Android App:
 * 1. Profile Drill-Down Card -> opens /profile
 * 2. Local SQLite Storage & Clear Data Confirmation Modal
 * 3. Check for Updates (GitHub Releases in-place .apk updater)
 * 4. Log Out session control
 */
export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { transactions, simulatedData, clearUserData } = useCredit();

  // Clear Data confirmation modal + toast feedback state
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [clearSuccessToast, setClearSuccessToast] = useState(false);

  // GitHub Releases app update check state
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [isDownloadingUpdate, setIsDownloadingUpdate] = useState(false);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [downloadMsg, setDownloadMsg] = useState('');

  const applicantName = user?.name || 'Verified Applicant';
  const applicantEmail = user?.email || 'Local Profile';
  const { score, riskTier } = simulatedData;
  const nativeMode = isNativeApp();

  // Build 2-letter fallback initials when user has no Google profile photo
  const initials = useMemo(() => {
    const parts = applicantName.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return applicantName.slice(0, 2).toUpperCase();
  }, [applicantName]);

  // Navigate to full Profile & Financial Runway screen (/profile)
  const handleOpenProfile = () => {
    navigate('/profile');
  };

  // Permanently wipe SQLite + localStorage records via CreditContext
  const handleConfirmClearData = async () => {
    setIsClearing(true);
    try {
      await clearUserData();
      setIsClearModalOpen(false);
      setClearSuccessToast(true);
      setTimeout(() => setClearSuccessToast(false), 3500);
    } finally {
      setIsClearing(false);
    }
  };

  // Query GitHub Releases for a newer .apk (safe when offline in Airplane Mode)
  const handleCheckUpdates = async () => {
    setIsCheckingUpdate(true);
    setDownloadMsg('');
    try {
      const result = await checkForAppUpdate();
      setUpdateInfo(result);
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  // Download new APK directly into private app folder & launch Android Update prompt
  const handleDownloadUpdate = async () => {
    if (!updateInfo?.downloadUrl) return;
    setIsDownloadingUpdate(true);
    setDownloadMsg('Downloading update inside CredMitra...');
    try {
      const targetName =
        updateInfo.assetName || `CredMitra-v${updateInfo.latestVersion || 'update'}.apk`;
      const res = await downloadAndInstallUpdate(updateInfo.downloadUrl, targetName);
      setDownloadMsg(res.message);
    } finally {
      setIsDownloadingUpdate(false);
    }
  };

  // Sign out cleanly and return to /login
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6 w-full max-w-3xl mx-auto select-none pb-28 md:pb-12">
      {/* SECTION 1: PROFILE DRILL-DOWN CARD */}
      <button
        type="button"
        onClick={handleOpenProfile}
        className="w-full min-h-[76px] neu-surface-slate rounded-2xl sm:rounded-[24px] p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 text-left transition-transform active:scale-[0.99] cursor-pointer"
        aria-label="Open Profile details"
      >
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {/* Profile Avatar with Sage Ring */}
          <div className="w-14 h-14 rounded-full neu-raised-sm ring-2 ring-[#3F6F58]/45 flex items-center justify-center overflow-hidden bg-[#E6E4DF] shrink-0">
            {user?.picture ? (
              <img
                src={user.picture}
                alt={applicantName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-base font-black text-[#2F5D8A]">{initials}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2F5D8A]">
                Profile
              </span>
              <span className="neu-pill px-2.5 py-1 text-[10px] font-bold text-[#3F6F58] bg-[#DFE5DF] border-[#3F6F58]/30 tabular-nums whitespace-nowrap">
                {score} • {riskTier}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1C2026] truncate mt-0.5">
              {applicantName}
            </h2>
            <p className="text-xs text-[#575D66] truncate">
              {user?.identifier || applicantEmail}
            </p>
          </div>
        </div>

        <div className="w-10 h-10 rounded-full neu-btn flex items-center justify-center text-[#2F5D8A] shrink-0">
          <ChevronRight className="w-5 h-5" />
        </div>
      </button>

      {/* SECTION 2: ON-DEVICE STORAGE & CLEAR DATA */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-[#3F6F58] shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C2026]">
                Local Storage
              </h3>
              <p className="text-xs text-[#575D66]">
                {nativeMode ? 'Private SQLite database on phone' : 'Local browser storage'} •{' '}
                <span className="font-bold text-[#1C2026] tabular-nums">
                  {transactions.length} records
                </span>
              </p>
            </div>
          </div>

          <span className="neu-pill px-3 py-1 text-[10px] font-bold text-[#3F6F58] bg-[#DFE5DF] border-[#3F6F58]/30 inline-flex items-center justify-center gap-1 shrink-0 self-start sm:self-auto whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Offline Ready</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[#575D66] leading-relaxed">
            Your statements, SMS alerts, and scores never leave this device. Erase all saved records anytime.
          </p>

          <button
            type="button"
            onClick={() => setIsClearModalOpen(true)}
            className="min-h-[48px] w-full sm:w-auto px-5 py-2.5 rounded-full neu-surface-terracotta text-xs font-extrabold text-[#B85D40] flex items-center justify-center gap-2 shrink-0 cursor-pointer active:scale-[0.98] transition-transform"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>Clear All Data</span>
          </button>
        </div>

        {/* Success Feedback Banner after Data Wipe */}
        {clearSuccessToast && (
          <div className="p-3 rounded-xl neu-surface-sage text-xs font-bold text-[#3F6F58] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>All local SQLite records and simulator state have been erased.</span>
          </div>
        )}
      </div>

      {/* SECTION 3: CHECK FOR APP UPDATES (GITHUB RELEASES) */}
      <div className="neu-surface-ochre rounded-2xl sm:rounded-[24px] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-[#B87D28] shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C2026]">
                App Updates
              </h3>
              <p className="text-xs text-[#575D66] tabular-nums">
                Installed Version: <strong className="text-[#1C2026]">v{CURRENT_APP_VERSION}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckUpdates}
            disabled={isCheckingUpdate}
            className="min-h-[48px] w-full sm:w-auto px-5 py-2.5 rounded-full neu-btn text-xs font-extrabold text-[#2F5D8A] flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 shrink-0 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
            <span>{isCheckingUpdate ? 'Checking...' : 'Check for Updates'}</span>
          </button>
        </div>

        {/* Result Banner from updateBridge.js */}
        {updateInfo && (
          <div className="p-3.5 rounded-2xl neu-inset bg-[#E6E4DF]/75 flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              {updateInfo.offline ? (
                <WifiOff className="w-4 h-4 text-[#B87D28] mt-0.5 shrink-0" />
              ) : updateInfo.updateAvailable ? (
                <Download className="w-4 h-4 text-[#2F5D8A] mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#3F6F58] mt-0.5 shrink-0" />
              )}

              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#1C2026] tabular-nums">
                  {updateInfo.message}
                </p>
                {updateInfo.releaseNotes && updateInfo.updateAvailable && (
                  <p className="text-[11px] text-[#575D66] mt-1 whitespace-pre-line line-clamp-4">
                    {updateInfo.releaseNotes}
                  </p>
                )}
              </div>
            </div>

            {/* Single Primary Download Action when a newer APK is found */}
            {updateInfo.updateAvailable && updateInfo.downloadUrl && (
              <button
                type="button"
                disabled={isDownloadingUpdate}
                onClick={handleDownloadUpdate}
                className="min-h-[48px] w-full sm:w-auto self-start px-5 py-2.5 rounded-full neu-btn-primary text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isDownloadingUpdate ? (
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {isDownloadingUpdate
                    ? 'Downloading & Preparing Update...'
                    : `Download & Install v${updateInfo.latestVersion}${updateInfo.assetSizeMb ? ` (${updateInfo.assetSizeMb})` : ''}`}
                </span>
              </button>
            )}

            {downloadMsg && (
              <p className="text-[11px] font-semibold text-[#2F5D8A]">{downloadMsg}</p>
            )}
          </div>
        )}
      </div>

      {/* SECTION 4: LOG OUT */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-extrabold text-[#1C2026]">Account Session</h3>
          <p className="text-xs text-[#575D66]">
            Sign out of your active session on this device.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[48px] px-5 py-2.5 rounded-full neu-surface-terracotta text-xs font-extrabold text-[#B85D40] flex items-center justify-center gap-2 shrink-0 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* CLEAR DATA CONFIRMATION MODAL (Portal with unified darkened backdrop) */}
      <ModalContainer
        isOpen={isClearModalOpen}
        onClose={() => !isClearing && setIsClearModalOpen(false)}
        title="Erase All Local Data?"
        subtitle="Reset Local Storage"
        icon={AlertTriangle}
        maxWidth="max-w-md"
      >
        <div className="p-5 sm:p-6 flex flex-col gap-5">
          <div className="p-4 rounded-2xl neu-surface-terracotta text-xs text-[#1C2026] leading-relaxed">
            This will permanently delete all synced SMS alerts, bank statements, transaction records, and saved liquid balance settings from your device&apos;s local SQLite storage.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              disabled={isClearing}
              onClick={() => setIsClearModalOpen(false)}
              className="min-h-[48px] w-full sm:w-auto px-5 py-2.5 rounded-full neu-btn text-xs font-bold text-[#1C2026] cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isClearing}
              onClick={handleConfirmClearData}
              className="min-h-[48px] w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#B85D40] text-[#FAF8F5] shadow-md text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isClearing ? 'Erasing...' : 'Yes, Erase Everything'}</span>
            </button>
          </div>
        </div>
      </ModalContainer>
    </div>
  );
}

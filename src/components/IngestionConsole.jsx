import React, { useState, useRef } from 'react';
import { useCredit } from '../context/CreditContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  MessageSquare,
  FileText,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  RefreshCw,
  Landmark,
  IndianRupee,
  AlertCircle,
  FileUp,
} from 'lucide-react';

export default function IngestionConsole() {
  const {
    ingestTab,
    setIngestTab,
    uploadedFileName,
    pdfPassword,
    setPdfPassword,
    smsText,
    setSmsText,
    isIngested,
    ingestCount,
    accounts,
    selectedAccount,
    setSelectedAccount,
    liquidBalance,
    setLiquidBalance,
    handleFileUpload,
    handleSmsParse,
    resetIngestion,
  } = useCredit();

  const [showPassword, setShowPassword] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const onFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const sampleSmsText = `Sent from HDFCBK: INR 4,250.00 credited to A/c XX4321 on 12-Nov-25 via UPI/Swiggy Settlement.
Sent from HDFCBK: INR 1,180.00 debited from A/c XX4321 on 15-Nov-25 for BESCOM Electricity Bill.
Sent from SBIINB: INR 3,800.00 credited to A/c XX8820 on 19-Nov-25 via IMPS.`;

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-text-main tracking-tight">
            Ingest Your Bank Data (100% On-Device)
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Evaluate your real periodic cash-flow health with zero server exposure.
          </p>
        </div>
        <span className="neu-pill self-start sm:self-auto px-3 py-1 text-xs font-bold text-emerald-700 bg-emerald-50/50">
          Client-Side Sandbox
        </span>
      </div>

      {/* Soft Sage/Emerald-tinted Embossed Privacy Banner */}
      <div className="neu-raised rounded-[18px] p-4 flex items-start gap-3 bg-[#E4E8E3] border border-emerald-600/20 text-text-main shadow-sm">
        <div className="p-2 rounded-xl neu-inset text-emerald-700 bg-emerald-50/60 shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="text-xs sm:text-sm leading-relaxed">
          <span className="font-extrabold text-emerald-900 block mb-0.5">
            Zero Cloud Exposure Guaranteed
          </span>
          <p className="text-emerald-950/80 font-medium">
            All personal identifiers, PAN, Aadhaar, 10-digit phone numbers, and home addresses are redacted locally in your browser memory before calculation. No data leaves your machine.
          </p>
        </div>
      </div>

      {/* Inner Neumorphic Sub-Tabs */}
      <div className="neu-inset p-1.5 rounded-2xl flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIngestTab('statement')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 min-h-[44px] ${
            ingestTab === 'statement'
              ? 'neu-raised text-accent-blue shadow-sm bg-canvas'
              : 'text-text-muted hover:text-text-main'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Upload Bank Statement (CSV / PDF)</span>
        </button>

        <button
          type="button"
          onClick={() => setIngestTab('sms')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 min-h-[44px] ${
            ingestTab === 'sms'
              ? 'neu-raised text-accent-blue shadow-sm bg-canvas'
              : 'text-text-muted hover:text-text-main'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Paste Bank SMS Alerts</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="neu-raised rounded-[22px] p-5 sm:p-6 flex flex-col gap-4">
        {ingestTab === 'statement' ? (
          /* Tab A: Statement Ingestion */
          <div className="flex flex-col gap-4">
            {/* Drag & Drop Zone */}
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`neu-inset rounded-[20px] p-6 sm:p-8 text-center flex flex-col items-center justify-center gap-3 border-2 border-dashed transition-all cursor-pointer ${
                isDragging
                  ? 'border-accent-blue bg-blue-50/20'
                  : 'border-black/10 hover:border-accent-blue/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.pdf"
                className="hidden"
                onChange={onFileInputChange}
              />
              <div className="w-12 h-12 rounded-full neu-raised flex items-center justify-center text-accent-blue shadow-sm">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-text-main">
                  Drag and drop your 6-month bank statement file here
                </p>
                <p className="text-xs text-text-muted mt-1">
                  Supports .CSV or .PDF (Max 25MB)
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="neu-btn px-5 py-2.5 rounded-xl text-xs font-bold text-text-main flex items-center gap-2 mt-1 min-h-[44px]"
              >
                <FileUp className="w-4 h-4 text-accent-blue" />
                <span>Browse Files</span>
              </button>
            </div>

            {/* Optional PDF Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-text-main flex items-center justify-between">
                <span>Optional PDF Password (if protected)</span>
                <span className="text-[11px] font-normal text-text-muted">
                  Used purely for in-memory decryption
                </span>
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={pdfPassword}
                  onChange={(e) => setPdfPassword(e.target.value)}
                  placeholder="e.g. DOB DDMMYYYY or PAN"
                  className="neu-inset w-full px-4 py-3 pr-11 rounded-xl text-xs sm:text-sm text-text-main placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent-blue/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 p-1.5 text-text-muted hover:text-text-main focus:outline-none"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Tab B: SMS Alert Ingestion */
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-text-main">
                Paste Raw Bank Transaction SMS Alerts
              </label>
              <button
                type="button"
                onClick={() => setSmsText(sampleSmsText)}
                className="text-[11px] font-bold text-accent-blue hover:underline"
              >
                Load Sample SMS
              </button>
            </div>

            <textarea
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              placeholder={`Sent from HDFCBK: INR 4,250.00 credited to A/c XX4321 on 12-Nov-25 via UPI.\nSent from HDFCBK: INR 1,180.00 debited from A/c XX4321 on 15-Nov-25 for BESCOM.\nSent from SBIINB: INR 3,800.00 credited to A/c XX8820 on 19-Nov-25 via IMPS.`}
              className="neu-inset w-full h-[140px] p-3.5 rounded-xl text-xs font-mono text-text-main placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent-blue/40 resize-none leading-relaxed"
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-text-muted leading-tight">
                ℹ️ Informal 10-digit chats & non-banking SMS are automatically discarded locally.
              </p>
              <button
                type="button"
                onClick={handleSmsParse}
                disabled={!smsText.trim()}
                className={`neu-btn px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 self-end sm:self-auto min-h-[44px] ${
                  smsText.trim()
                    ? 'text-accent-blue cursor-pointer'
                    : 'opacity-50 cursor-not-allowed text-text-muted'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Parse SMS Alerts Locally</span>
              </button>
            </div>
          </div>
        )}

        {/* Interactive Parse Feedback */}
        <AnimatePresence>
          {isIngested && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="neu-inset rounded-xl p-3.5 flex items-center justify-between gap-3 bg-emerald-50/40 border border-emerald-600/30"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-xs sm:text-sm font-bold text-emerald-950 block">
                    Ingested {ingestCount} verified periodic transactions (PII Redacted)
                  </span>
                  <span className="text-[11px] text-emerald-800">
                    {uploadedFileName
                      ? `Source: ${uploadedFileName}`
                      : 'Source: SMS Trai Header Parsed'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetIngestion}
                className="neu-btn px-3 py-1.5 rounded-lg text-[11px] font-bold text-text-muted hover:text-text-main"
              >
                Reset
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Account Switcher & Liquid Balance */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-black/5">
          {/* Account Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-text-main flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-accent-blue" />
              <span>Target Bank Account</span>
            </label>
            <div className="neu-inset rounded-xl px-3 py-1">
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full bg-transparent py-2.5 text-xs sm:text-sm text-text-main font-semibold focus:outline-none cursor-pointer"
              >
                {accounts.map((acc) => (
                  <option key={acc} value={acc} className="bg-canvas text-text-main">
                    {acc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Liquid Balance Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-text-main flex items-center gap-1.5">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
              <span>Current Liquid Balance in Bank / Wallet (₹)</span>
            </label>
            <div className="neu-inset rounded-xl px-3 py-1 flex items-center">
              <span className="text-xs font-bold text-text-muted mr-1.5">₹</span>
              <input
                type="number"
                min="0"
                step="500"
                value={liquidBalance}
                onChange={(e) => setLiquidBalance(Number(e.target.value) || 0)}
                className="w-full bg-transparent py-2.5 text-xs sm:text-sm text-text-main font-bold tabular-nums focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

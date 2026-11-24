import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Cpu, Database, EyeOff, Lock, CheckCircle2, FileText, Download } from 'lucide-react';
import { generateMethodologyPDF } from '../utils/pdfGenerators';

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xs select-none">
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-xl neu-raised rounded-[26px] p-6 sm:p-8 border border-white/80 shadow-2xl flex flex-col gap-5 z-10 bg-[#E6E4DF]"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-black/10">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl neu-inset flex items-center justify-center text-accent-blue">
                <ShieldCheck className="w-5 h-5 text-accent-blue" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-text-main">
                  About AltScore AI
                </h3>
                <p className="text-xs text-text-muted">
                  Explainable Alternative Credit Intelligence Platform
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-text-main transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Core Methodology Description */}
          <div className="text-xs sm:text-sm text-text-main leading-relaxed flex flex-col gap-3">
            <p>
              <strong>AltScore AI</strong> is a consumer self-advocacy and alternative credit evaluation engine designed for thin-file borrowers, gig economy couriers, street shopkeepers, and independent contractors.
            </p>
            <p className="text-text-muted">
              Unlike traditional credit bureaus that routinely reject applicants with no formal CIBIL history, AltScore AI analyzes <strong>6 months of periodic digital cash flow</strong> to assess real-world debt settlement capability.
            </p>
          </div>

          {/* Privacy & Technology Guarantees Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="neu-inset-sm p-3.5 rounded-xl bg-stone-100/40 flex items-start gap-2.5">
              <Cpu className="w-4 h-4 text-accent-blue shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-text-main block">100% On-Device Processing</span>
                <span className="text-[11px] text-text-muted leading-tight">
                  Bank statements and SMS alerts are processed strictly in browser memory.
                </span>
              </div>
            </div>

            <div className="neu-inset-sm p-3.5 rounded-xl bg-stone-100/40 flex items-start gap-2.5">
              <EyeOff className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-text-main block">Zero Cloud Exposure</span>
                <span className="text-[11px] text-text-muted leading-tight">
                  No banking records, statements, or balances are uploaded to external cloud servers.
                </span>
              </div>
            </div>

            <div className="neu-inset-sm p-3.5 rounded-xl bg-stone-100/40 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-accent-blue shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-text-main block">Auto-PII Redaction</span>
                <span className="text-[11px] text-text-muted leading-tight">
                  PAN, Aadhaar, full account numbers, and phone numbers are scrubbed before calculation.
                </span>
              </div>
            </div>

            <div className="neu-inset-sm p-3.5 rounded-xl bg-stone-100/40 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-text-main block">DPDP Act Compliant</span>
                <span className="text-[11px] text-text-muted leading-tight">
                  Adheres strictly to India's Digital Personal Data Protection (DPDP) standards.
                </span>
              </div>
            </div>
          </div>

          {/* Technical Methodology PDF CTA Card */}
          <div className="p-4 rounded-2xl neu-inset bg-stone-100/50 flex flex-col sm:flex-row items-center justify-between gap-3 border border-white/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl neu-raised flex items-center justify-center text-accent-blue bg-canvas shrink-0">
                <FileText className="w-5 h-5 text-accent-blue" />
              </div>
              <div>
                <span className="text-xs font-black text-text-main block">
                  Scoring Methodology & Weights Guide
                </span>
                <span className="text-[11px] text-text-muted block">
                  Complete Logistic weights (β), ROC-AUC benchmarks, and Four-Fifths fairness audit.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => generateMethodologyPDF()}
              className="neu-btn-primary neu-pill px-4 py-2.5 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm shrink-0 w-full sm:w-auto cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Methodology (PDF)</span>
            </button>
          </div>

          {/* Footer note */}
          <div className="pt-2 border-t border-black/5 flex justify-end">
            <button
              onClick={onClose}
              className="neu-btn neu-pill px-5 py-2 text-xs font-extrabold text-accent-blue bg-canvas cursor-pointer"
            >
              Got it, close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

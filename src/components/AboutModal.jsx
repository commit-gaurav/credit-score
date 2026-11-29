import React from 'react';
import { ShieldCheck, Cpu, EyeOff, Lock, CheckCircle2, FileText, Download } from 'lucide-react';
import { generateMethodologyPDF } from '../utils/pdfGenerators';
import ModalContainer from './ModalContainer';

export default function AboutModal({ isOpen, onClose }) {
  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title="About CredMitra"
      subtitle="Explainable Alternative Credit Intelligence Platform"
      icon={ShieldCheck}
      maxWidth="max-w-xl"
    >
      <div className="p-5 sm:p-7 flex flex-col gap-5 select-none overflow-y-auto max-h-[82vh]">
        {/* Core Methodology Description */}
        <div className="text-xs sm:text-sm text-text-main leading-relaxed flex flex-col gap-3">
          <p>
            <strong>CredMitra</strong> is a consumer self-advocacy and alternative credit evaluation engine designed for thin-file borrowers, gig economy couriers, street shopkeepers, and independent contractors.
          </p>
          <p className="text-text-muted">
            Unlike traditional credit bureaus that routinely reject applicants with no formal CIBIL history, CredMitra analyzes <strong>6 months of periodic digital cash flow</strong> to assess real-world debt settlement capability.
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
            className="neu-btn-primary neu-pill min-h-[48px] px-4 py-2.5 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm shrink-0 w-full sm:w-auto cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Download Methodology (PDF)</span>
          </button>
        </div>

        {/* Footer note */}
        <div className="pt-2 border-t border-black/5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="neu-btn neu-pill min-h-[44px] w-full sm:w-auto px-5 py-2 text-xs font-extrabold text-accent-blue bg-canvas cursor-pointer"
          >
            Got it, close
          </button>
        </div>
      </div>
    </ModalContainer>
  );
}

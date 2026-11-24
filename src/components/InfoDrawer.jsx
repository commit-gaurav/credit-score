import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, CheckCircle2, Lock, Award, Cpu } from 'lucide-react';

export default function InfoDrawer({ isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
          />

          {/* Sliding Neumorphic Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-canvas shadow-2xl z-50 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto border-l border-white/60"
          >
            <div className="flex flex-col gap-6">
              
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-text-main">About AltScore AI</h3>
                    <p className="text-xs text-text-muted">Architecture & Governance Guide</p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-text-main"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Explainer Cards */}
              <div className="flex flex-col gap-4">
                
                {/* 1. Purpose */}
                <div className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-accent-blue font-bold text-sm">
                    <Award className="w-4 h-4" />
                    <span>Purpose: Thin-File Empowerment</span>
                  </div>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    Millions of Indian gig workers, artisans, and street shopkeepers are rejected by traditional credit bureaus (CIBIL/FICO) because they lack formal credit cards. AltScore AI evaluates 6-month cash-flow signals to prove repayment capacity.
                  </p>
                </div>

                {/* 2. Privacy Guarantee */}
                <div className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                    <Lock className="w-4 h-4" />
                    <span>100% On-Device Privacy Shield</span>
                  </div>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    No bank statements, SMS alerts, or personal data are ever sent to external cloud servers. All parsing, PII redaction (PAN, Aadhaar, phone masking), and model scoring happen directly inside your local browser memory.
                  </p>
                </div>

                {/* 3. The 4 Behavioral Signals */}
                <div className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-text-main font-bold text-sm">
                    <Cpu className="w-4 h-4 text-accent-blue" />
                    <span>The 4 Behavioral Cash-Flow Signals</span>
                  </div>
                  <ul className="text-xs text-text-muted space-y-1.5 pl-1">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent-blue shrink-0" />
                      <span><strong>Income Stability (0–1):</strong> Predictability of monthly cash flow.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent-blue shrink-0" />
                      <span><strong>Bill Consistency (0–1):</strong> Fraction of utility/telecom bills paid on time.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent-blue shrink-0" />
                      <span><strong>Payment Regularity (0–1):</strong> Deposit presence in all observed months.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent-blue shrink-0" />
                      <span><strong>Liquidity Buffer (0–6 mos):</strong> Months of essential burn rate covered by savings.</span>
                    </li>
                  </ul>
                </div>

              </div>

            </div>

            {/* Bottom Dismiss Button */}
            <div className="pt-6 border-t border-white/50">
              <button
                onClick={onClose}
                className="w-full neu-btn py-3 rounded-xl font-bold text-sm text-text-main hover:text-accent-blue"
              >
                Close Information
              </button>
            </div>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

import React, { useState } from 'react';
import { useCredit } from '../context/CreditContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  X,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  IndianRupee,
} from 'lucide-react';

export default function SmsPasteModal({ isOpen, onClose }) {
  const { handleSmsParse, liquidBalance, setLiquidBalance } = useCredit();

  const [smsInputText, setSmsInputText] = useState('');
  const [modalLiquidBalance, setModalLiquidBalance] = useState(liquidBalance.toString());

  const sampleSmsText = `Sent from HDFCBK: INR 38,000.00 credited to A/c XX4321 on 04-Jul-26 via UPI Inflow.
Sent from HDFCBK: INR 2,400.00 debited from A/c XX4321 on 12-Jul-26 for Tata Power Electricity Bill.
Sent from SBIINB: INR 39,500.00 credited to A/c XX8820 on 05-Aug-26 via IMPS Direct Deposit.
Sent from HDFCBK: INR 1,499.00 debited on 15-Aug-26 for Jio Broadband Recharge.
Sent from HDFCBK: INR 41,200.00 credited on 05-Sep-26 via Client UPI Settlement.
Sent from HDFCBK: INR 2,550.00 debited on 14-Sep-26 for Electricity Bill Settlement.
Sent from SBIINB: INR 42,000.00 credited on 04-Oct-26 via IMPS Direct Deposit.
Sent from HDFCBK: INR 1,499.00 debited on 15-Oct-26 for Jio Fiber Recharge.
Sent from HDFCBK: INR 40,500.00 credited on 05-Nov-26 via UPI Inflow.
Sent from HDFCBK: INR 2,600.00 debited on 13-Nov-26 for Tata Power Electricity Bill.
Sent from SBIINB: INR 43,000.00 credited on 04-Dec-26 via IMPS Direct Deposit.
Sent from HDFCBK: INR 1,499.00 debited on 15-Dec-26 for Jio Broadband Recharge.`;

  const handleAnalyze = () => {
    if (!smsInputText.trim()) return;
    const balanceNum = parseFloat(modalLiquidBalance);
    if (!isNaN(balanceNum) && balanceNum >= 0) {
      setLiquidBalance(balanceNum);
    }
    handleSmsParse(smsInputText);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto select-none">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-xl neu-raised rounded-2xl sm:rounded-[26px] p-6 sm:p-7 border border-white/80 bg-[#E6E4DF] shadow-2xl z-10 flex flex-col gap-5 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-black/5 pb-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
                <MessageSquare className="w-5 h-5 text-accent-blue" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-text-main">
                  Paste Bank SMS or Email Alerts
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Have 6 months of registered bank alerts saved? Paste them here for instant on-device evaluation.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-text-main shrink-0"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Textarea */}
          <div className="neu-inset rounded-2xl p-3.5 bg-stone-100/50 flex flex-col gap-2 border border-white/40">
            <textarea
              value={smsInputText}
              onChange={(e) => setSmsInputText(e.target.value)}
              placeholder={`Paste your registered bank SMS alerts or email transaction summaries here...\n\nExample:\nSent from HDFCBK: INR 4,250 credited to A/c XX4321 on 12-Jul-26 via UPI.\nSent from HDFCBK: INR 1,800 debited for Electricity Bill on 15-Jul-26.`}
              className="w-full h-44 bg-transparent text-xs font-mono text-text-main focus:outline-none placeholder-text-muted resize-none leading-relaxed"
            />
            <div className="flex items-center justify-between pt-2 border-t border-black/5 text-[11px]">
              <span className="text-text-muted">
                10-digit mobile numbers are auto-scrubbed.
              </span>
              <button
                type="button"
                onClick={() => setSmsInputText(sampleSmsText)}
                className="font-bold text-accent-blue hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-accent-blue" />
                <span>Load Sample Alerts</span>
              </button>
            </div>
          </div>

          {/* Liquid Savings Input */}
          <div className="neu-inset rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-100/40 border border-white/40">
            <div>
              <span className="text-xs font-bold text-text-main block">
                Current Liquid Savings Balance (₹)
              </span>
              <span className="text-[10px] text-text-muted">
                Used to determine your emergency reserve runway
              </span>
            </div>
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-sm font-extrabold text-text-muted">₹</span>
              <input
                type="number"
                value={modalLiquidBalance}
                onChange={(e) => setModalLiquidBalance(e.target.value)}
                min="0"
                step="500"
                className="neu-inset-sm rounded-lg px-3 py-1.5 w-32 text-xs font-bold tabular-nums text-text-main bg-white/50 focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!smsInputText.trim()}
              className={`neu-btn-primary neu-pill w-full sm:flex-1 py-3 text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md ${
                !smsInputText.trim() ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Analyze Pasted Alerts</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="neu-btn neu-pill w-full sm:w-auto px-5 py-3 text-xs font-bold text-text-muted bg-canvas cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {/* Trust Footnote */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#4F7A65] font-semibold pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4F7A65]" />
            <span>100% In-Memory Evaluation • Zero Cloud Transmission</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

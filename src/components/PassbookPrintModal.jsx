import React, { useMemo } from 'react';
import { Download, FileText } from 'lucide-react';
import { useCredit } from '../context/CreditContext';
import { useAuth } from '../context/AuthContext';
import { computePassbookSummary } from '../utils/passbookExport';
import { generatePassbookPDF } from '../utils/pdfGenerators';
import ModalContainer from './ModalContainer';

/**
 * PassbookPrintModal — Mobile-friendly PDF-style document viewer & PDF exporter.
 *
 * Replaces the old fixed-width iframe so the Bank Appeal Passbook fits narrow phones
 * cleanly like a normal PDF page and saves directly to Downloads as a real .pdf file.
 */
export default function PassbookPrintModal({
  isOpen,
  onClose,
  applicantName: propApplicantName,
}) {
  const { user } = useAuth();
  const { simulatedData, simulatedMetrics, transactions, selectedAccount } = useCredit();

  const applicantName = propApplicantName || user?.name || 'Verified Applicant';
  const {
    score = 0,
    probability = 0,
    riskTier = 'High-Risk',
    microLine = 0,
  } = simulatedData || {};
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const interestRate = score >= 810 ? '10.5% p.a.' : score >= 720 ? '13.5% p.a.' : '18.0% p.a.';
  const tenure = '12–24 Months';

  const summary = useMemo(
    () => computePassbookSummary({ transactions: safeTransactions, metrics: simulatedMetrics }),
    [safeTransactions, simulatedMetrics]
  );

  const currentDate = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  const tierStyle =
    riskTier === 'Prime'
      ? 'bg-[#DFE5DF] text-[#3F6F58] border-[#3F6F58]/35'
      : riskTier === 'Near-Prime'
      ? 'bg-[#EAE4D7] text-[#B87D28] border-[#B87D28]/35'
      : 'bg-[#EAE0DC] text-[#B85D40] border-[#B85D40]/35';

  const handleDownloadPassbookPdf = () => {
    generatePassbookPDF({
      applicantName,
      applicantRole: 'Alternative Credit Loan Applicant',
      accountNumber: selectedAccount,
      score,
      probability,
      riskTier,
      microLine,
      interestRate,
      tenure,
      metrics: simulatedMetrics,
      transactions: safeTransactions,
    });
  };

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title="Bank Appeal Passbook"
      subtitle={`Document Preview • ${applicantName}`}
      icon={FileText}
      maxWidth="max-w-3xl"
    >
      {/* Scrollable PDF-Viewer Background Well */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-5 bg-[#D4D1CA] max-h-[65vh] sm:max-h-[70vh]">
        {/* Crisp White A4-Proportioned PDF Page Sheet */}
        <div className="bg-white text-[#1C2026] rounded-xl shadow-[0_6px_24px_rgba(28,32,38,0.14)] border border-black/10 p-4 sm:p-7 flex flex-col gap-4 sm:gap-5 max-w-2xl mx-auto">
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b-2 border-[#2F5D8A]">
            <div>
              <h4 className="text-lg sm:text-xl font-black text-[#1C2026] tracking-tight">
                Cred<span className="text-[#2F5D8A]">Mitra</span>
              </h4>
              <p className="text-[11px] text-[#575D66] leading-snug">
                Verified Alternative Credit Readiness &amp; Cash-Flow Memorandum
              </p>
            </div>
            <div className="text-[11px] text-[#575D66] sm:text-right tabular-nums">
              <div>
                <strong className="text-[#1C2026]">Date:</strong> {currentDate}
              </div>
              <div>
                <strong className="text-[#1C2026]">Ref:</strong> CM-PASS-{score}
              </div>
            </div>
          </div>

          {/* Recipient & Applicant Block */}
          <div className="bg-[#F4F5F7] border-l-4 border-[#2F5D8A] rounded-r-lg p-3 text-[11px] sm:text-xs flex flex-col gap-1">
            <div>
              <strong className="text-[#1C2026]">TO:</strong> Branch Credit Manager / Underwriting Committee
            </div>
            <div>
              <strong className="text-[#1C2026]">SUBJECT:</strong> Loan Application Appeal — 6-Month Cash-Flow Proof
            </div>
            <div className="break-words">
              <strong className="text-[#1C2026]">APPLICANT:</strong> {applicantName} • {selectedAccount}
            </div>
          </div>

          {/* 3-Card PDF KPI Strip (Stacked cleanly on phone, 3-col on tablet/PC) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg p-3 text-center flex flex-col items-center justify-center gap-1">
              <span className="text-[10px] font-bold text-[#575D66] uppercase tracking-wider">
                Credit Score
              </span>
              <span className="text-xl font-black text-[#1C2026] tabular-nums">
                {score} <span className="text-xs font-bold text-[#575D66]">/ 900</span>
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${tierStyle}`}>
                {riskTier} Tier
              </span>
            </div>

            <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg p-3 text-center flex flex-col items-center justify-center gap-1">
              <span className="text-[10px] font-bold text-[#575D66] uppercase tracking-wider">
                Repayment Odds
              </span>
              <span className="text-xl font-black text-[#1C2026] tabular-nums">
                {(probability * 100).toFixed(1)}%
              </span>
              <span className="text-[10px] text-[#575D66]">6-Cycle Stability</span>
            </div>

            <div className="bg-[#F7F8FA] border border-[#E2E6EC] rounded-lg p-3 text-center flex flex-col items-center justify-center gap-1">
              <span className="text-[10px] font-bold text-[#575D66] uppercase tracking-wider">
                Assessed Facility
              </span>
              <span className="text-xl font-black text-[#2F5D8A] tabular-nums">
                ₹{microLine.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] font-bold text-[#3F6F58]">
                {interestRate} • {tenure}
              </span>
            </div>
          </div>

          {/* Section 1: Verified Cash-Flow Metrics */}
          <div className="flex flex-col gap-2">
            <h5 className="text-xs sm:text-sm font-black text-[#1C2026] border-b border-[#E2E6EC] pb-1.5">
              1. Verified 6-Month Cash-Flow Summary
            </h5>
            <div className="divide-y divide-[#EEF1F4] border border-[#E2E6EC] rounded-lg text-[11px] sm:text-xs overflow-hidden">
              {[
                ['Total Verified Inflow', `₹${summary.totalInflow.toLocaleString('en-IN')}`],
                ['Average Monthly Inflow', `₹${summary.avgMonthlyInflow.toLocaleString('en-IN')}/mo`],
                ['Total Verified Outflow', `₹${summary.totalOutflow.toLocaleString('en-IN')}`],
                ['Net 6-Month Surplus', `₹${summary.netSurplus.toLocaleString('en-IN')}`],
                ['On-Time Bill Discipline', `${summary.onTimePct}%`],
                ['Liquidity Runway', `${summary.liquidityBufferMonths} months`],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="px-3 py-2 flex items-center justify-between gap-3 bg-white even:bg-[#FAFBFD]"
                >
                  <span className="font-semibold text-[#575D66]">{label}</span>
                  <span className="font-black text-[#1C2026] tabular-nums text-right shrink-0">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Recent Transaction Annexure */}
          <div className="flex flex-col gap-2">
            <h5 className="text-xs sm:text-sm font-black text-[#1C2026] border-b border-[#E2E6EC] pb-1.5">
              2. Verified Transaction Annexure ({Math.min(safeTransactions.length, 8)} Recent Entries)
            </h5>
            <div className="divide-y divide-[#EEF1F4] border border-[#E2E6EC] rounded-lg overflow-hidden text-[11px]">
              {safeTransactions.slice(0, 8).map((tx, idx) => {
                const isCredit = String(tx?.type || '').toLowerCase() === 'credit';
                return (
                  <div
                    key={tx.id || idx}
                    className="px-3 py-2 flex items-center justify-between gap-2 bg-white even:bg-[#FAFBFD]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[#1C2026] truncate">{tx.description}</div>
                      <div className="text-[10px] text-[#575D66] tabular-nums">
                        {tx.date} • {tx.category || 'General'}
                      </div>
                    </div>
                    <span
                      className={`font-black tabular-nums shrink-0 ${
                        isCredit ? 'text-[#3F6F58]' : 'text-[#B85D40]'
                      }`}
                    >
                      {isCredit ? '+' : '-'}₹{(Number(tx.amount) || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Page Sheet Footer */}
          <div className="pt-2 border-t border-[#E2E6EC] flex items-center justify-between text-[10px] text-[#575D66]">
            <span>CredMitra Bank Appeal Document</span>
            <span>PDF Format Ready</span>
          </div>
        </div>
      </div>

      {/* Clean Single Primary Download Footer */}
      <div className="px-4 sm:px-6 py-3.5 border-t border-black/10 bg-canvas flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="neu-btn neu-pill min-h-[44px] px-5 py-2 text-xs font-bold text-text-muted bg-canvas cursor-pointer order-2 sm:order-1"
        >
          Close
        </button>
        <button
          type="button"
          onClick={handleDownloadPassbookPdf}
          className="neu-btn-primary neu-pill min-h-[48px] px-5 py-2.5 text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm order-1 sm:order-2"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Download Passbook (PDF)</span>
        </button>
      </div>
    </ModalContainer>
  );
}

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, Download, FileText, CheckCircle2 } from 'lucide-react';
import { downloadPassbookFile } from '../utils/passbookExport';

export default function PassbookPrintModal({
  isOpen,
  onClose,
  htmlContent,
  applicantName,
}) {
  if (!isOpen) return null;

  const handleDownload = () => {
    downloadPassbookFile(
      htmlContent,
      `AltScore_Bank_Appeal_${applicantName.replace(/\s+/g, '_')}.html`
    );
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 350);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm">
        {/* Backdrop click to close */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-4xl max-h-[92vh] bg-[#F8F9FA] rounded-[24px] neu-raised border border-white/80 shadow-2xl flex flex-col overflow-hidden z-10"
        >
          {/* Modal Header */}
          <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between bg-canvas/80">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                <FileText className="w-5 h-5 text-accent-blue" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-text-main flex items-center gap-2">
                  <span>Bank Appeal Credit Passbook</span>
                  <span className="neu-pill px-2 py-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Print Ready</span>
                  </span>
                </h3>
                <p className="text-xs text-text-muted">
                  Official self-advocacy memorandum for {applicantName}
                </p>
              </div>
            </div>

            {/* Action Buttons in Header */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="neu-btn neu-pill px-3 sm:px-4 py-2 text-xs font-bold text-text-main flex items-center gap-1.5"
                title="Print or Save as PDF"
              >
                <Printer className="w-4 h-4 text-accent-blue" />
                <span className="hidden sm:inline">Print / Save PDF</span>
              </button>

              <button
                onClick={handleDownload}
                className="neu-btn neu-pill px-3 sm:px-4 py-2 text-xs font-bold text-accent-blue flex items-center gap-1.5"
                title="Download HTML File"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download .html</span>
              </button>

              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-text-main transition-colors ml-1"
                title="Close Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Modal Body / Embedded Preview */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-stone-100/60">
            <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
              <iframe
                title="Passbook Preview"
                srcDoc={htmlContent}
                className="w-full h-[65vh] border-0"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-5 py-3 border-t border-black/10 bg-canvas/80 flex items-center justify-between text-xs text-text-muted">
            <span>
              100% On-Device Assessed • Zero Cloud Privacy Exposure
            </span>
            <button
              onClick={onClose}
              className="font-bold text-accent-blue hover:underline"
            >
              Done Viewing
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

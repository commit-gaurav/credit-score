import React from 'react';
import { Download, FileText, CheckCircle2 } from 'lucide-react';
import { downloadPassbookFile } from '../utils/passbookExport';
import ModalContainer from './ModalContainer';

export default function PassbookPrintModal({
  isOpen,
  onClose,
  htmlContent,
  applicantName,
}) {
  const handleDownload = () => {
    downloadPassbookFile(
      htmlContent,
      `CredMitra_Bank_Appeal_${applicantName.replace(/\s+/g, '_')}.html`
    );
  };

  const headerBadge = (
    <span className="neu-pill px-2.5 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-500/30 inline-flex items-center justify-center gap-1 whitespace-nowrap">
      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
      <span>Print Ready</span>
    </span>
  );

  const headerActions = (
    <button
      type="button"
      onClick={handleDownload}
      className="neu-btn-primary neu-pill min-h-[44px] px-4 py-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap"
      title="Download Official Passbook File (.html)"
    >
      <Download className="w-4 h-4 shrink-0" />
      <span>Download Passbook</span>
    </button>
  );

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title="Bank Appeal Credit Passbook"
      subtitle={`Official self-advocacy memorandum for ${applicantName}`}
      icon={FileText}
      badge={headerBadge}
      headerActions={headerActions}
      maxWidth="max-w-4xl"
    >
      {/* Modal Body / Embedded Preview */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-stone-100/60 max-h-[72vh]">
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
          <iframe
            title="Passbook Preview"
            srcDoc={htmlContent}
            className="w-full h-[62vh] border-0"
          />
        </div>
      </div>

      {/* Modal Footer - Single status bar without redundant download buttons */}
      <div className="px-5 py-3 border-t border-black/10 bg-canvas/80 flex items-center justify-between text-xs text-text-muted">
        <span>100% On-Device Assessed • Zero Cloud Privacy Exposure</span>
        <button
          type="button"
          onClick={onClose}
          className="font-bold text-accent-blue hover:underline cursor-pointer"
        >
          Done Viewing
        </button>
      </div>
    </ModalContainer>
  );
}

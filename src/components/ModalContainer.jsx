import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * Reusable Unified Modal Container rendered via ReactDOM.createPortal(..., document.body)
 * Ensures modal sits outside <LiquidGlassTransition>'s CSS transform/filter context
 * and provides a consistent darkened backdrop across all devices per GEMINI.md Rule 10.
 */
export default function ModalContainer({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  badge,
  headerActions,
  maxWidth = 'max-w-xl',
  className = '',
  children,
}) {
  // Prevent background body scroll while modal is active
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // Handle ESC key press to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          {/* Unified Backdrop Overlay with Warm Charcoal Dimming */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1C2026]/55 backdrop-blur-[3px]"
            aria-hidden="true"
          />

          {/* Modal Dialog Window */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`relative w-full ${maxWidth} bg-[#E6E4DF] rounded-[24px] sm:rounded-[28px] neu-raised border border-white/80 shadow-2xl flex flex-col z-10 overflow-hidden ${className}`}
            role="dialog"
            aria-modal="true"
          >
            {/* Header if title is provided */}
            {title && (
              <div className="px-4 sm:px-6 py-4 border-b border-black/10 flex flex-wrap items-start sm:items-center justify-between gap-3 bg-canvas/80 shrink-0">
                <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                  {Icon && (
                    <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
                      <Icon className="w-5 h-5 text-accent-blue" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base sm:text-lg font-black text-text-main flex flex-wrap items-center gap-2">
                      <span className="leading-snug">{title}</span>
                      {badge}
                    </h3>
                    {subtitle && (
                      <p className="text-xs text-text-muted mt-0.5 leading-snug">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {/* Header Action Controls */}
                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  {headerActions}
                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-10 h-10 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-text-main transition-colors cursor-pointer shrink-0"
                      title="Close"
                      aria-label="Close modal"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Modal Body */}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

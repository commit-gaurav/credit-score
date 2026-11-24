import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Single exported transition configuration object.
 * Adjust or swap these parameters at any time to re-tune the liquid glass morph effect.
 */
export const TRANSITION_CONFIG = {
  initial: {
    opacity: 0,
    y: 16,
    scale: 0.985,
    filter: 'blur(8px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.99,
    filter: 'blur(6px)',
  },
  transition: {
    duration: 0.38,
    ease: [0.22, 1, 0.36, 1], // fluid cubic-bezier morph curve
  },
};

/**
 * LiquidGlassTransition
 *
 * Wraps view transitions in a fluid liquid-glass morph animation.
 *
 * @param {string|number} transitionKey - Unique key identifying the active view/tab
 * @param {React.ReactNode} children - Component(s) to render
 * @param {string} className - Additional container styling
 */
export default function LiquidGlassTransition({
  transitionKey,
  children,
  className = 'w-full',
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={transitionKey}
        initial={TRANSITION_CONFIG.initial}
        animate={TRANSITION_CONFIG.animate}
        exit={TRANSITION_CONFIG.exit}
        transition={TRANSITION_CONFIG.transition}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

import React, { useEffect, useRef } from 'react';
import { useSpring } from 'framer-motion';

/**
 * RollingNumber
 *
 * Ultra-smooth 60fps counter updating DOM text directly via ref.current.textContent.
 * Bypasses full-page React re-render cycles while dragging sliders or rolling numbers.
 * Tuned spring physics: stiffness: 220, damping: 28, mass: 0.6.
 * Enforces font-variant-numeric: tabular-nums to prevent character layout jitter.
 *
 * @param {number} value - The numeric target value
 * @param {function} format - Formatter function (e.g. currency, percent, score)
 * @param {string} className - Additional CSS classes
 * @param {number} stiffness - Spring stiffness (default 220)
 * @param {number} damping - Spring damping (default 28)
 * @param {number} mass - Spring mass (default 0.6)
 */
export default function RollingNumber({
  value,
  format = (v) => Math.round(v).toLocaleString('en-IN'),
  className = '',
  stiffness = 220,
  damping = 28,
  mass = 0.6,
}) {
  const nodeRef = useRef(null);
  const spring = useSpring(value, { stiffness, damping, mass });

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsubscribe = spring.on('change', (latest) => {
      if (nodeRef.current) {
        nodeRef.current.textContent = format(latest);
      }
    });
    return () => unsubscribe();
  }, [spring, format]);

  return (
    <span
      ref={nodeRef}
      className={`tabular-nums inline-block ${className}`}
    >
      {format(value)}
    </span>
  );
}

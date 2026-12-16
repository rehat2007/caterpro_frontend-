"use client";

import { motion } from "motion/react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds to wait before animating in — useful for staggering siblings. */
  delay?: number;
  /** Vertical travel distance in pixels. */
  y?: number;
}

/**
 * Scroll-triggered fade-up wrapper powered by Motion (Framer Motion).
 * Animates once when the element enters the viewport.
 */
export function Reveal({ children, className, delay = 0, y = 24 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

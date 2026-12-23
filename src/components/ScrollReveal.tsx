"use client";

import { ReactNode } from "react";
import { MonumentReveal } from "./motion/MotionPrimitives";

interface Props {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Unified scroll-reveal wrapper backed by MonumentReveal (Framer Motion).
 * Preserves drop-in API compatibility across all pages while properly
 * supporting both integer (1..5) and fractional (0.05..0.5) delays.
 */
export default function ScrollReveal({ children, className = "", delay = 0 }: Props) {
  return (
    <MonumentReveal className={className} delay={delay}>
      {children}
    </MonumentReveal>
  );
}

'use client';

import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';

/* ============================================
   CIVIC MONUMENTALISM — MOTION ENGINE
   GPU-accelerated springs, editorial reveals,
   cursor spotlights, counters & reading rails.
   ============================================ */

export const MONUMENT_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Normalizes both legacy integer delays (1..5 -> 0.08..0.4s)
 * and fractional second delays (0.05..0.5 -> exact seconds).
 */
function normalizeDelay(delay?: number): number {
  if (!delay || delay <= 0) return 0;
  if (delay >= 1) return Math.min(delay * 0.08, 0.45);
  return Math.min(delay, 0.45);
}

interface MonumentRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

export function MonumentReveal({
  children,
  className = '',
  delay = 0,
  y = 26,
  duration = 0.72,
  direction = 'up',
}: MonumentRevealProps) {
  const prefersReduced = useReducedMotion();
  const safeDelay = normalizeDelay(delay);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset =
    direction === 'up'
      ? { opacity: 0, y }
      : direction === 'down'
      ? { opacity: 0, y: -y }
      : direction === 'left'
      ? { opacity: 0, x: 24 }
      : direction === 'right'
      ? { opacity: 0, x: -24 }
      : { opacity: 0 };

  return (
    <motion.div
      className={className}
      initial={initialOffset}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration,
        delay: safeDelay,
        ease: MONUMENT_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  accent?: 'teal' | 'gold' | 'crimson' | 'violet';
  as?: 'div' | 'article' | 'section';
}

const ACCENT_GLOW: Record<NonNullable<SpotlightCardProps['accent']>, string> = {
  teal: 'rgba(46, 196, 182, 0.16)',
  gold: 'rgba(201, 169, 78, 0.18)',
  crimson: 'rgba(239, 68, 68, 0.16)',
  violet: 'rgba(139, 92, 246, 0.18)',
};

/**
 * Pure CSS-variable radial cursor spotlight card.
 * Updates DOM properties directly via ref — zero React re-renders on mousemove.
 */
export function SpotlightCard({
  children,
  className = '',
  style,
  accent = 'teal',
  as = 'div',
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const Tag = as;

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${className}`}
      style={
        {
          '--spot-color': ACCENT_GLOW[accent],
          ...style,
        } as React.CSSProperties
      }
    >
      {children}
    </Tag>
  );
}

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  formatter?: (val: number) => string;
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1.4,
  className = '',
  formatter,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const durationMs = duration * 1000;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      // Expo ease-out
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(value * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, duration, prefersReduced]);

  const formatted = formatter
    ? formatter(display)
    : decimals > 0
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString('en-US');

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

interface ReadingProgressRailProps {
  color?: 'gold' | 'teal' | 'crimson' | 'violet';
}

export function ReadingProgressRail({ color = 'gold' }: ReadingProgressRailProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const gradients: Record<NonNullable<ReadingProgressRailProps['color']>, string> = {
    gold: 'linear-gradient(90deg, #0D7377, #2EC4B6, #C9A94E)',
    teal: 'linear-gradient(90deg, #0D7377, #2EC4B6, #E8D48B)',
    crimson: 'linear-gradient(90deg, #9B2C2C, #EF4444, #F59E0B)',
    violet: 'linear-gradient(90deg, #2EC4B6, #8B5CF6, #C9A94E)',
  };

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: '0% 50%',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '2.5px',
        background: gradients[color],
        zIndex: 140,
        pointerEvents: 'none',
        boxShadow: '0 0 12px rgba(46, 196, 182, 0.45)',
      }}
    />
  );
}

interface ChapterItem {
  id: string;
  label: string;
  num: string;
}

export function ChapterRail({ chapters }: { chapters: ChapterItem[] }) {
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? '');

  useEffect(() => {
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0, 0.2, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  return (
    <aside className="chapter-rail" aria-label="Page sections">
      <div className="chapter-rail-track">
        {chapters.map((ch) => {
          const isActive = activeId === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className={`chapter-rail-item ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'true' : undefined}
            >
              <span className="chapter-rail-dot" />
              <span className="chapter-rail-label">
                <span className="chapter-rail-num">{ch.num}</span>
                {ch.label}
              </span>
            </a>
          );
        })}
      </div>
    </aside>
  );
}

export function CivicDivider({
  align = 'left',
  accent = 'teal',
}: {
  align?: 'left' | 'center';
  accent?: 'teal' | 'gold' | 'crimson';
}) {
  const prefersReduced = useReducedMotion();
  const bg =
    accent === 'gold'
      ? 'linear-gradient(90deg, var(--gold), var(--teal-bright))'
      : accent === 'crimson'
      ? 'linear-gradient(90deg, #EF4444, var(--gold))'
      : 'linear-gradient(90deg, var(--teal-bright), var(--gold))';

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.2 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.9, ease: MONUMENT_EASE }}
      style={{
        width: align === 'center' ? '96px' : '84px',
        height: '2px',
        background: bg,
        margin: align === 'center' ? '1.75rem auto' : '1.75rem 0',
        transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
      }}
    />
  );
}

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({ children, className = '', strength = 0.18 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      style={{ display: 'inline-block' }}
    >
      {children}
    </motion.div>
  );
}

interface SlidingTabOption {
  id: string;
  label: string;
  count?: number | string;
  accent?: string;
}

export function SlidingTabs({
  options,
  activeId,
  onChange,
  layoutGroup,
  className = '',
}: {
  options: SlidingTabOption[];
  activeId: string;
  onChange: (id: string) => void;
  layoutGroup: string;
  className?: string;
}) {
  return (
    <div className={`sliding-tabs ${className}`} role="tablist">
      {options.map((opt) => {
        const active = opt.id === activeId;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`sliding-tab ${active ? 'active' : ''}`}
          >
            {active && (
              <motion.span
                layoutId={`tab-pill-${layoutGroup}`}
                className="sliding-tab-pill"
                style={
                  opt.accent
                    ? {
                        borderColor: `${opt.accent}66`,
                        background: `${opt.accent}1a`,
                        boxShadow: `0 0 20px ${opt.accent}22`,
                      }
                    : undefined
                }
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="sliding-tab-text">
              {opt.label}
              {opt.count !== undefined && (
                <span className="sliding-tab-count">{opt.count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function TabContentTransition({
  activeKey,
  children,
}: {
  activeKey: string | number;
  children: ReactNode;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeKey}
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: MONUMENT_EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

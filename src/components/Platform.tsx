"use client";

import Link from "next/link";
import {
  Briefcase,
  Cpu,
  Globe,
  HeartPulse,
  BookOpen,
  Shield,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { PLATFORM } from "@/lib/constants";
import { MonumentReveal, SpotlightCard, CivicDivider } from "./motion/MotionPrimitives";

const ICONS: Record<string, LucideIcon> = {
  Briefcase,
  Cpu,
  Globe,
  HeartPulse,
  BookOpen,
  Shield,
};

const PLATFORM_LINKS: Record<string, { label: string; href: string }> = {
  Economy: { label: "Compare Economic Policy", href: "/compare/parties/libertarian" },
  Technology: { label: "Digital Sovereignty Doctrine", href: "/manifesto#act-3" },
  Environment: { label: "vs. Green Party Model", href: "/compare/parties/green" },
  Healthcare: { label: "vs. Democratic Model", href: "/compare/parties/democrat" },
  Education: { label: "Local School Autonomy", href: "/manifesto#act-4" },
  Justice: { label: "Constitutional Accountability", href: "/compare/parties/republican" },
};

export default function Platform() {
  return (
    <section className="section platform" id="platform">
      <div className="section-inner">
        <MonumentReveal>
          <p className="section-label">03 · The Blueprint</p>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "1.5rem",
            }}
          >
            <div>
              <h2 className="section-title">The Platform</h2>
              <p className="section-subtitle">
                Concrete policy positions across the domains that matter most.
                Not platitudes — actionable commitments grounded in the
                Anti-Federalist principle that power belongs closest to the people.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link href="/compare/parties" className="btn-ghost" style={{ padding: "0.65rem 1.2rem", fontSize: "0.82rem" }}>
                Compare vs. 11 Parties →
              </Link>
              <Link href="/manifesto" className="btn-gold" style={{ padding: "0.65rem 1.2rem", fontSize: "0.82rem" }}>
                Read Full Manifesto
              </Link>
            </div>
          </div>
          <CivicDivider accent="teal" />
        </MonumentReveal>

        <div className="platform-grid" style={{ marginTop: "2.25rem" }}>
          {PLATFORM.map((cat, i) => {
            const Icon = ICONS[cat.icon];
            const deepLink = PLATFORM_LINKS[cat.title];
            return (
              <MonumentReveal key={cat.title} delay={i * 0.06} className="h-full">
                <SpotlightCard
                  accent={i % 2 === 0 ? "teal" : "gold"}
                  className="platform-card h-full flex flex-col"
                  style={{
                    background: "var(--surface-panel)",
                    border: "1px solid var(--border-hairline)",
                    backdropFilter: "blur(20px)",
                    borderRadius: "14px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "1rem",
                    }}
                  >
                    <div
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "10px",
                        background: "rgba(46, 196, 182, 0.1)",
                        border: "1px solid rgba(46, 196, 182, 0.22)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--teal-bright)",
                      }}
                    >
                      {Icon && <Icon size={22} strokeWidth={1.6} />}
                    </div>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.68rem",
                        color: "rgba(240, 237, 230, 0.28)",
                        letterSpacing: "0.14em",
                      }}
                    >
                      0{i + 1}
                    </span>
                  </div>

                  <h3 className="platform-card-title" style={{ marginBottom: "0.85rem" }}>
                    {cat.title}
                  </h3>

                  <ul className="platform-card-positions flex-grow" style={{ marginBottom: "1.25rem" }}>
                    {cat.positions.map((pos, j) => (
                      <li key={j}>{pos}</li>
                    ))}
                  </ul>

                  {deepLink && (
                    <Link
                      href={deepLink.href}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        fontSize: "0.73rem",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        color: "var(--teal-bright)",
                        paddingTop: "0.85rem",
                        borderTop: "1px solid rgba(240,237,230,0.06)",
                      }}
                    >
                      {deepLink.label} <ArrowRight size={13} />
                    </Link>
                  )}
                </SpotlightCard>
              </MonumentReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

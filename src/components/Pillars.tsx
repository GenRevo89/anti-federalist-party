"use client";

import Link from "next/link";
import Image from "next/image";
import { LockOpen, Zap, Scale, ArrowRight, type LucideIcon } from "lucide-react";
import { PILLARS } from "@/lib/constants";
import { MonumentReveal, SpotlightCard, CivicDivider } from "./motion/MotionPrimitives";

const ICONS: Record<string, LucideIcon> = { LockOpen, Zap, Scale };
const PILLAR_ASSETS = [
  {
    src: "/images/community-power.png",
    cta: "Explore Local Chapters",
    href: "/chapters",
    accent: "teal" as const,
  },
  {
    src: "/images/digital-sovereignty.png",
    cta: "Read the Sovereign Manifesto",
    href: "/manifesto#act-3",
    accent: "gold" as const,
  },
  {
    src: "/images/oligarchy-towers.png",
    cta: "Inspect On-Chain Protocol",
    href: "/transparency",
    accent: "teal" as const,
  },
];

export default function Pillars() {
  return (
    <section className="section pillars" id="pillars">
      <div className="section-inner">
        <MonumentReveal>
          <p className="section-label">02 · The Foundation</p>
          <h2 className="section-title">Three Pillars of the New Compact</h2>
          <p className="section-subtitle">
            The original Anti-Federalists fought for the people&apos;s power
            over government. We extend that fight to every institution that
            governs modern life — corporate, algorithmic, and political.
          </p>
          <CivicDivider accent="teal" />
        </MonumentReveal>

        <div className="pillars-grid">
          {PILLARS.map((pillar, i) => {
            const Icon = ICONS[pillar.icon];
            const asset = PILLAR_ASSETS[i];
            return (
              <MonumentReveal key={pillar.name} delay={i * 0.1} className="h-full">
                <SpotlightCard
                  accent={asset.accent}
                  className="pillar-card h-full flex flex-col"
                  style={{
                    background: "var(--surface-panel)",
                    border: "1px solid var(--border-hairline)",
                    borderTop: `3px solid ${asset.accent === "gold" ? "var(--gold)" : "var(--teal-bright)"}`,
                    backdropFilter: "blur(22px)",
                    borderRadius: "16px",
                    padding: "0",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "185px",
                      overflow: "hidden",
                    }}
                  >
                    <Image
                      src={asset.src}
                      alt={pillar.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 420px"
                      style={{ objectFit: "cover" }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(180deg, rgba(8,8,15,0.12) 0%, rgba(10,12,22,0.95) 100%)",
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: "0.9rem",
                        left: "1rem",
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.66rem",
                        fontWeight: 700,
                        letterSpacing: "0.18em",
                        color: asset.accent === "gold" ? "var(--gold-light)" : "var(--teal-bright)",
                        background: "rgba(8,8,15,0.8)",
                        padding: "0.25rem 0.6rem",
                        borderRadius: "999px",
                        border: "1px solid rgba(240,237,230,0.14)",
                      }}
                    >
                      PILLAR 0{i + 1}
                    </span>
                  </div>

                  <div style={{ padding: "1.5rem 1.85rem 2rem", display: "flex", flexDirection: "column", flex: 1 }}>
                    <div
                      className="pillar-icon"
                      style={{
                        color: asset.accent === "gold" ? "var(--gold)" : "var(--teal-bright)",
                        marginBottom: "0.75rem",
                      }}
                    >
                      {Icon && <Icon size={32} strokeWidth={1.5} />}
                    </div>

                    <h3 className="pillar-name" style={{ marginBottom: "0.35rem" }}>
                      {pillar.name}
                    </h3>
                    <p
                      style={{
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        letterSpacing: "0.03em",
                        color: asset.accent === "gold" ? "var(--gold-light)" : "var(--teal-bright)",
                        marginBottom: "0.85rem",
                      }}
                    >
                      {pillar.tagline}
                    </p>
                    <p className="pillar-desc" style={{ marginBottom: "1.35rem" }}>
                      {pillar.desc}
                    </p>

                    <ul className="pillar-points" style={{ marginBottom: "1.5rem", flexGrow: 1 }}>
                      {pillar.points.map((pt, j) => (
                        <li key={j}>{pt}</li>
                      ))}
                    </ul>

                    <Link
                      href={asset.href}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.45rem",
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: asset.accent === "gold" ? "var(--gold-light)" : "var(--teal-bright)",
                        paddingTop: "1rem",
                        borderTop: "1px solid rgba(240,237,230,0.06)",
                      }}
                    >
                      {asset.cta} <ArrowRight size={14} />
                    </Link>
                  </div>
                </SpotlightCard>
              </MonumentReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

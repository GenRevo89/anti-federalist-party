"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Activity, Landmark, Users, ShieldAlert } from "lucide-react";
import {
  MonumentReveal,
  SpotlightCard,
  CivicDivider,
  SlidingTabs,
  MONUMENT_EASE,
} from "./motion/MotionPrimitives";

interface EraPoint {
  year: string;
  label: string;
  agencies: number;
  budget: string;
  workforce: string;
  audit: string;
  summary: string;
  barPct: number;
}

const ERAS: EraPoint[] = [
  {
    year: "1789",
    label: "Founding",
    agencies: 3,
    budget: "$4M",
    workforce: "~1,000",
    audit: "Pre-CFO Era",
    summary: "State, Treasury, and War — three lean constitutional departments accountable to Congress and the states.",
    barPct: 4,
  },
  {
    year: "1862",
    label: "Civil War",
    agencies: 14,
    budget: "$475M",
    workforce: "36,000",
    audit: "Pre-CFO Era",
    summary: "Wartime consolidation introduces the IRS, USDA, and permanent federal administrative machinery.",
    barPct: 12,
  },
  {
    year: "1913",
    label: "Federal Reserve",
    agencies: 42,
    budget: "$715M",
    workforce: "400K",
    audit: "Pre-CFO Era",
    summary: "The 16th Amendment, 17th Amendment, and Federal Reserve Act centralize monetary and fiscal power.",
    barPct: 24,
  },
  {
    year: "1933",
    label: "New Deal",
    agencies: 128,
    budget: "$4.6B",
    workforce: "603K",
    audit: "Pre-CFO Era",
    summary: "Dozens of permanent alphabet agencies emerge as an unelected Fourth Branch writing regulatory law.",
    barPct: 44,
  },
  {
    year: "1947",
    label: "Cold War",
    agencies: 245,
    budget: "$34.5B",
    workforce: "2.1M",
    audit: "Pre-CFO Era",
    summary: "The National Security Act codifies permanent defense and intelligence institutions worldwide.",
    barPct: 68,
  },
  {
    year: "2026",
    label: "Present Day",
    agencies: 473,
    budget: "$6.8T+",
    workforce: "2.9M+",
    audit: "GAO Disclaimer",
    summary: "473 federal entities, a consolidated GAO Disclaimer of Opinion, and un-auditable black-box ledgers.",
    barPct: 100,
  },
];

export default function MatrixPreview() {
  const [eraIdx, setEraIdx] = useState(5);
  const era = ERAS[eraIdx];

  return (
    <section className="section" id="matrix">
      <div className="section-inner">
        <MonumentReveal>
          <p className="section-label" style={{ color: "var(--gold-light)" }}>
            04 · Interactive Evidence · 1789–2026
          </p>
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
              <h2 className="section-title">
                The Federal Expansion{" "}
                <em style={{ fontStyle: "italic", color: "var(--gold)" }}>Matrix</em>
              </h2>
              <p className="section-subtitle">
                Don&apos;t take our word for how far the republic has drifted. Scrub 237 years of
                historical federal ledgers — 473 departments, budgets, personnel counts, and GAO
                audit outcomes mapped in interactive 3D.
              </p>
            </div>
            <Link href="/transparency/government" className="btn-gold">
              <Sparkles size={15} />
              Launch Interactive 3D Matrix
              <ArrowRight size={15} />
            </Link>
          </div>
          <CivicDivider accent="gold" />
        </MonumentReveal>

        <MonumentReveal delay={0.1}>
          <SpotlightCard
            accent="gold"
            style={{
              borderRadius: "20px",
              border: "1px solid rgba(201, 169, 78, 0.22)",
              background:
                "linear-gradient(145deg, rgba(10, 11, 20, 0.9), rgba(13, 115, 119, 0.08))",
              backdropFilter: "blur(24px)",
              padding: "clamp(1.35rem, 3vw, 2.5rem)",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5)",
            }}
          >
            {/* Era Switcher */}
            <div style={{ marginBottom: "2rem", overflowX: "auto", paddingBottom: "4px" }}>
              <SlidingTabs
                layoutGroup="home-matrix-era"
                activeId={String(eraIdx)}
                onChange={(id) => setEraIdx(Number(id))}
                options={ERAS.map((e, i) => ({
                  id: String(i),
                  label: `${e.year} · ${e.label}`,
                  accent: i === ERAS.length - 1 ? "#EF4444" : "#C9A94E",
                }))}
              />
            </div>

            {/* Growth Visualization Bars + Live Metrics */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                gap: "2rem",
                alignItems: "center",
              }}
            >
              {/* Left: Animated Historical Bar Sparkline */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "1rem",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.68rem",
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "var(--white-40)",
                    }}
                  >
                    Federal Administrative Units (1789 → 2026)
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      color: eraIdx === ERAS.length - 1 ? "#EF4444" : "var(--gold-light)",
                    }}
                  >
                    FY {era.year}
                  </span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(6, 1fr)",
                    gap: "0.65rem",
                    alignItems: "end",
                    height: "170px",
                    padding: "1rem 0.75rem 0.5rem",
                    borderRadius: "12px",
                    background: "rgba(5, 6, 12, 0.65)",
                    border: "1px solid rgba(240, 237, 230, 0.06)",
                  }}
                >
                  {ERAS.map((pt, idx) => {
                    const isSelected = idx === eraIdx;
                    const isPast = idx <= eraIdx;
                    return (
                      <button
                        key={pt.year}
                        type="button"
                        onClick={() => setEraIdx(idx)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          height: "100%",
                          gap: "0.45rem",
                          padding: 0,
                        }}
                      >
                        <span
                          className="tabular-nums"
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.66rem",
                            fontWeight: 700,
                            color: isSelected
                              ? pt.year === "2026"
                                ? "#FCA5A5"
                                : "var(--teal-bright)"
                              : "rgba(240,237,230,0.35)",
                          }}
                        >
                          {pt.agencies}
                        </span>
                        <motion.div
                          initial={false}
                          animate={{
                            height: `${Math.max(8, pt.barPct)}%`,
                            opacity: isPast ? 1 : 0.28,
                          }}
                          transition={{ duration: 0.5, ease: MONUMENT_EASE }}
                          style={{
                            width: "100%",
                            maxWidth: "34px",
                            borderRadius: "6px 6px 2px 2px",
                            background: isSelected
                              ? pt.year === "2026"
                                ? "linear-gradient(180deg, #EF4444, #9B2C2C)"
                                : "linear-gradient(180deg, #2EC4B6, #0D7377)"
                              : "linear-gradient(180deg, rgba(201,169,78,0.65), rgba(201,169,78,0.18))",
                            boxShadow: isSelected
                              ? pt.year === "2026"
                                ? "0 0 22px rgba(239,68,68,0.45)"
                                : "0 0 22px rgba(46,196,182,0.4)"
                              : "none",
                          }}
                        />
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.62rem",
                            color: isSelected ? "#F0EDE6" : "rgba(240,237,230,0.35)",
                          }}
                        >
                          {pt.year}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Era Telemetry Readout */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: "0.85rem",
                  }}
                >
                  <div
                    style={{
                      padding: "1rem 1.15rem",
                      borderRadius: "10px",
                      background: "rgba(240, 237, 230, 0.03)",
                      border: "1px solid rgba(240, 237, 230, 0.07)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.64rem", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--white-40)" }}>
                      <Landmark size={12} style={{ color: "#2EC4B6" }} /> Active Units
                    </div>
                    <div className="tabular-nums" style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", fontWeight: 800, color: "#F0EDE6", marginTop: "0.2rem" }}>
                      {era.agencies}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "1rem 1.15rem",
                      borderRadius: "10px",
                      background: "rgba(240, 237, 230, 0.03)",
                      border: "1px solid rgba(240, 237, 230, 0.07)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.64rem", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--white-40)" }}>
                      <Activity size={12} style={{ color: "#C9A94E" }} /> Federal Outlay
                    </div>
                    <div className="tabular-nums" style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", fontWeight: 800, color: "var(--gold-light)", marginTop: "0.2rem" }}>
                      {era.budget}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "1rem 1.15rem",
                      borderRadius: "10px",
                      background: "rgba(240, 237, 230, 0.03)",
                      border: "1px solid rgba(240, 237, 230, 0.07)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.64rem", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--white-40)" }}>
                      <Users size={12} style={{ color: "#8B5CF6" }} /> Civilian FTEs
                    </div>
                    <div className="tabular-nums" style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", fontWeight: 800, color: "#F0EDE6", marginTop: "0.2rem" }}>
                      {era.workforce}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: "1rem 1.15rem",
                      borderRadius: "10px",
                      background: era.year === "2026" ? "rgba(239, 68, 68, 0.08)" : "rgba(240, 237, 230, 0.03)",
                      border: era.year === "2026" ? "1px solid rgba(239, 68, 68, 0.25)" : "1px solid rgba(240, 237, 230, 0.07)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.64rem", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--white-40)" }}>
                      <ShieldAlert size={12} style={{ color: era.year === "2026" ? "#EF4444" : "#2EC4B6" }} /> GAO Audit
                    </div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: era.year === "2026" ? "#FCA5A5" : "var(--cream)", marginTop: "0.35rem" }}>
                      {era.audit}
                    </div>
                  </div>
                </div>

                <p style={{ color: "var(--white-60)", fontSize: "0.92rem", lineHeight: 1.7, margin: 0 }}>
                  {era.summary}
                </p>

                <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", paddingTop: "0.25rem" }}>
                  <Link href="/transparency/government" className="btn-primary" style={{ padding: "0.72rem 1.45rem", fontSize: "0.84rem" }}>
                    Play 1789 → 2026 3D Time-Lapse
                    <ArrowRight size={15} />
                  </Link>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: "var(--white-40)" }}>
                    Cosmic Tree · Chronological Spiral · Virus Swarm
                  </span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </MonumentReveal>
      </div>
    </section>
  );
}

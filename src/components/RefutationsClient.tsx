"use client";

import { useMemo, useState } from "react";
import type { FederalistRefutation } from "@/data/refutations";
import {
  MonumentReveal,
  SpotlightCard,
  SlidingTabs,
  TabContentTransition,
} from "./motion/MotionPrimitives";

export default function RefutationsClient({ refutations }: { refutations: FederalistRefutation[] }) {
  const [authorFilter, setAuthorFilter] = useState("all");

  const filtered = useMemo(() => {
    if (authorFilter === "all") return refutations;
    return refutations.filter((r) => r.author.toLowerCase().includes(authorFilter));
  }, [refutations, authorFilter]);

  const madisonCount = refutations.filter((r) => r.author.includes("Madison")).length;
  const hamiltonCount = refutations.filter((r) => r.author.includes("Hamilton")).length;

  return (
    <>
      {/* Quick Paper Index & Author Filter Bar */}
      <section style={{ paddingBottom: "2.5rem" }}>
        <div className="content-wrap-md">
          <div
            style={{
              borderRadius: "16px",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              background: "var(--surface-monolith)",
              backdropFilter: "blur(24px)",
              padding: "1.25rem 1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.85rem" }}>
              <SlidingTabs
                layoutGroup="refutation-author"
                activeId={authorFilter}
                onChange={setAuthorFilter}
                options={[
                  { id: "all", label: "All Papers", count: refutations.length, accent: "#EF4444" },
                  { id: "hamilton", label: "Alexander Hamilton", count: hamiltonCount, accent: "#F59E0B" },
                  { id: "madison", label: "James Madison", count: madisonCount, accent: "#2EC4B6" },
                ]}
              />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--white-40)" }}>
                Jump directly to any essay ↓
              </span>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
              {filtered.map((r) => (
                <a
                  key={r.number}
                  href={`#fed-${r.number}`}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    padding: "0.35rem 0.72rem",
                    borderRadius: "7px",
                    background: "rgba(239, 68, 68, 0.08)",
                    border: "1px solid rgba(239, 68, 68, 0.24)",
                    color: "#FCA5A5",
                    textDecoration: "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  Fed. #{r.number}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Refutation Dossier Articles */}
      <section style={{ paddingBottom: "4.5rem" }}>
        <div className="content-wrap-md">
          <TabContentTransition activeKey={authorFilter}>
            <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
              {filtered.map((r, i) => (
                <MonumentReveal key={r.number} delay={Math.min(i * 0.04, 0.25)}>
                  <SpotlightCard
                    as="article"
                    accent="crimson"
                    style={{
                      borderRadius: "1.1rem",
                      border: "1px solid rgba(255,255,255,0.08)",
                      background: "var(--surface-monolith)",
                      backdropFilter: "blur(22px)",
                      overflow: "hidden",
                      boxShadow: "0 10px 40px rgba(0,0,0,0.38)",
                    }}
                  >
                    <div id={`fed-${r.number}`} style={{ scrollMarginTop: "6rem" }} />
                    {/* Header */}
                    <div
                      style={{
                        padding: "1.75rem clamp(1.25rem, 3vw, 2.5rem) 1.4rem",
                        borderBottom: "1px solid rgba(255,255,255,0.06)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "1.25rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <div
                        style={{
                          flexShrink: 0,
                          width: "3.6rem",
                          height: "3.6rem",
                          borderRadius: "0.85rem",
                          background: "linear-gradient(135deg, rgba(239,68,68,0.22), rgba(239,68,68,0.06))",
                          border: "1px solid rgba(239,68,68,0.34)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "var(--font-display)",
                          fontSize: "1.15rem",
                          fontWeight: 800,
                          color: "#FCA5A5",
                        }}
                      >
                        #{r.number}
                      </div>
                      <div style={{ flex: 1, minWidth: "220px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.3rem" }}>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--gold-light)" }}>
                            Federalist No. {r.number} · {r.author}
                          </span>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", padding: "2px 7px", borderRadius: "4px", background: "rgba(239,68,68,0.14)", color: "#FCA5A5", border: "1px solid rgba(239,68,68,0.28)" }}>
                            REFUTED BY EVIDENCE
                          </span>
                        </div>
                        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.32rem", fontWeight: 700, color: "#F0EDE6", lineHeight: 1.3, margin: 0 }}>
                          {r.title}
                        </h3>
                      </div>
                    </div>

                    {/* Structured 5-Stage Evidence Body */}
                    <div style={{ padding: "clamp(1.25rem, 3vw, 2.5rem)", display: "flex", flexDirection: "column", gap: "1.35rem" }}>
                      <div>
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.2em", color: "var(--white-40)", marginBottom: "0.5rem" }}>
                          01 · The 1787 Hypothesis
                        </p>
                        <p style={{ color: "rgba(240,237,230,0.72)", fontSize: "0.95rem", lineHeight: 1.82, margin: 0 }}>
                          {r.originalArgument}
                        </p>
                      </div>

                      <div style={{ padding: "1.2rem 1.4rem", borderRadius: "0.65rem", background: "rgba(255,255,255,0.025)", borderLeft: "3px solid rgba(240,237,230,0.22)" }}>
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--white-40)", marginBottom: "0.45rem" }}>
                          02 · Why It Mattered in 1787
                        </p>
                        <p style={{ color: "rgba(240,237,230,0.64)", fontSize: "0.92rem", lineHeight: 1.78, margin: 0 }}>
                          {r.whyItMattered}
                        </p>
                      </div>

                      {/* Two-column empirical breakdown on desktop, stacked on mobile */}
                      <div className="compare-split-grid" style={{ borderRadius: "0.75rem", overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)" }}>
                        <div style={{ padding: "1.25rem 1.4rem", background: "rgba(239,68,68,0.055)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                          <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "#FCA5A5", marginBottom: "0.5rem" }}>
                            03 · Why It Failed
                          </p>
                          <p style={{ color: "rgba(240,237,230,0.74)", fontSize: "0.9rem", lineHeight: 1.78, margin: 0 }}>
                            {r.whyItFailed}
                          </p>
                        </div>

                        <div style={{ padding: "1.25rem 1.4rem", background: "rgba(245,158,11,0.055)" }}>
                          <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "#FCD34D", marginBottom: "0.5rem" }}>
                            04 · The Modern Reality
                          </p>
                          <p style={{ color: "rgba(240,237,230,0.74)", fontSize: "0.9rem", lineHeight: 1.78, margin: 0 }}>
                            {r.modernReality}
                          </p>
                        </div>
                      </div>

                      <div style={{ padding: "1.35rem 1.5rem", borderRadius: "0.75rem", background: "rgba(46,196,182,0.06)", border: "1px solid rgba(46,196,182,0.2)", borderLeft: "3.5px solid #2EC4B6" }}>
                        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.2em", color: "#2EC4B6", marginBottom: "0.5rem" }}>
                          05 · The Anti-Federalist Response (Vindicated)
                        </p>
                        <p style={{ color: "#F0EDE6", fontSize: "0.94rem", lineHeight: 1.82, margin: 0 }}>
                          {r.antiFederalistResponse}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </MonumentReveal>
              ))}
            </div>
          </TabContentTransition>
        </div>
      </section>
    </>
  );
}

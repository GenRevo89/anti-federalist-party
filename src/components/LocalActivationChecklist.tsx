"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Download, ArrowRight } from "lucide-react";
import { SpotlightCard, MONUMENT_EASE } from "./motion/MotionPrimitives";

export default function LocalActivationChecklist({
  placeName,
  stateName,
  stateDocSlug,
}: {
  placeName: string;
  stateName: string;
  stateDocSlug?: string;
}) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const steps = [
    {
      title: "Download & Read the Party Constitution",
      desc: "Review the twelve-article governing charter and five-phase activation playbook.",
      actionLabel: "Constitution PDF",
      actionHref: "/documents/constitution.pdf",
      external: true,
    },
    {
      title: `Gather 5 Founding Residents in ${placeName}`,
      desc: "Convene five neighbors who affirm Access, Agency, and Accountability.",
      actionLabel: "Activation Guide",
      actionHref: "/documents/activation-guide.pdf",
      external: true,
    },
    {
      title: "Elect Officers & Sign the Chapter Charter",
      desc: "Hold your inaugural local meeting, record minutes, and execute the official charter.",
      actionLabel: "Charter Template",
      actionHref: "/documents/chapter-charter.pdf",
      external: true,
    },
    {
      title: `Review ${stateName} Statutory Filing Rules`,
      desc: "Check exact signature, registration, or convention requirements for state ballot access.",
      actionLabel: stateDocSlug ? `${stateName} Filing Guide` : "All Filing Guides",
      actionHref: stateDocSlug ? `/documents/states/${stateDocSlug}` : "/documents",
      external: false,
    },
  ];

  const doneCount = Object.values(checked).filter(Boolean).length;
  const pct = (doneCount / steps.length) * 100;

  return (
    <SpotlightCard
      accent="teal"
      style={{
        borderRadius: "1rem",
        border: "1px solid rgba(46, 196, 182, 0.22)",
        background: "var(--surface-monolith)",
        backdropFilter: "blur(22px)",
        padding: "clamp(1.35rem, 3vw, 2.25rem)",
        boxShadow: "0 12px 40px rgba(0, 0, 0, 0.36)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
        <div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "#2EC4B6" }}>
            Interactive Playbook
          </span>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 700, color: "#F0EDE6", margin: "0.2rem 0 0" }}>
            Activate Your {placeName} Chapter
          </h3>
        </div>
        <span className="tabular-nums" style={{ fontFamily: "var(--font-mono)", fontSize: "0.76rem", fontWeight: 700, color: doneCount === steps.length ? "#2EC4B6" : "var(--gold-light)" }}>
          {doneCount} / {steps.length} Ready
        </span>
      </div>

      {/* Progress Bar */}
      <div style={{ width: "100%", height: "4px", borderRadius: "999px", background: "rgba(240,237,230,0.08)", overflow: "hidden", marginBottom: "1.35rem" }}>
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: MONUMENT_EASE }}
          style={{ height: "100%", background: "linear-gradient(90deg, #2EC4B6, #C9A94E)" }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
        {steps.map((s, idx) => {
          const isDone = !!checked[idx];
          return (
            <div
              key={s.title}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
                flexWrap: "wrap",
                padding: "0.95rem 1.1rem",
                borderRadius: "10px",
                border: isDone ? "1px solid rgba(46,196,182,0.34)" : "1px solid rgba(255,255,255,0.06)",
                background: isDone ? "rgba(46,196,182,0.08)" : "rgba(255,255,255,0.02)",
                transition: "all 0.22s ease",
              }}
            >
              <button
                type="button"
                onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                style={{
                  flex: "1 1 240px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.8rem",
                  background: "none",
                  border: "none",
                  textAlign: "left",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                {isDone ? (
                  <CheckCircle2 size={18} style={{ color: "#2EC4B6", flexShrink: 0, marginTop: "2px" }} />
                ) : (
                  <Circle size={18} style={{ color: "rgba(240,237,230,0.35)", flexShrink: 0, marginTop: "2px" }} />
                )}
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "0.96rem", fontWeight: 700, color: isDone ? "#2EC4B6" : "#F0EDE6" }}>
                    0{idx + 1}. {s.title}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "rgba(240,237,230,0.56)", marginTop: "2px", lineHeight: 1.5 }}>
                    {s.desc}
                  </div>
                </div>
              </button>

              {s.external ? (
                <a
                  href={s.actionHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.45rem 0.85rem",
                    borderRadius: "7px",
                    background: "rgba(46,196,182,0.1)",
                    border: "1px solid rgba(46,196,182,0.28)",
                    color: "#2EC4B6",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Download size={12} /> {s.actionLabel}
                </a>
              ) : (
                <Link
                  href={s.actionHref}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.45rem 0.85rem",
                    borderRadius: "7px",
                    background: "rgba(201,169,78,0.12)",
                    border: "1px solid rgba(201,169,78,0.32)",
                    color: "var(--gold-light)",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  {s.actionLabel} <ArrowRight size={12} />
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}

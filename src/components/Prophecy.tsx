"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, ShieldAlert } from "lucide-react";
import { PROPHECIES } from "@/lib/constants";
import {
  MonumentReveal,
  SpotlightCard,
  CivicDivider,
  SlidingTabs,
  TabContentTransition,
} from "./motion/MotionPrimitives";

const PROPHECY_META: Record<
  number,
  {
    src: string;
    alt: string;
    year: string;
    founderHref?: string;
    paperHref?: string;
    shortLabel: string;
  }
> = {
  0: {
    src: "/images/judicial-supremacy.png",
    alt: "Judicial supremacy — the unelected court above all",
    year: "1788 · Brutus XI",
    founderHref: "/founders/brutus",
    paperHref: "/library/papers/brutus-11",
    shortLabel: "Judiciary",
  },
  1: {
    src: "/images/military-industrial.png",
    alt: "The imperial presidency and permanent war",
    year: "1788 · Virginia Convention",
    founderHref: "/founders/patrick-henry",
    paperHref: "/refuting-the-federalist-papers",
    shortLabel: "Presidency",
  },
  2: {
    src: "/images/aristocratic-capture.png",
    alt: "Aristocratic capture of Congress by the wealthy elite",
    year: "1787 · Federal Farmer",
    founderHref: "/founders/federal-farmer",
    paperHref: "/library/papers/federal-farmer-1",
    shortLabel: "Oligarchy",
  },
  3: {
    src: "/images/surveillance-state.png",
    alt: "The surveillance state realized",
    year: "1787 · Objections",
    founderHref: "/founders/george-mason",
    paperHref: "/refuting-the-federalist-papers",
    shortLabel: "Surveillance",
  },
  4: {
    src: "/images/global-military.png",
    alt: "Standing armies spanning the globe",
    year: "1787–88 · Collective",
    founderHref: "/founders",
    paperHref: "/library/papers",
    shortLabel: "Standing Armies",
  },
};

export default function Prophecy() {
  const [filter, setFilter] = useState("all");

  const visibleIndices =
    filter === "all" ? PROPHECIES.map((_, idx) => idx) : [Number(filter)];

  const tabOptions = [
    { id: "all", label: "All 5 Prophecies", accent: "#C9A94E" },
    ...PROPHECIES.map((p, i) => ({
      id: String(i),
      label: `${p.who.replace("The Anti-Federalists", "Armies")} · ${PROPHECY_META[i].shortLabel}`,
      accent: "#EF4444",
    })),
  ];

  return (
    <section className="section prophecy" id="prophecy">
      <div className="section-inner">
        <MonumentReveal>
          <p className="section-label">01 · What They Foresaw</p>
          <h2 className="section-title">The Prophecy of the Founders</h2>
          <p className="section-subtitle">
            Over two centuries ago, the Anti-Federalists warned precisely what
            would happen if power was consolidated in a distant central
            government. They were dismissed as alarmists. History proved them
            prophets.
          </p>
          <CivicDivider accent="crimson" />
        </MonumentReveal>

        {/* Cinematic Wide-Cropped Historical Frame (replaces towering 1:1 block) */}
        <MonumentReveal delay={0.1}>
          <div
            style={{
              position: "relative",
              borderRadius: "16px",
              overflow: "hidden",
              border: "1px solid rgba(201, 169, 78, 0.22)",
              marginBottom: "2.25rem",
              boxShadow: "0 18px 60px rgba(0, 0, 0, 0.55)",
            }}
          >
            <div style={{ position: "relative", width: "100%", height: "clamp(230px, 32vw, 400px)" }}>
              <Image
                src="/images/founding-debate.png"
                alt="The Constitutional Convention of 1787"
                fill
                sizes="(max-width: 1280px) 100vw, 1280px"
                style={{ objectFit: "cover", objectPosition: "center 28%" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(8,8,15,0.15) 0%, rgba(8,8,15,0.25) 45%, rgba(8,8,15,0.92) 100%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "1.25rem 1.75rem",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <p
                  style={{
                    fontSize: "0.84rem",
                    color: "rgba(240, 237, 230, 0.78)",
                    fontStyle: "italic",
                    margin: 0,
                  }}
                >
                  The Constitutional Convention, 1787 — where the Anti-Federalists fought for the people&apos;s liberty
                </p>
                <Link
                  href="/refuting-the-federalist-papers"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--gold-light)",
                  }}
                >
                  <ShieldAlert size={14} />
                  Read All 11 Federalist Refutations →
                </Link>
              </div>
            </div>
          </div>
        </MonumentReveal>

        {/* Interactive Focus Filter */}
        <MonumentReveal delay={0.14}>
          <div style={{ marginBottom: "1.75rem", overflowX: "auto", paddingBottom: "4px" }}>
            <SlidingTabs
              options={tabOptions}
              activeId={filter}
              onChange={setFilter}
              layoutGroup="prophecy-filter"
            />
          </div>
        </MonumentReveal>

        {/* Evidence Comparator Cards */}
        <TabContentTransition activeKey={filter}>
          <div className="prophecy-grid" style={{ marginTop: 0 }}>
            {visibleIndices.map((i, order) => {
              const p = PROPHECIES[i];
              const meta = PROPHECY_META[i];
              return (
                <MonumentReveal key={p.who} delay={order * 0.06} className="h-full">
                  <SpotlightCard
                    accent="gold"
                    className="prophecy-card prophecy-card-enhanced h-full"
                    style={{
                      background: "var(--surface-panel)",
                      border: "1px solid var(--border-hairline)",
                      backdropFilter: "blur(22px)",
                      padding: "1.75rem",
                      borderRadius: "16px",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
                        gap: "1.5rem",
                        alignItems: "stretch",
                      }}
                    >
                      {/* Visual & Attribution Column */}
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                        <div
                          style={{
                            position: "relative",
                            width: "100%",
                            height: "156px",
                            borderRadius: "10px",
                            overflow: "hidden",
                            border: "1px solid rgba(240,237,230,0.08)",
                          }}
                        >
                          <Image
                            src={meta.src}
                            alt={meta.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 320px"
                            style={{ objectFit: "cover" }}
                          />
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              background: "linear-gradient(180deg, transparent 40%, rgba(8,8,15,0.85) 100%)",
                            }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              bottom: "0.6rem",
                              left: "0.7rem",
                              fontFamily: "var(--font-mono)",
                              fontSize: "0.62rem",
                              letterSpacing: "0.12em",
                              textTransform: "uppercase",
                              color: "var(--gold-light)",
                            }}
                          >
                            {meta.year}
                          </span>
                        </div>
                        <div className="prophecy-who">
                          {p.who}
                          <small>{p.real}</small>
                        </div>
                        <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", marginTop: "auto" }}>
                          {meta.founderHref && (
                            <Link
                              href={meta.founderHref}
                              style={{
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                color: "var(--gold-light)",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.3rem",
                              }}
                            >
                              Founder Dossier <ArrowRight size={12} />
                            </Link>
                          )}
                          {meta.paperHref && (
                            <Link
                              href={meta.paperHref}
                              style={{
                                fontSize: "0.72rem",
                                fontWeight: 600,
                                color: "var(--teal-bright)",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "0.3rem",
                              }}
                            >
                              <BookOpen size={12} /> Primary Source
                            </Link>
                          )}
                        </div>
                      </div>

                      {/* 1787 Warning */}
                      <div
                        style={{
                          padding: "1.25rem 1.35rem",
                          borderRadius: "12px",
                          background: "rgba(239, 68, 68, 0.04)",
                          border: "1px solid rgba(239, 68, 68, 0.14)",
                          borderLeft: "3px solid rgba(239, 68, 68, 0.7)",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div
                          className="prophecy-col-label"
                          style={{ color: "#FCA5A5", marginBottom: "0.65rem" }}
                        >
                          1787 · They Warned
                        </div>
                        <p className="prophecy-warned" style={{ color: "rgba(240,237,230,0.74)", margin: 0 }}>
                          {p.warned}
                        </p>
                      </div>

                      {/* 2026 Reality */}
                      <div
                        style={{
                          padding: "1.25rem 1.35rem",
                          borderRadius: "12px",
                          background: "rgba(46, 196, 182, 0.05)",
                          border: "1px solid rgba(46, 196, 182, 0.18)",
                          borderLeft: "3px solid var(--teal-bright)",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div
                          className="prophecy-col-label real"
                          style={{ marginBottom: "0.65rem" }}
                        >
                          2026 · What Happened
                        </div>
                        <p className="prophecy-reality" style={{ margin: 0 }}>
                          {p.reality}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                </MonumentReveal>
              );
            })}
          </div>
        </TabContentTransition>
      </div>
    </section>
  );
}

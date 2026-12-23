"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ShieldAlert,
  Scale,
  Users,
  FileText,
  Sparkles,
  Building2,
} from "lucide-react";
import { MonumentReveal, SpotlightCard, CivicDivider } from "./motion/MotionPrimitives";

const SECONDARY_PORTALS = [
  {
    href: "/transparency/government",
    tag: "473 AGENCIES · 1789–2026",
    title: "3D Federal Expansion Matrix",
    desc: "Time-travel 237 years of budgets, civilian headcount, and GAO audit disclaimers in interactive 3D.",
    icon: Sparkles,
    accent: "teal" as const,
    color: "#2EC4B6",
  },
  {
    href: "/refuting-the-federalist-papers",
    tag: "11 STRUCTURED ESSAYS",
    title: "Refuting the Federalist Papers",
    desc: "Testing Hamilton and Madison's 1787 hypotheses against 235 years of empirical reality.",
    icon: ShieldAlert,
    accent: "crimson" as const,
    color: "#EF4444",
  },
  {
    href: "/compare/parties",
    tag: "11 PARTIES · 16 POLITICIANS",
    title: "Comparative Record",
    desc: "Issue-by-issue side-by-side audits against Democrats, Republicans, Libertarians, Greens & more.",
    icon: Scale,
    accent: "gold" as const,
    color: "#C9A94E",
  },
  {
    href: "/founders",
    tag: "13 FOUNDING DOSSIERS",
    title: "The Founders",
    desc: "Patrick Henry, George Mason, Brutus, Federal Farmer, and the architects of the Bill of Rights.",
    icon: Users,
    accent: "gold" as const,
    color: "#E8D48B",
  },
  {
    href: "/documents",
    tag: "11 PDFS · 52 STATE GUIDES",
    title: "Activation & Ballot Access Kit",
    desc: "Download the Constitution, Chapter Charter, Bylaws, and exact statutory rules for your state.",
    icon: FileText,
    accent: "violet" as const,
    color: "#A78BFA",
  },
  {
    href: "/cities",
    tag: "29,880 MUNICIPALITIES",
    title: "Municipal Directory Search",
    desc: "Instant lookup for every city and town in the United States to launch or join a local chapter.",
    icon: Building2,
    accent: "teal" as const,
    color: "#2EC4B6",
  },
];

export default function Directories() {
  return (
    <section className="section" id="directories">
      <div className="section-inner">
        <MonumentReveal>
          <p className="section-label">07 · Complete Civic Ecosystem</p>
          <h2 className="section-title">The Network &amp; Archive</h2>
          <p className="section-subtitle">
            Every primary document, comparative audit, interactive federal ledger, and state
            organizing kit — built in the open for every citizen.
          </p>
          <CivicDivider accent="teal" />
        </MonumentReveal>

        {/* Primary Visual Hero Portals */}
        <div className="grid md:grid-cols-2 gap-8 mt-10">
          <MonumentReveal delay={0.08} className="h-full">
            <Link href="/library/papers" className="block h-full" style={{ textDecoration: "none" }}>
              <SpotlightCard
                accent="gold"
                className="h-full flex flex-col rounded-2xl overflow-hidden border border-[#C9A94E]/25 shadow-2xl transition-all duration-300 hover:border-[#C9A94E]/55 hover:-translate-y-1.5 group"
                style={{ background: "var(--surface-panel)", backdropFilter: "blur(22px)" }}
              >
                <div className="w-full h-56 relative overflow-hidden">
                  <Image
                    src="/images/historical_archive.png"
                    alt="Historical Archive"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A12] via-[#0A0A12]/40 to-transparent" />
                  <span
                    style={{
                      position: "absolute",
                      top: "1rem",
                      left: "1.25rem",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.66rem",
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: "var(--gold-light)",
                      background: "rgba(8,8,15,0.84)",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      border: "1px solid rgba(201,169,78,0.3)",
                    }}
                  >
                    85 PRIMARY TEXTS · 1787–88
                  </span>
                </div>
                <div style={{ padding: "2.25rem 2rem" }} className="flex flex-col items-center text-center flex-grow">
                  <h3 style={{ textWrap: "balance" }} className="text-3xl font-[family-name:var(--font-display)] font-bold text-[#F0EDE6] mb-3">
                    The Historical Archive
                  </h3>
                  <p style={{ textWrap: "balance" }} className="text-[#F0EDE6]/70 mb-6 flex-grow text-[0.98rem] leading-relaxed max-w-md">
                    Read the original Anti-Federalist Papers and speeches. We have compiled the foundational texts that warned of consolidated power into a massive, searchable database.
                  </p>
                  <div className="mt-auto text-[#E8D48B] font-bold tracking-widest uppercase text-xs inline-flex items-center gap-2 group-hover:text-white transition-colors">
                    Explore the Archive <ArrowRight size={14} />
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </MonumentReveal>

          <MonumentReveal delay={0.14} className="h-full">
            <Link href="/chapters" className="block h-full" style={{ textDecoration: "none" }}>
              <SpotlightCard
                accent="teal"
                className="h-full flex flex-col rounded-2xl overflow-hidden border border-[#2EC4B6]/25 shadow-2xl transition-all duration-300 hover:border-[#2EC4B6]/55 hover:-translate-y-1.5 group"
                style={{ background: "var(--surface-panel)", backdropFilter: "blur(22px)" }}
              >
                <div className="w-full h-56 relative overflow-hidden">
                  <Image
                    src="/images/local_chapters.png"
                    alt="Local Chapters Network"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A12] via-[#0A0A12]/40 to-transparent" />
                  <span
                    style={{
                      position: "absolute",
                      top: "1rem",
                      left: "1.25rem",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.66rem",
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: "var(--teal-bright)",
                      background: "rgba(8,8,15,0.84)",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      border: "1px solid rgba(46,196,182,0.3)",
                    }}
                  >
                    52 JURISDICTIONS · 3,216 COUNTIES
                  </span>
                </div>
                <div style={{ padding: "2.25rem 2rem" }} className="flex flex-col items-center text-center flex-grow">
                  <h3 style={{ textWrap: "balance" }} className="text-3xl font-[family-name:var(--font-display)] font-bold text-[#F0EDE6] mb-3">
                    Local Chapters Directory
                  </h3>
                  <p style={{ textWrap: "balance" }} className="text-[#F0EDE6]/70 mb-6 flex-grow text-[0.98rem] leading-relaxed max-w-md">
                    The movement is growing from the ground up. Find your local chapter, connect with the vanguard in your county, and take direct civic action.
                  </p>
                  <div className="mt-auto text-[#2EC4B6] font-bold tracking-widest uppercase text-xs inline-flex items-center gap-2 group-hover:text-white transition-colors">
                    Find Your Chapter <ArrowRight size={14} />
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          </MonumentReveal>
        </div>

        {/* 6-Portal Complete Civic Ecosystem Grid */}
        <div className="cards-grid-auto" style={{ marginTop: "2rem" }}>
          {SECONDARY_PORTALS.map((portal, i) => {
            const Icon = portal.icon;
            return (
              <MonumentReveal key={portal.href} delay={i * 0.05} className="h-full">
                <Link href={portal.href} className="block h-full" style={{ textDecoration: "none" }}>
                  <SpotlightCard
                    accent={portal.accent}
                    className="h-full flex flex-col"
                    style={{
                      padding: "1.5rem 1.65rem",
                      borderRadius: "14px",
                      border: "1px solid var(--border-hairline)",
                      background: "var(--surface-panel)",
                      backdropFilter: "blur(20px)",
                      transition: "all 0.28s ease",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.9rem" }}>
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "9px",
                          background: `${portal.color}16`,
                          border: `1px solid ${portal.color}36`,
                          color: portal.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon size={17} />
                      </div>
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.6rem",
                          letterSpacing: "0.12em",
                          color: portal.color,
                        }}
                      >
                        {portal.tag}
                      </span>
                    </div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.15rem", fontWeight: 700, color: "#F0EDE6", marginBottom: "0.45rem" }}>
                      {portal.title}
                    </h3>
                    <p style={{ fontSize: "0.84rem", color: "var(--white-60)", lineHeight: 1.6, flexGrow: 1, marginBottom: "1rem" }}>
                      {portal.desc}
                    </p>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: portal.color,
                      }}
                    >
                      Open Portal <ArrowRight size={13} />
                    </div>
                  </SpotlightCard>
                </Link>
              </MonumentReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

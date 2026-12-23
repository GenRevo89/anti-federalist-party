"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import {
  MonumentReveal,
  SpotlightCard,
  ReadingProgressRail,
  CivicDivider,
} from "@/components/motion/MotionPrimitives";
import {
  ShieldAlert,
  Network,
  Landmark,
  BookOpen,
  Sword,
  Coins,
  Cpu,
  Clock,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";
import { useEffect, useState } from "react";

const ACTS = [
  { id: "act-1", numeral: "I", title: "The Prophecy Fulfilled" },
  { id: "act-2", numeral: "II", title: "The Doctrine of Decentralization" },
  { id: "act-3", numeral: "III", title: "The Sovereign Citizen" },
  { id: "act-4", numeral: "IV", title: "The Return of the Republic" },
];

export default function Manifesto() {
  const [activeSection, setActiveSection] = useState("act-1");
  const [copiedQuote, setCopiedQuote] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );

    document.querySelectorAll(".manifesto-section").forEach((section) => {
      observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  const copyBrutusQuote = () => {
    navigator.clipboard?.writeText(
      '"It is a truth confirmed by the unerring experience of ages, that every man, and every body of men, invested with power, are ever disposed to increase it, and to acquire a superiority over every thing that stands in their way." — Brutus, 1787'
    );
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 1800);
  };

  return (
    <SceneWrapper theme="main">
      <ReadingProgressRail color="gold" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section className="manifesto-hero">
          <MonumentReveal>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap", justifyContent: "center" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", letterSpacing: "0.24em", textTransform: "uppercase", color: "var(--gold-light)" }}>
                Foundational Doctrine · 4 Acts
              </span>
              <span style={{ color: "var(--white-20)" }}>•</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: "var(--teal-bright)" }}>
                <Clock size={12} /> 6 min read
              </span>
            </div>
            <h1 className="manifesto-title">The Manifesto</h1>
            <CivicDivider align="center" accent="gold" />
            <p className="manifesto-subtitle">
              In 1787, they warned us. Today, their warnings are our reality. We are the inheritors of the Anti-Federalist tradition, standing against the consolidation of power, the erasure of the individual, and the tyranny of the administrative state.
            </p>
          </MonumentReveal>
        </section>

        {/* Mobile Act Quick-Jump Bar */}
        <div
          className="lg:hidden"
          style={{
            position: "sticky",
            top: "var(--nav-height)",
            zIndex: 40,
            background: "rgba(8, 8, 15, 0.9)",
            backdropFilter: "blur(18px)",
            borderTop: "1px solid rgba(240,237,230,0.07)",
            borderBottom: "1px solid rgba(240,237,230,0.07)",
            padding: "0.65rem 1rem",
            marginBottom: "2rem",
            overflowX: "auto",
          }}
        >
          <div style={{ display: "flex", gap: "0.5rem", minWidth: "max-content" }}>
            {ACTS.map((act) => {
              const active = activeSection === act.id;
              return (
                <a
                  key={act.id}
                  href={`#${act.id}`}
                  style={{
                    padding: "0.4rem 0.85rem",
                    borderRadius: "999px",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    background: active ? "rgba(201,169,78,0.18)" : "rgba(240,237,230,0.04)",
                    border: active ? "1px solid rgba(201,169,78,0.45)" : "1px solid rgba(240,237,230,0.08)",
                    color: active ? "var(--gold-light)" : "var(--white-60)",
                    textDecoration: "none",
                  }}
                >
                  Act {act.numeral}
                </a>
              );
            })}
          </div>
        </div>

        <div className="manifesto-layout">
          {/* TABLE OF CONTENTS */}
          <aside className="manifesto-toc">
            <h3 className="manifesto-toc-title">Contents</h3>
            <ul className="manifesto-toc-list">
              {ACTS.map((act) => (
                <li key={act.id}>
                  <a
                    href={`#${act.id}`}
                    className={`manifesto-toc-link ${activeSection === act.id ? "active" : ""}`}
                  >
                    {act.numeral}. {act.title}
                  </a>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid rgba(240,237,230,0.08)", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <Link href="/documents/constitution.pdf" target="_blank" style={{ fontSize: "0.78rem", color: "var(--teal-bright)", fontWeight: 600 }}>
                Download Party Constitution (PDF) →
              </Link>
              <Link href="/refuting-the-federalist-papers" style={{ fontSize: "0.78rem", color: "var(--gold-light)", fontWeight: 600 }}>
                Refuting the Federalist Papers →
              </Link>
              <Link href="/transparency/government" style={{ fontSize: "0.78rem", color: "var(--white-60)", fontWeight: 600 }}>
                3D Federal Expansion Matrix →
              </Link>
            </div>
          </aside>

          {/* CONTENT BODY */}
          <div className="manifesto-body">
            {/* ACT I */}
            <MonumentReveal>
              <section id="act-1" className="manifesto-section">
                <SpotlightCard accent="gold" className="manifesto-card">
                  <span className="manifesto-act-num">Act I</span>
                  <h2 className="manifesto-act-title">The Prophecy Fulfilled</h2>

                  <p className="manifesto-paragraph manifesto-dropcap">
                    When the Constitution was drafted, a coalition of patriots—the Anti-Federalists—sounded the alarm. They warned that a central government, vested with expansive and vaguely defined powers, would inevitably swallow the states, strip the people of their autonomy, and erect a distant, unaccountable oligarchy. They were dismissed as alarmists and agitators.
                  </p>
                  <p className="manifesto-paragraph">
                    History has vindicated them entirely.
                  </p>
                  <p className="manifesto-paragraph">
                    Look around. The federal apparatus has swollen into an administrative leviathan. Unelected bureaucrats issue edicts with the force of law. Financial cartels and corporate monopolies dictate policy, shielded by the very government instituted to regulate them. The illusion of choice masks a uniparty system where the centralization of authority remains the only bipartisan consensus.
                  </p>

                  <div className="manifesto-quote" style={{ position: "relative" }}>
                    &ldquo;It is a truth confirmed by the unerring experience of ages, that every man, and every body of men, invested with power, are ever disposed to increase it, and to acquire a superiority over every thing that stands in their way.&rdquo;
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
                      <button
                        type="button"
                        onClick={copyBrutusQuote}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          padding: "0.35rem 0.7rem",
                          borderRadius: "6px",
                          background: "rgba(240,237,230,0.06)",
                          border: "1px solid rgba(240,237,230,0.12)",
                          color: copiedQuote ? "#2EC4B6" : "rgba(240,237,230,0.65)",
                          fontSize: "0.7rem",
                          fontFamily: "var(--font-mono)",
                          fontStyle: "normal",
                          cursor: "pointer",
                        }}
                      >
                        {copiedQuote ? <Check size={12} /> : <Copy size={12} />}
                        {copiedQuote ? "Quote Copied" : "Copy Quote"}
                      </button>
                      <div className="manifesto-signature" style={{ marginTop: 0 }}>— Brutus, 1787</div>
                    </div>
                  </div>

                  <p className="manifesto-paragraph">
                    We are not here to rewrite history; we are here to reclaim our future. The modern Anti-Federalist Party is the resurrection of America&apos;s original opposition movement. We do not seek to reform the bureaucratic machine. We seek to dismantle it. The consolidation of the United States into a singular, homogenized empire was the exact nightmare our forebears sought to prevent. It is our duty to reverse it.
                  </p>

                  <div style={{ marginTop: "2rem", paddingTop: "1.25rem", borderTop: "1px solid rgba(240,237,230,0.08)", display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
                    <Link href="/library/papers/brutus-1" style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--gold-light)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                      Read Brutus No. 1 <ArrowRight size={14} />
                    </Link>
                    <Link href="/refuting-the-federalist-papers" style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--teal-bright)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                      See 235 Years of Evidence <ArrowRight size={14} />
                    </Link>
                  </div>
                </SpotlightCard>
              </section>
            </MonumentReveal>

            {/* ACT II */}
            <MonumentReveal>
              <section id="act-2" className="manifesto-section">
                <SpotlightCard accent="teal" className="manifesto-card">
                  <span className="manifesto-act-num">Act II</span>
                  <h2 className="manifesto-act-title">The Doctrine of Decentralization</h2>

                  <div className="manifesto-icon-block">
                    <Network className="manifesto-icon" size={40} />
                    <div>
                      <h3 className="manifesto-block-title">Localism over Globalism</h3>
                      <p className="manifesto-paragraph">
                        Power must reside where it is felt. The centralization of political and economic authority in Washington D.C. has severed the feedback loop between the governed and the governing. We demand the radical devolution of power back to the states, the counties, and the communities. A free republic cannot be administered from afar; it must be managed by the people who live within its borders.
                      </p>
                      <p className="manifesto-paragraph">
                        Globalist frameworks that subordinate local sovereignty to international treaties or multinational corporate interests must be systematically rejected. We will govern ourselves.
                      </p>
                    </div>
                  </div>

                  <div className="manifesto-icon-block" style={{ marginTop: "3rem" }}>
                    <ShieldAlert className="manifesto-icon" size={40} />
                    <div>
                      <h3 className="manifesto-block-title">Nullification of the Administrative State</h3>
                      <p className="manifesto-paragraph">
                        The alphabet agencies—the CDC, FBI, ATF, EPA, and others—operate as a fourth branch of government, bypassing the legislative process entirely. We reject the doctrine of Chevron deference and assert the right of states to nullify unconstitutional federal mandates.
                      </p>
                      <p className="manifesto-paragraph">
                        Rule by &ldquo;experts&rdquo; is not democracy; it is technocracy. The power to legislate belongs solely to the elected representatives of the people. Agencies that operate outside this constitutional boundary must be stripped of their authority, defunded, and dismantled.
                      </p>
                    </div>
                  </div>

                  <div className="manifesto-icon-block" style={{ marginTop: "3rem" }}>
                    <Landmark className="manifesto-icon" size={40} />
                    <div>
                      <h3 className="manifesto-block-title">The Repeal of the 17th Amendment</h3>
                      <p className="manifesto-paragraph">
                        The Senate was designed to represent the sovereign States, serving as a bulwark against federal overreach. The 17th Amendment reduced the Senate to a second House of Representatives, severing the States&apos; direct influence over federal power. We advocate for its repeal, restoring the appointment of Senators to state legislatures and re-establishing the structural balance of the Republic.
                      </p>
                    </div>
                  </div>

                  <div style={{ marginTop: "2rem", paddingTop: "1.25rem", borderTop: "1px solid rgba(240,237,230,0.08)" }}>
                    <Link href="/transparency/government" style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--teal-bright)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                      Inspect all 473 Administrative Agencies in 3D <ArrowRight size={14} />
                    </Link>
                  </div>
                </SpotlightCard>
              </section>
            </MonumentReveal>

            {/* ACT III */}
            <MonumentReveal>
              <section id="act-3" className="manifesto-section">
                <SpotlightCard accent="gold" className="manifesto-card">
                  <span className="manifesto-act-num">Act III</span>
                  <h2 className="manifesto-act-title">The Sovereign Citizen</h2>

                  <p className="manifesto-paragraph manifesto-dropcap">
                    True liberty in the modern age requires sovereignty in both the physical and digital realms. As the federal government colludes with corporate monopolies to build a panopticon of surveillance and control, the defense of the individual becomes our paramount duty.
                  </p>

                  <div className="manifesto-icon-block" style={{ marginTop: "3rem" }}>
                    <Coins className="manifesto-icon" size={40} />
                    <div>
                      <h3 className="manifesto-block-title">Financial Autonomy</h3>
                      <p className="manifesto-paragraph">
                        We stand in absolute opposition to Central Bank Digital Currencies (CBDCs) and social credit systems. The right to transact privately, to hold physical cash, and to utilize decentralized cryptocurrencies is fundamental to preventing digital serfdom.
                      </p>
                      <p className="manifesto-paragraph">
                        We demand an end to the weaponization of the financial system against dissidents and political opponents. Operation Choke Point and its successors are a direct assault on the economic liberty of the American citizen.
                      </p>
                    </div>
                  </div>

                  <div className="manifesto-icon-block" style={{ marginTop: "3rem" }}>
                    <Cpu className="manifesto-icon" size={40} />
                    <div>
                      <h3 className="manifesto-block-title">Digital Privacy &amp; Anti-Surveillance</h3>
                      <p className="manifesto-paragraph">
                        The Fourth Amendment applies to the digital public square. We demand an immediate end to warrantless mass surveillance, the bulk collection of metadata, and the unconstitutional partnerships between intelligence agencies and major tech platforms to suppress domestic speech.
                      </p>
                    </div>
                  </div>

                  <div className="manifesto-icon-block" style={{ marginTop: "3rem" }}>
                    <Sword className="manifesto-icon" size={40} />
                    <div>
                      <h3 className="manifesto-block-title">Absolute Property &amp; Self-Defense</h3>
                      <p className="manifesto-paragraph">
                        The foundation of a free society is the inviolability of private property and the right to self-defense. We reject civil asset forfeiture, exorbitant property taxation that effectively rents your home back to you, and any federal infringement on the Second Amendment. A disarmed populace is not a citizenry; it is a subject class.
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              </section>
            </MonumentReveal>

            {/* ACT IV */}
            <MonumentReveal>
              <section id="act-4" className="manifesto-section">
                <SpotlightCard accent="teal" className="manifesto-card">
                  <span className="manifesto-act-num">Act IV</span>
                  <h2 className="manifesto-act-title">The Return of the Republic</h2>

                  <p className="manifesto-paragraph manifesto-dropcap">
                    Our movement is not confined to theory; it is a blueprint for political reclamation. The federal government will never willingly relinquish the power it has usurped. We must force its retreat.
                  </p>

                  <p className="manifesto-paragraph">
                    We are building a parallel civic infrastructure—county by county, state by state. We are running candidates who swear allegiance not to the party establishments, but to the Constitution as it was originally understood.
                  </p>

                  <div className="manifesto-icon-block" style={{ marginTop: "2.5rem" }}>
                    <BookOpen className="manifesto-icon" size={32} />
                    <div>
                      <h3 className="manifesto-block-title" style={{ fontSize: "1.4rem" }}>
                        Our Non-Negotiable Demands:
                      </h3>
                      <ul className="manifesto-paragraph" style={{ marginLeft: "1.5rem", listStyleType: "disc" }}>
                        <li style={{ marginBottom: "0.75rem" }}>
                          <strong>The Federal Reserve:</strong> A full, unredacted audit and subsequent transition back to sound money principles.
                        </li>
                        <li style={{ marginBottom: "0.75rem" }}>
                          <strong>Term Limits:</strong> Strict, constitutionally mandated term limits for all members of Congress and federal bureaucrats.
                        </li>
                        <li style={{ marginBottom: "0.75rem" }}>
                          <strong>Corporate Separation:</strong> A permanent ban on corporate lobbying, the revolving door between regulatory agencies and industry, and congressional stock trading.
                        </li>
                        <li style={{ marginBottom: "0.75rem" }}>
                          <strong>Local Education:</strong> The abolition of the Federal Department of Education and the return of curriculum control to parents and local districts.
                        </li>
                      </ul>
                    </div>
                  </div>

                  <p className="manifesto-paragraph" style={{ marginTop: "2.5rem" }}>
                    We invite every American who recognizes the danger of a consolidated empire to join our ranks. The Anti-Federalists lost the debate in 1787, but they left us the map. It is time to finish what they started.
                  </p>

                  <div
                    className="text-center"
                    style={{
                      marginTop: "3.5rem",
                      marginBottom: "0.5rem",
                      display: "flex",
                      justifyContent: "center",
                      gap: "1rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <Link href="/#join" className="btn-gold" style={{ padding: "1rem 2.75rem", fontSize: "1.05rem" }}>
                      Join the Vanguard <ArrowRight size={17} />
                    </Link>
                    <Link href="/documents" className="btn-ghost" style={{ padding: "1rem 2rem", fontSize: "0.95rem" }}>
                      Download Activation Packet
                    </Link>
                  </div>
                </SpotlightCard>
              </section>
            </MonumentReveal>
          </div>
        </div>
      </main>
      <Footer />
    </SceneWrapper>
  );
}

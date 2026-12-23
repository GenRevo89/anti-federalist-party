"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import {
  FileText,
  BookOpen,
  Users,
  ClipboardList,
  Scale,
  PiggyBank,
  MapPin,
  Landmark,
  Vote,
  UserCheck,
  Download,
  ExternalLink,
  Search,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import { STATES } from "@/data/state-requirements";
import {
  MonumentReveal,
  SpotlightCard,
  ReadingProgressRail,
  CivicDivider,
  SlidingTabs,
  TabContentTransition,
} from "@/components/motion/MotionPrimitives";

const CORE_DOCUMENTS = [
  { filename: "constitution.pdf", title: "Party Constitution", description: "Twelve-article foundational governing document covering purpose, principles, membership, chapter structure, officers, national organization, meetings, finances, and amendments.", pages: "9", category: "Governance", icon: BookOpen, color: "#2EC4B6" },
  { filename: "chapter-charter.pdf", title: "Chapter Charter", description: "Fill-in template for local chapters to formally activate. Includes founding member signatures, officer election, operating agreements, and affirmation of principles.", pages: "4", category: "Activation", icon: Landmark, color: "#F59E0B" },
  { filename: "activation-guide.pdf", title: "Chapter Activation Guide", description: "Five-phase step-by-step playbook for starting a chapter from zero: member recruitment, organizational meeting, formalization, first 90 days, and ongoing operations.", pages: "7", category: "Activation", icon: MapPin, color: "#F59E0B" },
  { filename: "membership-application.pdf", title: "Membership Application", description: "Individual registration form with personal info, chapter affiliation, principles affirmation, volunteer interest areas, and privacy notice.", pages: "3", category: "Membership", icon: UserCheck, color: "#8B5CF6" },
  { filename: "meeting-minutes.pdf", title: "Meeting Minutes Template", description: "Standardized proceedings record with attendance, treasurer report, old and new business, motions and votes table, action items, and adjournment.", pages: "5", category: "Operations", icon: ClipboardList, color: "#3B82F6" },
  { filename: "resolution-template.pdf", title: "Resolution Template", description: "Formal WHEREAS / RESOLVED structure for chapter policy positions with preamble, resolution items, distribution checklist, vote record, and certification.", pages: "4", category: "Operations", icon: Scale, color: "#3B82F6" },
  { filename: "treasurer-report.pdf", title: "Treasurer's Report", description: "Financial accountability template with income and expense detail tables, category breakdown, year-to-date tracking, and compliance certification.", pages: "4", category: "Finance", icon: PiggyBank, color: "#10B981" },
];

const STATE_DOCUMENTS = [
  { filename: "state-formation-packet.pdf", title: "State Formation Packet", description: "Complete filing documentation for state-level party recognition. Includes statement of organization, principles adoption, financial disclosure, petition and convention certification, and submission checklist.", pages: "7", category: "State Filing", icon: FileText, color: "#EF4444" },
  { filename: "state-committee-bylaws.pdf", title: "State Committee Bylaws", description: "Governing rules for the state coordinating body covering composition, officers, meetings, candidate endorsement, finances, amendments, and dissolution.", pages: "6", category: "State Filing", icon: BookOpen, color: "#EF4444" },
  { filename: "ballot-access-petition.pdf", title: "Ballot Access Petition", description: "Standardized petition template with signature collection table, circulator affidavit, and notarization block. Adaptable to state-specific format requirements.", pages: "4", category: "State Filing", icon: Vote, color: "#EF4444" },
  { filename: "candidate-nomination.pdf", title: "Candidate Nomination Form", description: "Official nomination form for candidates seeking party endorsement. Covers candidate information, principles affirmation, qualifications, and endorsement request.", pages: "4", category: "State Filing", icon: Users, color: "#EF4444" },
];

function DocumentCard({ doc, i }: { doc: (typeof CORE_DOCUMENTS)[0]; i: number }) {
  const Icon = doc.icon;
  return (
    <MonumentReveal delay={(i % 6) * 0.05} className="h-full">
      <SpotlightCard
        accent="teal"
        className="h-full flex flex-col"
        style={{
          borderRadius: "1rem",
          border: "1px solid rgba(255,255,255,0.08)",
          background: "var(--surface-monolith)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 8px 34px rgba(0,0,0,0.34)",
        }}
      >
        <div style={{ height: "3px", background: `linear-gradient(90deg, ${doc.color}, ${doc.color}66)` }} />
        <div style={{ padding: "1.75rem 1.75rem 1.4rem", flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", marginBottom: "1rem" }}>
            <div style={{ flexShrink: 0, width: "2.5rem", height: "2.5rem", borderRadius: "0.55rem", background: `${doc.color}18`, border: `1px solid ${doc.color}36`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={18} color={doc.color} strokeWidth={1.6} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.16rem", fontWeight: 700, color: "#F0EDE6", margin: "0 0 0.2rem" }}>
                {doc.title}
              </h3>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", color: "rgba(240,237,230,0.42)" }}>
                {doc.pages} pages &bull; PDF &bull; {doc.category}
              </span>
            </div>
          </div>
          <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.86rem", lineHeight: 1.65, flex: 1, marginBottom: "1.25rem" }}>
            {doc.description}
          </p>
          <div style={{ display: "flex", gap: "0.7rem", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1rem" }}>
            <a
              href={`/documents/${doc.filename}`}
              download
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
                padding: "0.62rem 1rem",
                borderRadius: "0.55rem",
                background: "linear-gradient(135deg, #2EC4B6, #0D7377)",
                color: "#08080F",
                fontSize: "0.72rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                textDecoration: "none",
              }}
            >
              <Download size={13} strokeWidth={2.5} /> Download
            </a>
            <a
              href={`/documents/${doc.filename}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
                padding: "0.62rem 1rem",
                borderRadius: "0.55rem",
                background: "transparent",
                border: "1px solid rgba(46,196,182,0.34)",
                color: "#2EC4B6",
                fontSize: "0.72rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                textDecoration: "none",
              }}
            >
              <ExternalLink size={13} strokeWidth={2.5} /> Preview
            </a>
          </div>
        </div>
      </SpotlightCard>
    </MonumentReveal>
  );
}

const methodLabels: Record<string, { label: string; color: string }> = {
  petition: { label: "Petition", color: "#3B82F6" },
  registration: { label: "Registration", color: "#10B981" },
  convention: { label: "Convention", color: "#F59E0B" },
  hybrid: { label: "Hybrid", color: "#8B5CF6" },
};

export default function DocumentsPage() {
  const [stateQuery, setStateQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [showPdfEmbed, setShowPdfEmbed] = useState(true);

  const methodCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const s of STATES) c[s.method] = (c[s.method] || 0) + 1;
    return c;
  }, []);

  const filteredStates = useMemo(() => {
    const q = stateQuery.trim().toLowerCase();
    return STATES.filter((s) => {
      if (methodFilter !== "all" && s.method !== methodFilter) return false;
      if (q) {
        return (
          s.name.toLowerCase().includes(q) ||
          s.abbreviation.toLowerCase() === q ||
          s.signatureReq.toLowerCase().includes(q) ||
          s.keyStatute.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [stateQuery, methodFilter]);

  return (
    <SceneWrapper theme="chapters">
      <ReadingProgressRail color="teal" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section style={{ paddingTop: "9.5rem", paddingBottom: "4rem", textAlign: "center" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.35em", color: "#2EC4B6", marginBottom: "1.25rem" }}>
                Official Party Documents · 11 PDFs · {STATES.length} Jurisdictions
              </p>
              <h1 style={{ fontSize: "clamp(2.3rem, 5.5vw, 4.2rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.08, marginBottom: "1.25rem" }}>
                Everything You Need to <em style={{ fontStyle: "italic", color: "#2EC4B6" }}>Activate</em>
              </h1>
              <CivicDivider align="center" accent="teal" />
              <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "1.1rem", maxWidth: "44rem", margin: "0 auto", lineHeight: 1.8 }}>
                Download the complete organizational document suite. From the party constitution to state formation packets
                — everything a chapter needs to activate, operate, and file for official recognition.
              </p>
            </MonumentReveal>
          </div>
        </section>

        {/* CORE DOCUMENTS */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #2EC4B6", paddingLeft: "1rem", marginBottom: "2rem" }}>
                Core Chapter Documents ({CORE_DOCUMENTS.length})
              </h2>
            </MonumentReveal>
            <div className="cards-grid-auto">
              {CORE_DOCUMENTS.map((doc, i) => (
                <DocumentCard key={doc.filename} doc={doc} i={i} />
              ))}
            </div>
          </div>
        </section>

        {/* STATE-LEVEL DOCUMENTS */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #EF4444", paddingLeft: "1rem", marginBottom: "0.5rem" }}>
                State-Level Filing Documents ({STATE_DOCUMENTS.length})
              </h2>
              <p style={{ color: "rgba(240,237,230,0.5)", fontSize: "0.88rem", marginBottom: "2rem", maxWidth: "38rem", paddingLeft: "1rem", marginLeft: "3px" }}>
                Templates for establishing the party at the state level. Adapt these to your state&apos;s specific requirements.
              </p>
            </MonumentReveal>
            <div className="cards-grid-auto">
              {STATE_DOCUMENTS.map((doc, i) => (
                <DocumentCard key={doc.filename} doc={doc} i={i} />
              ))}
            </div>
          </div>
        </section>

        {/* HOW TO START */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap-md">
            <MonumentReveal>
              <SpotlightCard
                accent="teal"
                style={{
                  borderRadius: "1rem",
                  border: "1px solid rgba(46,196,182,0.22)",
                  background: "var(--surface-monolith)",
                  backdropFilter: "blur(22px)",
                  padding: "clamp(1.5rem, 3vw, 2.5rem)",
                  boxShadow: "0 10px 42px rgba(0,0,0,0.36)",
                }}
              >
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", fontWeight: 700, color: "#F0EDE6", marginBottom: "1.35rem" }}>
                  How to Start a Chapter in 4 Steps
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "1.5rem" }}>
                  {[
                    { step: "01", title: "Read", desc: "Download and read the Party Constitution and the Activation Guide." },
                    { step: "02", title: "Gather", desc: "Find 5 people in your county who share Anti-Federalist principles." },
                    { step: "03", title: "Charter", desc: "Hold your organizational meeting, elect officers, and sign the Chapter Charter." },
                    { step: "04", title: "Submit", desc: "Email your signed charter to chapters@anti-federalists.com." },
                  ].map((s) => (
                    <div key={s.step}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, color: "#08080F", background: "#2EC4B6", borderRadius: "4px", padding: "3px 8px" }}>
                        {s.step}
                      </span>
                      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.08rem", fontWeight: 700, color: "#F0EDE6", margin: "0.6rem 0 0.3rem" }}>
                        {s.title}
                      </h3>
                      <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.84rem", lineHeight: 1.6, margin: 0 }}>
                        {s.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </MonumentReveal>
          </div>
        </section>

        {/* FILTERABLE STATE REQUIREMENTS DIRECTORY */}
        <section style={{ paddingBottom: "4.5rem" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #F59E0B", paddingLeft: "1rem", marginBottom: "0.5rem" }}>
                State-by-State Filing Requirements ({STATES.length} Jurisdictions)
              </h2>
              <p style={{ color: "rgba(240,237,230,0.5)", fontSize: "0.88rem", marginBottom: "1.5rem", maxWidth: "46rem", paddingLeft: "1rem", marginLeft: "3px" }}>
                Party formation is a state-level process. Filter by recognition pathway or search your state below.
              </p>

              {/* Filter Toolbar */}
              <div
                style={{
                  borderRadius: "14px",
                  border: "1px solid rgba(201,169,78,0.2)",
                  background: "var(--surface-monolith)",
                  backdropFilter: "blur(22px)",
                  padding: "1.1rem 1.25rem",
                  marginBottom: "1.75rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.9rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap" }}>
                  <div style={{ position: "relative", flex: "1 1 260px" }}>
                    <Search size={15} style={{ position: "absolute", left: "0.95rem", top: "50%", transform: "translateY(-50%)", color: "var(--gold)" }} />
                    <input
                      type="text"
                      value={stateQuery}
                      onChange={(e) => setStateQuery(e.target.value)}
                      placeholder="Search state, abbreviation, or statute (e.g. New Mexico, TX, NMSA)..."
                      aria-label="Search state requirements"
                      className="cta-input"
                      style={{ width: "100%", paddingLeft: "2.45rem", paddingRight: "2.2rem" }}
                    />
                    {stateQuery && (
                      <button
                        type="button"
                        onClick={() => setStateQuery("")}
                        aria-label="Clear state search"
                        style={{ position: "absolute", right: "0.7rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--white-40)", cursor: "pointer" }}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <span className="tabular-nums" style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--gold-light)" }}>
                    {filteredStates.length} of {STATES.length} shown
                  </span>
                </div>

                <div style={{ overflowX: "auto", paddingBottom: "2px" }}>
                  <SlidingTabs
                    layoutGroup="doc-state-method"
                    activeId={methodFilter}
                    onChange={setMethodFilter}
                    options={[
                      { id: "all", label: "All Pathways", count: STATES.length, accent: "#C9A94E" },
                      { id: "petition", label: "Petition", count: methodCounts.petition || 0, accent: "#3B82F6" },
                      { id: "registration", label: "Registration", count: methodCounts.registration || 0, accent: "#10B981" },
                      { id: "convention", label: "Convention", count: methodCounts.convention || 0, accent: "#F59E0B" },
                      { id: "hybrid", label: "Hybrid", count: methodCounts.hybrid || 0, accent: "#8B5CF6" },
                    ]}
                  />
                </div>
              </div>
            </MonumentReveal>

            <TabContentTransition activeKey={`${methodFilter}-${stateQuery}`}>
              <div className="cards-grid-compact">
                {filteredStates.map((state, i) => {
                  const m = methodLabels[state.method];
                  return (
                    <MonumentReveal key={state.slug} delay={(i % 8) * 0.03} className="h-full">
                      <Link href={`/documents/states/${state.slug}`} style={{ display: "block", textDecoration: "none", height: "100%" }}>
                        <SpotlightCard
                          accent={state.slug === "new-mexico" ? "gold" : "teal"}
                          className="city-card h-full flex flex-col"
                          style={{
                            borderRadius: "0.85rem",
                            border: state.slug === "new-mexico" ? "1px solid rgba(201,169,78,0.35)" : "1px solid rgba(255,255,255,0.07)",
                            background: "var(--surface-panel)",
                            backdropFilter: "blur(16px)",
                            padding: "1.25rem 1.4rem",
                            minHeight: "8.8rem",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.02rem", fontWeight: 700, color: "#F0EDE6", margin: 0 }}>
                              {state.name}
                            </h3>
                            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: state.slug === "new-mexico" ? "var(--gold-light)" : "rgba(240,237,230,0.32)", fontFamily: "var(--font-mono)" }}>
                              {state.abbreviation}
                            </span>
                          </div>
                          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.55rem" }}>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.56rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: m.color, background: `${m.color}18`, padding: "2px 7px", borderRadius: "4px", border: `1px solid ${m.color}36` }}>
                              {m.label}
                            </span>
                          </div>
                          <p style={{ color: "rgba(240,237,230,0.54)", fontSize: "0.76rem", lineHeight: 1.55, margin: 0, flex: 1, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                            {state.signatureReq}
                          </p>
                        </SpotlightCard>
                      </Link>
                    </MonumentReveal>
                  );
                })}
              </div>
            </TabContentTransition>
          </div>
        </section>

        {/* CONSTITUTION PREVIEW (Mobile-Safe Collapsible Viewer) */}
        <section style={{ paddingBottom: "6rem" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #2EC4B6", paddingLeft: "1rem", margin: 0 }}>
                  Preview: Party Constitution
                </h2>
                <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => setShowPdfEmbed((v) => !v)}
                    className="btn-ghost"
                    style={{ padding: "0.55rem 1rem", fontSize: "0.78rem" }}
                  >
                    {showPdfEmbed ? <EyeOff size={14} /> : <Eye size={14} />}
                    {showPdfEmbed ? "Collapse Viewer" : "Expand Viewer"}
                  </button>
                  <a href="/documents/constitution.pdf" target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ padding: "0.55rem 1rem", fontSize: "0.78rem" }}>
                    <ExternalLink size={14} /> Open Full Tab
                  </a>
                  <a href="/documents/constitution.pdf" download className="btn-primary" style={{ padding: "0.55rem 1rem", fontSize: "0.78rem" }}>
                    <Download size={14} /> Download PDF
                  </a>
                </div>
              </div>

              {showPdfEmbed && (
                <div style={{ borderRadius: "1rem", border: "1px solid rgba(46,196,182,0.2)", overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.4)", background: "rgba(10,10,18,0.85)" }}>
                  <iframe
                    src="/documents/constitution.pdf"
                    style={{ width: "100%", height: "clamp(460px, 75vh, 840px)", border: "none", display: "block" }}
                    title="Party Constitution Preview"
                  />
                </div>
              )}
            </MonumentReveal>
          </div>
        </section>
      </main>
      <Footer />
    </SceneWrapper>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Copy, Check, Sparkles, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import DiamondDiagram from "@/components/DiamondDiagram";
import {
  MonumentReveal,
  SpotlightCard,
  ReadingProgressRail,
  CivicDivider,
  TabContentTransition,
  MONUMENT_EASE,
} from "@/components/motion/MotionPrimitives";

const FACETS = [
  {
    name: "Registry Facet",
    tag: "IDENTITY",
    color: "#2EC4B6",
    description:
      "Every chapter charter, officer election, membership roll change, and organizational action is recorded as an immutable on-chain event. No party official can claim authority they were never granted.",
    events: ["ChapterChartered", "OfficerElected", "OfficerRemoved", "MembershipChanged", "ChapterDissolved", "StateBodyFormed"],
    solidity: `event ChapterChartered(\n  bytes32 indexed charterId,\n  string state,\n  string county,\n  address[] founders,\n  uint256 timestamp\n);`,
  },
  {
    name: "Treasury Facet",
    tag: "FINANCE",
    color: "#10B981",
    description:
      "Every contribution, disbursement, and transfer across every chapter is published in real time. Any citizen can audit the party's complete financial history without requesting permission from anyone.",
    events: ["ContributionReceived", "DisbursementApproved", "TransferExecuted", "QuarterlyReportPublished", "DuesCollected", "RefundIssued"],
    solidity: `event ContributionReceived(\n  bytes32 indexed chapterId,\n  address indexed donor,\n  uint256 amount,\n  string currency,\n  uint256 timestamp\n);`,
  },
  {
    name: "Governance Facet",
    tag: "VOTES",
    color: "#8B5CF6",
    description:
      "Resolutions, endorsements, constitutional amendments, and convention votes are recorded with full delegate attribution. The entire decision history of the party is publicly verifiable.",
    events: ["ResolutionProposed", "VoteCast", "ResolutionRatified", "AmendmentProposed", "ConventionConvened", "QuorumVerified"],
    solidity: `event VoteCast(\n  bytes32 indexed resolutionId,\n  bytes32 indexed chapterId,\n  address indexed delegate,\n  bool support,\n  uint256 weight,\n  uint256 timestamp\n);`,
  },
  {
    name: "Endorsement Facet",
    tag: "CANDIDATES",
    color: "#F59E0B",
    description:
      "Candidate nominations, endorsement votes, PAC refusal affirmations, and principles certifications are recorded on-chain. No candidate can claim party endorsement without a verifiable record.",
    events: ["CandidateNominated", "PACRefusalCertified", "EndorsementVoteRecorded", "EndorsementRevoked", "PrinciplesAffirmed"],
    solidity: `event CandidateNominated(\n  bytes32 indexed nominationId,\n  string candidateName,\n  string office,\n  bytes32 indexed chapterId,\n  uint256 timestamp\n);`,
  },
  {
    name: "Audit Facet",
    tag: "INTEGRITY",
    color: "#EF4444",
    description:
      "Read-only facet providing structured queries against all other facets. Any journalist, researcher, or citizen can reconstruct the complete operational history of the party from genesis block.",
    events: ["AuditQueryExecuted", "ComplianceCheckPassed", "PublicReportGenerated", "AnomalyFlagged"],
    solidity: `function getChapterHistory(\n  bytes32 chapterId\n) external view returns (\n  Event[] memory events\n);`,
  },
];

const LIFECYCLE = [
  { phase: "01", title: "Event Occurs", desc: "A chapter charters, an officer is elected, a contribution is received, or a vote is cast at any level of the party." },
  { phase: "02", title: "Authorized Signer Submits", desc: "The chapter secretary or treasurer submits the event to the Diamond contract via a multisig-authorized transaction." },
  { phase: "03", title: "On-Chain Emission", desc: "The appropriate facet emits a structured event with full metadata — chapter ID, actor address, timestamp, and action details." },
  { phase: "04", title: "Indexed & Queryable", desc: "The event is indexed by public infrastructure (Etherscan, The Graph, Dune Analytics) and becomes permanently queryable by anyone." },
  { phase: "05", title: "Public Dashboard", desc: "The party's transparency dashboard at anti-federalists.com/transparency renders the on-chain data in human-readable format for all citizens." },
];

const PRINCIPLES = [
  { title: "No Private Chains", text: "A private blockchain is just a database with extra steps. If the operator can censor, rewrite, or selectively reveal data, it is not transparent. We use Ethereum mainnet because no one controls it — including us." },
  { title: "No Admin Keys", text: "The contract operates under a governance multisig controlled by elected National Council delegates. No single person holds a unilateral upgrade key. Facet upgrades require supermajority approval, mirroring the constitutional amendment process." },
  { title: "No Selective Disclosure", text: "Every event emitted by every facet is public. We do not choose what to reveal. The contract architecture makes selective disclosure structurally impossible — if a transaction occurs, the event fires." },
  { title: "No Migration Risk", text: "EIP-2535 Diamond Standard allows modular upgrades without state migration. When new reporting requirements emerge, we add a facet. Historical data is never moved, never reformatted, never at risk of loss." },
  { title: "No Custody of Donor Data", text: "Contributions are recorded by amount, chapter, and wallet address. The party does not collect or store personally identifiable donor information on-chain. Donors who wish to be identified may do so voluntarily through their public wallet." },
  { title: "No Expiration", text: "Ethereum mainnet has no retention policy. Data written to the chain in 2026 will be readable in 2126. The party's operational record outlives every officer, every convention, every generation of members." },
];

const COMPARISONS = [
  { entity: "Traditional Parties", method: "Quarterly FEC filings (PDF)", delay: "45-90 days", auditability: "Manual review only", immutability: "Amendable" },
  { entity: "Super PACs", method: "Semi-annual disclosure", delay: "6+ months", auditability: "Opaque by design", immutability: "Redactable" },
  { entity: "501(c)(4) Dark Money", method: "No donor disclosure required", delay: "Never", auditability: "None", immutability: "N/A" },
  { entity: "Anti-Federalist Party", method: "Real-time on-chain events", delay: "~12 seconds (1 block)", auditability: "Fully public, permissionless", immutability: "Permanent & immutable" },
];

const FAQS = [
  { q: "What if the party needs to upgrade the contract?", a: "The Diamond Standard (EIP-2535) was designed specifically for this. Individual facets can be added, replaced, or removed without migrating state. An upgrade to the Treasury Facet does not affect the Registry Facet. All upgrades require supermajority approval from the National Council multisig — no single person can push a change." },
  { q: "Does this expose donor personal information?", a: "No. On-chain records contain wallet addresses, amounts, chapter IDs, and timestamps. The party does not collect or publish personally identifiable information on-chain. Donors who wish to be publicly identified may do so through their wallet's public profile. FEC-required donor disclosures remain handled through traditional compliance channels." },
  { q: "How do you handle gas costs at scale?", a: "We use batch submission patterns — aggregating multiple chapter events into single transactions using calldata encoding. A chapter's monthly activity (dues, minutes, votes) can be batched into a single transaction for a few dollars. The National Council treasury funds gas costs as an operational expense." },
  { q: "What happens if Ethereum undergoes a hard fork?", a: "We follow the canonical chain as determined by the Ethereum Foundation and the validator supermajority. In the unlikely event of a contentious fork, the National Convention would vote on which chain to recognize. Historical data exists on both forks regardless." },
  { q: "Can a hostile actor spam the contract?", a: "All write functions are gated behind role-based access control. Only authorized chapter signers can emit events for their chapter. The multisig structure prevents unauthorized writes. Read access is permissionless and free — anyone can query, no one can write without authorization." },
  { q: "Why not just use a public database?", a: "A database has an administrator. An administrator can alter records, selectively disclose data, or shut the system down. Ethereum mainnet has no administrator. The data we write today will be readable by anyone, forever, without our permission or cooperation. That is the difference between disclosure and transparency." },
];

export default function TransparencyPage() {
  const [activeFacet, setActiveFacet] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);
  const f = FACETS[activeFacet];

  const handleCopySolidity = () => {
    navigator.clipboard?.writeText(f.solidity);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <SceneWrapper theme="transparency">
      <ReadingProgressRail color="violet" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section style={{ paddingTop: "9.5rem", paddingBottom: "4rem", textAlign: "center" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.35em", color: "#A78BFA", marginBottom: "1.25rem" }}>
                Radical Transparency Protocol
              </p>
              <h1 style={{ fontSize: "clamp(2.3rem, 5.5vw, 4.2rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.08, marginBottom: "1.25rem" }}>
                Every Action.<br /><em style={{ fontStyle: "italic", color: "#2EC4B6" }}>On-Chain. Forever.</em>
              </h1>
              <CivicDivider align="center" accent="teal" />
              <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "1.1rem", maxWidth: "44rem", margin: "0 auto", lineHeight: 1.8 }}>
                The Anti-Federalist Party will be the first political organization in American history to publish its
                complete operational record — every contribution, every vote, every endorsement, every officer
                election — on a public, immutable blockchain. Not because we are required to.
                Because transparency that requires trust is not transparency.
              </p>
            </MonumentReveal>
          </div>
        </section>

        {/* GOVERNMENT EXPANSION MATRIX FLAGSHIP PORTAL */}
        <section style={{ paddingBottom: "3.5rem" }}>
          <div className="content-wrap-md">
            <MonumentReveal>
              <SpotlightCard
                accent="gold"
                style={{
                  borderRadius: "1.15rem",
                  border: "1px solid rgba(201, 169, 78, 0.28)",
                  background: "linear-gradient(135deg, rgba(10,11,20,0.88), rgba(13,115,119,0.12))",
                  backdropFilter: "blur(24px)",
                  padding: "2.25rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "1.75rem",
                  boxShadow: "0 14px 44px rgba(0,0,0,0.42)",
                }}
              >
                <div style={{ flex: "1 1 320px" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--gold-light)", display: "inline-flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.5rem" }}>
                    <Sparkles size={13} /> Flagship 3D Visualizer · 1789–2026
                  </span>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.55rem", fontWeight: 800, color: "#F0EDE6", marginBottom: "0.6rem" }}>
                    Mapping the Federal Expansion Matrix
                  </h3>
                  <p style={{ color: "rgba(240,237,230,0.68)", fontSize: "0.9rem", lineHeight: 1.65, margin: 0 }}>
                    We didn&apos;t stop at auditing our own party. Explore our interactive, temporal directory mapping
                    every single cabinet department and bureau since 1789—tracking the historic growth of personnel,
                    expenditures, and systemic audit failures across 473 federal units.
                  </p>
                </div>
                <div style={{ flexShrink: 0 }}>
                  <Link href="/transparency/government" className="btn-gold">
                    Launch 3D Matrix <ArrowRight size={15} />
                  </Link>
                </div>
              </SpotlightCard>
            </MonumentReveal>
          </div>
        </section>

        {/* THE PROBLEM */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap-md">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #EF4444", paddingLeft: "1rem", marginBottom: "1.75rem" }}>
                The Problem with Political Transparency Today
              </h2>
            </MonumentReveal>
            <MonumentReveal delay={0.08}>
              <div style={{ borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.08)", background: "var(--surface-monolith)", backdropFilter: "blur(22px)", overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                        {["Entity", "Disclosure Method", "Time Delay", "Auditability", "Immutability"].map((h) => (
                          <th key={h} style={{ padding: "1rem 1.25rem", textAlign: "left", fontFamily: "var(--font-mono)", fontWeight: 700, color: "rgba(240,237,230,0.45)", fontSize: "0.62rem", textTransform: "uppercase", letterSpacing: "0.14em" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {COMPARISONS.map((c, i) => {
                        const isUs = i === COMPARISONS.length - 1;
                        return (
                          <tr key={c.entity} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", background: isUs ? "rgba(46,196,182,0.08)" : "transparent" }}>
                            <td style={{ padding: "1rem 1.25rem", fontWeight: isUs ? 700 : 500, color: isUs ? "#2EC4B6" : "#F0EDE6" }}>{c.entity}</td>
                            <td style={{ padding: "1rem 1.25rem", color: isUs ? "#F0EDE6" : "rgba(240,237,230,0.58)" }}>{c.method}</td>
                            <td style={{ padding: "1rem 1.25rem", fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: isUs ? "#2EC4B6" : "rgba(240,237,230,0.58)" }}>{c.delay}</td>
                            <td style={{ padding: "1rem 1.25rem", color: isUs ? "#2EC4B6" : "rgba(240,237,230,0.58)" }}>{c.auditability}</td>
                            <td style={{ padding: "1rem 1.25rem", color: isUs ? "#2EC4B6" : "rgba(240,237,230,0.58)" }}>{c.immutability}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              <p style={{ color: "rgba(240,237,230,0.58)", fontSize: "0.9rem", lineHeight: 1.8, marginTop: "1.35rem", maxWidth: "42rem" }}>
                The current system of political disclosure was designed in the 1970s for a paper-based world.
                Quarterly PDF filings, 90-day delays, redactable amendments, and billion-dollar dark money
                channels are not failures of the system — they are the system. We are replacing it entirely.
              </p>
            </MonumentReveal>
          </div>
        </section>

        {/* ARCHITECTURE + INTERACTIVE DIAMOND DIAGRAM */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #8B5CF6", paddingLeft: "1rem", marginBottom: "0.5rem" }}>
                The Diamond Architecture
              </h2>
              <p style={{ color: "rgba(240,237,230,0.5)", fontSize: "0.88rem", marginBottom: "2rem", paddingLeft: "1rem", marginLeft: "3px", maxWidth: "44rem" }}>
                Built on EIP-2535 — a modular smart contract standard where each operational domain is a separate &ldquo;facet&rdquo; plugged into a single diamond proxy on Ethereum mainnet. Click any node in the diagram or list below.
              </p>
            </MonumentReveal>

            <MonumentReveal delay={0.06}>
              <div style={{ maxWidth: "680px", margin: "0 auto 2rem" }}>
                <DiamondDiagram facets={FACETS} activeIndex={activeFacet} onSelect={setActiveFacet} />
              </div>
            </MonumentReveal>

            <div className="facet-explorer-grid" style={{ marginBottom: "2rem" }}>
              <MonumentReveal delay={0.1}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {FACETS.map((fc, i) => {
                    const isSelected = activeFacet === i;
                    return (
                      <button
                        key={fc.name}
                        type="button"
                        onClick={() => setActiveFacet(i)}
                        style={{
                          textAlign: "left",
                          cursor: "pointer",
                          padding: "1rem 1.25rem",
                          borderRadius: "0.65rem",
                          border: isSelected ? `1px solid ${fc.color}44` : "1px solid rgba(255,255,255,0.06)",
                          background: isSelected ? `${fc.color}14` : "rgba(10,10,18,0.55)",
                          borderLeft: isSelected ? `3px solid ${fc.color}` : "3px solid transparent",
                          transition: "all 0.25s ease",
                        }}
                      >
                        <span style={{ fontSize: "0.55rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: isSelected ? fc.color : "rgba(240,237,230,0.35)", display: "block", marginBottom: "0.2rem" }}>
                          {fc.tag}
                        </span>
                        <span style={{ fontFamily: "var(--font-display)", fontSize: "0.96rem", fontWeight: 700, color: isSelected ? "#F0EDE6" : "rgba(240,237,230,0.58)" }}>
                          {fc.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </MonumentReveal>

              <MonumentReveal delay={0.14}>
                <SpotlightCard
                  accent="violet"
                  style={{
                    borderRadius: "0.9rem",
                    border: `1px solid ${f.color}32`,
                    background: "var(--surface-monolith)",
                    backdropFilter: "blur(22px)",
                    padding: "2rem",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <TabContentTransition activeKey={f.name}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                      <span style={{ fontSize: "0.58rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: f.color, background: `${f.color}18`, padding: "4px 9px", borderRadius: "4px", border: `1px solid ${f.color}35` }}>
                        {f.tag}
                      </span>
                      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, color: "#F0EDE6", margin: 0 }}>
                        {f.name}
                      </h3>
                    </div>
                    <p style={{ color: "rgba(240,237,230,0.68)", fontSize: "0.92rem", lineHeight: 1.8, marginBottom: "1.25rem" }}>
                      {f.description}
                    </p>

                    <div style={{ marginBottom: "1.25rem" }}>
                      <p style={{ fontSize: "0.62rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "rgba(240,237,230,0.38)", marginBottom: "0.5rem" }}>
                        Emitted Events
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                        {f.events.map((e) => (
                          <code key={e} style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", color: f.color, background: `${f.color}10`, padding: "4px 8px", borderRadius: "4px", border: `1px solid ${f.color}28` }}>
                            {e}
                          </code>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                        <p style={{ fontSize: "0.62rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "rgba(240,237,230,0.38)", margin: 0 }}>
                          Solidity Interface
                        </p>
                        <button
                          type="button"
                          onClick={handleCopySolidity}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            background: "rgba(240,237,230,0.06)",
                            border: "1px solid rgba(240,237,230,0.12)",
                            borderRadius: "5px",
                            padding: "3px 8px",
                            fontSize: "0.65rem",
                            color: copied ? "#2EC4B6" : "rgba(240,237,230,0.65)",
                            cursor: "pointer",
                          }}
                        >
                          {copied ? <Check size={12} /> : <Copy size={12} />}
                          {copied ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <pre style={{ background: "rgba(0,0,0,0.48)", borderRadius: "0.6rem", padding: "1rem 1.15rem", border: "1px solid rgba(255,255,255,0.06)", overflowX: "auto", margin: 0 }}>
                        <code style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "#F0EDE6", lineHeight: 1.65 }}>
                          {f.solidity}
                        </code>
                      </pre>
                    </div>
                  </TabContentTransition>
                </SpotlightCard>
              </MonumentReveal>
            </div>
          </div>
        </section>

        {/* EVENT LIFECYCLE */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap-md">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #2EC4B6", paddingLeft: "1rem", marginBottom: "2rem" }}>
                Event Lifecycle
              </h2>
            </MonumentReveal>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
              {LIFECYCLE.map((step, i) => (
                <MonumentReveal key={step.phase} delay={i * 0.06}>
                  <SpotlightCard
                    accent="teal"
                    style={{
                      display: "flex",
                      gap: "1.35rem",
                      alignItems: "flex-start",
                      padding: "1.4rem 1.6rem",
                      borderRadius: "0.85rem",
                      border: "1px solid rgba(255,255,255,0.07)",
                      background: "var(--surface-panel)",
                      backdropFilter: "blur(18px)",
                    }}
                  >
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", fontWeight: 700, color: "#08080F", background: "linear-gradient(135deg, #2EC4B6, #0D7377)", padding: "6px 10px", borderRadius: "6px", flexShrink: 0 }}>
                      {step.phase}
                    </span>
                    <div>
                      <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1.04rem", fontWeight: 700, color: "#F0EDE6", margin: "0 0 0.25rem" }}>
                        {step.title}
                      </h4>
                      <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.88rem", lineHeight: 1.7, margin: 0 }}>
                        {step.desc}
                      </p>
                    </div>
                  </SpotlightCard>
                </MonumentReveal>
              ))}
            </div>
          </div>
        </section>

        {/* DESIGN PRINCIPLES */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #F59E0B", paddingLeft: "1rem", marginBottom: "2rem" }}>
                Design Principles
              </h2>
            </MonumentReveal>
            <div className="cards-grid-auto">
              {PRINCIPLES.map((p, i) => (
                <MonumentReveal key={p.title} delay={i * 0.05} className="h-full">
                  <SpotlightCard
                    accent="gold"
                    className="h-full flex flex-col"
                    style={{
                      borderRadius: "0.85rem",
                      border: "1px solid rgba(255,255,255,0.07)",
                      background: "var(--surface-panel)",
                      backdropFilter: "blur(18px)",
                      padding: "1.5rem 1.75rem",
                    }}
                  >
                    <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1.04rem", fontWeight: 700, color: "#F0EDE6", marginBottom: "0.55rem" }}>
                      {p.title}
                    </h4>
                    <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.86rem", lineHeight: 1.72, margin: 0, flex: 1 }}>
                      {p.text}
                    </p>
                  </SpotlightCard>
                </MonumentReveal>
              ))}
            </div>
          </div>
        </section>

        {/* WHY ETHEREUM */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap-md">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #2EC4B6", paddingLeft: "1rem", marginBottom: "1.75rem" }}>
                Why Ethereum Mainnet
              </h2>
              <SpotlightCard
                accent="teal"
                style={{
                  borderRadius: "1rem",
                  border: "1px solid rgba(46,196,182,0.18)",
                  background: "var(--surface-monolith)",
                  backdropFilter: "blur(22px)",
                  padding: "clamp(1.5rem, 3.5vw, 2.5rem)",
                }}
              >
                <p style={{ color: "rgba(240,237,230,0.7)", fontSize: "0.96rem", lineHeight: 1.82, marginBottom: "1.25rem" }}>
                  We evaluated every major blockchain ecosystem. We chose Ethereum mainnet for one reason:{" "}
                  <strong style={{ color: "#F0EDE6" }}>it is the only network where the party cannot be censored, deplatformed, or silenced</strong>.
                </p>
                <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "0.95rem", lineHeight: 1.82, marginBottom: "1.25rem" }}>
                  Solana has had multiple outages. Avalanche subnets can be halted by validators. Private and permissioned chains are controlled by their operators. L2 rollups depend on centralized sequencers. Every alternative introduces a trust assumption that we refuse to accept.
                </p>
                <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "0.95rem", lineHeight: 1.82, marginBottom: "1.25rem" }}>
                  Ethereum mainnet has maintained 100% uptime since the Merge. It is validated by over 900,000 independent validators across 10,000+ nodes in 80+ countries. No government can shut it down. No corporation can censor a transaction. No party official can delete an inconvenient record.
                </p>
                <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "0.95rem", lineHeight: 1.82, margin: 0 }}>
                  Yes, mainnet gas costs are higher than alternatives. We consider this a feature, not a bug. The cost of writing to the most secure public ledger in human history is the cost of genuine transparency. We will optimize with calldata encoding and batch submissions — but we will never compromise on the security of the chain we write to.
                </p>
              </SpotlightCard>
            </MonumentReveal>
          </div>
        </section>

        {/* ANIMATED ACCORDION FAQ */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap-md">
            <MonumentReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #8B5CF6", paddingLeft: "1rem", marginBottom: "1.75rem" }}>
                Frequently Asked Questions
              </h2>
            </MonumentReveal>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {FAQS.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <MonumentReveal key={item.q} delay={i * 0.04}>
                    <div
                      style={{
                        borderRadius: "12px",
                        border: isOpen ? "1px solid rgba(139,92,246,0.34)" : "1px solid rgba(255,255,255,0.07)",
                        background: isOpen ? "rgba(139,92,246,0.07)" : "var(--surface-panel)",
                        backdropFilter: "blur(18px)",
                        overflow: "hidden",
                        transition: "border-color 0.25s ease",
                      }}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : i)}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "1rem",
                          padding: "1.2rem 1.4rem",
                          background: "transparent",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        <span style={{ fontFamily: "var(--font-display)", fontSize: "1.02rem", fontWeight: 700, color: "#F0EDE6" }}>
                          {item.q}
                        </span>
                        <ChevronDown
                          size={18}
                          style={{
                            color: isOpen ? "#A78BFA" : "rgba(240,237,230,0.45)",
                            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.25s ease",
                            flexShrink: 0,
                          }}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: MONUMENT_EASE }}
                            style={{ overflow: "hidden" }}
                          >
                            <p style={{ color: "rgba(240,237,230,0.68)", fontSize: "0.9rem", lineHeight: 1.8, margin: 0, padding: "0 1.4rem 1.35rem" }}>
                              {item.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </MonumentReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* CLOSING */}
        <section style={{ paddingBottom: "6rem" }}>
          <div className="content-wrap" style={{ textAlign: "center" }}>
            <MonumentReveal>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.2rem, 3vw, 1.65rem)", fontWeight: 600, color: "#F0EDE6", maxWidth: "38rem", margin: "0 auto 1rem", lineHeight: 1.5, fontStyle: "italic" }}>
                &ldquo;If you are afraid of your donors being public, you should not be taking their money.&rdquo;
              </p>
              <CivicDivider align="center" accent="teal" />
              <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/transparency/government" className="btn-gold">
                  <Sparkles size={15} /> Federal Expansion Matrix
                </Link>
                <Link href="/documents" className="btn-ghost">
                  Party Documents
                </Link>
                <Link href="/manifesto" className="btn-ghost">
                  Read the Manifesto
                </Link>
              </div>
            </MonumentReveal>
          </div>
        </section>
      </main>
      <Footer />
    </SceneWrapper>
  );
}

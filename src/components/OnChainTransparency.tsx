"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import DiamondDiagram from "./DiamondDiagram";
import {
  MonumentReveal,
  SpotlightCard,
  CivicDivider,
  TabContentTransition,
} from "./motion/MotionPrimitives";

const FACETS = [
  {
    name: "Registry Facet",
    tag: "IDENTITY",
    color: "#2EC4B6",
    description:
      "Every chapter charter, officer election, membership roll change, and organizational action is recorded as an immutable on-chain event. No party official can claim authority they were never granted.",
    events: ["ChapterChartered", "OfficerElected", "OfficerRemoved", "MembershipChanged", "ChapterDissolved"],
  },
  {
    name: "Treasury Facet",
    tag: "FINANCE",
    color: "#10B981",
    description:
      "Every contribution, disbursement, and transfer across every chapter is published in real time. Any citizen can audit the party's complete financial history without requesting permission from anyone.",
    events: ["ContributionReceived", "DisbursementApproved", "TransferExecuted", "QuarterlyReportPublished"],
  },
  {
    name: "Governance Facet",
    tag: "VOTES",
    color: "#8B5CF6",
    description:
      "Resolutions, endorsements, constitutional amendments, and convention votes are recorded with full delegate attribution. The entire decision history of the party is publicly verifiable.",
    events: ["ResolutionProposed", "VoteCast", "ResolutionRatified", "AmendmentProposed", "EndorsementGranted"],
  },
  {
    name: "Endorsement Facet",
    tag: "CANDIDATES",
    color: "#F59E0B",
    description:
      "Candidate nominations, endorsement votes, PAC refusal affirmations, and principles certifications are recorded on-chain. No candidate can claim party endorsement without a verifiable record.",
    events: ["CandidateNominated", "PACRefusalCertified", "EndorsementVoteRecorded", "EndorsementRevoked"],
  },
  {
    name: "Audit Facet",
    tag: "INTEGRITY",
    color: "#EF4444",
    description:
      "Read-only facet providing structured queries against all other facets. Any journalist, researcher, or citizen can reconstruct the complete operational history of the party from genesis.",
    events: ["AuditQueryExecuted", "ComplianceCheckPassed", "PublicReportGenerated"],
  },
];

export default function OnChainTransparency() {
  const [activeFacet, setActiveFacet] = useState(0);
  const current = FACETS[activeFacet];

  return (
    <section className="section" id="transparency" style={{ position: "relative", overflow: "hidden" }}>
      <div className="section-inner">
        <MonumentReveal>
          <p className="section-label" style={{ color: "#A78BFA" }}>
            05 · Radical Transparency Protocol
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
              <h2 className="section-title">Every Action. On-Chain. Forever.</h2>
              <p className="section-subtitle">
                The Anti-Federalist Party will be the first political party in American history to publish its
                complete operational record on a public blockchain. Every contribution, every vote, every
                endorsement, every officer election — recorded immutably on Ethereum mainnet. Not because
                we are required to. Because we believe transparency should not require trust.
              </p>
            </div>
            <Link href="/transparency" className="btn-ghost" style={{ padding: "0.7rem 1.35rem", fontSize: "0.82rem" }}>
              Full Protocol &amp; Solidity Spec <ArrowRight size={14} />
            </Link>
          </div>
          <CivicDivider accent="teal" />
        </MonumentReveal>

        {/* Architecture Overview + Interactive Diamond Proxy Schematic */}
        <MonumentReveal delay={0.08}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
              gap: "1.5rem",
              marginBottom: "2.5rem",
              alignItems: "stretch",
            }}
          >
            <SpotlightCard
              accent="violet"
              style={{
                borderRadius: "1rem",
                border: "1px solid rgba(46,196,182,0.18)",
                background: "var(--surface-monolith)",
                backdropFilter: "blur(24px)",
                padding: "2rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 12px 42px rgba(0,0,0,0.4)",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem" }}>
                  <div
                    style={{
                      width: "3rem",
                      height: "3rem",
                      borderRadius: "0.75rem",
                      background: "linear-gradient(135deg, rgba(46,196,182,0.18), rgba(139,92,246,0.22))",
                      border: "1px solid rgba(46,196,182,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2EC4B6" strokeWidth="1.5">
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                  </div>
                  <div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 700, color: "#F0EDE6", margin: 0 }}>
                      EIP-2535 Diamond Standard
                    </h3>
                    <p style={{ color: "rgba(240,237,230,0.45)", fontSize: "0.74rem", margin: "0.15rem 0 0", fontFamily: "var(--font-mono)" }}>
                      Ethereum Mainnet &bull; Upgradeable &bull; Modular &bull; Permanent
                    </p>
                  </div>
                </div>
                <p style={{ color: "rgba(240,237,230,0.68)", fontSize: "0.94rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
                  The party&apos;s transparency infrastructure is built on the{" "}
                  <strong style={{ color: "#2EC4B6" }}>Diamond Standard (EIP-2535)</strong> —
                  a modular smart contract architecture where each operational domain is implemented as a separate
                  &ldquo;facet&rdquo; that plugs into a single diamond proxy contract. This means the party can upgrade
                  individual modules (adding new transparency requirements, new reporting standards) without
                  redeploying the entire system or losing any historical data. Every event emitted is indexed,
                  queryable, and permanent.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {["Immutable History", "Modular Upgrades", "Public Auditability", "Gas-Optimized", "Zero Admin Keys"].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: "0.6rem",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.12em",
                      color: "#2EC4B6",
                      background: "rgba(46,196,182,0.09)",
                      padding: "5px 10px",
                      borderRadius: "5px",
                      border: "1px solid rgba(46,196,182,0.2)",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </SpotlightCard>

            {/* Live Interactive SVG Diagram */}
            <DiamondDiagram
              facets={FACETS}
              activeIndex={activeFacet}
              onSelect={setActiveFacet}
            />
          </div>
        </MonumentReveal>

        {/* Facet Explorer */}
        <MonumentReveal delay={0.1}>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.3rem",
              fontWeight: 700,
              color: "#F0EDE6",
              borderLeft: "3px solid #8B5CF6",
              paddingLeft: "1rem",
              marginBottom: "1.25rem",
            }}
          >
            Diamond Facets
          </h3>
        </MonumentReveal>

        <div className="facet-explorer-grid" style={{ marginBottom: "2.5rem" }}>
          <MonumentReveal delay={0.12}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {FACETS.map((f, i) => {
                const isSelected = activeFacet === i;
                return (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => setActiveFacet(i)}
                    style={{
                      textAlign: "left",
                      cursor: "pointer",
                      padding: "0.95rem 1.2rem",
                      borderRadius: "0.65rem",
                      border: isSelected ? `1px solid ${f.color}44` : "1px solid rgba(240,237,230,0.06)",
                      background: isSelected ? `${f.color}14` : "rgba(10,10,18,0.55)",
                      borderLeft: isSelected ? `3px solid ${f.color}` : "3px solid transparent",
                      transition: "all 0.24s ease",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.56rem",
                        fontFamily: "var(--font-mono)",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: "0.16em",
                        color: isSelected ? f.color : "rgba(240,237,230,0.35)",
                        display: "block",
                        marginBottom: "0.2rem",
                      }}
                    >
                      {f.tag}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "0.96rem",
                        fontWeight: 700,
                        color: isSelected ? "#F0EDE6" : "rgba(240,237,230,0.58)",
                      }}
                    >
                      {f.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </MonumentReveal>

          <MonumentReveal delay={0.16}>
            <SpotlightCard
              accent="violet"
              style={{
                borderRadius: "0.9rem",
                border: `1px solid ${current.color}30`,
                background: "var(--surface-monolith)",
                backdropFilter: "blur(22px)",
                padding: "2rem",
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <TabContentTransition activeKey={current.name}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                  <span
                    style={{
                      fontSize: "0.6rem",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.15em",
                      color: current.color,
                      background: `${current.color}18`,
                      padding: "4px 9px",
                      borderRadius: "4px",
                      border: `1px solid ${current.color}38`,
                    }}
                  >
                    {current.tag}
                  </span>
                  <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, color: "#F0EDE6", margin: 0 }}>
                    {current.name}
                  </h4>
                </div>
                <p style={{ color: "rgba(240,237,230,0.7)", fontSize: "0.94rem", lineHeight: 1.8, marginBottom: "1.5rem" }}>
                  {current.description}
                </p>
                <div>
                  <p
                    style={{
                      fontSize: "0.62rem",
                      fontFamily: "var(--font-mono)",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.2em",
                      color: "rgba(240,237,230,0.38)",
                      marginBottom: "0.6rem",
                    }}
                  >
                    Emitted On-Chain Events
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                    {current.events.map((e) => (
                      <code
                        key={e}
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.72rem",
                          color: current.color,
                          background: `${current.color}10`,
                          padding: "4px 9px",
                          borderRadius: "4px",
                          border: `1px solid ${current.color}28`,
                        }}
                      >
                        {e}
                      </code>
                    ))}
                  </div>
                </div>
              </TabContentTransition>
            </SpotlightCard>
          </MonumentReveal>
        </div>

        {/* Why Ethereum */}
        <MonumentReveal delay={0.14}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
              gap: "1.25rem",
              marginBottom: "2rem",
            }}
          >
            {[
              {
                title: "Why Ethereum Mainnet",
                text: 'Not a private chain. Not a sidechain. Not a database with "blockchain" branding. Ethereum mainnet is the most battle-tested, censorship-resistant public ledger in existence. No government, corporation, or party official can alter, redact, or delete the record.',
                accent: "#2EC4B6",
              },
              {
                title: "Why the Diamond Standard",
                text: "EIP-2535 allows modular upgrades without losing state. When new transparency requirements emerge — new FEC reporting rules, new audit standards — we add a facet. The historical record is never migrated, never rewritten, never at risk.",
                accent: "#8B5CF6",
              },
              {
                title: "Why Zero Admin Keys",
                text: "The contract will operate under a governance multisig controlled by elected delegates from the National Council. No single person holds an admin key. Upgrades require supermajority approval — mirroring the constitutional amendment process in code.",
                accent: "#C9A94E",
              },
            ].map((card) => (
              <SpotlightCard
                key={card.title}
                accent="teal"
                style={{
                  borderRadius: "0.85rem",
                  border: "1px solid rgba(255,255,255,0.07)",
                  background: "var(--surface-panel)",
                  backdropFilter: "blur(18px)",
                  padding: "1.6rem 1.75rem",
                  borderTop: `2.5px solid ${card.accent}`,
                }}
              >
                <h4 style={{ fontFamily: "var(--font-display)", fontSize: "1.04rem", fontWeight: 700, color: "#F0EDE6", marginBottom: "0.55rem" }}>
                  {card.title}
                </h4>
                <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.86rem", lineHeight: 1.72, margin: 0 }}>
                  {card.text}
                </p>
              </SpotlightCard>
            ))}
          </div>
        </MonumentReveal>

        {/* Bottom Statement */}
        <MonumentReveal delay={0.16}>
          <div style={{ textAlign: "center", padding: "1.5rem 0 0" }}>
            <p
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.25rem",
                fontWeight: 600,
                color: "#F0EDE6",
                maxWidth: "42rem",
                margin: "0 auto",
                lineHeight: 1.6,
                fontStyle: "italic",
              }}
            >
              &ldquo;If you are afraid of your donors being public, you should not be taking their money.&rdquo;
            </p>
            <div style={{ width: "3rem", height: "2px", background: "linear-gradient(90deg, #2EC4B6, #C9A94E)", margin: "1rem auto 0" }} />
          </div>
        </MonumentReveal>
      </div>
    </section>
  );
}

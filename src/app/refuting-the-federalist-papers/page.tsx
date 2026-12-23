import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import RefutationsClient from "@/components/RefutationsClient";
import { ReadingProgressRail, CivicDivider, SpotlightCard } from "@/components/motion/MotionPrimitives";
import { REFUTATIONS } from "@/data/refutations";

export const metadata: Metadata = {
  title: "Refuting the Federalist Papers | 235 Years of Evidence",
  description:
    "A systematic, evidence-based refutation of the Federalist Papers. Hamilton and Madison made brilliant arguments. History proved them wrong. Here is the evidence.",
};

export default function RefutingFederalistPapers() {
  return (
    <SceneWrapper theme="refutations">
      <ReadingProgressRail color="crimson" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section style={{ paddingTop: "9.5rem", paddingBottom: "4rem", textAlign: "center" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.35em", color: "#EF4444", marginBottom: "1.25rem" }}>
                The Case Against · 11 Essays
              </p>
              <h1 style={{ fontSize: "clamp(2.3rem, 5.5vw, 4.2rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.08, marginBottom: "1.25rem" }}>
                Refuting the <em style={{ fontStyle: "italic", color: "#EF4444" }}>Federalist Papers</em>
              </h1>
              <CivicDivider align="center" accent="crimson" />
              <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "1.12rem", maxWidth: "44rem", margin: "0 auto", lineHeight: 1.8 }}>
                Hamilton, Madison, and Jay wrote 85 essays arguing that the Constitution would
                prevent tyranny, protect liberty, and preserve the republic. They were brilliant.
                They were persuasive. And 235 years of evidence have proven them wrong.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* PREAMBLE */}
        <section style={{ paddingBottom: "2.5rem" }}>
          <div className="content-wrap-md">
            <ScrollReveal>
              <SpotlightCard
                accent="crimson"
                style={{
                  borderRadius: "1rem",
                  border: "1px solid rgba(239,68,68,0.22)",
                  background: "rgba(239,68,68,0.05)",
                  backdropFilter: "blur(22px)",
                  padding: "clamp(1.5rem, 3vw, 2.5rem)",
                  boxShadow: "0 8px 40px rgba(0,0,0,0.35)",
                }}
              >
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 700, color: "#F0EDE6", marginBottom: "1.1rem" }}>
                  A Note on Intellectual Honesty
                </h2>
                <p style={{ color: "rgba(240,237,230,0.68)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: "1rem" }}>
                  The Federalist Papers are among the most important political documents ever written.
                  Hamilton and Madison were genuine intellectual giants. Their arguments were not stupid — they were wrong.
                  There is a difference. Stupid arguments do not require refutation. Brilliant arguments that produced
                  catastrophic results require careful, evidence-based dismantling.
                </p>
                <p style={{ color: "rgba(240,237,230,0.68)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: "1rem" }}>
                  We do not refute the Federalist Papers out of disrespect. We refute them because they are still cited —
                  by the Supreme Court, by politicians, by constitutional scholars — as if 235 years of evidence
                  does not exist. The Federalist Papers are treated as sacred text. We treat them as hypotheses.
                  And we test them against the evidence.
                </p>
                <p style={{ color: "rgba(240,237,230,0.55)", fontSize: "0.86rem", lineHeight: 1.8, fontStyle: "italic", margin: 0 }}>
                  For each paper below, we present: the original argument, why it mattered in 1787,
                  why it failed, the modern evidence, and the Anti-Federalist response that history has vindicated.
                </p>
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </section>

        {/* INTERACTIVE FILTERABLE REFUTATIONS */}
        <RefutationsClient refutations={REFUTATIONS} />

        {/* CONCLUSION */}
        <section style={{ paddingBottom: "3rem" }}>
          <div className="content-wrap-md">
            <ScrollReveal>
              <SpotlightCard
                accent="teal"
                style={{
                  borderRadius: "1rem",
                  border: "1px solid rgba(46,196,182,0.22)",
                  background: "rgba(46,196,182,0.05)",
                  backdropFilter: "blur(22px)",
                  padding: "clamp(1.5rem, 3vw, 2.5rem)",
                  boxShadow: "0 10px 44px rgba(0,0,0,0.35)",
                }}
              >
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", fontWeight: 700, color: "#F0EDE6", marginBottom: "1.15rem" }}>
                  The Verdict: 235 Years of Evidence
                </h2>
                <p style={{ color: "rgba(240,237,230,0.7)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: "1rem" }}>
                  The Federalist Papers argued that a large republic with separated powers, an energetic executive,
                  and an independent judiciary would prevent tyranny and protect liberty. The evidence is in.
                  The large republic produced a two-party monopoly. The separated powers collapsed under partisan loyalty.
                  The energetic executive became an elected monarch. The independent judiciary became an unaccountable
                  super-legislature. And the Bill of Rights — which Hamilton called unnecessary — turned out to be the
                  only thing preventing total federal domination.
                </p>
                <p style={{ color: "rgba(240,237,230,0.7)", fontSize: "0.95rem", lineHeight: 1.8, marginBottom: "1rem" }}>
                  The Anti-Federalists were right about every structural prediction they made. Not approximately right.
                  Not directionally right. Precisely, specifically, prophetically right. Brutus predicted judicial
                  supremacy. Cato predicted the imperial presidency. Patrick Henry predicted that the taxation power would
                  be abused. George Mason predicted that the absence of a Bill of Rights would enable tyranny.
                  The Federal Farmer predicted aristocratic capture of Congress. Every prediction came true.
                </p>
                <p style={{ color: "#F0EDE6", fontSize: "0.96rem", lineHeight: 1.8, fontWeight: 600, margin: 0 }}>
                  The Federalist Papers were brilliant arguments for a system that failed.
                  The Anti-Federalist Papers were prophetic warnings about exactly how it would fail.
                  The modern Anti-Federalist Party exists because the warnings were ignored.
                  We are here to finally listen.
                </p>
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </section>

        {/* NAV */}
        <section style={{ paddingBottom: "6rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                <Link href="/library/papers" className="btn-ghost" style={{ padding: "0.65rem 1.25rem", fontSize: "0.85rem" }}>
                  ← Read the Anti-Federalist Papers
                </Link>
                <Link href="/founders" className="btn-primary" style={{ padding: "0.65rem 1.25rem", fontSize: "0.85rem" }}>
                  Meet the Founders →
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>
      <Footer />
    </SceneWrapper>
  );
}

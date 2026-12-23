import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import CompareExplorer from "@/components/CompareExplorer";
import { ReadingProgressRail, CivicDivider } from "@/components/motion/MotionPrimitives";
import { PARTIES } from "@/data/parties";

export const metadata: Metadata = {
  title: "Anti-Federalist vs. Every American Party | Comparative Analysis",
  description:
    "A comprehensive issue-by-issue comparison of the Anti-Federalist Party against the Democrats, Republicans, Libertarians, Greens, and Constitution Party.",
};

export default function PartiesIndex() {
  const items = PARTIES.map((party) => ({
    slug: party.slug,
    name: party.name,
    subtitle: `Est. ${party.founded} · ${party.ideology}`,
    accentColor: party.color,
    tagline: party.tagline,
    issuesCount: party.issues.length,
    issueTopics: party.issues.map((iss) => iss.topic),
    href: `/compare/parties/${party.slug}`,
  }));

  return (
    <SceneWrapper theme="compare">
      <ReadingProgressRail color="teal" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        <section style={{ paddingTop: "9.5rem", paddingBottom: "3rem", textAlign: "center" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.35em", color: "#2EC4B6", marginBottom: "1.25rem" }}>
                Comparative Analysis · {PARTIES.length} Parties
              </p>
              <h1 style={{ fontSize: "clamp(2.4rem, 6vw, 4.4rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.08, marginBottom: "1.25rem" }}>
                Anti-Federalist vs. <em style={{ fontStyle: "italic", color: "#2EC4B6" }}>Every Party</em>
              </h1>
              <CivicDivider align="center" accent="teal" />
              <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "1.12rem", maxWidth: "42rem", margin: "0 auto", lineHeight: 1.75 }}>
                The Anti-Federalist Party is fundamentally different from every political party in America.
                We don&apos;t just disagree on policy — we disagree on the very structure of power.
                Select a party below to see a comprehensive, issue-by-issue breakdown.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <CompareExplorer items={items} mode="parties" />
      </main>
      <Footer />
    </SceneWrapper>
  );
}

import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import CompareExplorer from "@/components/CompareExplorer";
import { ReadingProgressRail, CivicDivider } from "@/components/motion/MotionPrimitives";
import { POLITICIANS } from "@/data/politicians";

export const metadata: Metadata = {
  title: "Anti-Federalist vs. The Establishment | Politician Comparisons",
  description:
    "See exactly where every major American politician stands versus the Anti-Federalist position on the issues that matter most.",
};

export default function PoliticiansIndex() {
  const items = POLITICIANS.map((pol) => ({
    slug: pol.slug,
    name: pol.name,
    subtitle: pol.title,
    badge: pol.party,
    accentColor: pol.partyColor,
    tagline: pol.tagline,
    issuesCount: pol.issues.length,
    issueTopics: pol.issues.map((iss) => iss.topic),
    href: `/compare/politicians/${pol.slug}`,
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
                The Establishment Record · {POLITICIANS.length} Figures
              </p>
              <h1 style={{ fontSize: "clamp(2.4rem, 6vw, 4.4rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.08, marginBottom: "1.25rem" }}>
                Anti-Federalist vs. <em style={{ fontStyle: "italic", color: "#2EC4B6" }}>The Establishment</em>
              </h1>
              <CivicDivider align="center" accent="teal" />
              <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "1.12rem", maxWidth: "42rem", margin: "0 auto", lineHeight: 1.75 }}>
                Every major politician in America has consolidated power, expanded government,
                and served corporate interests. Select any politician below to see a comprehensive
                breakdown of their record versus the Anti-Federalist position.
              </p>
            </ScrollReveal>
          </div>
        </section>

        <CompareExplorer items={items} mode="politicians" />
      </main>
      <Footer />
    </SceneWrapper>
  );
}

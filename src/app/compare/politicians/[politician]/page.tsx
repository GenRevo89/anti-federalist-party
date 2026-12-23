import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import { ReadingProgressRail, SpotlightCard } from "@/components/motion/MotionPrimitives";
import { POLITICIANS } from "@/data/politicians";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return POLITICIANS.map((p) => ({ politician: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ politician: string }> }): Promise<Metadata> {
  const { politician: slug } = await params;
  const pol = POLITICIANS.find((p) => p.slug === slug);
  if (!pol) return { title: "Not Found" };
  return {
    title: `Anti-Federalist vs. ${pol.name} | The Establishment Record`,
    description: `A comprehensive comparison between the Anti-Federalist Party and ${pol.name} (${pol.party}) on ${pol.issues.length} critical issues.`,
  };
}

export default async function PoliticianPage({ params }: { params: Promise<{ politician: string }> }) {
  const { politician: slug } = await params;
  const pol = POLITICIANS.find((p) => p.slug === slug);
  if (!pol) notFound();

  return (
    <SceneWrapper theme="compare">
      <ReadingProgressRail color="teal" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section style={{ paddingTop: "9.5rem", paddingBottom: "3rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <div style={{ marginBottom: "1.75rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem" }}>
                <Link href="/" style={{ color: "rgba(240,237,230,0.45)", textDecoration: "none" }}>Home</Link>
                <span style={{ color: "rgba(240,237,230,0.2)" }}>›</span>
                <Link href="/compare/politicians" style={{ color: "rgba(240,237,230,0.45)", textDecoration: "none" }}>Politicians</Link>
                <span style={{ color: "rgba(240,237,230,0.2)" }}>›</span>
                <span style={{ color: "#2EC4B6" }}>{pol.name}</span>
              </div>

              {/* Quick Politician Switcher */}
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                {POLITICIANS.map((p) => {
                  const active = p.slug === pol.slug;
                  return (
                    <Link
                      key={p.slug}
                      href={`/compare/politicians/${p.slug}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        padding: "0.32rem 0.72rem",
                        borderRadius: "999px",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        textDecoration: "none",
                        background: active ? `${p.partyColor}24` : "rgba(240,237,230,0.04)",
                        border: active ? `1px solid ${p.partyColor}77` : "1px solid rgba(240,237,230,0.08)",
                        color: active ? "#F0EDE6" : "rgba(240,237,230,0.55)",
                      }}
                    >
                      <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: p.partyColor }} />
                      {p.name}
                    </Link>
                  );
                })}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", background: "rgba(255,255,255,0.05)", borderRadius: "999px", padding: "0.35rem 0.85rem", border: `1px solid ${pol.partyColor}44` }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: pol.partyColor }} />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "rgba(240,237,230,0.78)" }}>
                    {pol.party}
                  </span>
                </div>
              </div>

              <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.6rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: "0.5rem" }}>
                Anti-Federalist vs. <span style={{ color: pol.partyColor }}>{pol.name}</span>
              </h1>
              <p style={{ fontSize: "0.88rem", color: "rgba(240,237,230,0.48)", marginBottom: "1.4rem" }}>
                {pol.title}
              </p>
              <div style={{ width: "3.5rem", height: "2px", background: `linear-gradient(90deg, ${pol.partyColor}, #2EC4B6)`, marginBottom: "1.5rem" }} />
              <p style={{ color: "rgba(240,237,230,0.68)", fontSize: "1.08rem", maxWidth: "48rem", lineHeight: 1.8 }}>
                {pol.description}
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* ISSUE BREAKDOWN (Responsive .compare-split-grid) */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #2EC4B6", paddingLeft: "1rem", marginBottom: "2rem" }}>
                The Record
              </h2>
            </ScrollReveal>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {pol.issues.map((issue, i) => (
                <ScrollReveal key={issue.topic} delay={Math.min(i * 0.05, 0.25)}>
                  <SpotlightCard
                    accent="teal"
                    style={{
                      borderRadius: "1rem",
                      border: "1px solid rgba(255,255,255,0.08)",
                      background: "var(--surface-monolith)",
                      backdropFilter: "blur(22px)",
                      overflow: "hidden",
                      boxShadow: "0 8px 36px rgba(0,0,0,0.35)",
                    }}
                  >
                    <div style={{ padding: "1.35rem 1.75rem", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, color: "#08080F", background: "#2EC4B6", borderRadius: "4px", padding: "3px 8px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.22rem", fontWeight: 700, color: "#F0EDE6", margin: 0 }}>
                        {issue.topic}
                      </h3>
                    </div>

                    <div className="compare-split-grid">
                      <div className="compare-split-left">
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" }}>
                          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: pol.partyColor, flexShrink: 0 }} />
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "rgba(240,237,230,0.45)" }}>
                            {pol.name}&apos;s Record
                          </span>
                        </div>
                        <p style={{ color: "rgba(240,237,230,0.64)", fontSize: "0.92rem", lineHeight: 1.75, margin: 0 }}>
                          {issue.them}
                        </p>
                      </div>

                      <div className="compare-split-right">
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" }}>
                          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#2EC4B6", flexShrink: 0 }} />
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "#2EC4B6" }}>
                            Anti-Federalist Position
                          </span>
                        </div>
                        <p style={{ color: "#F0EDE6", fontSize: "0.92rem", lineHeight: 1.75, margin: 0, fontWeight: 500 }}>
                          {issue.us}
                        </p>
                      </div>
                    </div>

                    <div style={{ padding: "1.15rem 1.75rem", borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.24)" }}>
                      <p style={{ color: "rgba(240,237,230,0.52)", fontSize: "0.85rem", lineHeight: 1.7, margin: 0, fontStyle: "italic" }}>
                        {issue.detail}
                      </p>
                    </div>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* VERDICT */}
        <section style={{ paddingTop: "1rem", paddingBottom: "4rem" }}>
          <div className="content-wrap-sm">
            <ScrollReveal>
              <SpotlightCard
                accent="teal"
                style={{
                  borderRadius: "1rem",
                  border: "1px solid rgba(46,196,182,0.24)",
                  background: "rgba(46,196,182,0.06)",
                  padding: "clamp(1.5rem, 3vw, 2.5rem)",
                  backdropFilter: "blur(22px)",
                }}
              >
                <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.24em", color: "#2EC4B6", marginBottom: "0.85rem" }}>
                  The Verdict
                </p>
                <p style={{ color: "#F0EDE6", fontSize: "1.05rem", lineHeight: 1.82, margin: 0 }}>
                  {pol.verdict}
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
                <Link href="/compare/politicians" className="btn-ghost" style={{ padding: "0.65rem 1.25rem", fontSize: "0.84rem" }}>
                  ← All Politician Comparisons
                </Link>
                <Link href="/compare/parties" className="btn-primary" style={{ padding: "0.65rem 1.25rem", fontSize: "0.84rem" }}>
                  Compare Parties →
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

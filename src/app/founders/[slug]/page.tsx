import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import { ReadingProgressRail, SpotlightCard } from "@/components/motion/MotionPrimitives";
import { FOUNDERS } from "@/data/founders";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return FOUNDERS.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const founder = FOUNDERS.find((f) => f.slug === slug);
  if (!founder) return { title: "Not Found" };
  return {
    title: `${founder.name} | Anti-Federalist Founder & The Modern Movement`,
    description: `${founder.biography.slice(0, 155)}...`,
  };
}

const ARCHIVE_LINK_BY_SLUG: Record<string, { label: string; href: string }> = {
  brutus: { label: "Read all 16 Brutus Papers →", href: "/library/papers#series-brutus" },
  "federal-farmer": { label: "Read all 18 Federal Farmer Letters →", href: "/library/papers#series-federal-farmer" },
  "george-clinton": { label: "Read all 7 Cato Letters →", href: "/library/papers#series-cato" },
};

export default async function FounderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const founder = FOUNDERS.find((f) => f.slug === slug);
  if (!founder) notFound();

  const archiveLink = ARCHIVE_LINK_BY_SLUG[founder.slug];

  return (
    <SceneWrapper theme="library">
      <ReadingProgressRail color="gold" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section style={{ paddingTop: "9.5rem", paddingBottom: "3.5rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <div style={{ marginBottom: "1.75rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem" }}>
                <Link href="/" style={{ color: "rgba(240,237,230,0.45)", textDecoration: "none" }}>Home</Link>
                <span style={{ color: "rgba(240,237,230,0.2)" }}>›</span>
                <Link href="/founders" style={{ color: "rgba(240,237,230,0.45)", textDecoration: "none" }}>Founders</Link>
                <span style={{ color: "rgba(240,237,230,0.2)" }}>›</span>
                <span style={{ color: "#2EC4B6" }}>{founder.name}</span>
              </div>

              {/* Quick Founder Switcher */}
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                {FOUNDERS.map((f) => {
                  const active = f.slug === founder.slug;
                  return (
                    <Link
                      key={f.slug}
                      href={`/founders/${f.slug}`}
                      style={{
                        padding: "0.3rem 0.7rem",
                        borderRadius: "999px",
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        textDecoration: "none",
                        background: active ? "rgba(201,169,78,0.2)" : "rgba(240,237,230,0.04)",
                        border: active ? "1px solid rgba(201,169,78,0.55)" : "1px solid rgba(240,237,230,0.08)",
                        color: active ? "var(--gold-light)" : "rgba(240,237,230,0.55)",
                      }}
                    >
                      {f.name}
                    </Link>
                  );
                })}
              </div>

              <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.26em", color: "var(--gold-light)", marginBottom: "0.5rem" }}>
                {founder.born}–{founder.died} • {founder.title}
              </p>

              <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.6rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: "0.75rem" }}>
                {founder.name}
              </h1>
              {founder.penName && (
                <p style={{ fontSize: "0.94rem", color: "#2EC4B6", fontStyle: "italic", marginBottom: "1rem" }}>
                  Writing as &ldquo;{founder.penName}&rdquo;
                </p>
              )}
              <div style={{ width: "3.5rem", height: "2px", background: "linear-gradient(90deg, #C9A94E, #2EC4B6)", marginBottom: "1.5rem" }} />
              <p style={{ color: "rgba(240,237,230,0.7)", fontSize: "1.08rem", maxWidth: "48rem", lineHeight: 1.82 }}>
                {founder.biography}
              </p>

              {archiveLink && (
                <div style={{ marginTop: "1.5rem" }}>
                  <Link href={archiveLink.href} className="btn-gold" style={{ padding: "0.65rem 1.35rem", fontSize: "0.82rem" }}>
                    {archiveLink.label}
                  </Link>
                </div>
              )}
            </ScrollReveal>
          </div>
        </section>

        {/* CONTRIBUTIONS */}
        <section style={{ paddingBottom: "3.5rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #2EC4B6", paddingLeft: "1rem", marginBottom: "1.75rem" }}>
                Key Contributions
              </h2>
            </ScrollReveal>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {founder.contributions.map((c, i) => (
                <ScrollReveal key={i} delay={i * 0.05}>
                  <SpotlightCard
                    accent="teal"
                    style={{
                      display: "flex",
                      gap: "1rem",
                      alignItems: "flex-start",
                      padding: "1.2rem 1.5rem",
                      borderRadius: "0.8rem",
                      border: "1px solid rgba(255,255,255,0.06)",
                      background: "var(--surface-panel)",
                      backdropFilter: "blur(18px)",
                    }}
                  >
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 700, color: "#08080F", background: "#2EC4B6", borderRadius: "4px", padding: "3px 8px", flexShrink: 0, marginTop: "3px" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p style={{ color: "rgba(240,237,230,0.78)", fontSize: "0.94rem", lineHeight: 1.72, margin: 0 }}>{c}</p>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* KEY WRITINGS */}
        <section style={{ paddingBottom: "3.5rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #C9A94E", paddingLeft: "1rem", marginBottom: "1.75rem" }}>
                Key Writings
              </h2>
            </ScrollReveal>
            <div className="cards-grid-auto">
              {founder.keyWritings.map((w, i) => (
                <ScrollReveal key={i} delay={i * 0.08} className="h-full">
                  <SpotlightCard
                    accent="gold"
                    className="h-full flex flex-col"
                    style={{
                      borderRadius: "1rem",
                      border: "1px solid rgba(201,169,78,0.18)",
                      background: "var(--surface-monolith)",
                      backdropFilter: "blur(20px)",
                      padding: "1.85rem",
                      boxShadow: "0 8px 34px rgba(0,0,0,0.34)",
                    }}
                  >
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.66rem", fontWeight: 700, color: "var(--gold-light)", textTransform: "uppercase", letterSpacing: "0.2em", marginBottom: "0.5rem" }}>{w.year}</p>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.18rem", fontWeight: 700, color: "#F0EDE6", marginBottom: "0.85rem", lineHeight: 1.38 }}>{w.title}</h3>
                    <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.88rem", lineHeight: 1.72, margin: 0 }}>{w.significance}</p>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* MODERN ESSAY */}
        <section style={{ paddingBottom: "4rem" }}>
          <div className="content-wrap-md">
            <ScrollReveal>
              <SpotlightCard
                accent="teal"
                style={{
                  borderRadius: "1.1rem",
                  border: "1px solid rgba(46,196,182,0.18)",
                  background: "var(--surface-monolith)",
                  backdropFilter: "blur(22px)",
                  overflow: "hidden",
                  boxShadow: "0 12px 44px rgba(0,0,0,0.42)",
                }}
              >
                <div style={{ padding: "1.85rem clamp(1.25rem, 3vw, 2.5rem) 1.4rem", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.24em", color: "#2EC4B6", marginBottom: "0.65rem" }}>
                    Speculative Modern Essay
                  </p>
                  <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.35rem, 3vw, 1.9rem)", fontWeight: 700, color: "#F0EDE6", lineHeight: 1.3, margin: 0 }}>
                    {founder.modernEssay.title}
                  </h2>
                </div>
                <div style={{ padding: "clamp(1.25rem, 3vw, 2.5rem)", maxWidth: "70ch" }}>
                  {founder.modernEssay.paragraphs.map((p, i) => (
                    <p
                      key={i}
                      style={{
                        color: "rgba(240,237,230,0.78)",
                        fontSize: "1.02rem",
                        lineHeight: 1.9,
                        marginBottom: i < founder.modernEssay.paragraphs.length - 1 ? "1.45rem" : 0,
                      }}
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </section>

        {/* NAV */}
        <section style={{ paddingBottom: "6rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                <Link href="/founders" className="btn-ghost" style={{ padding: "0.65rem 1.25rem", fontSize: "0.84rem" }}>
                  ← All Founders
                </Link>
                <Link href="/refuting-the-federalist-papers" className="btn-primary" style={{ padding: "0.65rem 1.25rem", fontSize: "0.84rem" }}>
                  Refuting the Federalist Papers →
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

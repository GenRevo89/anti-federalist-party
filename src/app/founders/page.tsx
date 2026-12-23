import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import { ReadingProgressRail, SpotlightCard, CivicDivider } from "@/components/motion/MotionPrimitives";
import { FOUNDERS } from "@/data/founders";

export const metadata: Metadata = {
  title: "The Anti-Federalist Founders | The Architects of American Liberty",
  description:
    "Meet the founding fathers who demanded the Bill of Rights, warned about federal tyranny, and built the intellectual foundation for the modern Anti-Federalist movement.",
};

function FounderCard({ founder, i }: { founder: (typeof FOUNDERS)[0]; i: number }) {
  const isAF = founder.category === "anti-federalist";
  return (
    <ScrollReveal delay={(i % 6) * 0.05} className="h-full">
      <Link href={`/founders/${founder.slug}`} style={{ display: "block", height: "100%", textDecoration: "none" }}>
        <SpotlightCard
          accent={isAF ? "teal" : "gold"}
          className="city-card h-full flex flex-col"
          style={{
            borderRadius: "1rem",
            border: "1px solid rgba(255,255,255,0.08)",
            background: "var(--surface-monolith)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 8px 34px rgba(0,0,0,0.34)",
          }}
        >
          <div style={{ height: "3px", background: isAF ? "linear-gradient(90deg, #2EC4B6, #0D7377)" : "linear-gradient(90deg, #E8D48B, #C9A94E)" }} />
          <div style={{ padding: "1.85rem 1.85rem 1.65rem", display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.45rem" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.35rem", fontWeight: 700, color: "#F0EDE6", margin: 0 }}>
                {founder.name}
              </h3>
              <span style={{ fontSize: "0.64rem", color: "rgba(240,237,230,0.4)", fontFamily: "var(--font-mono)", flexShrink: 0 }}>
                {founder.born}–{founder.died}
              </span>
            </div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.64rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(240,237,230,0.42)", marginBottom: "0.25rem" }}>
              {founder.title}
            </p>
            {founder.penName && (
              <p style={{ fontSize: "0.74rem", fontWeight: 600, color: "#2EC4B6", fontStyle: "italic", marginBottom: "0.5rem" }}>
                Writing as &ldquo;{founder.penName}&rdquo;
              </p>
            )}
            <div style={{ width: "100%", height: "1px", background: "rgba(255,255,255,0.06)", margin: "0.75rem 0" }} />
            <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.9rem", lineHeight: 1.65, marginBottom: "1.25rem", fontStyle: "italic", flexGrow: 1 }}>
              &ldquo;{founder.tagline}&rdquo;
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.95rem" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", fontWeight: 700, color: isAF ? "#2EC4B6" : "var(--gold-light)", textTransform: "uppercase", letterSpacing: "0.14em" }}>
                Read the dossier →
              </span>
            </div>
          </div>
        </SpotlightCard>
      </Link>
    </ScrollReveal>
  );
}

export default function FoundersIndex() {
  const antiFederalists = FOUNDERS.filter((f) => f.category === "anti-federalist");
  const persuaded = FOUNDERS.filter((f) => f.category === "persuaded");

  return (
    <SceneWrapper theme="library">
      <ReadingProgressRail color="gold" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section style={{ paddingTop: "9.5rem", paddingBottom: "4rem", textAlign: "center" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <p style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.35em", color: "var(--gold-light)", marginBottom: "1.25rem" }}>
                The Intellectual Lineage · {FOUNDERS.length} Dossiers
              </p>
              <h1 style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontFamily: "var(--font-display)", fontWeight: 800, color: "#F0EDE6", letterSpacing: "-0.02em", lineHeight: 1.08, marginBottom: "1.25rem" }}>
                The <em style={{ fontStyle: "italic", color: "#2EC4B6" }}>Founders</em>
              </h1>
              <CivicDivider align="center" accent="gold" />
              <p style={{ color: "rgba(240,237,230,0.65)", fontSize: "1.12rem", maxWidth: "42rem", margin: "0 auto", lineHeight: 1.8 }}>
                They did not sign the Constitution. They did something more important — they demanded the Bill of Rights.
                Without these voices, there would be no First Amendment, no Second Amendment, no Fourth Amendment.
                They are the reason you have rights at all.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* ANTI-FEDERALIST FOUNDERS */}
        <section style={{ paddingTop: "1rem", paddingBottom: "4.5rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #2EC4B6", paddingLeft: "1rem", marginBottom: "0.75rem" }}>
                The Anti-Federalist Founders ({antiFederalists.length})
              </h2>
              <p style={{ color: "rgba(240,237,230,0.52)", fontSize: "0.92rem", marginBottom: "2.25rem", maxWidth: "38rem", paddingLeft: "1rem", marginLeft: "3px" }}>
                The voices who opposed the Constitution, demanded the Bill of Rights, and predicted every failure of centralized power.
              </p>
            </ScrollReveal>
            <div className="cards-grid-auto">
              {antiFederalists.map((founder, i) => (
                <FounderCard key={founder.slug} founder={founder} i={i} />
              ))}
            </div>
          </div>
        </section>

        {/* PERSUADED FOUNDERS */}
        <section style={{ paddingTop: "1.5rem", paddingBottom: "7rem" }}>
          <div className="content-wrap">
            <ScrollReveal>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 700, color: "#F0EDE6", borderLeft: "3px solid #C9A94E", paddingLeft: "1rem", marginBottom: "0.75rem" }}>
                The Founders Who Would Have Joined Us ({persuaded.length})
              </h2>
              <p style={{ color: "rgba(240,237,230,0.52)", fontSize: "0.92rem", marginBottom: "2.25rem", maxWidth: "42rem", paddingLeft: "1rem", marginLeft: "3px" }}>
                These founders had Anti-Federalist instincts but were persuaded by Hamilton and Madison&apos;s arguments.
                History proved the Anti-Federalists right. What would these founders think now?
              </p>
            </ScrollReveal>
            <div className="cards-grid-auto">
              {persuaded.map((founder, i) => (
                <FounderCard key={founder.slug} founder={founder} i={i} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </SceneWrapper>
  );
}

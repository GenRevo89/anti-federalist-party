import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import ChaptersExplorer, { type StateItem } from "@/components/ChaptersExplorer";
import { ReadingProgressRail, AnimatedCounter } from "@/components/motion/MotionPrimitives";
import fs from "fs";
import path from "path";

export const metadata: Metadata = {
  title: "Anti-Federalist Chapters | National Directory",
  description:
    "Find your local Anti-Federalist chapter. We are building a grassroots network across all 50 states to restore local governance and hold centralized power accountable.",
};

export default function ChaptersIndex() {
  const statesPath = path.join(process.cwd(), "src/data/all-states.json");
  let states: StateItem[] = [];
  try {
    states = JSON.parse(fs.readFileSync(statesPath, "utf8"));
    states.sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    console.error("Could not load states data");
  }

  const totalCounties = 3216;
  const activeStates = states.length;

  return (
    <SceneWrapper theme="chapters">
      <ReadingProgressRail color="teal" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO SECTION */}
        <section className="chapters-hero">
          <div className="chapters-hero-image-wrap">
            <Image
              src="/images/chapters-hero.png"
              alt="Network of communities across America"
              fill
              priority
              style={{ objectFit: "cover" }}
            />
            <div className="chapters-hero-overlay" />
          </div>
          <div className="chapters-hero-content">
            <ScrollReveal>
              <p className="section-label" style={{ marginBottom: "1.5rem" }}>
                The National Network
              </p>
              <h1 className="chapters-hero-title">
                Find Your <em>Chapter</em>
              </h1>
              <hr className="hero-divider" />
              <p className="chapters-hero-subtitle">
                The Anti-Federalist movement is not built in Washington. It is built in your county,
                your town, your neighborhood. Select your state to join the vanguard.
              </p>
            </ScrollReveal>
          </div>
          <div className="hero-scroll">
            <span>Explore States</span>
            <div className="hero-scroll-line" />
          </div>
        </section>

        {/* STATS BAR */}
        <section className="chapters-stats-bar">
          <ScrollReveal>
            <div className="chapters-stats-inner">
              <div className="chapters-stat">
                <div className="chapters-stat-num">
                  <AnimatedCounter value={activeStates} />
                </div>
                <div className="chapters-stat-label">Jurisdictions</div>
              </div>
              <div className="chapters-stat-divider" />
              <div className="chapters-stat">
                <div className="chapters-stat-num">
                  <AnimatedCounter value={totalCounties} />
                </div>
                <div className="chapters-stat-label">County Units</div>
              </div>
              <div className="chapters-stat-divider" />
              <div className="chapters-stat">
                <div className="chapters-stat-num" style={{ color: "var(--gold-light)" }}>
                  <AnimatedCounter value={29880} />
                </div>
                <div className="chapters-stat-label">Municipalities</div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* BREADCRUMB NAV */}
        <div className="chapters-breadcrumb">
          <div className="content-wrap">
            <Link href="/" className="chapters-breadcrumb-link">
              Home
            </Link>
            <span className="chapters-breadcrumb-sep">›</span>
            <span className="chapters-breadcrumb-current">Chapters</span>
          </div>
        </div>

        {/* INTERACTIVE REGION FILTER + MAP + DIRECTORY */}
        <ChaptersExplorer states={states} />

        {/* CTA BAND */}
        <section className="chapters-cta-band">
          <ScrollReveal>
            <div className="chapters-cta-inner">
              <div>
                <h3 className="chapters-cta-title">Don&apos;t see your chapter yet?</h3>
                <p className="chapters-cta-desc">
                  Start one. The movement grows from the ground up. We provide organizing resources, legal frameworks, and the national platform.
                </p>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <Link href="/documents" className="btn-ghost">
                  52-State Filing Kit
                </Link>
                <Link href="/#join" className="btn-primary">
                  Start a Chapter →
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>
      <Footer />
    </SceneWrapper>
  );
}

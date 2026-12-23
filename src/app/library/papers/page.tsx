import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import fs from "fs";
import path from "path";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import SceneWrapper from "@/components/SceneWrapper";
import ScrollReveal from "@/components/ScrollReveal";
import ArchiveExplorer, { type PaperIndexItem } from "@/components/ArchiveExplorer";
import { ReadingProgressRail, AnimatedCounter } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "The Anti-Federalist Papers | Library",
  description:
    "Explore the foundational writings of the Anti-Federalist movement. Read Brutus, Federal Farmer, Centinel, Cato, Agrippa, and John DeWitt.",
};

type RawPaper = {
  id: string;
  title: string;
  author: string;
  date: string;
  summary: string;
  content?: string;
};

function getAuthorKey(author: string): string {
  const match = author.match(/^(.+?)\s*\(/);
  return match ? match[1].trim() : author;
}

function getRealName(author: string): string {
  const match = author.match(/\((.+?)\)/);
  return match ? match[1].trim() : "";
}

function getWordCount(content?: string): number {
  if (!content || content.includes("high-fidelity digitization")) return 0;
  return content.split(/\s+/).length;
}

export default function LibraryIndex() {
  const papersPath = path.join(process.cwd(), "src/data/papers.json");
  const rawPapers: RawPaper[] = JSON.parse(fs.readFileSync(papersPath, "utf8"));

  const items: PaperIndexItem[] = rawPapers.map((p) => {
    const wc = getWordCount(p.content);
    const previewText =
      wc > 0 && p.content
        ? p.content.substring(0, 200).replace(/\n/g, " ").trim() + "…"
        : p.summary;
    return {
      id: p.id,
      title: p.title,
      author: p.author,
      authorKey: getAuthorKey(p.author),
      realName: getRealName(p.author),
      date: p.date,
      previewText,
      wordCount: wc,
    };
  });

  const authorSet = new Set(items.map((i) => i.authorKey));

  return (
    <SceneWrapper theme="library">
      <ReadingProgressRail color="gold" />
      <Navbar />
      <main className="relative z-10" style={{ background: "transparent" }}>
        {/* HERO */}
        <section className="library-hero">
          <div className="library-hero-image-wrap">
            <Image
              src="/images/archive-hero.png"
              alt="The Constitutional Convention — Independence Hall, 1787"
              fill
              priority
              style={{ objectFit: "cover" }}
            />
            <div className="library-hero-overlay" />
          </div>
          <div className="library-hero-content">
            <ScrollReveal>
              <p className="section-label" style={{ marginBottom: "1.5rem", color: "var(--gold)" }}>
                Historical Documents
              </p>
              <h1 className="library-hero-title">
                The Anti-Federalist <em>Archive</em>
              </h1>
              <hr className="hero-divider" />
              <p className="library-hero-subtitle">
                The writings that warned of consolidated power. The Anti-Federalists were dismissed as
                alarmists in 1787. Today, their words read like prophecy.
              </p>
            </ScrollReveal>
          </div>
          <div className="hero-scroll">
            <span>Read the Documents</span>
            <div className="hero-scroll-line" />
          </div>
        </section>

        {/* STATS */}
        <section className="library-stats-bar">
          <ScrollReveal>
            <div className="chapters-stats-inner">
              <div className="chapters-stat">
                <div className="chapters-stat-num" style={{ color: "var(--gold)" }}>
                  <AnimatedCounter value={items.length} />
                </div>
                <div className="chapters-stat-label">Documents</div>
              </div>
              <div className="chapters-stat-divider" style={{ background: "var(--gold)" }} />
              <div className="chapters-stat">
                <div className="chapters-stat-num" style={{ color: "var(--gold)" }}>
                  <AnimatedCounter value={authorSet.size} />
                </div>
                <div className="chapters-stat-label">Author Series</div>
              </div>
              <div className="chapters-stat-divider" style={{ background: "var(--gold)" }} />
              <div className="chapters-stat">
                <div className="chapters-stat-num" style={{ color: "var(--gold)" }}>
                  1787–88
                </div>
                <div className="chapters-stat-label">Published Era</div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* BREADCRUMB */}
        <div className="chapters-breadcrumb">
          <div className="content-wrap">
            <Link href="/" className="chapters-breadcrumb-link">
              Home
            </Link>
            <span className="chapters-breadcrumb-sep">›</span>
            <span className="chapters-breadcrumb-current">Library</span>
          </div>
        </div>

        {/* INTERACTIVE SEARCHABLE & FILTERABLE ARCHIVE */}
        <ArchiveExplorer papers={items} />

        {/* SOURCE ATTRIBUTION */}
        <section className="section pt-8 pb-8">
          <div className="content-wrap-sm text-center">
            <ScrollReveal>
              <div className="library-source-card">
                <p className="library-source-text">
                  Primary texts sourced from the Constitution Society archives at{" "}
                  <a
                    href="https://constitution.org/1-Constitution/afp.htm"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="library-source-link"
                  >
                    constitution.org
                  </a>{" "}
                  and Teaching American History. These public domain documents have been preserved
                  in their original form for educational purposes.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* CTA (Fixed AAA dark ink on gold contrast) */}
        <section className="chapters-cta-band" style={{ borderTopColor: "rgba(201, 169, 78, 0.2)" }}>
          <ScrollReveal>
            <div className="chapters-cta-inner">
              <div>
                <h3 className="chapters-cta-title">Their warnings became our reality.</h3>
                <p className="chapters-cta-desc">
                  The Anti-Federalists were right. Join the movement that carries their vision forward into the 21st century.
                </p>
              </div>
              <Link href="/#join" className="btn-gold">
                Join the Movement
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </ScrollReveal>
        </section>
      </main>
      <Footer />
    </SceneWrapper>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X, Sword, Wheat, Landmark, ScrollText, Scale, Bell, CheckCircle2 } from "lucide-react";
import {
  MonumentReveal,
  SpotlightCard,
  SlidingTabs,
  TabContentTransition,
} from "./motion/MotionPrimitives";

export interface PaperIndexItem {
  id: string;
  title: string;
  author: string;
  authorKey: string;
  realName: string;
  date: string;
  previewText: string;
  wordCount: number;
}

const AUTHOR_ORDER = ["Brutus", "Federal Farmer", "Centinel", "Cato", "Agrippa", "John DeWitt"];

const AUTHOR_META: Record<string, { icon: typeof Sword; color: string; tagline: string; founderSlug?: string }> = {
  Brutus: {
    icon: Sword,
    color: "#E04040",
    tagline: "On the dangers of consolidation and the judicial power",
    founderSlug: "brutus",
  },
  "Federal Farmer": {
    icon: Wheat,
    color: "#84CC16",
    tagline: "On representation, rights, and the structure of the union",
    founderSlug: "federal-farmer",
  },
  Centinel: {
    icon: Landmark,
    color: "#60A5FA",
    tagline: "On the threat of aristocracy and unchecked federal power",
  },
  Cato: {
    icon: ScrollText,
    color: "#EAB308",
    tagline: "On executive power and the dangers of a strong presidency",
    founderSlug: "george-clinton",
  },
  Agrippa: {
    icon: Scale,
    color: "#D97706",
    tagline: "On commerce, diversity of interests, and state sovereignty",
  },
  "John DeWitt": {
    icon: Bell,
    color: "#94A3B8",
    tagline: "On the absence of a Bill of Rights and consent of the governed",
  },
};

export default function ArchiveExplorer({ papers }: { papers: PaperIndexItem[] }) {
  const [query, setQuery] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("all");
  const [fullTextOnly, setFullTextOnly] = useState(false);

  const authorCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of papers) {
      map[p.authorKey] = (map[p.authorKey] || 0) + 1;
    }
    return map;
  }, [papers]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups: Record<string, PaperIndexItem[]> = {};

    for (const p of papers) {
      if (selectedAuthor !== "all" && p.authorKey !== selectedAuthor) continue;
      if (fullTextOnly && p.wordCount === 0) continue;
      if (q) {
        const hay = `${p.title} ${p.author} ${p.date} ${p.previewText}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      if (!groups[p.authorKey]) groups[p.authorKey] = [];
      groups[p.authorKey].push(p);
    }

    return groups;
  }, [papers, query, selectedAuthor, fullTextOnly]);

  const totalMatches = Object.values(filteredGroups).reduce((acc, g) => acc + g.length, 0);

  const tabOptions = [
    { id: "all", label: "All Series", count: papers.length, accent: "#C9A94E" },
    ...AUTHOR_ORDER.filter((k) => authorCounts[k]).map((k) => ({
      id: k,
      label: k,
      count: authorCounts[k],
      accent: AUTHOR_META[k]?.color || "#C9A94E",
    })),
  ];

  return (
    <>
      {/* Sticky Archive Search & Filter Bar */}
      <section style={{ padding: "2rem 1rem 0.5rem" }}>
        <div className="content-wrap">
          <div
            style={{
              borderRadius: "16px",
              border: "1px solid rgba(201, 169, 78, 0.2)",
              background: "var(--surface-monolith)",
              backdropFilter: "blur(24px)",
              padding: "1.25rem 1.4rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              boxShadow: "0 12px 36px rgba(0, 0, 0, 0.4)",
            }}
          >
            <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ position: "relative", flex: "1 1 280px" }}>
                <Search
                  size={16}
                  style={{
                    position: "absolute",
                    left: "0.95rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--gold)",
                  }}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search 85 papers by title, topic, author, or date..."
                  aria-label="Search Anti-Federalist Papers"
                  className="cta-input"
                  style={{ width: "100%", paddingLeft: "2.5rem", paddingRight: "2.25rem" }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    style={{
                      position: "absolute",
                      right: "0.7rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "var(--white-40)",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setFullTextOnly((prev) => !prev)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  padding: "0.72rem 1rem",
                  borderRadius: "9px",
                  border: fullTextOnly
                    ? "1px solid rgba(46, 196, 182, 0.45)"
                    : "1px solid rgba(240, 237, 230, 0.1)",
                  background: fullTextOnly ? "rgba(46, 196, 182, 0.14)" : "rgba(240, 237, 230, 0.03)",
                  color: fullTextOnly ? "#2EC4B6" : "var(--white-60)",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                <CheckCircle2 size={14} />
                Full Text Only (77)
              </button>

              <span
                className="tabular-nums"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.74rem",
                  color: "var(--gold-light)",
                  padding: "0 0.25rem",
                }}
              >
                Showing {totalMatches} of {papers.length}
              </span>
            </div>

            <div style={{ overflowX: "auto", paddingBottom: "2px" }}>
              <SlidingTabs
                layoutGroup="archive-authors"
                options={tabOptions}
                activeId={selectedAuthor}
                onChange={setSelectedAuthor}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filtered Paper Series */}
      <TabContentTransition activeKey={`${selectedAuthor}-${fullTextOnly}`}>
        {totalMatches === 0 ? (
          <section className="section pt-12 pb-16">
            <div className="content-wrap-sm text-center">
              <p style={{ fontSize: "1.15rem", color: "var(--cream)", marginBottom: "0.5rem" }}>
                No papers match &ldquo;{query}&rdquo;
              </p>
              <p style={{ fontSize: "0.86rem", color: "var(--white-40)", marginBottom: "1.25rem" }}>
                Try another keyword like &ldquo;judiciary&rdquo;, &ldquo;taxation&rdquo;, &ldquo;standing army&rdquo;, or reset your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedAuthor("all");
                  setFullTextOnly(false);
                }}
                className="btn-ghost"
              >
                Reset Filters
              </button>
            </div>
          </section>
        ) : (
          AUTHOR_ORDER.map((authorKey) => {
            const group = filteredGroups[authorKey];
            if (!group || group.length === 0) return null;
            const meta = AUTHOR_META[authorKey] || { icon: ScrollText, color: "#C9A94E", tagline: "" };
            const Icon = meta.icon;
            const realName = group[0]?.realName || "";

            return (
              <section
                key={authorKey}
                className="section pt-10 pb-4"
                id={`series-${authorKey.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="content-wrap">
                  <MonumentReveal>
                    <div className="library-series-header-block">
                      <div className="library-series-icon-large" style={{ borderColor: meta.color, color: meta.color }}>
                        <Icon size={24} />
                      </div>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                          <h2 className="library-series-heading">{authorKey}</h2>
                          {meta.founderSlug && (
                            <Link
                              href={`/founders/${meta.founderSlug}`}
                              style={{
                                fontSize: "0.7rem",
                                fontFamily: "var(--font-mono)",
                                color: "var(--teal-bright)",
                                border: "1px solid rgba(46,196,182,0.28)",
                                background: "rgba(46,196,182,0.08)",
                                padding: "2px 8px",
                                borderRadius: "999px",
                              }}
                            >
                              Founder Profile →
                            </Link>
                          )}
                        </div>
                        {realName && <div className="library-series-real-name">{realName}</div>}
                        <p className="library-series-tagline">{meta.tagline}</p>
                      </div>
                      <div
                        className="library-series-badge"
                        style={{ background: `${meta.color}22`, color: meta.color, borderColor: `${meta.color}44` }}
                      >
                        {group.length} papers
                      </div>
                    </div>
                  </MonumentReveal>

                  <div className="library-papers-grid">
                    {group.map((paper, i) => {
                      const hasContent = paper.wordCount > 0;
                      const mins = hasContent ? Math.max(1, Math.round(paper.wordCount / 220)) : 0;
                      return (
                        <MonumentReveal key={paper.id} delay={(i % 4) * 0.05} className="h-full">
                          <Link href={`/library/papers/${paper.id}`} className="block group h-full" id={`paper-${paper.id}`}>
                            <SpotlightCard accent="gold" className="library-paper-card">
                              <div className="library-paper-card-header">
                                <span className="library-paper-card-num" style={{ color: meta.color }}>
                                  #{paper.id.split("-").pop()}
                                </span>
                                <span className="library-paper-card-date">{paper.date}</span>
                              </div>
                              <h3 className="library-paper-card-title">{paper.title}</h3>
                              <p className="library-paper-card-desc">{paper.previewText}</p>
                              <div className="library-paper-card-footer">
                                {hasContent ? (
                                  <span className="library-paper-card-words">
                                    {paper.wordCount.toLocaleString()} words · {mins}m
                                  </span>
                                ) : (
                                  <span className="library-paper-card-pending">Digitization pending</span>
                                )}
                                <span className="library-paper-card-read" style={{ color: meta.color }}>
                                  Read →
                                </span>
                              </div>
                            </SpotlightCard>
                          </Link>
                        </MonumentReveal>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })
        )}
      </TabContentTransition>
    </>
  );
}

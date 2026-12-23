"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import {
  MonumentReveal,
  SpotlightCard,
  SlidingTabs,
  TabContentTransition,
} from "./motion/MotionPrimitives";

export interface CompareCardSummary {
  slug: string;
  name: string;
  subtitle: string;
  badge?: string;
  accentColor: string;
  tagline: string;
  issuesCount: number;
  issueTopics: string[];
  href: string;
}

export default function CompareExplorer({
  items,
  mode,
}: {
  items: CompareCardSummary[];
  mode: "parties" | "politicians";
}) {
  const [query, setQuery] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");

  // Compute the most common shared issue keywords for quick cross-filtering
  const topicFilters = useMemo(
    () =>
      mode === "parties"
        ? [
            { id: "all", label: "All Parties", count: items.length },
            { id: "federal", label: "Federal Power" },
            { id: "surveillance", label: "Surveillance & Privacy" },
            { id: "corporate", label: "Corporate Power" },
            { id: "healthcare", label: "Healthcare" },
            { id: "education", label: "Education" },
            { id: "military", label: "Foreign Policy" },
          ]
        : [
            { id: "all", label: "All Figures", count: items.length },
            { id: "republican", label: "Republicans" },
            { id: "democrat", label: "Democrats" },
            { id: "independent", label: "Independents" },
            { id: "surveillance", label: "Surveillance" },
            { id: "executive", label: "Executive Power" },
          ],
    [mode, items.length]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const hay = `${item.name} ${item.subtitle} ${item.badge || ""} ${item.tagline} ${item.issueTopics.join(" ")}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (topicFilter !== "all" && !hay.includes(topicFilter)) return false;
      return true;
    });
  }, [items, query, topicFilter]);

  return (
    <section style={{ paddingTop: "1rem", paddingBottom: "7rem" }}>
      <div className="content-wrap">
        {/* Filter & Search Bar */}
        <div
          style={{
            borderRadius: "16px",
            border: "1px solid rgba(46, 196, 182, 0.18)",
            background: "var(--surface-monolith)",
            backdropFilter: "blur(24px)",
            padding: "1.15rem 1.35rem",
            marginBottom: "2.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.95rem",
          }}
        >
          <div style={{ display: "flex", gap: "0.85rem", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: "1 1 260px" }}>
              <Search size={15} style={{ position: "absolute", left: "0.95rem", top: "50%", transform: "translateY(-50%)", color: "#2EC4B6" }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  mode === "parties"
                    ? "Filter 11 parties or search an issue (e.g. Healthcare, Surveillance)..."
                    : "Filter 16 political figures by name, party, or issue..."
                }
                aria-label="Filter comparisons"
                className="cta-input"
                style={{ width: "100%", paddingLeft: "2.45rem", paddingRight: "2.2rem" }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear filter"
                  style={{
                    position: "absolute",
                    right: "0.7rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--white-40)",
                    cursor: "pointer",
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <Link
              href={mode === "parties" ? "/compare/politicians" : "/compare/parties"}
              className="btn-ghost"
              style={{ padding: "0.68rem 1.15rem", fontSize: "0.78rem" }}
            >
              {mode === "parties" ? "Switch to Politicians (16) →" : "Switch to Parties (11) →"}
            </Link>
          </div>

          <div style={{ overflowX: "auto", paddingBottom: "2px" }}>
            <SlidingTabs
              layoutGroup={`compare-${mode}`}
              activeId={topicFilter}
              onChange={setTopicFilter}
              options={topicFilters}
            />
          </div>
        </div>

        {/* Cards Grid (Mobile-safe .cards-grid-auto) */}
        <TabContentTransition activeKey={`${topicFilter}-${query}`}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem 1rem", color: "var(--white-60)" }}>
              <p style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>No matching comparisons found.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setTopicFilter("all");
                }}
                className="btn-ghost"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="cards-grid-auto">
              {filtered.map((item, i) => (
                <MonumentReveal key={item.slug} delay={(i % 6) * 0.05} className="h-full">
                  <Link href={item.href} style={{ display: "block", height: "100%", textDecoration: "none" }}>
                    <SpotlightCard
                      accent="teal"
                      className="city-card h-full flex flex-col"
                      style={{
                        borderRadius: "1rem",
                        border: "1px solid rgba(255,255,255,0.08)",
                        background: "var(--surface-monolith)",
                        backdropFilter: "blur(20px)",
                        boxShadow: "0 8px 34px rgba(0,0,0,0.34)",
                      }}
                    >
                      <div style={{ height: "3px", background: item.accentColor }} />
                      <div style={{ padding: "1.85rem 1.85rem 1.5rem", display: "flex", flexDirection: "column", flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "0.65rem" }}>
                          <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: item.accentColor, boxShadow: `0 0 10px ${item.accentColor}`, flexShrink: 0 }} />
                          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.38rem", fontWeight: 700, color: "#F0EDE6", margin: 0 }}>
                            {item.name}
                          </h3>
                        </div>

                        <p style={{ fontSize: "0.66rem", fontFamily: "var(--font-mono)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(240,237,230,0.42)", marginBottom: "0.8rem" }}>
                          {item.subtitle}
                        </p>

                        {item.badge && (
                          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "rgba(255,255,255,0.05)", borderRadius: "999px", padding: "0.28rem 0.72rem", marginBottom: "0.9rem", width: "fit-content" }}>
                            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: item.accentColor }} />
                            <span style={{ fontSize: "0.6rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "rgba(240,237,230,0.72)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                              {item.badge}
                            </span>
                          </div>
                        )}

                        <p style={{ color: "rgba(240,237,230,0.62)", fontSize: "0.9rem", lineHeight: 1.65, marginBottom: "1.25rem", flexGrow: 1 }}>
                          &ldquo;{item.tagline}&rdquo;
                        </p>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.95rem" }}>
                          <span style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700, color: "#2EC4B6", textTransform: "uppercase", letterSpacing: "0.12em" }}>
                            {item.issuesCount} issues audited
                          </span>
                          <span style={{ color: "#2EC4B6", fontSize: "1.1rem" }}>→</span>
                        </div>
                      </div>
                    </SpotlightCard>
                  </Link>
                </MonumentReveal>
              ))}
            </div>
          )}
        </TabContentTransition>
      </div>
    </section>
  );
}

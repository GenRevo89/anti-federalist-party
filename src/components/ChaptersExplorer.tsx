"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X, Building2, ArrowRight } from "lucide-react";
import ChaptersMap from "./ChaptersMap";
import {
  MonumentReveal,
  SpotlightCard,
  SlidingTabs,
  TabContentTransition,
} from "./motion/MotionPrimitives";

export interface StateItem {
  code: string;
  name: string;
}

const REGION_CODES: Record<string, string[]> = {
  northeast: ["ct", "de", "me", "md", "ma", "nh", "nj", "ny", "pa", "ri", "vt"],
  southeast: ["al", "ar", "fl", "ga", "ky", "la", "ms", "nc", "sc", "tn", "va", "wv"],
  midwest: ["il", "in", "ia", "ks", "mi", "mn", "mo", "ne", "nd", "oh", "sd", "wi"],
  southwest: ["az", "nm", "ok", "tx"],
  west: ["ak", "ca", "co", "hi", "id", "mt", "nv", "or", "ut", "wa", "wy"],
  territories: ["dc", "pr"],
};

export default function ChaptersExplorer({ states }: { states: StateItem[] }) {
  const [region, setRegion] = useState("all");
  const [query, setQuery] = useState("");

  const highlightedCodes = region === "all" ? null : REGION_CODES[region] || null;

  const filteredStates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return states.filter((st) => {
      if (region !== "all") {
        const codes = REGION_CODES[region] || [];
        if (!codes.includes(st.code)) return false;
      }
      if (q) {
        return st.name.toLowerCase().includes(q) || st.code.toLowerCase() === q;
      }
      return true;
    });
  }, [states, region, query]);

  const tabOptions = [
    { id: "all", label: "All Jurisdictions", count: states.length, accent: "#2EC4B6" },
    { id: "southwest", label: "Southwest (HQ)", count: REGION_CODES.southwest.length, accent: "#C9A94E" },
    { id: "west", label: "West", count: REGION_CODES.west.length },
    { id: "midwest", label: "Midwest", count: REGION_CODES.midwest.length },
    { id: "southeast", label: "Southeast", count: REGION_CODES.southeast.length },
    { id: "northeast", label: "Northeast", count: REGION_CODES.northeast.length },
    { id: "territories", label: "DC & PR", count: REGION_CODES.territories.length },
  ];

  return (
    <>
      {/* REGION QUICK NAV (NOW LIVE & INTERACTIVE!) */}
      <section className="section pt-10 pb-4">
        <div className="content-wrap">
          <MonumentReveal>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem" }}>
              <div style={{ overflowX: "auto", maxWidth: "100%", paddingBottom: "4px" }}>
                <SlidingTabs
                  layoutGroup="chapters-region"
                  activeId={region}
                  onChange={setRegion}
                  options={tabOptions}
                />
              </div>

              {/* Instant State Filter + 29,880-City Search Shortcut */}
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center", width: "100%", maxWidth: "680px" }}>
                <div style={{ position: "relative", flex: "1 1 260px" }}>
                  <Search size={15} style={{ position: "absolute", left: "0.95rem", top: "50%", transform: "translateY(-50%)", color: "#2EC4B6" }} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter states (e.g. New Mexico, Texas, NY)..."
                    aria-label="Filter states"
                    className="cta-input"
                    style={{ width: "100%", paddingLeft: "2.45rem", paddingRight: "2.2rem" }}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear filter"
                      style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--white-40)", cursor: "pointer" }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <Link href="/cities" className="btn-gold" style={{ padding: "0.72rem 1.25rem", fontSize: "0.8rem" }}>
                  <Building2 size={15} /> Search 29,880 Cities <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </MonumentReveal>
        </div>
      </section>

      {/* INTERACTIVE REGION-AWARE MAP */}
      <section className="section pt-4 pb-4">
        <div className="content-wrap-md">
          <MonumentReveal>
            <SpotlightCard accent="teal" className="chapters-map-section">
              <div className="chapters-map-header">
                <h2 className="chapters-map-title">Explore the Network</h2>
                <p className="chapters-map-desc">
                  Click any state on the map to view its county chapters &bull; Gold beacon marks New Mexico National HQ
                </p>
              </div>
              <ChaptersMap highlightedCodes={highlightedCodes} />
            </SpotlightCard>
          </MonumentReveal>
        </div>
      </section>

      {/* STATE DIRECTORY */}
      <section className="section pt-8 pb-24">
        <div className="content-wrap">
          <div className="text-center mb-10">
            <MonumentReveal>
              <h2 className="section-title">
                {region === "all" ? "Browse All Jurisdictions" : `${tabOptions.find((t) => t.id === region)?.label || "Region"} Chapters`}
              </h2>
              <p className="section-subtitle" style={{ textAlign: "center", margin: "0 auto" }}>
                Showing {filteredStates.length} of {states.length} jurisdictions. Click any state to open its counties and local action plan.
              </p>
            </MonumentReveal>
          </div>

          <TabContentTransition activeKey={`${region}-${query}`}>
            <div className="chapters-state-grid">
              {filteredStates.map((state, i) => {
                const isHeadquarters = state.code === "nm";
                return (
                  <MonumentReveal key={state.code} delay={(i % 6) * 0.04} className="h-full">
                    <Link href={`/chapters/${state.code}`} className="block group h-full" id={`chapter-${state.code}`}>
                      <SpotlightCard
                        accent={isHeadquarters ? "gold" : "teal"}
                        className={`chapters-state-card h-full ${isHeadquarters ? "chapters-state-card--hq" : ""}`}
                      >
                        {isHeadquarters && (
                          <div className="chapters-hq-badge">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                            HQ
                          </div>
                        )}
                        <div className="chapters-state-code">{state.code.toUpperCase()}</div>
                        <h3 className="chapters-state-name">{state.name}</h3>
                        <div className="chapters-state-arrow">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </svg>
                        </div>
                      </SpotlightCard>
                    </Link>
                  </MonumentReveal>
                );
              })}
            </div>
          </TabContentTransition>
        </div>
      </section>
    </>
  );
}

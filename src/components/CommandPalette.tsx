"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  X,
  ArrowRight,
  Compass,
  Scale,
  BookOpen,
  MapPin,
  FileText,
  Users,
  Sparkles,
  Loader2,
} from "lucide-react";
import { STATIC_SEARCH_INDEX, type SearchCategory, type SearchEntry } from "@/lib/searchIndex";
import { searchCities, type CityData } from "@/app/actions/searchCities";
import { MONUMENT_EASE } from "./motion/MotionPrimitives";

const CATEGORY_ICON: Record<SearchCategory, typeof Compass> = {
  Flagship: Sparkles,
  Compare: Scale,
  Founders: Users,
  Archive: BookOpen,
  Chapters: Compass,
  Documents: FileText,
  Cities: MapPin,
};

const CATEGORY_COLOR: Record<SearchCategory, string> = {
  Flagship: "#2EC4B6",
  Compare: "#F59E0B",
  Founders: "#C9A94E",
  Archive: "#E8D48B",
  Chapters: "#2EC4B6",
  Documents: "#8B5CF6",
  Cities: "#4DD8CC",
};

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [cityResults, setCityResults] = useState<CityData[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);

  // Focus input when opened & lock body scroll
  useEffect(() => {
    if (open) {
      setActiveIdx(0);
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(t);
        document.body.style.overflow = "";
      };
    } else {
      setQuery("");
      setCityResults([]);
    }
  }, [open]);

  // Debounced live search across 29,880 US municipalities
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setCityResults([]);
      setLoadingCities(false);
      return;
    }
    setLoadingCities(true);
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const matches = await searchCities(q);
        if (!cancelled) {
          setCityResults(matches.slice(0, 8));
        }
      } catch {
        if (!cancelled) setCityResults([]);
      } finally {
        if (!cancelled) setLoadingCities(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const results = useMemo<SearchEntry[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return STATIC_SEARCH_INDEX.slice(0, 10);
    }

    const staticMatches: { entry: SearchEntry; score: number }[] = [];
    for (const entry of STATIC_SEARCH_INDEX) {
      const titleL = entry.title.toLowerCase();
      const subL = entry.subtitle.toLowerCase();
      const kwL = (entry.keywords || "").toLowerCase();
      let score = 0;
      if (titleL === q) score = 120;
      else if (titleL.startsWith(q)) score = 90;
      else if (titleL.includes(q)) score = 60;
      else if (kwL.includes(q)) score = 40;
      else if (subL.includes(q)) score = 25;

      if (score > 0) {
        if (entry.category === "Flagship") score += 15;
        staticMatches.push({ entry, score });
      }
    }

    staticMatches.sort((a, b) => b.score - a.score);
    const topStatic = staticMatches.slice(0, 12).map((m) => m.entry);

    const mappedCities: SearchEntry[] = cityResults.map((c) => ({
      id: `city-${c.state}-${c.countySlug}-${c.slug}`,
      title: `${c.name}, ${c.stateName}`,
      subtitle: `${c.county} County Municipal Chapter`,
      href: `/chapters/${c.state}/${c.countySlug}/${c.slug}`,
      category: "Cities",
      badge: c.state.toUpperCase(),
    }));

    return [...topStatic, ...mappedCities];
  }, [query, cityResults]);

  useEffect(() => {
    setActiveIdx(0);
  }, [results.length, query]);

  const navigateTo = (entry: SearchEntry) => {
    onClose();
    if (entry.href.endsWith(".pdf")) {
      window.open(entry.href, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(entry.href);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === "Enter" && results[activeIdx]) {
        e.preventDefault();
        navigateTo(results[activeIdx]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, activeIdx, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Universal Civic Search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "rgba(4, 4, 10, 0.78)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "min(12vh, 96px) 1rem 2rem",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.24, ease: MONUMENT_EASE }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(680px, 100%)",
              maxHeight: "76vh",
              display: "flex",
              flexDirection: "column",
              borderRadius: "18px",
              background: "rgba(10, 11, 20, 0.97)",
              border: "1px solid rgba(46, 196, 182, 0.28)",
              boxShadow: "0 28px 90px rgba(0, 0, 0, 0.78), 0 0 48px rgba(46, 196, 182, 0.1)",
              overflow: "hidden",
            }}
          >
            {/* Input Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.85rem",
                padding: "1.05rem 1.25rem",
                borderBottom: "1px solid rgba(240, 237, 230, 0.08)",
              }}
            >
              <Search size={19} style={{ color: "#2EC4B6", flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 29,880 cities, 52 states, papers, founders, comparisons, 3D matrix..."
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#F0EDE6",
                  fontSize: "0.98rem",
                  fontFamily: "inherit",
                }}
              />
              {loadingCities && (
                <Loader2
                  size={16}
                  style={{ color: "#2EC4B6", animation: "spin 0.8s linear infinite", flexShrink: 0 }}
                />
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                style={{
                  background: "rgba(240, 237, 230, 0.06)",
                  border: "1px solid rgba(240, 237, 230, 0.1)",
                  borderRadius: "6px",
                  color: "rgba(240, 237, 230, 0.65)",
                  cursor: "pointer",
                  padding: "4px 6px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Results List */}
            <div style={{ overflowY: "auto", padding: "0.65rem" }}>
              <div
                style={{
                  padding: "0.35rem 0.75rem 0.5rem",
                  fontSize: "0.64rem",
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "rgba(240, 237, 230, 0.38)",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{query.trim() ? `Matches (${results.length})` : "Flagship Destinations"}</span>
                <span>↑↓ Navigate · ↵ Open · Esc Close</span>
              </div>

              {results.length === 0 ? (
                <div style={{ padding: "3rem 1.5rem", textAlign: "center", color: "rgba(240,237,230,0.45)" }}>
                  <p style={{ fontSize: "0.95rem", marginBottom: "0.35rem" }}>
                    No results for &ldquo;{query}&rdquo;
                  </p>
                  <p style={{ fontSize: "0.78rem" }}>
                    Try searching a city (e.g. Albuquerque, Austin), a founder (Brutus, Patrick Henry), a party, or &ldquo;3D Matrix&rdquo;.
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  {results.map((item, idx) => {
                    const Icon = CATEGORY_ICON[item.category];
                    const accent = CATEGORY_COLOR[item.category];
                    const selected = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => navigateTo(item)}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.85rem",
                          padding: "0.72rem 0.9rem",
                          borderRadius: "10px",
                          border: selected
                            ? "1px solid rgba(46, 196, 182, 0.34)"
                            : "1px solid transparent",
                          background: selected ? "rgba(46, 196, 182, 0.1)" : "transparent",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "8px",
                            background: `${accent}16`,
                            border: `1px solid ${accent}35`,
                            color: accent,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={15} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.45rem",
                              fontFamily: "var(--font-display)",
                              fontSize: "0.92rem",
                              fontWeight: 700,
                              color: "#F0EDE6",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.title}
                            {item.badge && (
                              <span className="mega-badge">{item.badge}</span>
                            )}
                          </div>
                          <div
                            style={{
                              fontSize: "0.74rem",
                              color: "rgba(240, 237, 230, 0.48)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: "0.62rem",
                            fontFamily: "var(--font-mono)",
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            color: accent,
                            opacity: 0.85,
                            flexShrink: 0,
                          }}
                        >
                          {item.category}
                        </span>
                        <ArrowRight
                          size={14}
                          style={{
                            color: "#2EC4B6",
                            opacity: selected ? 1 : 0.25,
                            transform: selected ? "translateX(2px)" : "none",
                            transition: "all 0.15s ease",
                            flexShrink: 0,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

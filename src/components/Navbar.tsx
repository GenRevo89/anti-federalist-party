"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Search,
  BookOpen,
  Scale,
  Users,
  ShieldAlert,
  Sparkles,
  Layers,
  MapPin,
  Building2,
  FileText,
  ScrollText,
  Landmark,
} from "lucide-react";
import { useAppShell } from "./AppShell";
import { MONUMENT_EASE } from "./motion/MotionPrimitives";

interface NavDropdownItem {
  title: string;
  desc: string;
  href: string;
  icon: typeof BookOpen;
  badge?: string;
  featured?: boolean;
}

interface NavGroup {
  id: string;
  label: string;
  matchPrefixes: string[];
  href?: string;
  items?: NavDropdownItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "case",
    label: "The Case",
    matchPrefixes: ["/manifesto", "/refuting-the-federalist-papers", "/founders"],
    items: [
      {
        title: "The Manifesto",
        desc: "Four-Act doctrine: Decentralization, Sovereign Citizen & the Return of the Republic.",
        href: "/manifesto",
        icon: ScrollText,
        badge: "4 ACTS",
      },
      {
        title: "Refuting the Federalist Papers",
        desc: "11 evidence-based dismantling essays testing Hamilton & Madison against 235 years.",
        href: "/refuting-the-federalist-papers",
        icon: ShieldAlert,
        badge: "11 ESSAYS",
      },
      {
        title: "The Founders",
        desc: "13 profiles of the architects of the Bill of Rights and what they would say today.",
        href: "/founders",
        icon: Users,
        badge: "13 PROFILES",
      },
      {
        title: "Prophecy vs. Reality",
        desc: "1787 Anti-Federalist warnings placed directly beside modern American governance.",
        href: "/#prophecy",
        icon: Landmark,
      },
    ],
  },
  {
    id: "compare",
    label: "Compare",
    matchPrefixes: ["/compare"],
    items: [
      {
        title: "vs. Every Political Party",
        desc: "Issue-by-issue comparisons across 11 American parties & movements.",
        href: "/compare/parties",
        icon: Scale,
        badge: "11 PARTIES",
      },
      {
        title: "vs. The Establishment Record",
        desc: "16 major political figures audited against constitutional decentralization.",
        href: "/compare/politicians",
        icon: Users,
        badge: "16 RECORDS",
      },
    ],
  },
  {
    id: "transparency",
    label: "Transparency",
    matchPrefixes: ["/transparency"],
    items: [
      {
        title: "3D Federal Expansion Matrix (1789–2026)",
        desc: "Time-travel 237 years of 473 federal agencies, real-time spending, FTEs & GAO audits in interactive 3D.",
        href: "/transparency/government",
        icon: Sparkles,
        badge: "3D INTERACTIVE",
        featured: true,
      },
      {
        title: "On-Chain Transparency Protocol",
        desc: "EIP-2535 Diamond Standard on Ethereum mainnet — 5 facets, zero admin keys, Solidity specs.",
        href: "/transparency",
        icon: Layers,
        badge: "EIP-2535",
      },
    ],
  },
  {
    id: "archive",
    label: "Archive",
    matchPrefixes: ["/library"],
    href: "/library/papers",
  },
  {
    id: "organize",
    label: "Organize",
    matchPrefixes: ["/chapters", "/cities", "/documents"],
    items: [
      {
        title: "National Chapters & US Map",
        desc: "Interactive 52-jurisdiction map and 3,216 county chapters from the ground up.",
        href: "/chapters",
        icon: MapPin,
        badge: "3,216 COUNTIES",
      },
      {
        title: "29,880-City Municipal Search",
        desc: "Look up any city or town in the United States to connect with your local vanguard.",
        href: "/cities",
        icon: Building2,
        badge: "29,880 CITIES",
      },
      {
        title: "Official Documents & Ballot Access",
        desc: "11 print-ready PDFs (Constitution, Charter, Bylaws) + 52 state-by-state statutory filing guides.",
        href: "/documents",
        icon: FileText,
        badge: "11 PDFS · 52 STATES",
        featured: true,
      },
    ],
  },
];

export default function Navbar() {
  const pathname = usePathname() || "/";
  const { openCommandPalette } = useAppShell();
  const [scrolled, setScrolled] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setOpenGroup(null);
  }, [pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 1024) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenGroup(null);
        setMenuOpen(false);
      }
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleEnter = (id: string) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setOpenGroup(id);
  };

  const handleLeave = () => {
    closeTimerRef.current = setTimeout(() => setOpenGroup(null), 160);
  };

  return (
    <>
      <nav
        className={`mega-navbar ${scrolled || menuOpen || openGroup ? "scrolled" : ""}`}
        aria-label="Primary navigation"
      >
        {/* Brand */}
        <Link
          href="/"
          className="navbar-brand"
          style={{ display: "flex", alignItems: "center", gap: "11px", textDecoration: "none" }}
        >
          <Image
            src="/images/logo.png"
            alt="Anti-Federalist Party Logo"
            width={32}
            height={32}
            className="navbar-logo"
          />
          <span>Anti-Federalist</span>
        </Link>

        {/* Desktop 5-Pillar Mega-Navigation */}
        <div className="mega-nav-center">
          {NAV_GROUPS.map((group) => {
            const isActive = group.matchPrefixes.some((p) => pathname.startsWith(p));
            const isOpen = openGroup === group.id;

            if (group.href && !group.items) {
              return (
                <Link
                  key={group.id}
                  href={group.href}
                  className={`mega-nav-trigger ${isActive ? "active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {group.label}
                </Link>
              );
            }

            return (
              <div
                key={group.id}
                style={{ position: "relative" }}
                onMouseEnter={() => handleEnter(group.id)}
                onMouseLeave={handleLeave}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroup(isOpen ? null : group.id)}
                  className={`mega-nav-trigger ${isActive ? "active" : ""} ${isOpen ? "open" : ""}`}
                >
                  {group.label}
                  <ChevronDown
                    size={13}
                    style={{
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.22s ease",
                      opacity: 0.7,
                    }}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && group.items && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: MONUMENT_EASE }}
                      className="mega-dropdown"
                    >
                      <div className="mega-dropdown-grid">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setOpenGroup(null)}
                              className={`mega-dropdown-item ${item.featured ? "featured" : ""}`}
                            >
                              <div className="mega-dropdown-icon">
                                <Icon size={17} strokeWidth={1.7} />
                              </div>
                              <div>
                                <div className="mega-dropdown-title">
                                  {item.title}
                                  {item.badge && <span className="mega-badge">{item.badge}</span>}
                                </div>
                                <div className="mega-dropdown-desc">{item.desc}</div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Right Controls: Universal Search + Join CTA + Mobile Menu Toggle */}
        <div className="mega-nav-right">
          <button
            type="button"
            onClick={openCommandPalette}
            className="mega-search-btn"
            aria-label="Open universal search"
          >
            <Search size={14} style={{ color: "#2EC4B6" }} />
            <span className="hidden sm:inline">Search</span>
            <kbd className="mega-kbd hidden md:inline">⌘K</kbd>
          </button>

          <Link href="/#join" className="navbar-cta" style={{ color: "#08080F", fontWeight: 700 }}>
            Join the Movement
          </Link>

          <button
            type="button"
            className="navbar-mobile-toggle"
            aria-label="Toggle Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span style={menuOpen ? { transform: "translateY(7px) rotate(45deg)" } : {}} />
            <span style={menuOpen ? { opacity: 0 } : {}} />
            <span style={menuOpen ? { transform: "translateY(-7px) rotate(-45deg)" } : {}} />
          </button>
        </div>
      </nav>

      {/* Fullscreen Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: MONUMENT_EASE }}
            style={{
              position: "fixed",
              inset: 0,
              top: "var(--nav-height)",
              zIndex: 99,
              background: "rgba(8, 8, 15, 0.98)",
              backdropFilter: "blur(24px)",
              overflowY: "auto",
              padding: "1.5rem 1.25rem 3.5rem",
              borderTop: "1px solid rgba(46, 196, 182, 0.14)",
            }}
          >
            <div style={{ maxWidth: "560px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Quick Featured 3D Matrix Card */}
              <Link
                href="/transparency/government"
                onClick={() => setMenuOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.85rem",
                  padding: "1rem 1.1rem",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, rgba(13,115,119,0.22), rgba(201,169,78,0.1))",
                  border: "1px solid rgba(46,196,182,0.3)",
                  textDecoration: "none",
                }}
              >
                <Sparkles size={20} style={{ color: "#2EC4B6", flexShrink: 0 }} />
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "#F0EDE6", fontSize: "0.98rem" }}>
                    3D Federal Expansion Matrix (1789–2026)
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "rgba(240,237,230,0.6)" }}>
                    Explore 473 federal agencies, live spend & GAO audits
                  </div>
                </div>
              </Link>

              {NAV_GROUPS.map((group) => (
                <div key={group.id}>
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.66rem",
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "#2EC4B6",
                      marginBottom: "0.6rem",
                      paddingLeft: "0.25rem",
                    }}
                  >
                    {group.label}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                    {group.href && !group.items ? (
                      <Link
                        href={group.href}
                        onClick={() => setMenuOpen(false)}
                        style={{
                          padding: "0.75rem 0.9rem",
                          borderRadius: "10px",
                          background: "rgba(240,237,230,0.03)",
                          border: "1px solid rgba(240,237,230,0.06)",
                          color: "#F0EDE6",
                          fontWeight: 600,
                          fontSize: "0.92rem",
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.65rem",
                        }}
                      >
                        <BookOpen size={16} style={{ color: "#C9A94E" }} />
                        The Anti-Federalist Papers (85 Documents)
                      </Link>
                    ) : (
                      group.items?.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            style={{
                              padding: "0.75rem 0.9rem",
                              borderRadius: "10px",
                              background: "rgba(240,237,230,0.03)",
                              border: "1px solid rgba(240,237,230,0.06)",
                              color: "#F0EDE6",
                              textDecoration: "none",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                            }}
                          >
                            <Icon size={16} style={{ color: "#2EC4B6", flexShrink: 0 }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600, fontSize: "0.9rem", color: "#F0EDE6" }}>
                                {item.title}
                              </div>
                              <div style={{ fontSize: "0.72rem", color: "rgba(240,237,230,0.45)" }}>
                                {item.desc}
                              </div>
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              ))}

              <Link
                href="/#join"
                onClick={() => setMenuOpen(false)}
                className="btn-primary"
                style={{ width: "100%", textAlign: "center", padding: "0.95rem 1.5rem" }}
              >
                Join the Movement →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

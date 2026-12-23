"use client";

import Link from "next/link";
import Image from "next/image";
import { FOOTER_QUOTE } from "@/lib/constants";
import { Search, Sparkles } from "lucide-react";
import { useAppShell } from "./AppShell";

export default function Footer() {
  const { openCommandPalette } = useAppShell();

  return (
    <footer className="footer" style={{ borderTop: "1px solid rgba(240,237,230,0.06)" }}>
      <div className="footer-inner">
        <div className="footer-quote">
          <blockquote>&ldquo;{FOOTER_QUOTE.text}&rdquo;</blockquote>
          <cite>— {FOOTER_QUOTE.author}</cite>
        </div>

        <div className="footer-grid">
          <div className="footer-about">
            <div className="footer-about-title">
              <Image
                src="/images/logo.png"
                alt="Anti-Federalist Party"
                width={22}
                height={22}
                style={{ opacity: 0.92 }}
              />
              The Anti-Federalist Party
            </div>
            <p style={{ marginBottom: "1.25rem" }}>
              A political movement born in New Mexico, built for the nation.
              Carrying forward the vision of the founders who understood that
              liberty is only preserved when power remains close to the people.
            </p>
            <button
              type="button"
              onClick={openCommandPalette}
              className="mega-search-btn"
              style={{ fontSize: "0.75rem" }}
            >
              <Search size={13} style={{ color: "#2EC4B6" }} />
              Search 29,880 Cities, Papers &amp; Agencies
              <kbd className="mega-kbd">⌘K</kbd>
            </button>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Movement &amp; Action</div>
            <ul>
              <li><Link href="/manifesto">The Manifesto</Link></li>
              <li><Link href="/#pillars">Three Pillars</Link></li>
              <li><Link href="/#platform">The Platform</Link></li>
              <li><Link href="/chapters">52-Jurisdiction Chapters</Link></li>
              <li><Link href="/cities">29,880-City Directory</Link></li>
              <li><Link href="/documents">Documents &amp; Ballot Access</Link></li>
              <li><Link href="/#join">Join the Vanguard</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Evidence &amp; Transparency</div>
            <ul>
              <li>
                <Link
                  href="/transparency/government"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", color: "#2EC4B6", fontWeight: 600 }}
                >
                  <Sparkles size={12} /> 3D Federal Expansion Matrix
                </Link>
              </li>
              <li><Link href="/transparency">On-Chain Diamond Protocol</Link></li>
              <li><Link href="/compare/parties">Compare 11 Parties</Link></li>
              <li><Link href="/compare/politicians">Compare 16 Politicians</Link></li>
              <li><Link href="/refuting-the-federalist-papers">Refuting the Federalists</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Archive &amp; Connect</div>
            <ul>
              <li><Link href="/library/papers">85 Anti-Federalist Papers</Link></li>
              <li><Link href="/founders">13 Founding Dossiers</Link></li>
              <li><a href="mailto:contact@anti-federalists.com">contact@anti-federalists.com</a></li>
              <li><a href="mailto:chapters@anti-federalists.com">chapters@anti-federalists.com</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 The Anti-Federalist Party. All rights reserved.</span>
          <div className="footer-origin">
            <span style={{ display: "inline-flex", gap: "2px" }}>
              <span style={{ display: "block", width: "2px", height: "10px", background: "var(--teal-bright)", borderRadius: "1px" }} />
              <span style={{ display: "block", width: "2px", height: "10px", background: "var(--gold)", borderRadius: "1px" }} />
              <span style={{ display: "block", width: "2px", height: "10px", background: "var(--teal-bright)", borderRadius: "1px" }} />
            </span>
            Born in New Mexico · Built for 50 States
          </div>
        </div>
      </div>
    </footer>
  );
}

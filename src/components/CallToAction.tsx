"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Megaphone,
  Landmark,
  ScrollText,
  Zap,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { INVOLVEMENT } from "@/lib/constants";
import { STATES } from "@/data/state-requirements";
import {
  MonumentReveal,
  SpotlightCard,
  AnimatedCounter,
  CivicDivider,
  MONUMENT_EASE,
} from "./motion/MotionPrimitives";

const ICONS: Record<string, LucideIcon> = {
  Users,
  Megaphone,
  Landmark,
  ScrollText,
};

export default function CallToAction() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    state: "",
    involvement: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const matchedState = STATES.find(
    (s) => s.abbreviation.toLowerCase() === formData.state.toLowerCase() || s.name === formData.state
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const [first_name, ...lastNameParts] = formData.name.trim().split(" ");
    const last_name = lastNameParts.join(" ") || "N/A";

    const data = new FormData();
    data.append("form_slug", "anti-federalist-contact-form-2d0c8e80");
    data.append("source_url", window.location.href);
    if (document.referrer) data.append("referrer", document.referrer);

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has("utm_source")) data.append("utm_source", urlParams.get("utm_source")!);
    if (urlParams.has("utm_medium")) data.append("utm_medium", urlParams.get("utm_medium")!);
    if (urlParams.has("utm_campaign")) data.append("utm_campaign", urlParams.get("utm_campaign")!);

    data.append("first_name", first_name);
    data.append("last_name", last_name);
    data.append("email", formData.email);
    data.append("state", formData.state);
    data.append("how_can_we_help", formData.involvement);

    try {
      const res = await fetch("https://crm.basalthq.com/api/forms/submit", {
        method: "POST",
        body: data,
      });
      const result = await res.json();
      if (result.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(result.error || "Submission failed. Please verify your details and try again.");
      }
    } catch {
      setErrorMsg("Unable to reach the registration server. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section cta" id="join">
      <div className="section-inner">
        <MonumentReveal>
          <p className="section-label">08 · The Movement</p>
          <h2 className="section-title">Join the Anti-Federalists</h2>
          <p className="section-subtitle">
            This is not a spectator movement. The original Anti-Federalists
            changed the Constitution with the force of their conviction.
            We intend to do the same.
          </p>
          <CivicDivider accent="teal" />
        </MonumentReveal>

        <MonumentReveal delay={0.08}>
          <div
            className="cta-hero-image"
            style={{
              position: "relative",
              width: "100%",
              height: "clamp(200px, 28vw, 330px)",
              borderRadius: "16px",
              overflow: "hidden",
              border: "1px solid rgba(201,169,78,0.18)",
              marginBottom: "2.5rem",
              boxShadow: "0 16px 50px rgba(0,0,0,0.45)",
            }}
          >
            <Image
              src="/images/movement-rising.png"
              alt="The movement rising at dawn"
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              style={{ objectFit: "cover", objectPosition: "center 38%" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(8,8,15,0.15) 0%, rgba(8,8,15,0.72) 100%)",
              }}
            />
          </div>
        </MonumentReveal>

        <div className="cta-grid" style={{ marginTop: 0 }}>
          <MonumentReveal delay={0.1} className="h-full">
            <div className="cta-text h-full flex flex-col justify-center">
              <h3>
                The Republic Has Drifted.
                <br />
                Help Us Bring It Home.
              </h3>
              <p>
                Every signature of support strengthens our case for ballot
                access. Every volunteer expands our reach. Every voice
                amplifies the message that the people — not distant
                institutions — hold the sovereign authority.
              </p>

              <div className="cta-stats" style={{ marginBottom: "1.5rem" }}>
                <div
                  className="cta-stat"
                  style={{
                    padding: "1rem 0.75rem",
                    borderRadius: "12px",
                    background: "rgba(240,237,230,0.03)",
                    border: "1px solid rgba(240,237,230,0.07)",
                  }}
                >
                  <div className="cta-stat-num">2026</div>
                  <div className="cta-stat-label">Born in NM</div>
                </div>
                <div
                  className="cta-stat"
                  style={{
                    padding: "1rem 0.75rem",
                    borderRadius: "12px",
                    background: "rgba(240,237,230,0.03)",
                    border: "1px solid rgba(240,237,230,0.07)",
                  }}
                >
                  <div className="cta-stat-num">
                    <AnimatedCounter value={3216} />
                  </div>
                  <div className="cta-stat-label">Counties</div>
                </div>
                <div
                  className="cta-stat"
                  style={{
                    padding: "1rem 0.75rem",
                    borderRadius: "12px",
                    background: "rgba(240,237,230,0.03)",
                    border: "1px solid rgba(240,237,230,0.07)",
                  }}
                >
                  <div className="cta-stat-num" style={{ color: "var(--gold-light)" }}>
                    <AnimatedCounter value={29880} />
                  </div>
                  <div className="cta-stat-label">Cities</div>
                </div>
              </div>

              <p style={{ fontSize: "0.82rem", color: "var(--white-40)", margin: 0 }}>
                Founded across New Mexico&apos;s 33 counties · Scaling chapter-by-chapter across all 50 states, DC &amp; Puerto Rico.
              </p>
            </div>
          </MonumentReveal>

          <MonumentReveal delay={0.16} className="h-full">
            <SpotlightCard
              accent="teal"
              className="cta-form-card h-full"
              style={{
                background: "var(--surface-monolith)",
                border: "1px solid rgba(46,196,182,0.24)",
                backdropFilter: "blur(24px)",
              }}
            >
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="submitted"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: MONUMENT_EASE }}
                    style={{ textAlign: "center", padding: "1.5rem 0" }}
                  >
                    <CheckCircle2 size={44} strokeWidth={1.6} style={{ color: "var(--teal-bright)", margin: "0 auto 1rem" }} />
                    <h4 style={{ fontSize: "1.45rem", marginBottom: "0.5rem" }}>Welcome to the Movement</h4>
                    <p style={{ color: "var(--white-60)", marginBottom: "1.5rem" }}>
                      The founders would be proud. We&apos;ll be in touch with your next local organizing step.
                    </p>
                    <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
                      {matchedState ? (
                        <>
                          <Link
                            href={`/chapters/${matchedState.abbreviation.toLowerCase()}`}
                            className="btn-primary"
                            style={{ padding: "0.7rem 1.25rem", fontSize: "0.82rem" }}
                          >
                            Open {matchedState.name} Chapters <ArrowRight size={14} />
                          </Link>
                          <Link
                            href={`/documents/states/${matchedState.slug}`}
                            className="btn-ghost"
                            style={{ padding: "0.7rem 1.25rem", fontSize: "0.82rem" }}
                          >
                            {matchedState.abbreviation} Ballot Access Guide
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link href="/chapters" className="btn-primary" style={{ padding: "0.7rem 1.25rem", fontSize: "0.82rem" }}>
                            Find Your Chapter <ArrowRight size={14} />
                          </Link>
                          <Link href="/documents" className="btn-ghost" style={{ padding: "0.7rem 1.25rem", fontSize: "0.82rem" }}>
                            Download Activation Kit
                          </Link>
                        </>
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", marginBottom: "0.4rem" }}>
                      <Zap size={18} style={{ color: "var(--teal-bright)" }} />
                      <h4 style={{ margin: 0 }}>Stand With Us</h4>
                    </div>
                    <p>Join the movement to restore the founders&apos; vision.</p>

                    <form className="cta-form" onSubmit={handleSubmit}>
                      <input
                        type="text"
                        className="cta-input"
                        placeholder="Full Name"
                        required
                        aria-label="Full Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                      <input
                        type="email"
                        className="cta-input"
                        placeholder="Email Address"
                        required
                        aria-label="Email Address"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                      <div className="cta-input-row">
                        <select
                          className="cta-select"
                          aria-label="State or Jurisdiction"
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        >
                          <option value="">Select State</option>
                          {STATES.map((s) => (
                            <option key={s.slug} value={s.name}>
                              {s.name} ({s.abbreviation})
                            </option>
                          ))}
                        </select>
                        <select
                          className="cta-select"
                          aria-label="How can you help?"
                          value={formData.involvement}
                          onChange={(e) => setFormData({ ...formData, involvement: e.target.value })}
                        >
                          <option value="">How can you help?</option>
                          <option value="volunteer">Volunteer</option>
                          <option value="donate">Donate</option>
                          <option value="run">Run for Office</option>
                          <option value="policy">Draft Policy</option>
                          <option value="spread">Spread the Word</option>
                        </select>
                      </div>

                      {errorMsg && (
                        <div
                          role="alert"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.55rem",
                            padding: "0.75rem 0.9rem",
                            borderRadius: "8px",
                            background: "rgba(239, 68, 68, 0.1)",
                            border: "1px solid rgba(239, 68, 68, 0.3)",
                            color: "#FCA5A5",
                            fontSize: "0.82rem",
                          }}
                        >
                          <AlertCircle size={15} style={{ flexShrink: 0 }} />
                          <span>{errorMsg}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={isSubmitting}
                        style={{ opacity: isSubmitting ? 0.7 : 1 }}
                      >
                        {isSubmitting ? "Joining..." : "Join the Anti-Federalists →"}
                      </button>

                      {matchedState && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.5rem",
                            paddingTop: "0.5rem",
                            fontSize: "0.76rem",
                            color: "var(--white-60)",
                          }}
                        >
                          <span>Organizing in {matchedState.name}?</span>
                          <Link
                            href={`/documents/states/${matchedState.slug}`}
                            style={{ color: "var(--teal-bright)", fontWeight: 600 }}
                          >
                            View {matchedState.abbreviation} Filing Rules →
                          </Link>
                        </div>
                      )}
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </SpotlightCard>
          </MonumentReveal>
        </div>

        <div className="involve-grid" style={{ marginTop: "4rem" }}>
          {INVOLVEMENT.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <MonumentReveal key={item.title} delay={i * 0.06} className="h-full">
                <SpotlightCard
                  accent={i % 2 === 0 ? "teal" : "gold"}
                  className="involve-card h-full flex flex-col"
                  style={{
                    background: "var(--surface-panel)",
                    border: "1px solid var(--border-hairline)",
                    backdropFilter: "blur(20px)",
                  }}
                >
                  <div className="involve-icon">
                    {Icon && <Icon size={30} strokeWidth={1.5} />}
                  </div>
                  <div className="involve-title">{item.title}</div>
                  <div className="involve-desc flex-grow">{item.desc}</div>
                </SpotlightCard>
              </MonumentReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

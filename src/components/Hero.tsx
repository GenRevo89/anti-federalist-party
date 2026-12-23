"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { AnimatedCounter, Magnetic, MONUMENT_EASE } from "./motion/MotionPrimitives";

export default function Hero() {
  const prefersReduced = useReducedMotion();

  const fadeUp = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.78, delay, ease: MONUMENT_EASE },
        };

  return (
    <section className="hero" id="hero" style={{ paddingTop: "5.5rem", paddingBottom: "4.5rem" }}>
      <div className="hero-content" style={{ maxWidth: "980px" }}>
        <motion.div {...fadeUp(0.05)} style={{ marginBottom: "1.4rem" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.55rem",
              padding: "0.4rem 1rem",
              borderRadius: "999px",
              background: "rgba(13, 115, 119, 0.14)",
              border: "1px solid rgba(46, 196, 182, 0.28)",
              fontSize: "0.7rem",
              fontFamily: "var(--font-mono)",
              fontWeight: 600,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "var(--teal-bright)",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "var(--gold)",
                boxShadow: "0 0 10px var(--gold)",
              }}
            />
            Est. New Mexico · 2026
          </span>
        </motion.div>

        <motion.h1
          {...fadeUp(0.16)}
          className="hero-title"
          style={{ opacity: 1, animation: "none", marginBottom: "1.35rem" }}
        >
          THE
          <br />
          <em
            style={{
              background: "linear-gradient(135deg, #2EC4B6 0%, #7CECE1 52%, #C9A94E 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            ANTI-FEDERALIST
          </em>
          <br />
          PARTY
        </motion.h1>

        <motion.div
          initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.34, ease: MONUMENT_EASE }}
          style={{
            width: "140px",
            height: "2px",
            background: "linear-gradient(90deg, transparent, var(--teal-bright), var(--gold), transparent)",
            margin: "0 auto 1.35rem",
          }}
        />

        <motion.p
          {...fadeUp(0.42)}
          className="hero-pillars"
          style={{ opacity: 1, animation: "none", marginBottom: "1.25rem" }}
        >
          ACCESS <span>·</span> AGENCY <span>·</span> ACCOUNTABILITY
        </motion.p>

        <motion.p
          {...fadeUp(0.52)}
          className="hero-subtitle"
          style={{ opacity: 1, animation: "none", maxWidth: "650px", marginBottom: "2.15rem" }}
        >
          Restoring the vision of the founders who foresaw what America
          would become — and fought to prevent it. The republic has drifted.
          It is time to bring it home.
        </motion.p>

        <motion.div
          {...fadeUp(0.62)}
          className="hero-actions"
          style={{ opacity: 1, animation: "none" }}
        >
          <Magnetic>
            <a href="#join" className="btn-primary">
              Join the Movement
              <ArrowRight size={16} />
            </a>
          </Magnetic>
          <Magnetic>
            <Link href="/transparency/government" className="btn-gold">
              <Sparkles size={15} />
              Launch 1789–2026 3D Matrix
            </Link>
          </Magnetic>
          <a href="#prophecy" className="btn-ghost">
            Read the Prophecy
          </a>
        </motion.div>

        {/* Live Civic Telemetry Strip — Immediate clarity into what the site provides */}
        <motion.div {...fadeUp(0.78)} className="hero-telemetry">
          <Link href="/transparency/government" className="hero-telemetry-item">
            <span className="hero-telemetry-val">
              <AnimatedCounter value={473} />
            </span>
            <span className="hero-telemetry-lbl">Agencies Audited</span>
          </Link>
          <Link href="/library/papers" className="hero-telemetry-item">
            <span className="hero-telemetry-val" style={{ color: "var(--gold-light)" }}>
              <AnimatedCounter value={85} />
            </span>
            <span className="hero-telemetry-lbl">Founding Papers</span>
          </Link>
          <Link href="/chapters" className="hero-telemetry-item">
            <span className="hero-telemetry-val">
              <AnimatedCounter value={3216} />
            </span>
            <span className="hero-telemetry-lbl">County Chapters</span>
          </Link>
          <Link href="/cities" className="hero-telemetry-item">
            <span className="hero-telemetry-val" style={{ color: "var(--gold-light)" }}>
              <AnimatedCounter value={29880} />
            </span>
            <span className="hero-telemetry-lbl">Cities Mapped</span>
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.7 }}
        className="hero-scroll"
        style={{ opacity: 1, animation: "none", bottom: "1.25rem" }}
      >
        <span>Scroll</span>
        <div className="hero-scroll-line" />
      </motion.div>
    </section>
  );
}

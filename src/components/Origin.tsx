"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { MonumentReveal, CivicDivider } from "./motion/MotionPrimitives";

export default function Origin() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);

  return (
    <section ref={sectionRef} className="origin" id="origin" style={{ minHeight: "68vh" }}>
      <motion.div
        className="origin-image-wrap"
        style={prefersReduced ? undefined : { y, scale }}
      >
        <Image
          src="/images/nm-landscape.png"
          alt="New Mexico mesa landscape at golden hour"
          fill
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center 45%" }}
        />
        <div className="origin-overlay" />
      </motion.div>

      <div className="origin-content" style={{ maxWidth: "740px" }}>
        <MonumentReveal>
          <p className="section-label" style={{ color: "var(--gold-light)" }}>
            06 · The Origin
          </p>
          <h2 className="origin-title">Born in the Land of Enchantment</h2>
          <CivicDivider align="center" accent="gold" />
          <p className="origin-text">
            New Mexico — where the legendary light reveals everything and hides nothing.
            Where the distance between the people and their government has always been
            measured in more than miles. Where communities have governed themselves since
            before the republic existed.
          </p>
          <p className="origin-text">
            This is where the Anti-Federalist Party was born — not in a boardroom or a
            think tank, but in the recognition that the founders who feared consolidation
            were right. The system has become exactly what they warned it would become.
            And the correction must begin here, from the ground up, the way they intended.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.85rem", flexWrap: "wrap", marginTop: "1.75rem" }}>
            <Link href="/chapters/nm" className="btn-gold" style={{ padding: "0.7rem 1.4rem", fontSize: "0.84rem" }}>
              <MapPin size={15} />
              Explore New Mexico HQ (33 Counties)
            </Link>
            <Link href="/documents/states/new-mexico" className="btn-ghost" style={{ padding: "0.7rem 1.4rem", fontSize: "0.84rem" }}>
              NM Filing Guide <ArrowRight size={14} />
            </Link>
          </div>
        </MonumentReveal>
      </div>
    </section>
  );
}

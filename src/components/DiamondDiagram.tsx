"use client";

import { motion, useReducedMotion } from "framer-motion";

export interface DiamondFacetItem {
  name: string;
  tag: string;
  color: string;
}

const NODE_POSITIONS: [number, number][] = [
  [105, 58],   // 0: Registry (top-left)
  [455, 58],   // 1: Treasury (top-right)
  [500, 178],  // 2: Governance (mid-right)
  [410, 282],  // 3: Endorsement (bottom-right)
  [150, 282],  // 4: Audit (bottom-left)
];

const CENTER: [number, number] = [280, 168];

export default function DiamondDiagram({
  facets,
  activeIndex,
  onSelect,
}: {
  facets: DiamondFacetItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const prefersReduced = useReducedMotion();
  const activeColor = facets[activeIndex]?.color || "#2EC4B6";

  return (
    <div
      style={{
        position: "relative",
        borderRadius: "16px",
        border: "1px solid rgba(139, 92, 246, 0.22)",
        background:
          "radial-gradient(circle at 50% 48%, rgba(46, 196, 182, 0.08), rgba(8, 8, 15, 0.88) 72%)",
        padding: "1rem",
        overflow: "hidden",
      }}
    >
      <svg
        viewBox="0 0 560 350"
        role="img"
        aria-label="Interactive EIP-2535 Diamond Proxy Architecture Diagram"
        style={{ width: "100%", height: "auto", display: "block" }}
      >
        <defs>
          <radialGradient id="diamondCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={activeColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={activeColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ethLedgerLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(46,196,182,0)" />
            <stop offset="50%" stopColor="rgba(46,196,182,0.5)" />
            <stop offset="100%" stopColor="rgba(46,196,182,0)" />
          </linearGradient>
        </defs>

        {/* Subtle architectural compass rings */}
        <circle cx={CENTER[0]} cy={CENTER[1]} r="118" fill="none" stroke="rgba(240,237,230,0.05)" strokeDasharray="3 5" />
        <circle cx={CENTER[0]} cy={CENTER[1]} r="76" fill="none" stroke="rgba(46,196,182,0.12)" />
        <circle cx={CENTER[0]} cy={CENTER[1]} r="95" fill="url(#diamondCoreGlow)" />

        {/* Spoke lines & animated telemetry packets between Diamond Core and each Facet */}
        {facets.map((facet, i) => {
          const [nx, ny] = NODE_POSITIONS[i] || [280, 50];
          const isActive = i === activeIndex;
          return (
            <g key={facet.name}>
              <line
                x1={CENTER[0]}
                y1={CENTER[1]}
                x2={nx}
                y2={ny}
                stroke={isActive ? facet.color : "rgba(240,237,230,0.14)"}
                strokeWidth={isActive ? 2.2 : 1}
                strokeDasharray={isActive ? "none" : "4 4"}
              />
              {!prefersReduced && (
                <motion.circle
                  r={isActive ? 4 : 2.2}
                  fill={facet.color}
                  initial={{ cx: CENTER[0], cy: CENTER[1], opacity: 0 }}
                  animate={{
                    cx: [CENTER[0], nx],
                    cy: [CENTER[1], ny],
                    opacity: isActive ? [0.2, 1, 0.2] : [0, 0.45, 0],
                  }}
                  transition={{
                    duration: isActive ? 1.5 : 3.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.3,
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Central EIP-2535 Diamond Proxy Crystal */}
        <g transform={`translate(${CENTER[0]}, ${CENTER[1]})`}>
          <motion.polygon
            points="0,-46 40,0 0,46 -40,0"
            fill="rgba(10, 12, 22, 0.94)"
            stroke={activeColor}
            strokeWidth="2"
            animate={prefersReduced ? undefined : { scale: [1, 1.04, 1] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <polygon
            points="0,-29 25,0 0,29 -25,0"
            fill={`${activeColor}18`}
            stroke="rgba(240,237,230,0.28)"
            strokeWidth="1"
          />
          <text
            y="-4"
            textAnchor="middle"
            fill="#F0EDE6"
            fontSize="10"
            fontWeight="700"
            fontFamily="var(--font-mono)"
            letterSpacing="1.2"
          >
            EIP-2535
          </text>
          <text
            y="10"
            textAnchor="middle"
            fill={activeColor}
            fontSize="8.5"
            fontWeight="600"
            fontFamily="var(--font-mono)"
            letterSpacing="1.4"
          >
            DIAMOND
          </text>
        </g>

        {/* Interactive Clickable Facet Nodes */}
        {facets.map((facet, i) => {
          const [nx, ny] = NODE_POSITIONS[i] || [280, 50];
          const isActive = i === activeIndex;
          return (
            <g
              key={facet.name}
              transform={`translate(${nx}, ${ny})`}
              onClick={() => onSelect(i)}
              style={{ cursor: "pointer" }}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${facet.name}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(i);
                }
              }}
            >
              {isActive && !prefersReduced && (
                <motion.rect
                  x="-74"
                  y="-25"
                  width="148"
                  height="50"
                  rx="12"
                  fill="none"
                  stroke={facet.color}
                  strokeWidth="1.5"
                  initial={{ opacity: 0.8, scale: 1 }}
                  animate={{ opacity: [0.65, 0.15, 0.65], scale: [1, 1.05, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <rect
                x="-68"
                y="-21"
                width="136"
                height="42"
                rx="10"
                fill={isActive ? "rgba(12, 18, 28, 0.96)" : "rgba(10, 10, 18, 0.86)"}
                stroke={isActive ? facet.color : "rgba(240,237,230,0.14)"}
                strokeWidth={isActive ? 1.8 : 1}
              />
              <text
                y="-4"
                textAnchor="middle"
                fill={facet.color}
                fontSize="8"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                letterSpacing="1.6"
              >
                {facet.tag}
              </text>
              <text
                y="11"
                textAnchor="middle"
                fill={isActive ? "#F0EDE6" : "rgba(240,237,230,0.72)"}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="var(--font-display)"
              >
                {facet.name.replace(" Facet", "")}
              </text>
            </g>
          );
        })}

        {/* Bottom Immutable Ethereum Mainnet Anchor Bar */}
        <line x1="60" y1="322" x2="500" y2="322" stroke="url(#ethLedgerLine)" strokeWidth="1.5" />
        <text
          x="280"
          y="339"
          textAnchor="middle"
          fill="rgba(240,237,230,0.55)"
          fontSize="9"
          fontFamily="var(--font-mono)"
          letterSpacing="1.8"
        >
          ETHEREUM MAINNET · ~12s FINALITY · ZERO ADMIN KEYS · CLICK ANY FACET
        </text>
      </svg>
    </div>
  );
}

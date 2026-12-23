"use client";

import { useState } from "react";
import { Copy, Check, Clock, Type } from "lucide-react";

export default function PaperReader({
  paragraphs,
  citation,
  wordCount,
}: {
  paragraphs: string[];
  citation: string;
  wordCount: number;
}) {
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");
  const [copied, setCopied] = useState(false);

  const fontSize = fontScale === "lg" ? "1.22rem" : fontScale === "sm" ? "0.96rem" : "1.08rem";
  const mins = Math.max(1, Math.round(wordCount / 220));

  const copyCitation = () => {
    navigator.clipboard?.writeText(citation);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="paper-article">
      {/* Reading Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.75rem",
          paddingBottom: "1.25rem",
          marginBottom: "1.75rem",
          borderBottom: "1px solid rgba(240, 237, 230, 0.08)",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.55rem",
            fontFamily: "var(--font-mono)",
            fontSize: "0.72rem",
            color: "var(--gold-light)",
          }}
        >
          <Clock size={13} />
          <span>{wordCount > 0 ? `${wordCount.toLocaleString()} words · ~${mins} min read` : "Historical Record"}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "2px",
              padding: "3px",
              borderRadius: "7px",
              background: "rgba(240,237,230,0.04)",
              border: "1px solid rgba(240,237,230,0.08)",
            }}
            aria-label="Reading text size"
          >
            <Type size={12} style={{ color: "var(--white-40)", margin: "0 5px" }} />
            {(["sm", "md", "lg"] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontScale(sz)}
                style={{
                  padding: "3px 8px",
                  borderRadius: "5px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  background: fontScale === sz ? "rgba(201,169,78,0.22)" : "transparent",
                  color: fontScale === sz ? "var(--gold-light)" : "var(--white-40)",
                }}
              >
                {sz === "sm" ? "A-" : sz === "md" ? "A" : "A+"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={copyCitation}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "5px 10px",
              borderRadius: "7px",
              background: "rgba(240,237,230,0.04)",
              border: "1px solid rgba(240,237,230,0.1)",
              color: copied ? "#2EC4B6" : "var(--white-60)",
              fontSize: "0.7rem",
              fontFamily: "var(--font-mono)",
              cursor: "pointer",
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Cited" : "Cite"}
          </button>
        </div>
      </div>

      {/* Optimal 68ch Reading Measure */}
      <div style={{ maxWidth: "68ch", margin: "0 auto" }}>
        {paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className="paper-paragraph"
            style={{ fontSize, lineHeight: 1.88, transition: "font-size 0.2s ease" }}
          >
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}

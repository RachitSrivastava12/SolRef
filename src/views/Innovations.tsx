import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Layout from "../components/Layout";
import { iconFor } from "../lib/concepts-meta";
import { innovations } from "../lib/innovations";
import CommitmentExplorer from "../components/CommitmentExplorer";

export default function Innovations({ explorer }: { explorer?: ReactNode } = {}) {
  const location = useLocation();

  useEffect(() => {
    const targetId = location.hash.slice(1);
    if (!targetId) return;
    requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ block: "center" }));
  }, [location.hash]);

  return (
    <Layout>
      <div className="shell" style={{ position: "relative", zIndex: 1, paddingTop: 56 }}>
        <div className="page-heading">
          <div className="eyebrow reveal">Core architecture</div>
          <h1 className="page-title reveal" style={{ animationDelay: ".05s" }}>{innovations.length} protocol systems.</h1>
          <p className="page-subtitle reveal" style={{ animationDelay: ".1s" }}>
            The core mechanisms behind Solana throughput — from the network clock to parallel execution and
            data propagation — plus recent protocol and infrastructure changes now reshaping it.
          </p>
        </div>

        <div className="doc-list" style={{ marginBottom: 64 }}>
          {innovations.map((inv) => {
            const anchorId = `innovation-${inv.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
            const body = (
              <>
                <span className="doc-row__icon">{iconFor(inv.icon)}</span>
                <div>
                  <div className="doc-row__title">
                    <strong>{inv.name}</strong>
                    <span>{inv.mechanism}</span>
                  </div>
                  <p>{inv.impact}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {inv.statusLabel && <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--neon-green)", border: "1px solid rgba(20,241,149,.3)", borderRadius: 99, padding: "3px 8px" }}>{inv.statusLabel}</span>}
                  {!inv.statusLabel && inv.frontier && <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--neon-green)", border: "1px solid rgba(20,241,149,.3)", borderRadius: 99, padding: "3px 8px" }}>2025</span>}
                  {inv.legacy && <span className="doc-muted" style={{ color: "var(--sol-yellow)" }}>legacy</span>}
                  {inv.conceptId && <ArrowRight size={14} style={{ color: "var(--text-dim)" }} />}
                </div>
              </>
            );
            return inv.conceptId ? (
              <Link key={inv.name} id={anchorId} to={`/docs/${inv.conceptId}`} className="doc-row">{body}</Link>
            ) : (
              <div key={inv.name} id={anchorId} className="doc-row" style={{ scrollMarginTop: "calc(var(--nav-h) + 20px)" }}>{body}</div>
            );
          })}
        </div>

        <div className="eyebrow" style={{ marginBottom: 8 }}>Interactive</div>
        <h2 className="section-title" style={{ marginBottom: 8 }}>Commitment states</h2>
        <p style={{ fontSize: 16, color: "var(--text-mid)", maxWidth: 560, marginBottom: 26 }}>
          Alpenglow is live: <span className="mono" style={{ color: "var(--text)" }}>processed</span> stays provisional, while <span className="mono" style={{ color: "var(--text)" }}>confirmed</span> and <span className="mono" style={{ color: "var(--text)" }}>finalized</span> describe the same mainnet state.
        </p>

        {explorer ?? <CommitmentExplorer />}

        <Link to="/lifecycle" className="grad-border" style={{ borderRadius: "var(--r-lg)", padding: "26px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>See how a transaction reaches finality</div>
            <div style={{ fontSize: 13.5, color: "var(--text-dim)" }}>Walk the full six-step lifecycle, with the trigger behind each stage.</div>
          </div>
          <ArrowRight size={18} style={{ color: "var(--text)", flexShrink: 0 }} />
        </Link>
      </div>
    </Layout>
  );
}

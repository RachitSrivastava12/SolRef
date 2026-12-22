import { useState } from "react";
import { txStates } from "../lib/innovations";

/** Interactive commitment-level explorer (hydrated island on /innovations). */
export default function CommitmentExplorer() {
  const [state, setState] = useState(0);
  const cur = txStates[state];
  return (
    <div className="card" style={{ padding: 0, overflow: "hidden", marginBottom: 40 }}>
          <div style={{ padding: "26px 28px", background: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: cur.color }} />
              <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: 0 }}>{cur.label}</span>
              {cur.key === "finalized" && <span className="mono" style={{ fontSize: 11, padding: "3px 9px", borderRadius: 99, border: `1px solid ${cur.color}`, color: cur.color }}>◆ same state as confirmed</span>}
            </div>
            <p style={{ fontSize: 14.5, color: "var(--text-mid)", marginTop: 12, lineHeight: 1.6 }}>{cur.definition}</p>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 12, fontSize: 13.5, color: cur.color }}>
              <span style={{ marginTop: 1 }}>→</span><span>{cur.ux}</span>
            </div>
          </div>
          <div style={{ display: "flex", padding: 14, gap: 10 }}>
            {txStates.map((s, i) => (
              <button key={s.key} onClick={() => setState(i)}
                style={{ flex: 1, padding: "13px 10px", borderRadius: 10, border: `1px solid ${i === state ? "var(--text)" : "var(--line-2)"}`, background: i === state ? "var(--text)" : "var(--surface-2)", color: i === state ? "var(--bg)" : "var(--text-dim)", fontWeight: 600, fontSize: 13.5, transition: "background .18s var(--ease-out), border-color .18s var(--ease-out), color .18s var(--ease-out)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <span className="mono" style={{ fontSize: 10, opacity: .7 }}>{i + 1}</span>
                {s.label}
              </button>
            ))}
          </div>
        </div>
  );
}

// Build-time Open Graph cards (1200×630 PNG), rendered with satori → resvg.
// No headless browser is needed, so this runs in a plain Vercel build.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const require = createRequire(import.meta.url);
const font = (pkg: string, file: string) => readFileSync(require.resolve(`${pkg}/files/${file}`));

let fonts: Parameters<typeof satori>[1]["fonts"] | undefined;
function loadFonts() {
  fonts ??= [
    { name: "Geist", data: font("@fontsource/geist-sans", "geist-sans-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Geist", data: font("@fontsource/geist-sans", "geist-sans-latin-700-normal.woff"), weight: 700, style: "normal" },
    { name: "Geist", data: font("@fontsource/geist-sans", "geist-sans-latin-800-normal.woff"), weight: 800, style: "normal" },
    { name: "Mono", data: font("@fontsource/jetbrains-mono", "jetbrains-mono-latin-500-normal.woff"), weight: 500, style: "normal" },
  ];
  return fonts;
}

export interface OgCard {
  /** Small mono label above the title, e.g. "Reference · Consensus". */
  eyebrow: string;
  title: string;
  description?: string;
  /** Site path shown in the footer, e.g. "/docs/alpenglow". */
  path: string;
}

const clamp = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, "")}…` : s);
// Strip inline markdown (`code`, **bold**, [link](url)) so descriptions read as plain text.
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*_]/g, "");

export async function renderOgSvg(card: OgCard): Promise<string> {
  const title = clamp(card.title, 70);
  const titleSize = title.length > 40 ? 60 : 76;
  const tree = (
    <div style={{ width: 1200, height: 630, display: "flex", background: "#000", color: "#fafafa", fontFamily: "Geist", position: "relative" }}>
      {/* hairline grid, as on the site */}
      <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex", backgroundImage: "linear-gradient(#141414 1px, transparent 1px), linear-gradient(90deg, #141414 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, display: "flex", background: "#14f195" }} />
      {/* satori adds padding outside width/height, so the content frame is positioned explicitly */}
      <div style={{ position: "absolute", top: 56, left: 72, width: 1056, height: 524, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 18, height: 18, background: "#14f195", borderRadius: 4, display: "flex" }} />
        <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: -0.5 }}>SolRef</div>
        <div style={{ fontFamily: "Mono", fontSize: 18, color: "#767676", marginLeft: 10 }}>Solana engineering reference</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "flex-end" }}>
        <div style={{ fontFamily: "Mono", fontSize: 22, color: "#14f195", textTransform: "uppercase", letterSpacing: 3, marginBottom: 18 }}>{card.eyebrow}</div>
        <div style={{ fontSize: titleSize, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1050 }}>{title}</div>
        {card.description && (
          <div style={{ fontSize: 26, color: "#b2b2b2", lineHeight: 1.38, marginTop: 22, maxWidth: 1000 }}>{clamp(plain(card.description), 128)}</div>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 36, paddingTop: 22, borderTop: "1px solid #2a2a2a", fontFamily: "Mono", fontSize: 20, color: "#767676" }}>
        <div style={{ display: "flex" }}>solref.fun{card.path === "/" ? "" : card.path}</div>
        <div style={{ display: "flex" }}>Independent · open source</div>
      </div>
      </div>
    </div>
  );
  return satori(tree, { width: 1200, height: 630, fonts: loadFonts() });
}

export async function renderOgPng(card: OgCard): Promise<Buffer> {
  const svg = await renderOgSvg(card);
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

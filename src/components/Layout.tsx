import type { CSSProperties, ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Command, Menu, X, ExternalLink, Sun, Moon } from "lucide-react";
import { Wordmark } from "./Brand";
import { NAV, SITE } from "../lib/site";

export default function Layout({ children, wide }: { children: ReactNode; wide?: boolean }) {
  // Static markup: scroll state, the mobile menu and search are wired by the
  // inline script in BaseLayout.astro and the SearchIsland (data-* hooks).
  const loc = useLocation();

  const isActive = (to: string) => {
    const item = NAV.find((n) => n.to === to);
    const prefixes = item?.match ?? [to];
    return prefixes.some((p) => loc.pathname === p || loc.pathname.startsWith(`${p}/`));
  };
  const isLanding = loc.pathname === "/";

  const dockStyle: CSSProperties = {
    pointerEvents: "auto",
    position: "relative",
    width: "100%",
    maxWidth: wide ? 1360 : 1120,
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    alignItems: "center",
    gap: 12,
    height: 58,
    padding: "0 8px 0 18px",
    borderRadius: 18,
    
    backdropFilter: "blur(20px) saturate(150%)",
    WebkitBackdropFilter: "blur(20px) saturate(150%)",
        transition: "background .3s var(--ease-out), border-color .3s var(--ease-out), box-shadow .3s var(--ease-out)",
  };
  const linkBase: CSSProperties = {
    fontSize: 13, fontWeight: 550, letterSpacing: ".01em",
    padding: "7px 13px", borderRadius: 11, lineHeight: 1,
    transition: "background .18s var(--ease-out), color .18s var(--ease-out)",
  };

  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      {/* FLOATING NAV DOCK */}
      <header className="site-header" data-site-header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 60, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <nav className="dock" aria-label="Primary" style={dockStyle}>
          {/* left: brand */}
          <Link to="/" aria-label="SolRef home" style={{ justifySelf: "start", display: "inline-flex", alignItems: "center" }}><Wordmark /></Link>

          {/* center: nav links */}
          <div className="nav-desktop" style={{ display: "flex", alignItems: "center", gap: 2, justifySelf: "center" }}>
            {NAV.map((n) => {
              const on = isActive(n.to);
              return (
                <Link key={n.to} to={n.to}
                  className="nav-link" aria-current={on ? "page" : undefined}
                  style={{ ...linkBase, color: on ? "var(--text)" : "var(--text-dim)", background: on ? "var(--surface-3)" : "transparent" }}>
                  {n.label}
                </Link>
              );
            })}
          </div>

          {/* right: search */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, justifySelf: "end" }}>
            <button type="button" data-open-search className="nav-desktop nav-search" aria-label="Search (⌘K)"
              style={{ display: "flex", alignItems: "center", gap: 9, height: 38, padding: "0 11px 0 13px", borderRadius: 11, background: "var(--surface-2)", border: "1px solid var(--line)", color: "var(--text-dim)", fontSize: 13 }}>
              <Search size={14} /> <span className="nav-search-label">Search</span>
              <kbd style={{ display: "inline-flex", alignItems: "center", gap: 2 }}><Command size={10} />K</kbd>
            </button>
            <button type="button" className="icon-btn" data-theme-toggle aria-label="Switch theme" title="Switch theme">
              <span className="theme-icon-dark" aria-hidden="true"><Moon size={16} /></span>
              <span className="theme-icon-light" aria-hidden="true"><Sun size={16} /></span>
            </button>
            <button type="button" className="nav-mobile" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu" style={{ background: "transparent", border: "none", color: "var(--text)", display: "none", alignItems: "center", justifyContent: "center", width: 40, height: 40 }} aria-label="Menu">
              <span className="menu-icon-open"><Menu size={22} /></span>
              <span className="menu-icon-close"><X size={22} /></span>
            </button>
          </div>

          {/* mobile dropdown — anchored under the dock */}
          {(
            <div id="mobile-menu" className="nav-mobile mobile-menu" data-mobile-menu hidden style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0, display: "none", flexDirection: "column", padding: 10, borderRadius: 16, border: "1px solid var(--line-2)", background: "var(--menu-bg)", backdropFilter: "blur(20px)", boxShadow: "var(--shadow-lg)" }}>
              {NAV.map((n) => (
                <Link key={n.to} to={n.to} style={{ padding: "11px 14px", borderRadius: 10, color: isActive(n.to) ? "var(--text)" : "var(--text-mid)", background: isActive(n.to) ? "var(--surface-2)" : "transparent" }} aria-current={isActive(n.to) ? "page" : undefined}>
                  <span style={{ display: "block", fontSize: 15, fontWeight: 600 }}>{n.label}</span>
                  <span style={{ display: "block", fontSize: 12.5, color: "var(--text-dim)", marginTop: 2 }}>{n.blurb}</span>
                </Link>
              ))}
              <button type="button" data-open-search style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 9, padding: "12px 14px", borderRadius: 10, background: "var(--surface-2)", border: "1px solid var(--line)", color: "var(--text)", fontSize: 15 }}>
                <Search size={16} /> Search concepts
              </button>
            </div>
          )}
        </nav>
      </header>

      <main id="main" tabIndex={-1} style={{ position: "relative", zIndex: 1, background: "var(--bg)", paddingTop: isLanding ? 0 : 84 }}>{children}</main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className={wide ? "shell-wide" : "shell"} style={{ padding: "40px 28px 32px" }}>
          <div className="site-footer__grid">
            <div style={{ maxWidth: 320 }}>
              <Wordmark />
              <p style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 14, lineHeight: 1.65 }}>
                An independent Solana engineering reference. Protocol status is checked against chain state and package registries.
                Machine checks are not expert review, and every page says which one it has had.
              </p>
            </div>
            <FootCol title="SolRef" links={[["Reference", "/docs"], ["Guides", "/learn"], ["Research", "/research"], ["Radar", "/radar"], ["Labs", "/labs"], ["Resources", "/resources"]]} />
            <FootCol title="Trust" links={[["How verification works", "/radar/method"], ["Report an error", `${SITE.repo}/issues/new?labels=correction`], ["Source on GitHub", SITE.repo]]} />
            <FootCol title="Elsewhere" links={[["Solana Docs", "https://solana.com/docs"], ["SIMDs", "https://github.com/solana-foundation/solana-improvement-documents"], ["Anchor", "https://www.anchor-lang.com"], ["Follow on X", "https://x.com/soldotref"]]} />
          </div>
          <div className="site-footer__base mono">
            <span>Content GPL-3.0-only · not affiliated with the Solana Foundation, Anza or Firedancer</span>
            <span>Built as static HTML</span>
          </div>
        </div>
      </footer>

      <style>{`
        .nav-link:hover { color: var(--text) !important; background: var(--surface-2); }
        .site-header { padding: 16px; transition: padding .3s var(--ease-out); }
        .site-header.is-scrolled { padding: 10px 16px; }
        .dock { background: var(--header-bg); border: 1px solid var(--line); }
        .site-header.is-scrolled .dock { background: var(--header-bg-scrolled); border-color: var(--line-2); box-shadow: var(--shadow-lg); }
        .icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 11px; background: transparent; border: 1px solid transparent; color: var(--text-dim); }
        .icon-btn:hover { color: var(--text); background: var(--surface-2); border-color: var(--line); }
        .theme-icon-light { display: none; }
        [data-theme="light"] .theme-icon-light { display: inline-flex; }
        [data-theme="light"] .theme-icon-dark { display: none; }
        .site-footer { border-top: 1px solid var(--line); margin-top: 88px; background: var(--bg); }
        .site-footer__grid { display: grid; grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr)); gap: 40px; }
        .site-footer__base { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--line); font-size: 11.5px; color: var(--text-dim); }
        @media (max-width: 760px) { .site-footer__grid { grid-template-columns: 1fr 1fr; } .site-footer__grid > :first-child { grid-column: 1 / -1; } }
        .menu-icon-close { display: none; }
        [data-menu-toggle][aria-expanded="true"] .menu-icon-open { display: none; }
        [data-menu-toggle][aria-expanded="true"] .menu-icon-close { display: inline-flex; }
        .mobile-menu[hidden] { display: none !important; }
        .footer-social:hover { border-color: var(--line-3) !important; color: var(--text) !important; }
        .nav-search:hover { border-color: var(--line-2); color: var(--text); }
        @media (max-width: 1040px) {
          .nav-search-label { display: none; }
        }
        @media (max-width: 920px) {
          .nav-desktop { display: none !important; }
          .nav-mobile { display: flex !important; }
          .dock { grid-template-columns: 1fr auto !important; }
        }
      `}</style>
    </div>
  );
}

function FootCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 14 }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {links.map(([label, to]) => /^https?:/.test(to) ? (
          <a key={label} href={to} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13.5, color: "var(--text-mid)", display: "inline-flex", alignItems: "center", gap: 5 }}>{label} <ExternalLink size={11} /></a>
        ) : (
          <Link key={label} to={to} style={{ fontSize: 13.5, color: "var(--text-mid)" }}>{label}</Link>
        ))}
      </div>
    </div>
  );
}

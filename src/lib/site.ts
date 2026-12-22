// Site-wide constants. The repository is public; edit and report links point at it.
export const SITE = {
  url: "https://www.solref.fun",
  repo: "https://github.com/RachitSrivastava12/SolRef",
  branch: "main",
};

/** "Edit this page" link for a repository file. */
export const editUrl = (file: string) => `${SITE.repo}/edit/${SITE.branch}/${file}`;

/** Pre-filled "report an error" issue for a page. Contains only the public page URL. */
export function reportUrl(title: string, path: string) {
  const q = new URLSearchParams({
    title: `Correction: ${title}`,
    body: `Page: ${SITE.url}${path}\n\nWhat is wrong:\n\nPrimary source showing the correct information:\n`,
    labels: "correction",
  });
  return `${SITE.repo}/issues/new?${q.toString()}`;
}

export interface NavItem { to: string; label: string; match: string[]; blurb: string }
export const NAV: NavItem[] = [
  { to: "/docs", label: "Reference", match: ["/docs", "/innovations"], blurb: "How each part of Solana works, one page per concept" },
  { to: "/learn", label: "Guides", match: ["/learn", "/deep-dives", "/guides"], blurb: "Ordered paths through the execution, consensus and runtime stack" },
  { to: "/research", label: "Research", match: ["/research"], blurb: "Frontier work: proposals, client architecture and cryptography" },
  { to: "/radar", label: "Radar", match: ["/radar"], blurb: "What changed on Solana, verified against chain and registries" },
  { to: "/labs", label: "Labs", match: ["/labs", "/lifecycle", "/sandwich", "/tools"], blurb: "Interactive models you can step through" },
];

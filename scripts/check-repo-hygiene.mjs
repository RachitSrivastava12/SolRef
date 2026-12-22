#!/usr/bin/env node
// Repository hygiene gate. Fails when tracked (or staged) files include
// browser profiles, automation artifacts, env files, private keys, or
// oversized binaries. Prints file paths only — never file contents.
//
// Usage:
//   node scripts/check-repo-hygiene.mjs            # check tracked files
//   node scripts/check-repo-hygiene.mjs --staged   # check the staged index only
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";

const staged = process.argv.includes("--staged");
const MAX_BYTES = 2 * 1024 * 1024; // 2 MiB; larger assets need an explicit allowlist entry

// Paths that may legitimately exceed MAX_BYTES or match a rule below.
const ALLOW = new Set([
  "package-lock.json",
]);

const RULES = [
  { id: "automation-artifact", test: (p) => /(^|\/)\.codex[^/]*\//.test(p), why: "coding-agent / automation artifact directory" },
  { id: "browser-profile", test: (p) => /(^|\/)(chrome-profile[^/]*|User Data)\//i.test(p), why: "browser profile directory" },
  { id: "browser-db", test: (p) => /(^|\/)(Cookies|Login Data( For Account)?|Web Data|Account Web Data|History|Local State|Secure Preferences|Trust Tokens)(-journal)?$/.test(p), why: "browser database (cookies, logins, history, autofill)" },
  { id: "browser-storage", test: (p) => /(^|\/)(Local Storage|Session Storage|IndexedDB|Sessions|Sync Data)\//.test(p), why: "browser storage directory" },
  { id: "env-file", test: (p) => /(^|\/)\.env(\..+)?$/.test(p) && !/\.env\.example$/.test(p), why: "environment file (may contain secrets)" },
  { id: "private-key", test: (p) => /\.(pem|p12|pfx|key)$/i.test(p) || /(^|\/)id_(rsa|ed25519|ecdsa)$/.test(p), why: "private key material" },
  { id: "solana-keypair", test: (p) => /(^|\/)(id|keypair|wallet|deployer|authority)[^/]*\.json$/i.test(p), why: "possible Solana keypair JSON (64-byte secret key array)" },
  { id: "build-output", test: (p) => /^(dist|\.astro|\.vercel)\//.test(p), why: "build output" },
];

function list() {
  const args = staged ? ["diff", "--cached", "--name-only", "--diff-filter=AM", "-z"] : ["ls-files", "-z"];
  return execFileSync("git", args, { encoding: "utf8" }).split("\0").filter(Boolean);
}

const problems = [];
for (const path of list()) {
  if (ALLOW.has(path)) continue;
  for (const rule of RULES) {
    if (rule.test(path)) problems.push(`${rule.id}: ${path} — ${rule.why}`);
  }
  try {
    const { size } = statSync(path);
    if (size > MAX_BYTES) problems.push(`oversized: ${path} — ${(size / 1048576).toFixed(1)} MiB (limit ${MAX_BYTES / 1048576} MiB)`);
  } catch {
    // Deleted in the working tree; nothing to measure.
  }
}

if (problems.length) {
  console.error(`Repository hygiene check failed (${problems.length}):\n` + problems.map((p) => `  - ${p}`).join("\n"));
  console.error("\nRemove these files from the index (git rm --cached <path>) and add an ignore rule.");
  process.exit(1);
}
console.log(`Repository hygiene OK (${staged ? "staged" : "tracked"} files checked).`);

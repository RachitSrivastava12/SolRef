import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Radar entries: authored explanation; status is never authored. It is derived
// at build time from verification/snapshot (see src/lib/radar-status.ts).
const radar = defineCollection({
  loader: glob({ pattern: "*.md", base: "./content/radar" }),
  schema: z
    .object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      title: z.string().min(8),
      summary: z.string().min(20).max(240),
      kind: z.enum(["protocol", "proposal", "release"]),
      category: z.enum(["consensus", "transactions", "programs", "sdk", "validators", "economics", "cryptography", "networking"]),
      impact: z.enum(["high", "medium", "low"]),
      breaking: z.boolean(),
      audience: z.array(z.enum(["apps", "wallets", "programs", "infra", "validators", "stakers"])).min(1),
      features: z.array(z.string()).default([]),
      simds: z.array(z.string().regex(/^\d{4}$/)).default([]),
      claims: z.array(z.string()).default([]),
      packages: z.array(z.string().regex(/^(npm|crates|releases):.+/)).default([]),
      since: z.object({ registry: z.enum(["npm", "crates"]), name: z.string(), version: z.string() }).optional(),
      pages: z.array(z.string().regex(/^\/[a-z0-9/-]*$/)).default([]),
      sources: z.array(z.object({ label: z.string(), url: z.url({ protocol: /^https$/ }) })).min(1),
      reviewStatus: z.enum(["unreviewed", "expert-reviewed"]),
      reviewer: z.string().optional(),
      updated: z.coerce.date(),
    })
    .refine((d) => d.reviewStatus !== "expert-reviewed" || Boolean(d.reviewer), { message: "expert-reviewed entries must name a reviewer" })
    .refine((d) => d.kind !== "protocol" || d.features.length > 0, { message: "protocol entries must list the feature gates their status is derived from" })
    .refine((d) => d.kind !== "release" || Boolean(d.since), { message: "release entries need `since` so the date comes from the registry" }),
});

export const collections = { radar };

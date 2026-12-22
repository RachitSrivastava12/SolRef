import type { APIRoute, GetStaticPaths } from "astro";
import { allPages, ogImagePath, type PageMeta } from "../../lib/pages";
import { renderOgPng } from "../../lib/og";

export const getStaticPaths = (() =>
  allPages().map((page) => ({
    params: { slug: ogImagePath(page.path).replace(/^\/og\//, "").replace(/\.png$/, "") },
    props: { page },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ page: PageMeta }> = async ({ props }) => {
  const { page } = props;
  const png = await renderOgPng({
    eyebrow: page.eyebrow,
    title: page.title === "SolRef" ? "How Solana actually works, end to end." : page.title,
    description: page.description,
    path: page.path,
  });
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};

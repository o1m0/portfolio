import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getPosts } from "../lib/content";

const sections = [
  "works",
  "lab",
  "about",
  "notes",
  "words",
  "archive",
  "now",
  "changelog",
];

export const GET: APIRoute = async ({ site }) => {
  const [works, posts] = await Promise.all([
    getCollection("works"),
    getPosts(),
  ]);
  const paths = [
    "/",
    ...sections.map((section) => `/${section}/`),
    "/blog/",
    ...works.map((work) => `/works/${encodeURIComponent(work.id)}/`),
    ...posts.map((post) => `/blog/${encodeURIComponent(post.id)}/`),
  ];
  const locations = paths.map(
    (path) => `  <url><loc>${new URL(path, site)}</loc></url>`,
  );
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...locations,
    "</urlset>",
  ].join("\n");
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};

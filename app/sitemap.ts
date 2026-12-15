import type { MetadataRoute } from "next";
import { SITE_URL } from "./lib/site";
import { CITIES } from "./lib/cities";
import { STATES } from "./lib/states";
import { DISCIPLINES } from "./lib/disciplines";
import { MEP_CITIES } from "./lib/mep";
import { WATER_CITIES } from "./lib/waterWastewater";
import { CEI_CITIES } from "./lib/ceiInspection";
import { MUNICIPAL_CITIES } from "./lib/municipalEngineering";
import { AWARD_PROGRAMS } from "./lib/awards";
import { FAQ_GROUPS } from "./lib/hubFaqs";
import { INSIGHTS_PATH, listArticles } from "./lib/insights";

/**
 * Static list of indexable routes. Update this when adding public pages.
 * /api/* is intentionally excluded (see robots.ts).
 */
const routes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/why-us", changeFrequency: "monthly", priority: 0.8 },
  /* The jobs index. The individual roles are not listed here: they appear and
     disappear on the ATS's schedule rather than ours, so they get their own
     sitemap that is generated from the live list on request. A weekly-cached
     static sitemap would advertise roles that had already been filled. */
  { path: "/careers", changeFrequency: "daily", priority: 0.9 },
  // High priority: "what does <role> pay" is a query with real volume, and
  // this is the only page on the site that answers it in one place.
  { path: "/index_themall_awards", changeFrequency: "monthly", priority: 0.85 },
  // The award programs our clients compete in — the only page on the site
  // carrying that vocabulary, and the state-by-state list lives here.
  // Every question the site answers, in one place — the strongest single
  // citation target on the site for an assistant asked about engineering
  // recruiting, which is what this content is for.
  { path: "/faq", changeFrequency: "monthly", priority: 0.8 },
  // One per group of questions. Per-question pages were built and measured
  // first: 278-297 words each, 67.5% duplicate against a sibling and 80.2%
  // against their own hub — the band the unindexed city pages sit in. Grouped,
  // each page carries its answers and stands on its own.
  ...FAQ_GROUPS.map((g) => ({
    path: `/faq/${g.id}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/engineering-awards", changeFrequency: "monthly", priority: 0.8 },
  // One page per program. Higher than a city page because nothing else on
  // the site — or on most of the industry's sites — sets out the entry route
  // and what the award means to a hiring manager in one place.
  ...AWARD_PROGRAMS.map((a) => ({
    path: `/engineering-awards/${a.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  })),
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/meet-our-team", changeFrequency: "monthly", priority: 0.8 },
  // TikTok job-ad clips. Indexable and linked, but it was missing from this
  // list, so the only way Google could find it was by following a link.
  { path: "/videos", changeFrequency: "weekly", priority: 0.6 },
  // Industry Insights articles published by the Metro PC Poster Tool
  { path: "/insights", changeFrequency: "weekly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  /* The umbrella hub. Priority above a discipline hub because it is the only
     page carrying the program-level vocabulary ("infrastructure recruiter",
     "infrastructure recruitment agency"), which Search Console shows arriving
     at 230+ impressions against nothing to land on. */
  { path: "/infrastructure-recruiter", changeFrequency: "monthly", priority: 0.85 },
  { path: "/civil-engineering-recruiter", changeFrequency: "monthly", priority: 0.8 },
  /* The MEP trade desks, priced with the other discipline hubs. */
  ...DISCIPLINES.map((d) => ({
    path: `/${d.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  })),
  /* State pages sit above the city pages and below the hub, and are priced
     accordingly: broader than a city, narrower than the national hub. */
  ...STATES.map((st) => ({
    path: `/civil-engineering-recruiter/${st.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  })),
  ...CITIES.map((c) => ({
    path: `/civil-engineering-recruiter/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/mep-engineering-recruiter", changeFrequency: "monthly", priority: 0.8 },
  ...MEP_CITIES.map((c) => ({
    path: `/mep-engineering-recruiter/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/bridge-structural-recruiter", changeFrequency: "monthly", priority: 0.8 },
  { path: "/water-wastewater-recruiter", changeFrequency: "monthly", priority: 0.8 },
  ...WATER_CITIES.map((c) => ({
    path: `/water-wastewater-recruiter/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/cei-inspection-recruiter", changeFrequency: "monthly", priority: 0.8 },
  ...CEI_CITIES.map((c) => ({
    path: `/cei-inspection-recruiter/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/municipal-engineering-recruiter", changeFrequency: "monthly", priority: 0.8 },
  ...MUNICIPAL_CITIES.map((c) => ({
    path: `/municipal-engineering-recruiter/${c.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/transportation-recruiter", changeFrequency: "monthly", priority: 0.8 },
  { path: "/project-management-recruiter", changeFrequency: "monthly", priority: 0.8 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

/* The webhook revalidates /sitemap.xml whenever an article is published,
   updated or deleted; this is only the fallback refresh. */
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const pages: MetadataRoute.Sitemap = routes.map(({ path, changeFrequency, priority }) => ({
    /* The home route is "/", which would emit SITE_URL with a trailing
       slash, while app/page.tsx's `canonical: "/"` resolves to SITE_URL
       without one. The two are the same URL to a crawler, but a sitemap
       that lists a different string from the page's own canonical is a
       contradiction we are putting in writing for no reason. Every other
       path already has no trailing slash, so the root follows them. */
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));

  /* Industry Insights articles, read from the database. listArticles never
     throws: if the database is unreachable the sitemap still serves every
     other page, just without the articles. */
  const articles = await listArticles();
  const articlePages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${SITE_URL}${INSIGHTS_PATH}/${a.slug}`,
    lastModified: new Date(a.updatedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...pages, ...articlePages];
}

// Industry Insights — shared types and helpers for the publishing webhook
// (app/api/insights/webhook/route.ts). The Metro PC Poster Tool sends
// articles here; we validate and sanitise them before they are stored.
//
// Storage is NOT wired up yet: saveArticle/deleteArticle are placeholders
// until a database is chosen. Everything else (auth, validation, cleaning,
// slug, response URL) is final.

import sanitizeHtml from "sanitize-html";
import { SITE_URL } from "./site";

export const INSIGHTS_PATH = "/insights";

export const LIMITS = {
  title: 200,
  excerpt: 500,
  category: 60,
  content: 200_000, // characters of HTML/text
  slug: 120,
} as const;

export type ArticleInput = {
  title: string;
  slug: string;
  content: string; // sanitised HTML
  excerpt: string;
  imageUrl: string | null;
  category: string | null;
};

export type ValidationResult =
  | { ok: true; article: ArticleInput; test: boolean }
  | { ok: false; errors: string[] };

export function articleUrl(slug: string): string {
  return `${SITE_URL}${INSIGHTS_PATH}/${slug}`;
}

export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, "");
}

// Allow normal article formatting only — no scripts, styles, iframes, forms
// or inline event handlers.
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "h2", "h3", "h4", "strong", "b", "em", "i", "u",
    "ul", "ol", "li", "blockquote", "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tr", "th", "td", "code", "pre",
  ],
  allowedAttributes: {
    a: ["href", "title", "rel", "target"],
    img: ["src", "alt", "title", "width", "height"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedSchemes: ["https", "http", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  transformTags: {
    // h1 belongs to the page title; demote any in the body.
    h1: "h2",
    a: (tagName, attribs) => {
      const external = /^https?:\/\//i.test(attribs.href ?? "") &&
        !(attribs.href ?? "").toLowerCase().includes("metroassoc.com");
      return {
        tagName,
        attribs: external
          ? { ...attribs, rel: "noopener noreferrer nofollow", target: "_blank" }
          : attribs,
      };
    },
  },
};

const hasHtml = (s: string) => /<\/?[a-z][\s\S]*?>/i.test(s);

function escapeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Accepts HTML or plain text. Plain text: blank lines become paragraphs. */
export function cleanContent(raw: string): string {
  const html = hasHtml(raw)
    ? raw
    : raw
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${escapeText(p).replace(/\r?\n/g, "<br>")}</p>`)
        .join("\n");
  return sanitizeHtml(html, SANITIZE_OPTIONS).trim();
}

function plainText(html: string): string {
  // Block-level tags become spaces so "<h2>A</h2><p>B</p>" reads "A B".
  const spaced = html.replace(/<\/?(p|h[1-6]|li|br|hr|div|blockquote|tr|td|th|figcaption)\b[^>]*>/gi, " ");
  return sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}

function makeExcerpt(html: string): string {
  const text = plainText(html);
  if (text.length <= 160) return text;
  const cut = text.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 100 ? cut.lastIndexOf(" ") : 157)}…`;
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function validateArticle(body: unknown): ValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, errors: ["Body must be a JSON object."] };
  }
  const b = body as Record<string, unknown>;
  const errors: string[] = [];

  const title = plainText(str(b.title));
  const rawContent = str(b.content);
  const rawExcerpt = plainText(str(b.excerpt));
  const imageUrl = str(b.image_url ?? b.imageUrl);
  const category = plainText(str(b.category));
  const slug = slugify(str(b.slug) || title);

  if (!title) errors.push("title is required.");
  else if (title.length > LIMITS.title) errors.push(`title must be at most ${LIMITS.title} characters.`);

  if (!rawContent) errors.push("content is required.");
  else if (rawContent.length > LIMITS.content) errors.push(`content must be at most ${LIMITS.content} characters.`);

  if (rawExcerpt.length > LIMITS.excerpt) errors.push(`excerpt must be at most ${LIMITS.excerpt} characters.`);
  if (category.length > LIMITS.category) errors.push(`category must be at most ${LIMITS.category} characters.`);

  if (imageUrl) {
    try {
      if (new URL(imageUrl).protocol !== "https:") errors.push("image_url must use https.");
    } catch {
      errors.push("image_url must be a valid URL.");
    }
  }

  if (title && !slug) errors.push("Could not build a URL slug from the title; send a slug.");
  if (b.test !== undefined && typeof b.test !== "boolean") errors.push("test must be true or false.");

  const content = rawContent ? cleanContent(rawContent) : "";
  if (rawContent && !plainText(content)) errors.push("content is empty after removing unsafe HTML.");

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    test: b.test === true,
    article: {
      title,
      slug,
      content,
      excerpt: rawExcerpt || makeExcerpt(content),
      imageUrl: imageUrl || null,
      category: category || null,
    },
  };
}

// ---------------------------------------------------------------------------
// Storage — MySQL integration
// ---------------------------------------------------------------------------

export type Article = ArticleInput & {
  publishedAt: string; // ISO date
  updatedAt: string; // ISO date
};

/** All published articles, newest first. */
export async function listArticles(): Promise<Article[]> {
  const { query } = await import("./db");
  try {
    const rows = await query<any>(
      `SELECT title, slug, content, excerpt, image_url, category, created_at, updated_at
       FROM articles ORDER BY created_at DESC`,
    );
    return rows.map((r) => ({
      title: r.title,
      slug: r.slug,
      content: r.content,
      excerpt: r.excerpt,
      imageUrl: r.image_url,
      category: r.category,
      publishedAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    }));
  } catch {
    return [];
  }
}

/** One article by slug, or null. */
export async function getArticle(slug: string): Promise<Article | null> {
  const { query } = await import("./db");
  try {
    const rows = await query<any>(
      `SELECT title, slug, content, excerpt, image_url, category, created_at, updated_at
       FROM articles WHERE slug = ? LIMIT 1`,
      [slug],
    );
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      title: r.title,
      slug: r.slug,
      content: r.content,
      excerpt: r.excerpt,
      imageUrl: r.image_url,
      category: r.category,
      publishedAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    };
  } catch {
    return null;
  }
}

/** Insert or update (same slug = update). Returns whether it was new. */
export async function saveArticle(article: ArticleInput): Promise<{ created: boolean }> {
  const { execute } = await import("./db");
  try {
    const existing = await getArticle(article.slug);
    const now = new Date().toISOString();

    if (existing) {
      await execute(
        `UPDATE articles SET title = ?, content = ?, excerpt = ?, image_url = ?, category = ?, updated_at = ? WHERE slug = ?`,
        [article.title, article.content, article.excerpt, article.imageUrl, article.category, now, article.slug],
      );
      return { created: false };
    } else {
      await execute(
        `INSERT INTO articles (title, slug, content, excerpt, image_url, category, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [article.title, article.slug, article.content, article.excerpt, article.imageUrl, article.category, now, now],
      );
      return { created: true };
    }
  } catch (err) {
    console.error("[insights] saveArticle failed:", err);
    throw err;
  }
}

/** Returns whether an article with this slug existed. */
export async function deleteArticle(slug: string): Promise<boolean> {
  const { execute } = await import("./db");
  try {
    const result = await execute(`DELETE FROM articles WHERE slug = ?`, [slug]);
    return (result as any).affectedRows > 0;
  } catch (err) {
    console.error("[insights] deleteArticle failed:", err);
    throw err;
  }
}

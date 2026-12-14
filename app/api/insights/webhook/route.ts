// Industry Insights publishing webhook.
//
// The Metro PC Poster Tool POSTs an article here with
//   Authorization: Bearer <INSIGHTS_WEBHOOK_KEY>
// and gets back the published article URL. Send "test": true to check the
// request (auth + validation) without publishing anything.
//
//   POST   /api/insights/webhook          publish (same slug = update)
//   DELETE /api/insights/webhook?slug=…   remove an article
//
// Storage is a placeholder for now (see app/lib/insights.ts): test requests
// work fully; live publishes return 503 until the database is connected.

import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { realEnvValue } from "../../../lib/site";
import {
  INSIGHTS_PATH,
  StorageNotConfiguredError,
  articleUrl,
  deleteArticle,
  saveArticle,
  slugify,
  validateArticle,
} from "../../../lib/insights";

const MAX_BODY_BYTES = 512 * 1024;

type ErrorCode =
  | "unauthorized"
  | "not-configured"
  | "invalid-request"
  | "validation-failed"
  | "payload-too-large"
  | "not-found"
  | "storage-not-configured"
  | "server-error";

function fail(status: number, error: ErrorCode, details?: string[]) {
  return Response.json(
    { success: false, error, ...(details ? { details } : {}) },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function ok(body: Record<string, unknown>, status = 200) {
  return Response.json(
    { success: true, ...body },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

// Compare hashes so the comparison is constant-time regardless of length.
function keysMatch(given: string, expected: string): boolean {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

/** Returns an error response, or null when the request is authorised. */
function checkAuth(request: Request): Response | null {
  const expected = realEnvValue(process.env.INSIGHTS_WEBHOOK_KEY);
  if (!expected) return fail(503, "not-configured");

  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match || !keysMatch(match[1].trim(), expected)) return fail(401, "unauthorized");
  return null;
}

function refreshPages(slug: string) {
  revalidatePath(INSIGHTS_PATH);
  revalidatePath(`${INSIGHTS_PATH}/${slug}`);
  revalidatePath("/sitemap.xml");
}

export async function POST(request: Request) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return fail(413, "payload-too-large");

  let raw: string;
  let body: unknown;
  try {
    raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return fail(413, "payload-too-large");
    body = JSON.parse(raw);
  } catch {
    return fail(400, "invalid-request", ["Body must be valid JSON."]);
  }

  const result = validateArticle(body);
  if (!result.ok) return fail(422, "validation-failed", result.errors);

  const { article, test } = result;
  const url = articleUrl(article.slug);

  if (test) {
    return ok({
      test: true,
      message: "Test passed. Nothing was published.",
      url,
      slug: article.slug,
      preview: {
        title: article.title,
        excerpt: article.excerpt,
        category: article.category,
        image_url: article.imageUrl,
      },
    });
  }

  try {
    const { created } = await saveArticle(article);
    refreshPages(article.slug);
    return ok(
      { status: created ? "published" : "updated", url, slug: article.slug },
      created ? 201 : 200,
    );
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return fail(503, "storage-not-configured");
    console.error("[insights webhook] save failed", err);
    return fail(500, "server-error");
  }
}

export async function DELETE(request: Request) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const slug = slugify(new URL(request.url).searchParams.get("slug") ?? "");
  if (!slug) return fail(400, "invalid-request", ["slug query parameter is required."]);

  try {
    const existed = await deleteArticle(slug);
    if (!existed) return fail(404, "not-found");
    refreshPages(slug);
    return ok({ status: "deleted", slug });
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return fail(503, "storage-not-configured");
    console.error("[insights webhook] delete failed", err);
    return fail(500, "server-error");
  }
}

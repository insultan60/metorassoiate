import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeaderBackdrop } from "../../components/HeaderBackdrop";
import { JsonLd } from "../../components/JsonLd";
import { breadcrumbSchema } from "../../lib/seo";
import { SITE_URL } from "../../lib/site";
import { INSIGHTS_PATH, articleUrl, getArticle, listArticles } from "../../lib/insights";

/* One page per published article. The webhook revalidates this path when the
 * article is published, updated or deleted, so the timer below is only a
 * fallback. dynamicParams stays on so a new article is reachable straight
 * away without a redeploy. */
export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await listArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found | Metro Associates" };

  return {
    title: `${article.title} | Metro Associates`,
    description: article.excerpt,
    alternates: { canonical: `${INSIGHTS_PATH}/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      url: articleUrl(article.slug),
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      ...(article.imageUrl ? { images: [article.imageUrl] } : {}),
    },
  };
}

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const url = articleUrl(article.slug);

  return (
    <>
      <HeaderBackdrop />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.excerpt,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            mainEntityOfPage: url,
            url,
            ...(article.imageUrl ? { image: [article.imageUrl] } : {}),
            ...(article.category ? { articleSection: article.category } : {}),
            author: { "@id": `${SITE_URL}/#organization` },
            publisher: { "@id": `${SITE_URL}/#organization` },
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Industry Insights", path: INSIGHTS_PATH },
            { name: article.title, path: `${INSIGHTS_PATH}/${article.slug}` },
          ]),
        ]}
      />

      <main>
        <section className="relative overflow-hidden bg-navy-950 pb-14 pt-28 sm:pb-16 sm:pt-36">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.12]"
            style={{ backgroundImage: "url(/blueprints.jpeg)" }}
            aria-hidden
          />
          <div
            className="absolute inset-0 bg-linear-to-b from-navy-950/70 via-navy-950/85 to-navy-950"
            aria-hidden
          />
          <div className="container-x relative">
            <nav aria-label="Breadcrumb" className="mono-label text-[10px] text-white/45">
              <Link href={INSIGHTS_PATH} className="hover:text-amber-400">
                Industry Insights
              </Link>
              {article.category && (
                <>
                  <span className="px-2 text-white/25">/</span>
                  <span className="text-white/70">{article.category}</span>
                </>
              )}
            </nav>

            <h1 className="display mt-6 max-w-3xl text-4xl leading-[1.05] text-white sm:text-5xl">
              {article.title}
            </h1>

            <p className="mono-label mt-7 text-[10px] text-white/60">
              <time dateTime={article.publishedAt}>
                {dateFmt.format(new Date(article.publishedAt))}
              </time>
              <span className="px-2 text-white/25">/</span>
              Metro Associates
            </p>
          </div>
        </section>

        <section className="border-t border-navy-950/10 bg-paper py-16 sm:py-20">
          <div className="container-x">
            {/* Article image hidden for now. To show it again, uncomment:
            {article.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={article.imageUrl}
                alt=""
                className="mb-12 aspect-video w-full max-w-3xl border border-navy-950/10 object-cover"
              />
            )}
            */}

            {/* Sanitised on the way in by the webhook (lib/insights). */}
            <div
              className="job-copy article-copy max-w-3xl text-[16px] leading-8 text-slate"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            <div className="corners mt-14 max-w-3xl border border-navy-950/10 bg-white p-8 sm:p-10">
              <p className="mono-label text-slate-500">Work with Metro Associates</p>
              <p className="mt-4 text-lg leading-8 text-slate text-pretty">
                Hiring engineers, architects or construction professionals, or
                looking for your next role? Talk to our recruiters.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/contact"
                  className="mono-label inline-flex border border-navy-950/20 px-6 py-3.5 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
                >
                  {"Contact us →"}
                </Link>
                <Link
                  href="/careers"
                  className="mono-label inline-flex border border-navy-950/20 px-6 py-3.5 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
                >
                  {"View open jobs →"}
                </Link>
              </div>
            </div>

            <div className="mt-10 max-w-3xl border-t border-navy-950/10 pt-8">
              <Link
                href={INSIGHTS_PATH}
                className="mono-label inline-flex text-[10px] text-navy-950 hover:text-amber-600"
              >
                {"← All insights"}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

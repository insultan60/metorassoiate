import type { Metadata } from "next";
import Link from "next/link";
import { HeaderBackdrop } from "../components/HeaderBackdrop";
import { JsonLd } from "../components/JsonLd";
import { breadcrumbSchema } from "../lib/seo";
import { SITE_URL } from "../lib/site";
import { INSIGHTS_PATH, listArticles } from "../lib/insights";

/* Industry Insights — articles published by the Metro PC Poster Tool through
 * /api/insights/webhook. The webhook calls revalidatePath on every publish,
 * so this page refreshes on demand; the long revalidate is only a fallback
 * and keeps ISR writes low on the Hobby plan. */
export const revalidate = 86400;

const TITLE = "Industry Insights | Metro Associates";
const DESCRIPTION =
  "Hiring trends, salary movements and workforce news across engineering, architecture, construction and infrastructure, from the recruiters at Metro Associates.";

export async function generateMetadata(): Promise<Metadata> {
  const articles = await listArticles();
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: INSIGHTS_PATH },
    // An empty listing is a thin page; keep it out of the index until the
    // first article is published.
    ...(articles.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

/* Used when the Poster Tool sends no image_url. */
// Uncomment together with the card image block below.
// const FALLBACK_IMAGE = "/bridge-dusk.jpeg";

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default async function InsightsPage() {
  const articles = await listArticles();

  return (
    <main>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Industry Insights",
            description: DESCRIPTION,
            url: `${SITE_URL}${INSIGHTS_PATH}`,
            publisher: { "@id": `${SITE_URL}/#organization` },
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Industry Insights", path: INSIGHTS_PATH },
          ]),
        ]}
      />

      <section className="relative isolate overflow-hidden blueprint-shade pt-32 pb-20 sm:pt-36 lg:pt-40">
        <HeaderBackdrop />
        <div className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-0 h-[26rem] w-[26rem] rounded-full bg-amber-500/10 blur-[120px]" />

        <div className="container-x relative">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 animate-blink bg-amber-500" />
            <span className="mono-label text-amber-400">{"//"} Industry insights</span>
          </div>
          <h1 className="display mt-5 text-4xl text-white sm:text-5xl">
            Industry <span className="text-brand-500">Insights</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-300 text-pretty">
            Hiring trends, salary movements and workforce news across
            engineering, architecture, construction and infrastructure.
          </p>

          {articles.length > 0 ? (
            <ul className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`${INSIGHTS_PATH}/${a.slug}`}
                    className="group flex h-full flex-col overflow-hidden border border-white/10 bg-navy-950/60 transition-colors hover:border-amber-500/50"
                  >
                    {/* Card images hidden for now. To show them again, uncomment
                        this block and put back the two
                        "eslint-disable-next-line @next/next/no-img-element"
                        comments above each <img>.
                    {a.imageUrl ? (
                      <div className="relative aspect-video overflow-hidden bg-navy-900">
                        <img
                          src={a.imageUrl}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="relative aspect-video overflow-hidden bg-navy-900" aria-hidden>
                        <img
                          src={FALLBACK_IMAGE}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/40 to-navy-950/10" />
                        <p className="mono-label absolute bottom-4 left-5 text-[10px] text-amber-400">
                          {"//"} {a.category ?? "Industry insight"}
                        </p>
                      </div>
                    )}
                    */}
                    <div className="flex flex-1 flex-col p-6">
                      <p className="mono-label text-[10px] text-amber-400">
                        {a.category ?? "Insight"}
                        <span className="px-2 text-white/25">/</span>
                        <time dateTime={a.publishedAt} className="text-white/50">
                          {dateFmt.format(new Date(a.publishedAt))}
                        </time>
                      </p>
                      <h2 className="mt-4 text-lg font-semibold leading-snug text-white group-hover:text-amber-300">
                        {a.title}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-300">{a.excerpt}</p>
                      <span className="mono-label mt-auto pt-6 text-[10px] text-amber-400">
                        {"Read article →"}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-14 max-w-2xl border border-white/10 bg-navy-950/60 p-8 sm:p-10">
              <p className="mono-label text-amber-400">{"//"} Coming soon</p>
              <p className="mt-4 text-lg leading-8 text-ink-300 text-pretty">
                Our first articles are on the way. In the meantime, see the roles
                we are filling right now.
              </p>
              <Link
                href="/careers"
                className="mono-label mt-7 inline-flex border border-amber-500/50 px-6 py-3.5 text-[11px] text-amber-400 transition-colors hover:bg-amber-500 hover:text-navy-950"
              >
                {"View open jobs →"}
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

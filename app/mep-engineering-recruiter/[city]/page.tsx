import { CandidateTrust } from "../../components/CandidateTrust";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RelatedMarkets from "../../components/RelatedMarkets";
import CityWiderMarket from "../../components/CityWiderMarket";
import { OpenRoles } from "../../components/OpenRoles";
import { listJobs } from "../../lib/jobs";
import { jobsForMarketPage } from "../../lib/jobRouting";
import {
  IconArrow, IconBolt } from "../../components/Icons";
import { APPLY_URL, SITE_URL } from "../../lib/site";
import {
  MEP_CITIES, getMepCity } from "../../lib/mep";
import { HeaderBackdrop } from "../../components/HeaderBackdrop";
import { JsonLd } from "../../components/JsonLd";
import { serviceSchema, breadcrumbSchema, faqSchema, mepFaqs, pickVariant, fitTitle, fitDescription } from "../../lib/seo";

// Pre-render the fixed set of MEP city pages; unknown slugs 404 (no arbitrary pages).
export const dynamicParams = false;

export function generateStaticParams() {
  return MEP_CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city: slug } = await params;
  const c = getMepCity(slug);
  if (!c) return {};
  const title = fitTitle(`MEP Engineering Recruiters in ${c.city}, ${c.abbr}`);

  /* The city's own authority is the part that makes this line about this
     city rather than a template with a name substituted in. It goes in the
     last clause so fitDescription drops it, rather than truncating
     mid-sentence, when the authority's name is a long one. */
  const description = fitDescription([
    pickVariant(`${c.slug}:desc`, [
      `MEP engineering recruiting in ${c.city}, ${c.state}.`,
      `Specialist MEP recruiters for ${c.city}, ${c.state}.`,
      `Hiring MEP engineers in ${c.city}, ${c.state}.`,
    ]),
    `Experience with projects reviewed under ${c.authority}.`,
    `We place mechanical, electrical and plumbing PEs.`,
  ]);

  const path = `/mep-engineering-recruiter/${c.slug}`;
  const keywords = [
    `MEP engineering recruiter ${c.city}`,
    `MEP staffing agency ${c.city} ${c.abbr}`,
    `mechanical electrical plumbing recruiter ${c.city}`,
    `HVAC engineer recruiter ${c.city}`,
    `MEP engineer jobs ${c.city}`,
  ];
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${path}`,
      siteName: "Metro Associates",
      type: "website",
    },
  };
}

/* These pages now carry live roles, so they can no longer be built once and
   served until the next deploy. Fifteen minutes: the jobs feed itself is
   re-read every five, and a market page does not need to be fresher than the
   quarter hour. */
export const revalidate = 21600;

export default async function MepCityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const c = getMepCity(slug);
  if (!c) notFound();

  const openRoles = jobsForMarketPage(await listJobs(), "mep-engineering-recruiter", c.slug);

  const path = `/mep-engineering-recruiter/${c.slug}`;
  /* The standard four, then any questions this metro gets asked that the four
     do not answer (lib/mep, extraFaqs). They render in the FAQ section below
     and go into the FAQPage markup with the rest. */
  const faqs = [...mepFaqs(c), ...(c.extraFaqs ?? [])];
  const flagshipProgram = c.localPrograms[0];

  const introPara1 = pickVariant(`${c.slug}:mep:intro1`, [
    `Metro Associates is a leading MEP engineering recruiter providing specialized staffing solutions across ${c.city} and ${c.region}. We help firms hire licensed Professional Engineers (PE), project managers, and commissioning specialists across mechanical, electrical, and plumbing disciplines, for projects reviewed under ${c.authority} and beyond.`,
    `Metro Associates runs a dedicated MEP engineering search practice across ${c.city} and ${c.region}, connecting firms with licensed Professional Engineers (PE), project managers, and commissioning specialists across mechanical, electrical, and plumbing disciplines reviewed under ${c.authority}.`,
    `We're a specialized MEP engineering recruiter for ${c.city} and ${c.region}, placing licensed Professional Engineers (PE), project managers, and commissioning specialists on mechanical, electrical, and plumbing work reviewed under ${c.authority}.`,
  ]);
  const introPara2 = pickVariant(`${c.slug}:mep:intro2`, [
    `From high-rise towers to healthcare, data centers, and mission-critical facilities, we match vetted talent to the design, code, and performance demands of complex building programs.`,
    `Whether it's a high-rise tower, a hospital, or a data center, we match vetted talent to what the building program actually demands, design, code, and performance.`,
    flagshipProgram
      ? `Locally, that has included work like ${flagshipProgram.toLowerCase()}. We match vetted talent to the design, code, and performance demands of that kind of complex building program.`
      : `From high-rise towers to healthcare, data centers, and mission-critical facilities, we match vetted talent to the design, code, and performance demands of complex building programs.`,
  ]);
  const trendsIntro = pickVariant(`${c.slug}:mep:trendsIntro`, [
    `In 2026, the ${c.region} market is defined by building electrification, aggressive energy codes, and a data-center and life-science construction boom. Demand for licensed mechanical, electrical, and commissioning engineers who can deliver high-performance, code-compliant systems is at an all-time high.`,
    `Heading into 2026, ${c.city}'s market is shaped by building electrification, tighter energy codes, and a boom in data-center and life-science construction. Licensed mechanical, electrical, and commissioning engineers who can deliver high-performance, code-compliant systems remain in short supply.`,
  ]);

  const schemas = [
    serviceSchema({
      serviceName: `MEP Engineering Recruiter in ${c.city}, ${c.abbr}`,
      description: `Specialized MEP engineering staffing and executive search in ${c.city}, ${c.state}. We place licensed mechanical, electrical, and plumbing PEs, project managers, and commissioning specialists.`,
      path,
      areaCity: c.city,
      areaState: c.state,
      /* Same treatment as the civil pages: "Temecula & Murrieta" reaches the
         schema as two cities, and anything that is a region rather than a
         city ("the South Bay", "inland North County") is left out, so
         areaServed never calls a region a City. */
      alsoServes: c.submarkets
        ?.flatMap((s) => s.name.split(" & ").map((n) => n.trim()))
        .filter((n) => !n.startsWith("the ") && !n.endsWith(" County") && !n.startsWith("inland ")),
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "MEP Engineering Recruiter", path: "/mep-engineering-recruiter" },
      { name: `${c.city}, ${c.abbr}`, path },
    ]),
    faqSchema(faqs),
  ];

  return (
    <main>
      <JsonLd data={schemas} />
      {/* Hero */}
      <section className="relative isolate overflow-hidden blueprint-shade pt-32 pb-16 sm:pt-36 lg:pt-40">
        <HeaderBackdrop />
        <div className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-amber-500/10 blur-[120px]" />

        <div className="container-x relative">
          <div className="max-w-3xl animate-fade-up">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 animate-blink bg-amber-500" />
              <span className="mono-label text-amber-400">{"//"} MEP Engineering Recruiting / {c.abbr}</span>
            </div>
            <h1 className="display mt-6 text-[10.5vw] leading-[0.95] text-white sm:text-5xl lg:text-[4.4rem]">
              MEP Engineering Recruiter
              <br />
              <span className="text-brand-400">{c.city}, {c.abbr}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-300 text-pretty">
              {c.marketNote}
            </p>

            <CandidateTrust />
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 bg-amber-500 px-7 py-4 text-sm font-bold uppercase tracking-wide text-navy-950 transition-colors hover:bg-amber-400"
              >
                Request Talent
                <IconArrow className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/careers"
                className="inline-flex items-center justify-center gap-2 border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-amber-500 hover:text-amber-400"
              >
                Search Jobs
              </Link>
              <a
                href={APPLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-amber-500 hover:text-amber-400"
              >
                Submit Resume
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-3xl">
            <div>
              <span className="mono-label text-amber-500">{"//"} {c.city} MEP Engineering Recruiting</span>
              <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
                Specialized staffing for {c.city} <span className="text-brand-500">building systems</span>
              </h2>
              <p className="mt-6 text-lg leading-8 text-slate text-pretty">
                {introPara1}
              </p>
              <p className="mt-4 leading-8 text-slate-500 text-pretty">
                {introPara2}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2026 hiring trends */}
      <section className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-3xl">
            <div>
              <span className="mono-label text-amber-500">{"//"} 2026 hiring trends</span>
              <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
                2026 {c.city} MEP engineering hiring
              </h2>
              <p className="mt-6 text-lg leading-8 text-slate text-pretty">
                {trendsIntro}
              </p>
            <p className="mt-8 text-[15px] leading-8 text-slate-500 text-pretty">
              Pay for these roles moves with local cost of labor and project mix,
              so we publish ranges nationally rather than implying a {c.city}-specific
              figure we have not measured. See the
              {" "}
              <Link href="/mep-engineering-recruiter#compensation" className="font-medium text-brand-600 underline underline-offset-4">
                national MEP engineering compensation ranges
              </Link>
              , or ask us what we are seeing in {c.city} right now.
            </p>
            </div>
          </div>
        </div>
      </section>

      {/* Local MEP-heavy programs */}
      <section className="relative border-t border-navy-950/10 blueprint-light py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="mono-label text-amber-500">{"//"} Projects we support</span>
            <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
              Supporting {c.city} building & infrastructure projects
            </h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {c.localPrograms.map((p) => (
              <div key={p} className="flex items-start gap-3 border border-navy-950/10 bg-white p-5 text-[15px] font-medium text-navy-950">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center border border-navy-950/12 text-brand-500">
                  <IconBolt className="h-4.5 w-4.5" />
                </span>
                {p}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deep-market sections.

          These render only for metros whose entry carries the research. What
          sits above is the same on all fifty city pages with the name swapped;
          this is the part that is actually about the place. */}
      {c.marketDetail && c.marketDetail.length > 0 && (
        <section className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
          <div className="container-x">
            <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
              <div>
                <span className="mono-label text-amber-500">{"//"} The work here</span>
                <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
                  What MEP engineering in {c.city}{" "}
                  <span className="text-brand-500">actually involves</span>
                </h2>
                {c.marketDetail.map((para) => (
                  <p key={para.slice(0, 40)} className="mt-6 text-lg leading-8 text-slate text-pretty">
                    {para}
                  </p>
                ))}
              </div>

              {c.agencies && c.agencies.length > 0 && (
                <div className="border border-navy-950/10 bg-white p-8 sm:p-10">
                  <p className="mono-label text-slate-500">Owners & code authorities</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    The owners and authorities behind most {c.city} MEP work. Whose projects a candidate has stamped, and under which code official, is the shorthand hiring managers here read first.
                  </p>
                  <ul className="mt-6 flex flex-col divide-y divide-navy-950/10">
                    {c.agencies.map((a) => (
                      <li key={a} className="flex items-center gap-3 py-3.5 text-[15px] font-medium text-navy-950">
                        <span className="h-1.5 w-1.5 shrink-0 bg-amber-500" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {c.hiringFocus && c.hiringFocus.length > 0 && (
        <section className="relative border-t border-navy-950/10 blueprint-light py-24 sm:py-28">
          <div className="container-x">
            <div className="max-w-2xl">
              <span className="mono-label text-amber-500">{"//"} What firms are short of</span>
              <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
                Hardest {c.city} roles to fill
              </h2>
              <p className="mt-4 text-lg leading-8 text-slate text-pretty">
                Where demand in this metro runs ahead of supply, and the local reason
                why, which is usually a feature of the work itself rather than of the
                job market.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {c.hiringFocus.map((h, i) => (
                <div key={h.role} className="border border-navy-950/10 bg-white p-6">
                  <span className="mono-label text-[10px] text-brand-500/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-[17px] font-bold leading-snug text-navy-950">{h.role}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{h.why}</p>
                </div>
              ))}
            </div>

            {c.licensure && (
              <div className="corners mt-8 border border-navy-950/10 bg-white p-8 sm:p-10">
                <p className="mono-label text-slate-500">
                  Licensure & code authority in {c.state}
                </p>
                <p className="mt-4 text-lg leading-8 text-slate text-pretty">{c.licensure}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* The towns this desk covers (lib/mep, submarkets). Follows the
          blueprint hiring-focus section, so it takes the paper tone. Renders
          only for metros that have the field. */}
      {c.submarkets && c.submarkets.length > 0 && (
        <section className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
          <div className="container-x">
            <div className="max-w-2xl">
              <span className="mono-label text-amber-500">{"//"} Also covered from {c.city}</span>
              <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl text-balance">
                MEP engineering recruiters for communities around {c.city}
              </h2>
              <p className="mt-4 text-lg leading-8 text-slate text-pretty">
                MEP searches run out of this desk, with the building work that
                distinguishes each area. Same recruiters, same {c.abbr} licensure
                requirements, different building problem.
              </p>
            </div>

            <div className="mt-12 grid gap-px overflow-hidden border border-navy-950/10 bg-navy-950/10 sm:grid-cols-2 lg:grid-cols-3">
              {c.submarkets.map((s) => (
                <article key={s.name} className="flex flex-col bg-white p-7">
                  <h3 className="text-[17px] font-bold leading-snug text-navy-950">{s.name}</h3>
                  <p className="mt-2.5 text-[15px] leading-7 text-slate-500 text-pretty">
                    {s.note}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <OpenRoles jobs={openRoles} where={`${c.city}, ${c.abbr}`} />

      <CityWiderMarket hub="mep-engineering-recruiter" city={c} />

      {/* FAQ — feeds the FAQ rich result and adds long-tail keyword coverage */}
      <section className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="mono-label text-amber-500">{"//"} FAQ</span>
            <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
              MEP engineering recruiting in {c.city}, FAQ
            </h2>
          </div>
          <div className="mt-12 divide-y divide-navy-950/10 border-t border-navy-950/10">
            {faqs.map((f) => (
              <div key={f.q} className="py-6">
                <h3 className="text-lg font-bold text-navy-950">{f.q}</h3>
                <p className="mt-2 leading-7 text-slate-500 text-pretty">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA and related markets. The "why partner with us"
          grid that used to head this section was the same 88 words on
          all fifty city pages and is still on the hub page. */}
      <section className="relative border-t border-navy-950/10 blueprint-light py-24 sm:py-28">
        <div className="container-x">
          {/* CTA band */}
          <div className="mt-16 flex flex-col items-start justify-between gap-6 section-dark border border-white/10 p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h3 className="text-2xl font-bold text-white">
                Hiring MEP engineers in {c.city}?
              </h3>
              <p className="mt-2 text-ink-300">
                Tell us about the role. We&apos;ll deliver a vetted shortlist of
                licensed {c.abbr} mechanical, electrical, and plumbing talent, screened
                against {c.state} licensure requirements.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 bg-amber-500 px-7 py-4 text-sm font-bold uppercase tracking-wide text-navy-950 transition-colors hover:bg-amber-400"
              >
                Request Talent
                <IconArrow className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={APPLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-amber-500 hover:text-amber-400"
              >
                Apply to Jobs
              </a>
            </div>
          </div>

          {/* Nearby markets in this discipline, and this market in the
              other disciplines. Replaces a link to all 49 sibling
              cities, which was identical on every page of the hub and
              pointed the page's internal signal everywhere at once.
              See app/lib/markets.ts for the measurement. */}
          <RelatedMarkets
            hub="mep-engineering-recruiter"
            hubLabel="MEP engineering"
            all={MEP_CITIES}
            current={c}
          />
        </div>
      </section>
    </main>
  );
}

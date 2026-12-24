import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HeaderBackdrop } from "../../components/HeaderBackdrop";
import { JsonLd } from "../../components/JsonLd";
import YouTubeFacade from "../../components/YouTubeFacade";
import { videoForJob } from "../../lib/jobVideos";
import { breadcrumbSchema, fitDescription, pickTitle } from "../../lib/seo";
import { SITE_URL } from "../../lib/site";
import { listJobs, getJob, jobExcerpt, employmentType, JOBS_DETAIL } from "../../lib/jobs";
import { deskForJob, marketForJob } from "../../lib/jobRouting";

/* One page per live role.
 *
 * EXPIRY IS THE THING TO GET RIGHT
 *
 * A job page that outlives the job is worse than no job page: Google treats
 * stale JobPosting markup as a quality problem, and a candidate who applies
 * for something already filled has a bad first experience of the firm. So the
 * source of truth is always the portal, never a copy taken at build time.
 * getJob resolves the slug against the live list on every revalidation, and
 * returns null the moment a role disappears, which turns this page into a 404
 * rather than leaving it standing.
 *
 * dynamicParams stays on so a role posted after the last deploy is reachable
 * immediately instead of waiting for one.
 */

export const revalidate = 1800;
export const dynamicParams = true;

export async function generateStaticParams() {
  const jobs = await listJobs(JOBS_DETAIL);
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug, JOBS_DETAIL);
  if (!job) return { title: "Job not found | Metro Associates" };

  const where = job.location ? ` in ${job.location}` : "";

  /* The city has to survive the 60-character cut.
   *
   * fitTitle was being handed "<long role title> - <city>", blowing the cap,
   * and truncating from the right, which ate the city. Two postings of the
   * same role in different metros then shared a title byte for byte. The
   * candidates below give up the brand first, then trim the role, so the
   * thing that distinguishes the two pages is the last thing to go. */
  const cityPart = job.city ? ` - ${job.city}` : "";
  const roomForRole = 60 - cityPart.length;
  const shortRole =
    job.title.length > roomForRole
      ? job.title.slice(0, job.title.lastIndexOf(" ", roomForRole - 2)).trimEnd() + "…"
      : job.title;

  /* Same problem one field down: the excerpt was a whole clause, so when it
     did not fit, fitDescription dropped all of it and left a 63-character
     description. Trimmed to the space actually left instead. */
  const lead = `We are recruiting a ${job.title}${where}.`;
  const room = 157 - lead.length;
  const excerpt = jobExcerpt(job.descriptionHtml, 40);
  const tail =
    excerpt.length > room ? excerpt.slice(0, excerpt.lastIndexOf(" ", room - 1)).trimEnd() + "…" : excerpt;

  return {
    title: pickTitle([
      `${job.title}${cityPart} | Metro Associates`,
      `${job.title}${cityPart}`,
      `${shortRole}${cityPart}`,
    ]),
    description: room > 45 ? `${lead} ${tail}` : fitDescription([lead]),
    alternates: { canonical: `${SITE_URL}/careers/${job.slug}` },
  };
}

export default async function JobPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getJob(slug, JOBS_DETAIL);
  if (!job) notFound();

  const related = (await listJobs(JOBS_DETAIL))
    .filter((j) => j.slug !== job.slug && j.state === job.state)
    .slice(0, 4);

  const type = employmentType(job.jobType);

  /* The desk this role sits on, and the market page covering it. Both are
     derived from the ATS title and location, so a role posted tomorrow is
     routed without anyone maintaining a mapping. */
  const desk = deskForJob(job.title);
  const market = marketForJob(desk, job.city, job.state);

  /* The role's video, where it has one (see lib/jobVideos). The player is a
     click-to-load facade, so the VideoObject below is what tells a crawler
     there is a video here; `url` is this page, not /videos. */
  const video = videoForJob(job.slug);
  const videoSchema = video
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: video.title,
        description: video.description,
        thumbnailUrl: [`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`],
        uploadDate: video.uploadDate,
        embedUrl: `https://www.youtube.com/embed/${video.id}`,
        url: `${SITE_URL}/careers/${job.slug}`,
        publisher: { "@id": `${SITE_URL}/#organization` },
      }
    : null;

  /* Republished rather than copied. The portal's own markup carries a
     postalCode field populated with the state name, which is not a postal
     code and would be invalid here, so it is dropped instead of passed on. */
  const jobSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.descriptionHtml,
    hiringOrganization: {
      "@type": "Organization",
      name: "Metro Associates",
      sameAs: SITE_URL,
    },
    directApply: false,
    url: `${SITE_URL}/careers/${job.slug}`,
    ...(job.datePosted ? { datePosted: job.datePosted } : {}),
    ...(job.reference
      ? { identifier: { "@type": "PropertyValue", name: "Metro Associates", value: job.reference } }
      : {}),
    ...(type ? { employmentType: type } : {}),
    /* A location is required for Google to accept the posting at all, and
       the feed does not always carry both halves of one. One current role
       comes through with state MA and an empty city, and gating the whole
       block on the city threw away the state we did have, which left an
       incomplete JobPosting that Google rejects outright. Either part is
       enough to emit a valid address, so emit whichever arrived. */
    ...(job.city || job.state
      ? {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              ...(job.city ? { addressLocality: job.city } : {}),
              ...(job.state ? { addressRegion: job.state } : {}),
              addressCountry: "US",
            },
          },
        }
      : {}),
    ...(/remote/i.test(job.remoteType) ? { jobLocationType: "TELECOMMUTE" } : {}),
  };

  return (
    <>
      <HeaderBackdrop />
      <JsonLd
        data={[
          jobSchema,
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Careers", path: "/careers" },
            { name: job.title, path: `/careers/${job.slug}` },
          ]),
          ...(videoSchema ? [videoSchema] : []),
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
          {/* With a video the header splits in two on desktop, text left and
              video right, so the header stays the height it was. On mobile it
              stacks, video under the Apply button. Without one, the grid is a
              single column and the header is unchanged. */}
          <div
            className={`container-x relative ${
              video ? "grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14" : ""
            }`}
          >
            <div>
              <nav aria-label="Breadcrumb" className="mono-label text-[10px] text-white/45">
                <Link href="/careers" className="hover:text-amber-400">
                  Jobs
                </Link>
                <span className="px-2 text-white/25">/</span>
                <span className="text-white/70">{job.location || "Open role"}</span>
              </nav>

              <h1 className="display mt-6 max-w-3xl text-4xl leading-[1.05] text-white sm:text-5xl">
                {job.title}
              </h1>

              <div className="mono-label mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[10px] text-white/60">
                {job.location && <span>{job.location}</span>}
                {job.jobType && <span>{job.jobType}</span>}
                {job.remoteType && <span>{job.remoteType}</span>}
                {job.reference && <span>{`Ref ${job.reference}`}</span>}
              </div>

              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label mt-9 inline-flex items-center gap-2 border border-amber-500/50 px-6 py-3.5 text-[11px] text-amber-400 transition-colors hover:bg-amber-500 hover:text-navy-950"
              >
                {"Apply for this role →"}
              </a>
            </div>

            {video && (
              <div className="relative aspect-video w-full overflow-hidden border border-white/10 bg-navy-950 shadow-2xl shadow-black/40">
                <YouTubeFacade videoId={video.id} title={video.title} />
              </div>
            )}
          </div>
        </section>

        <section className="border-t border-navy-950/10 bg-paper py-16 sm:py-20">
          <div className="container-x">
            <div
              className="job-copy max-w-3xl text-[16px] leading-8 text-slate"
              dangerouslySetInnerHTML={{ __html: job.descriptionHtml }}
            />

            <div className="corners mt-14 max-w-3xl border border-navy-950/10 bg-white p-8 sm:p-10">
              <p className="mono-label text-slate-500">How to apply</p>
              <p className="mt-4 text-lg leading-8 text-slate text-pretty">
                Applications go through our careers portal, which is where the
                search is actually run from. If you would rather talk first, or
                this is close but not quite right, send your resume and say so.
              </p>
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-label mt-7 inline-flex border border-navy-950/20 px-6 py-3.5 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
              >
                {"Apply for this role →"}
              </a>
            </div>

            {/* Out of the job and into the pages that cover this work.
                Without these two links a job page is a dead end: it points at
                the index and the ATS and nowhere else on the site. */}
            <div className="mt-10 flex max-w-3xl flex-col gap-3 border-t border-navy-950/10 pt-8 sm:flex-row sm:flex-wrap">
              <Link
                href={`/${desk.segment}`}
                className="mono-label inline-flex border border-navy-950/20 px-5 py-3 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
              >
                {`Our ${desk.label} desk →`}
              </Link>
              {market && (
                <Link
                  href={market.href}
                  className="mono-label inline-flex border border-navy-950/20 px-5 py-3 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
                >
                  {`${market.label} →`}
                </Link>
              )}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="border-t border-navy-950/10 blueprint-light py-16 sm:py-20">
            <div className="container-x">
              <h2 className="display text-2xl text-navy-950 sm:text-3xl">
                {`Other roles in ${job.state}`}
              </h2>
              <ul className="mt-8 divide-y divide-navy-950/10 border-t border-navy-950/10">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/careers/${r.slug}`}
                      className="group flex flex-col gap-2 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
                    >
                      <span className="text-[17px] font-bold leading-snug text-navy-950 group-hover:text-amber-600">
                        {r.title}
                      </span>
                      <span className="mono-label shrink-0 text-[10px] text-slate-500">
                        {[r.city, r.jobType].filter(Boolean).join("  ·  ")}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/careers"
                className="mono-label mt-8 inline-flex border border-navy-950/20 px-6 py-3.5 text-[10px] text-navy-950 transition-colors hover:border-amber-500 hover:bg-amber-500"
              >
                {"All open roles →"}
              </Link>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

import { CandidateTrust } from "../components/CandidateTrust";
import type { Metadata } from "next";
import HubFaqs from "../components/HubFaqs";
import { OpenRoles } from "../components/OpenRoles";
import { listJobs } from "../lib/jobs";
import { jobsForHub } from "../lib/jobRouting";
import ServiceModels from "../components/ServiceModels";
import MarketData from "../components/MarketData";
import Link from "next/link";
import {
  IconArrow, IconCheck, IconGlobe, IconShield, IconTarget, IconLayers,
  IconClipboard, IconStar, IconPin,
} from "../components/Icons";
import { HeaderBackdrop } from "../components/HeaderBackdrop";
import { APPLY_URL, SITE_URL } from "../lib/site";
import { WATER_CITIES } from "../lib/waterWastewater";
import OtherSpecialties from "../components/OtherSpecialties";
import ClientAwards from "../components/ClientAwards";
import { OG_IMAGE, deskServiceSchema, breadcrumbSchema } from "../lib/seo";
import { JsonLd } from "../components/JsonLd";

/* National hub — same treatment as civil-engineering-recruiter/ and
   mep-engineering-recruiter/: this page plus a per-metro [city]/page.tsx for
   each of WATER_CITIES. No hero photo (none of the site's stock images fit
   this discipline without being misleading), so this reuses the photo-free
   blueprint hero the [city] sub-pages use. */

const TICKER = [
  "Treatment Plant Design",
  "Water Distribution",
  "Stormwater Management",
  "Hydraulic Modeling",
  "NPDES Compliance",
  "Utility Rehabilitation",
  "Process Engineering",
  "Licensed Professionals",
];

export const metadata: Metadata = {
  title: "Water & Wastewater Staffing Agency | Metro Associates",
  description:
    "Water and wastewater engineering recruiters and treatment plant staffing. Process engineers, water resources PEs and plant leadership, placed nationwide.",
  keywords: [
    "water engineering recruiter",
    "wastewater engineering recruiter",
    "water treatment staffing agency",
    "water resources engineer recruiter",
    "NPDES compliance staffing",
    "utility engineer recruiter",
    "process engineer recruiter",
    "water engineer jobs",
  ],
  alternates: { canonical: "/water-wastewater-recruiter" },
  openGraph: {
    title: "Water & Wastewater Staffing Agency | Metro Associates",
    description:
      "Water and wastewater engineering recruiters and treatment plant staffing. Process engineers, water resources PEs and plant leadership, placed nationwide.",
    url: `${SITE_URL}/water-wastewater-recruiter`,
    siteName: "Metro Associates",
    type: "website",
    images: OG_IMAGE,
  },
};

const EXPERTISE = [
  "Water & Wastewater Treatment Plant Design",
  "Water Distribution & Collection Systems",
  "Stormwater Management & Drainage Design",
  "Hydraulic & Hydrologic Modeling",
  "Water/Wastewater Process Engineering",
  "Utility Infrastructure Rehabilitation",
  "Environmental Compliance & Permitting (NPDES)",
  "Construction Engineering & Inspection (CEI)",
];

// What clients actually ask us to screen for, beyond licensure — the
// specific software, certifications, and methods a candidate needs to be
// productive day one.
const SKILLS = [
  "AutoCAD Civil 3D",
  "Bentley WaterGEMS / SewerGEMS",
  "Bentley HAMMER (surge analysis)",
  "EPANET",
  "HEC-RAS / HEC-HMS",
  "InfoWorks ICM",
  "BioWin (process modeling)",
  "ArcGIS / utility GIS",
  "Professional Engineer (PE) license",
  "Grade IV Water/Wastewater Operator certification",
  "NPDES permitting fluency",
  "SCADA & instrumentation familiarity",
  "Pump station design",
  "Membrane & UV treatment systems",
  "Collection system confined-space safety",
  "State DEP/DEQ regulatory fluency",
];

const ROLES = [
  "Water/Wastewater Project Engineer (PE)",
  "Senior Process Engineer",
  "Water Resources Engineer",
  "Utility / Pipeline Design Engineer",
  "Water/Wastewater Plant Operations Manager",
  "Environmental Compliance Engineer",
  "Construction Engineer & Inspector (CEI)",
  "SCADA / Controls Engineer",
  "Water Resources Project Manager",
  "Director of Water/Wastewater Engineering",
];

const SALARIES = [
  { role: "Water/Wastewater Engineer (EIT)", range: "$68,000 – $92,000" },
  { role: "Licensed PE (Mid-Level)", range: "$100,000 – $145,000" },
  { role: "Senior Project Manager", range: "$140,000 – $185,000+" },
  { role: "Director of Water/Wastewater Engineering", range: "$175,000 – $245,000+" },
];

const WHY = [
  {
    title: "National Talent Pipeline",
    body: "Access to a vast database of 50,000+ pre-vetted engineering professionals.",
  },
  {
    title: "Multi-State Licensing Expertise",
    body: "We understand NCEES comity and the complexities of multi-state PE licensure.",
  },
  {
    title: "Passive Candidate Acquisition",
    body: "Our recruiters reach high-performers who are not actively on job boards.",
  },
  {
    title: "Scalable Treatment Teams",
    body: "From a single PE to an entire treatment-plant design team for a multi-year program.",
  },
  {
    title: "Permit & Funding Fluency",
    body: "Fluency in Clean Water Act / NPDES permitting, state DEP/DEQ requirements, and SRF-funded project compliance.",
  },
];

const WHY_ICONS = [IconGlobe, IconShield, IconTarget, IconLayers, IconClipboard];

/* Carries live roles now, so it cannot be built once and served until the
   next deploy. Fifteen minutes; the feed itself is re-read every five. */
export const revalidate = 21600;

export default async function WaterWastewaterRecruiterPage() {
  const openRoles = jobsForHub(await listJobs(), "water-wastewater-recruiter");

  return (
    <main>
      <JsonLd
        data={[
          deskServiceSchema({
            serviceName: "Water and Wastewater Engineering Recruiting",
            description: "Water and wastewater engineering recruiters and treatment plant staffing. Process engineers, water resources PEs and plant leadership, placed nationwide.",
            path: "/water-wastewater-recruiter",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Water & Wastewater Recruiter", path: "/water-wastewater-recruiter" },
          ]),
        ]}
      />
      {/* Hero — no stock photo fits this discipline without being misleading,
          so this reuses the photo-free blueprint hero the [city] sub-pages
          use rather than the photo-hero treatment civil/MEP/bridge get. */}
      <section className="relative isolate overflow-hidden blueprint-shade pt-32 pb-16 sm:pt-36 lg:pt-40">
        <HeaderBackdrop />
        <div className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-amber-500/10 blur-[120px]" />

        <div className="container-x relative">
          <div className="max-w-3xl animate-fade-up">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 animate-blink bg-amber-500" />
              <span className="mono-label text-amber-400">{"//"} National Engineering Staffing</span>
            </div>
            <h1 className="display mt-6 text-[10.5vw] leading-[0.95] text-white sm:text-5xl lg:text-[4.4rem]">
              Water &amp; Wastewater
              <br />
              <span className="text-brand-400">Engineering Recruiter</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-300 text-pretty">
              Premier national engineering staffing for treatment plant design,
              water distribution and collection systems, stormwater
              management, and utility rehabilitation programs across all 50
              states. We help firms hire licensed PEs, process engineers, and
              inspection specialists.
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
              <Link href="/careers" className="inline-flex items-center justify-center gap-2 border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-amber-500 hover:text-amber-400">
                Search Jobs
              </Link>
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-amber-500 hover:text-amber-400">
                Submit Resume
              </a>
            </div>
          </div>
        </div>

        {/* Floating credibility badge */}
        <div className="pointer-events-none absolute bottom-28 right-6 z-10 hidden border border-white/15 bg-navy-950/70 px-5 py-4 backdrop-blur-sm lg:block">
          <div className="flex gap-0.5 text-amber-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <IconStar key={i} className="h-3.5 w-3.5" />
            ))}
          </div>
          <p className="mt-2 text-3xl font-extrabold text-white">
            2&ndash;4<span className="text-lg text-amber-500"> wks</span>
          </p>
          <p className="mono-label mt-1 text-[9px] text-ink-400">Avg. time-to-fill</p>
        </div>

        {/* Specialty ticker */}
        <div className="relative mt-14 border-y border-white/10 bg-navy-950/85 py-4 backdrop-blur-sm">
          <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
            <div className="flex w-max animate-marquee items-center gap-8 pr-8">
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} className="flex items-center gap-8 whitespace-nowrap">
                  <span className="mono-label text-ink-300">{t}</span>
                  <span className="text-amber-500">✦</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Expertise */}
      <section className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
        <div className="container-x">
          <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div>
              <span className="mono-label text-amber-500">{"//"} National expertise</span>
              <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
                National water treatment &amp; wastewater{" "}
                <span className="text-brand-500">recruiting</span>
              </h2>
              <p className="mt-6 text-lg leading-8 text-slate text-pretty">
                Metro Associates provides specialized staffing on a national
                scale, supporting firms working with municipal utilities,
                state DEP/DEQ agencies, and private development on treatment
                plant design, distribution and collection systems, and
                stormwater programs coast to coast.
              </p>
            </div>
            <div className="relative overflow-hidden border border-brand-500/25 bg-mist p-8">
              <div className="blueprint-light absolute inset-0 opacity-70" />
              <div className="relative">
                <p className="mono-label text-brand-600">Recruiting expertise</p>
                <ul className="mt-6 grid gap-x-6 gap-y-4">
                  {EXPERTISE.map((e) => (
                    <li key={e} className="flex items-start gap-3 text-[15px] font-medium text-navy-950">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center bg-amber-500/20 text-amber-500">
                        <IconCheck className="h-3.5 w-3.5" />
                      </span>
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ServiceModels segment="water-wastewater-recruiter" />

      {/* Treatment and the environmental side.
       *
       * Search Console has "water treatment recruiters" and "environmental
       * engineering recruiters in los angeles" arriving at this page, and
       * until now the page used treatment-plant language exactly once and
       * never in a heading. The content is not filler written around a
       * keyword: which process a plant runs is the thing that decides whether
       * an engineer's experience transfers, and it is the first question this
       * desk asks on a brief. */}
      <section className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-3xl">
            <span className="mono-label text-amber-500">{"//"} Treatment &amp; environmental</span>
            <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl text-balance">
              What a water treatment recruiter screens for
            </h2>
            <p className="mt-6 text-lg leading-8 text-slate text-pretty">
              Treatment is where this market is won or lost. The permit, not
              the construction schedule, sets what the engineering has to
              prove, and the process a plant actually runs decides whether a
              candidate&apos;s experience transfers at all. Two process
              engineers with the same job title are not interchangeable across
              these three.
            </p>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden border border-navy-950/10 bg-navy-950/10 lg:grid-cols-3">
            <article className="flex flex-col bg-white p-8">
              <h3 className="text-xl font-bold text-navy-950">
                Water treatment plants
              </h3>
              <p className="mt-2.5 text-[15px] leading-7 text-slate-500 text-pretty">
                Conventional filtration, membranes, ozone and granular
                activated carbon are different design problems and different
                plants to operate. A designer whose work has all been
                conventional treatment does not step into a membrane retrofit
                without a run-up, which is why a brief that says only
                &ldquo;water treatment&rdquo; is the one most likely to produce
                the wrong shortlist.
              </p>
            </article>

            <article className="flex flex-col bg-white p-8">
              <h3 className="text-xl font-bold text-navy-950">
                Wastewater treatment plants
              </h3>
              <p className="mt-2.5 text-[15px] leading-7 text-slate-500 text-pretty">
                Activated sludge, membrane bioreactors, nutrient removal and
                digestion each carry their own process knowledge, and the
                discharge permit decides which of them a project is really
                about. Tightening nutrient limits in particular turn a plant
                upgrade into a process problem rather than a hydraulic one, and
                the engineers who have solved that are a smaller group than the
                job title suggests.
              </p>
            </article>

            <article className="flex flex-col bg-white p-8">
              <h3 className="text-xl font-bold text-navy-950">
                Environmental engineering
              </h3>
              <p className="mt-2.5 text-[15px] leading-7 text-slate-500 text-pretty">
                Permitting, compliance reporting, remediation and stormwater
                quality sit alongside treatment and are recruited separately,
                because the work is regulatory as much as technical. The same
                program that needs a process engineer usually needs someone who
                can carry the permit through the state agency, and firms rarely
                find both in one person.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Skills & software */}
      <section className="relative border-t border-navy-950/10 blueprint-light py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="mono-label text-amber-500">{"//"} What we screen for</span>
            <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
              Skills &amp; software we recruit for
            </h2>
            <p className="mt-5 text-slate text-pretty">
              Beyond licensure, every candidate is evaluated against the
              specific tools and methods your team actually works in.
            </p>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            {SKILLS.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-2 border border-navy-950/10 bg-white px-4 py-2 text-sm font-medium text-navy-950"
              >
                <IconCheck className="h-3.5 w-3.5 text-amber-500" />
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      <MarketData
        tone="paper"
        eyebrow="The water and wastewater hiring market"
        title="Water and wastewater hiring, by the numbers"
        stats={[
          { value: "$625B", label: "Drinking water infrastructure need over the next 20 years (EPA, 7th needs survey)" },
          { value: "$630.1B", label: "Clean water infrastructure needs reported to EPA, including stormwater (2022 survey)" },
          { value: "D+", label: "Grade for US wastewater infrastructure, ASCE 2025 Report Card" },
          { value: "2,300", label: "Environmental engineer openings expected each year, on average, through 2035" },
        ]}
        paragraphs={[
          "The backlog is measured, not guessed. EPA's most recent drinking water survey puts the need at $625 billion over the next 20 years, $107 billion of it for treatment and most of the rest for distribution pipe, and utilities reported a further $630.1 billion of clean water needs in the 2022 Clean Watersheds Needs Survey, $115.3 billion of it for stormwater. ASCE's 2025 Report Card grades drinking water a C-, wastewater a D+ and stormwater a D. Each of those projects has to be designed, permitted and built by engineers who know the treatment process and the state's permit rules.",
          "The specialist pool is small. Environmental engineers, who design municipal and industrial water supply and wastewater treatment systems, number about 39,100 nationally; the Bureau of Labor Statistics projects 6% growth from 2025 to 2035 and only about 2,300 openings a year. Treatment plant operators show the same retirement pattern as inspectors: employment is projected to decline 6%, yet about 10,000 openings a year come up as experienced operators leave, which matters to the utilities and design firms that hire former operators for their process knowledge.",
          "Pay reflects how few people have the experience. The median environmental engineer earned $107,110 in May 2025, with the lowest-paid 10% under $69,990 and the highest-paid 10% over $162,220. Treatment process experience, NPDES permitting and a PE in the project's state move an offer further than the job title does.",
        ]}
      />
      {/* Sources for the figures above (not shown on the page):
          EPA, 7th Drinking Water Infrastructure Needs Survey and Assessment (Sept 2023):
            https://www.epa.gov/dwsrf/epas-7th-drinking-water-infrastructure-needs-survey-and-assessment
          EPA, Clean Watersheds Needs Survey, 2022 results ("Total Reported Needs"):
            https://www.epa.gov/cwns
          ASCE 2025 Report Card for America's Infrastructure:
            https://infrastructurereportcard.org/
          BLS Occupational Outlook Handbook (May 2025 pay, 2025–35 projections):
            https://www.bls.gov/ooh/architecture-and-engineering/environmental-engineers.htm
            https://www.bls.gov/ooh/production/water-and-wastewater-treatment-plant-and-system-operators.htm
          The $630.1B is labelled as reported needs with no period attached,
          because EPA's page does not tie that total to the 20-year window.
          Paper tone, placed between the two blueprint sections either side
          of it, which were touching. */}

      {/* Cities directory */}
      <section className="relative border-t border-navy-950/10 blueprint-light py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="mono-label text-amber-500">{"//"} Markets we serve</span>
            <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
              Water &amp; wastewater recruiting by city
            </h2>
            <p className="mt-5 text-slate text-pretty">
              Explore our specialized recruiting in these metros, with more markets
              added regularly.
            </p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WATER_CITIES.map((c) => (
              <Link
                key={c.slug}
                href={`/water-wastewater-recruiter/${c.slug}`}
                className="group flex items-center justify-between gap-3 border border-navy-950/10 bg-white p-5 transition-colors hover:border-amber-500 hover:bg-mist"
              >
                <span className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center border border-navy-950/12 text-brand-500 transition-colors group-hover:border-amber-500 group-hover:text-amber-500">
                    <IconPin className="h-4.5 w-4.5" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-bold text-navy-950">{c.city}, {c.abbr}</span>
                    <span className="mono-label block text-[9px] text-slate-500">{c.authority}</span>
                  </span>
                </span>
                <IconArrow className="h-4.5 w-4.5 text-amber-500 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Roles + salaries */}
      <section id="compensation" className="relative border-t border-navy-950/10 bg-paper py-24 sm:py-28">
        <div className="container-x">
          <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:items-start">
            <div>
              <span className="mono-label text-amber-500">{"//"} Roles we place nationwide</span>
              <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">Roles we place</h2>
              <div className="mt-10 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {ROLES.map((r, i) => (
                  <div key={r} className="flex items-center gap-3 border-b border-navy-950/10 pb-4 text-[15px] font-medium text-navy-950">
                    <span className="mono-label text-[10px] text-brand-500/70">{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-1.5 w-1.5 shrink-0 bg-amber-500" />
                    {r}
                  </div>
                ))}
              </div>
            </div>
            <div className="border border-navy-950/10 bg-white p-8 sm:p-10">
              <p className="mono-label text-slate-500">2026 national compensation trends</p>
              <div className="mt-6 flex flex-col divide-y divide-navy-950/10">
                {SALARIES.map((s) => (
                  <div key={s.role} className="flex items-center justify-between gap-4 py-4">
                    <span className="text-[15px] font-medium text-navy-950">{s.role}</span>
                    <span className="display text-lg text-amber-500 sm:text-xl">{s.range}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why + CTA */}
      <section className="relative border-t border-navy-950/10 blueprint-light py-24 sm:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="mono-label text-amber-500">{"//"} Why partner with us</span>
            <h2 className="display mt-5 text-4xl text-navy-950 sm:text-5xl">
              Why firms partner with Metro Associates
            </h2>
          </div>
          <div className="reveal-children mt-14 grid gap-px overflow-hidden border border-navy-950/10 bg-navy-950/10 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w, i) => {
              const Icon = WHY_ICONS[i % WHY_ICONS.length];
              return (
                <article key={w.title} className="group flex flex-col bg-white p-8 transition-colors hover:bg-mist">
                  <span className="inline-flex h-12 w-12 items-center justify-center border border-navy-950/12 text-brand-500 transition-colors group-hover:border-amber-500 group-hover:text-amber-500">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold text-navy-950">{w.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-7 text-slate-500">{w.body}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-16 flex flex-col items-start justify-between gap-6 section-dark border border-white/10 p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h3 className="text-2xl font-bold text-white">Partner with a national water &amp; wastewater recruiter</h3>
              <p className="mt-2 text-ink-300">
                Looking to scale your team or explore new opportunities across the U.S.?
                Tell us what you need.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="group inline-flex items-center gap-2 bg-amber-500 px-7 py-4 text-sm font-bold uppercase tracking-wide text-navy-950 transition-colors hover:bg-amber-400">
                Request Talent
                <IconArrow className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-amber-500 hover:text-amber-400">
                Apply to Jobs
              </a>
            </div>
          </div>
        </div>
      </section>

      <ClientAwards discipline="water-wastewater-recruiter" />

      <OtherSpecialties exclude="water-wastewater-recruiter" />
      <HubFaqs group="water-wastewater" heading="Water & wastewater recruiting: common questions" />

      <OpenRoles jobs={openRoles} where="water and wastewater" />
    </main>
  );
}

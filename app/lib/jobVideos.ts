/* YouTube videos attached to individual job pages.
 *
 * Most of the channel's uploads are job ads, and the ATS description for those
 * roles already opens with "Watch the ... video" while the page showed none.
 * Putting the video on the job page makes that line true, and gives the video
 * a page where it is the subject rather than one tile among sixteen on
 * /videos, which is what Google needs before it will index a video.
 *
 * HOW EACH MATCH WAS MADE
 *
 * Keyed by the /careers slug and written by hand. Every pair was checked
 * against the live job page, not just the titles: the job's location matches
 * the place named in the video, and where the video carries a job reference
 * (J-102577, J-102578, J-102579, J-102580...) it matches the role. Several
 * slugs name no place ("civil-engineer-7fcac023"), so a title match alone
 * would have put the Fishers video on the Bloomington job.
 *
 * The client re-uploads a role's video from time to time under a new id. The
 * entry holds the newest upload for that role; replacing an id is the whole
 * edit when a new cut goes up.
 *
 * WHAT IS NOT HERE
 *
 * The brand video ("Finding the Right People in Miami") belongs to no job.
 * "Structural Engineer Jobs in Texas" (gbPhQqfsr9s) names no city, and three
 * Texas structural roles are open, so it is left off rather than guessed.
 *
 * A job with no entry renders exactly as before. An entry whose job closes is
 * harmless: the job page 404s on its own and this line is simply never read.
 *
 * FIELDS
 *
 * Title and uploadDate are copied from the public YouTube feed. description
 * is the video's own description with the contact lines, hashtags and links
 * removed, so the VideoObject describes the role rather than a phone number.
 * uploadDate is required by Google for VideoObject; duration is optional and
 * left out because the public feed does not carry it.
 */
export type JobVideo = {
  id: string;
  title: string;
  description: string;
  uploadDate: string;
};

const JOB_VIDEOS: Record<string, JobVideo> = {
  // Port Arthur, TX. J-102578 in the video title and the ATS description.
  "roadway-design-engineer-pe-3917e594": {
    id: "zSVXxutk9pE",
    title: "Roadway Design Engineer (PE) | Port Arthur, Texas | J-102578",
    description:
      "Ready to lead roadway design in Port Arthur, Texas? Metro Associates is recruiting a Texas PE to guide municipal street, highway and industrial access projects from the first site visit through construction. You'll lead design packages, resolve TxDOT review comments and coordinate drainage and utility work with the team.",
    uploadDate: "2026-12-20T15:05:19+00:00",
  },

  // Fishers, IN. The other "civil-engineer-" slug is the Bloomington role.
  "civil-engineer-7fcac023": {
    id: "_2vXDMUkkHk",
    title: "Civil Engineer — Fishers, Indiana | Onsite Opportunity | Metro Associates",
    description:
      "Metro Associates is recruiting a full-time, onsite civil engineer in Fishers, Indiana to collaborate on site plans and support projects through permitting, bidding, construction and completion, across healthcare, higher education, commercial, institutional and multifamily work. Requires a B.S. in Civil Engineering, 4–10 years of experience, FE certification and AutoCAD/Civil 3D, HydroCAD and Hydraflow.",
    uploadDate: "2026-12-24T11:16:08+00:00",
  },

  // Woodbury, NJ.
  "civil-engineer-feeitpe-potable-watersanitary-sewer-e3161f74": {
    id: "QGfRQgxT1I8",
    title: "Civil Engineer FE/EIT/PE — Potable Water & Sewer | Woodbury NJ",
    description:
      "Civil Engineer (FE/EIT/PE) in Woodbury, New Jersey, near Philadelphia. Work on potable water distribution and sanitary sewer systems, wastewater treatment, pumping stations, hydraulic modeling, design and permitting. Municipal water/wastewater engineering experience strongly preferred.",
    uploadDate: "2026-12-23T17:17:07+00:00",
  },

  // Woburn, MA.
  "owner-project-management-opm-service-line-leader-95b727d8": {
    id: "TY7qz_QPNlk",
    title: "Massachusetts OPM Service Line Leader | Woburn",
    description:
      "Build a Massachusetts OPM practice. Metro Associates is recruiting an Owner's Project Management Service Line Leader in Woburn. Lead public-building work from procurement through construction and closeout, build relationships with municipalities and public authorities, and grow a team. Substantial Massachusetts public-sector OPM experience is required; MCPPO certification is strongly preferred.",
    uploadDate: "2026-12-22T00:48:10+00:00",
  },

  // El Paso, TX. J-102577 in the video description. A second El Paso cut
  // (i8mZxxR5kmg) exists; this is the newer one.
  "professional-engineer-pe-structural-tilt-up-24c06671": {
    id: "s8FzY5sMMpo",
    title: "Structural Engineer | El Paso, TX | PE, Warehouse and Tilt-Up Experience Required",
    description:
      "Direct-hire Structural Engineer in El Paso, Texas. Requires an active PE license, structural design experience on warehouses and experience designing tilt-up concrete panels. Work through details like connecting steel roof framing to concrete wall panels with architects and contractors, prepare calculations and drawings, and see your designs built in the field.",
    uploadDate: "2026-12-21T13:38:44+00:00",
  },

  // Westport, CT.
  "structural-engineer-5ddf6221": {
    id: "SQc2U2yDYFo",
    title: "Structural Engineer in Westport, CT | Can You Explain the Load Path?",
    description:
      "Metro Associates is recruiting a Structural Engineer in Westport, Connecticut, combining new construction and renovation work with structural analysis, detailing and coordination with architects. Looking for 3–4 years of experience with steel, concrete, masonry and timber, a passing FE exam, AutoCAD and finite element modeling skills. A master's degree is preferred.",
    uploadDate: "2026-12-21T02:42:54+00:00",
  },

  // Houston, TX.
  "plumbing-engineer-1e6aba84": {
    id: "SiDKaryCW80",
    title: "Plumbing Engineer | Houston, TX | Commercial Buildings and Travel Centers",
    description:
      "Where should the underground piping go before the slab is poured? In this Houston plumbing engineering role you'll work with architects and civil and structural engineers to answer that early, design water, drainage and natural gas systems, size grease interceptors for travel centers and resolve field issues during construction. Four or more years of commercial plumbing design and Revit experience required.",
    uploadDate: "2026-12-21T00:47:24+00:00",
  },

  // Austin or Houston, TX. J-102581 in the ATS description.
  "engineer-in-training-eit---austin-or-houston-tx-6aba3d22": {
    id: "WzKmm2cCKZw",
    title: "Design Real Infrastructure in Texas | Engineer in Training (EIT) | Austin or Houston",
    description:
      "Engineer in Training (EIT) role in Austin or Houston, Texas. Want to see your designs become real infrastructure? Watch the video for a look at the role.",
    uploadDate: "2026-12-20T23:54:51+00:00",
  },

  // Bloomington, MN.
  "civil-environmental-associate-engineer-ca875f04": {
    id: "Gk5upO9OV7s",
    title: "Civil/Environmental Associate Engineer (FE/EIT) | Bloomington MN",
    description:
      "Civil/Environmental Associate Engineer (FE/EIT) in Bloomington, Minnesota. A full-time onsite opportunity for early-career engineers (0–2 years) with the FE exam passed or scheduled, working in Civil 3D on site development, stormwater, grading, drainage and utilities.",
    uploadDate: "2026-12-20T23:05:48+00:00",
  },

  // Lubbock, TX. J-102580 in the video description.
  "structural-engineer---commercial-institutional-industrial-b6128715": {
    id: "eU6HLL09UgE",
    title: "Structural Engineer in Lubbock, TX | Lead Your Own Structural Projects | EIT or PE",
    description:
      "Take a building from the first framing layout through construction. Metro Associates is recruiting a Structural Engineer in Lubbock, Texas, for commercial, institutional and industrial projects across Texas, New Mexico, Oklahoma and Colorado. Design steel frames and foundations, analyze wind and seismic loads, coordinate in Revit and solve field issues. EITs, EIs and licensed PEs are welcome.",
    uploadDate: "2026-12-20T22:11:21+00:00",
  },

  // Chester, CT: the only Connecticut civil project engineer role. J-102579.
  "civil-project-engineer-6d58c308": {
    id: "NQGIwJ5d2ik",
    title: "Civil Project Engineer | Connecticut | 95% Office Design | Metro Associates | J-102579",
    description:
      "Design municipal infrastructure in Connecticut. This full-time Civil Project Engineer role is about 95% office design and 5% site visits. Bring 5–10 years of municipal engineering experience and AutoCAD Civil 3D skills.",
    uploadDate: "2026-12-20T20:40:57+00:00",
  },

  // Brooklyn, NY. J-102573 in the video description.
  "director-of-mep-project-management-ee90f45e": {
    id: "jrvTmdSGP4I",
    title: "Director of MEP Project Management | Brooklyn, NY | No PE Required",
    description:
      "Metro Associates is recruiting a Director of MEP Project Management in Brooklyn, NY. Lead project managers and engineers across residential and mixed-use developments, review drawings and resolve design conflicts with architects and contractors. A full-time, direct-hire position; a relevant bachelor's degree and experience with NYC Department of Buildings requirements are essential. No PE license is required.",
    uploadDate: "2026-12-20T20:20:49+00:00",
  },

  // Princeton, NJ.
  "civil-highway-engineer-0ebb9263": {
    id: "93EIuap7gH8",
    title: "Civil / Highway Engineer | Princeton, NJ | Metro Associates",
    description:
      "Now hiring: Civil / Highway Engineer in Princeton, NJ. Work on roadway design, contract plans and quality reviews.",
    uploadDate: "2026-12-19T23:02:12+00:00",
  },

  // Bloomfield, NJ (hybrid).
  "electrical-engineerdesigner-new-jersey-hybrid-4f6135a9": {
    id: "oBo3gRW7--E",
    title: "Electrical Engineer/Designer | New Jersey Hybrid Job | Metro Associates",
    description:
      "See how your electrical designs take shape on site. This hybrid New Jersey role covers commercial, institutional and residential buildings, from field surveys and AutoCAD drawings through construction. Looking for a bachelor's degree in electrical engineering and 3–5 years of building electrical design experience. AutoCAD is required; Revit and EIT certification or progress toward it are preferred.",
    uploadDate: "2026-12-18T14:37:48+00:00",
  },

  // South Windsor, CT. J-102474 in the video description.
  "director-of-land-surveying-ls-414650b2": {
    id: "EieKHogLNI4",
    title: "Director of Land Surveying | South Windsor, CT | Metro Associates",
    description:
      "Metro Associates is recruiting a Director of Land Surveying in South Windsor, CT. Plan crew assignments, train staff, review boundary and topographic surveys, and set quality standards for maps and plans, while still working hands-on in Civil 3D. Requires a land surveying license, five or more years supervising staff and at least four years using Civil 3D for surveying; Connecticut, Massachusetts or Rhode Island licensure preferred.",
    uploadDate: "2026-12-15T21:12:46+00:00",
  },

  // Fishers, IN.
  "senior-structural-engineer-d2c69605": {
    id: "arVq83r8usI",
    title: "Senior Structural Engineer — Fishers, Indiana | Metro Associates",
    description:
      "Senior Structural Engineer in Fishers, Indiana, full-time and onsite. Lead structural design for healthcare, higher education and industrial building projects. Work on gravity and lateral systems while managing project budgets and client relationships within a multidisciplinary engineering team.",
    uploadDate: "2026-12-14T15:46:57+00:00",
  },

  // San Diego, CA. The video description links this exact job page.
  "principal-traffic-engineer-f998ea41": {
    id: "MsRYZMU6d0I",
    title: "Principal Traffic Engineer — San Diego CA | Metro Associates",
    description:
      "Principal Traffic Engineer in San Diego, CA. Lead traffic signal design, municipal transportation studies, signing and striping, and technical teams. California PE or TE required. Direct hire, with excellent benefits and profit sharing.",
    uploadDate: "2026-12-13T18:31:03+00:00",
  },

  // New York, NY.
  "engineering-manager-civil-sewer-water-272476ee": {
    id: "fzMUTb7yY0A",
    title: "Engineering Manager — Civil Sewer and Water | NYC | Metro Associates",
    description:
      "Metro Associates is recruiting an Engineering Manager for Civil Sewer and Water in New York City. Lead engineering teams and complex underground utility projects. Seeking a licensed Professional Engineer with 15+ years of experience and strong NYCDEP design and approval expertise; NYCDOT and NYCDDC experience is a plus.",
    uploadDate: "2026-12-12T21:03:26+00:00",
  },

  // Bloomington, MN. Not the Milwaukee "civil-engineering-lead---" role.
  "civil-engineering-lead-63b151e3": {
    id: "b9qiUUbIR3E",
    title: "Civil Engineering Lead | Bloomington Minnesota | Metro Associates",
    description:
      "Civil Engineering Lead in Bloomington, Minnesota. Lead civil and environmental engineering teams on stormwater, water resources, land development, environmental review and Minnesota permitting. Seeking 8–12 years of experience and a Minnesota PE, or eligibility within 6 months.",
    uploadDate: "2026-12-18T17:34:00+00:00",
  },
};

export function videoForJob(slug: string): JobVideo | null {
  return JOB_VIDEOS[slug] ?? null;
}

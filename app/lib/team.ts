// Team photos are self-hosted in /public/team (the old metroassoc.com domain is gone).
// Every team member's profile link points to Patrick's LinkedIn.
// Exported so jobfolderTeam.ts has the same fallback for a JobFolder
// recruiter who hasn't filled in a LinkedIn URL.
export const FALLBACK_LINKEDIN = "https://www.linkedin.com/in/patricknovick/";

/** Whose profile FALLBACK_LINKEDIN actually is.
 *
 * Needed because "is this link the fallback?" and "is this link this
 * person's?" give different answers for exactly one member. Person schema on
 * /meet-our-team emits sameAs only for a member whose profile is genuinely
 * their own, and without this Patrick is excluded along with everyone else
 * borrowing his URL. */
export const FALLBACK_LINKEDIN_OWNER = "Patrick Novick";
const PATRICK_LINKEDIN = FALLBACK_LINKEDIN;

export type Member = {
  name: string;
  role: string;
  photo?: string;
  linkedin: string;
  website?: string;
  objectPos?: string;
};

/** Real Metro Associates team. Members without a LinkedIn use Patrick's profile. */
export const TEAM: Member[] = [
  {
    name: "Patrick Novick",
    role: "Managing Partner",
    photo: "/team/patrick.webp",
    linkedin: "https://www.linkedin.com/in/patricknovick/",
    website: "https://patricknovick.com",
    objectPos: "object-top",
  },
  {
    name: "Tina B.",
    role: "Recruiter",
    photo: "/team/tina.webp",
    linkedin: PATRICK_LINKEDIN,
    objectPos: "object-top",
  },
  {
    name: "Cai J.",
    role: "Recruiter",
    photo: "/team/cai.webp",
    linkedin: PATRICK_LINKEDIN,
  },
  {
    name: "Cadee J.",
    role: "Recruiter",
    photo: "/team/cadee.webp",
    linkedin: FALLBACK_LINKEDIN,
  },
  {
    name: "Rohonney C.",
    role: "DOT Recruiter",
    photo: "/team/rohonney.webp",
    linkedin: FALLBACK_LINKEDIN,
  },
  {
    name: "Rao M.",
    role: "Recruiter",
    photo: "/team/rao.webp",
    linkedin: FALLBACK_LINKEDIN,
  },
  {
    name: "Lisa V.",
    role: "Recruiter",
    photo: "/team/lisa.webp",
    linkedin: PATRICK_LINKEDIN,
    objectPos: "object-top",
  },
  {
    name: "Steff C.",
    role: "Recruiter",
    photo: "/team/steff.webp",
    linkedin: PATRICK_LINKEDIN,
    objectPos: "object-top",
  },
  {
    name: "Robert G.",
    role: "Recruiter",
    photo: "/team/robert.webp",
    linkedin: PATRICK_LINKEDIN,
    objectPos: "object-top",
  },
];

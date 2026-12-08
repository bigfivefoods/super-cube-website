/**
 * Site navigation: the header's grouped menus (desktop dropdowns and the mobile accordion).
 *
 * Laid out like the learn.grok.com catalogue header: a short bar of menu buttons, each opening a
 * small panel of sub-sections (a heading plus a few links). Every href is a live route on
 * super-cube.me (or the Amazon / Big Five Group page named), and every label is a dictionary key,
 * so the menus read in all seven languages. Brand and book names are never translated.
 */
import type { I18nKey } from "@/lib/i18n";
import { amazonBuyUrl, kindleBuyUrl, PAID_BOOK_DETAILS } from "@/lib/book";

export type NavLink = {
  href: string;
  /** Dictionary key for the label; `text` instead for brand names (never translated). */
  i18n?: I18nKey;
  text?: string;
  /** Another site (Amazon, bigfivegroup.africa): a plain <a>, never language-prefixed. */
  external?: boolean;
};

export type NavSection = {
  /** Sub-section heading: a key, or `text` for a title that is never translated. */
  i18n?: I18nKey;
  text?: string;
  links: NavLink[];
  /** The Model menu: show the six faces (colour, position and skills) under this heading. */
  faces?: boolean;
};

export type NavMenu = {
  id: string;
  i18n: I18nKey;
  sections: NavSection[];
  /** Pages that light the button up as "you are here" (English paths; prefix match). */
  activePaths: string[];
  /** A feature card at the start of the panel. */
  feature?: "model" | "book";
};

const ext = (href: string | null): NavLink[] => (href ? [{ href, external: true }] : []);

const paperback = amazonBuyUrl();
const kindle = kindleBuyUrl();

export const siteMenus: NavMenu[] = [
  {
    id: "learn",
    i18n: "nav.learn",
    activePaths: ["/learn", "/what", "/programs", "/practices", "/sample-report", "/verify"],
    sections: [
      {
        i18n: "menu.startLearning",
        links: [
          { href: "/learn/start", i18n: "model.assessment" },
          { href: "/learn", i18n: "menu.dashboard" },
          { href: "/learn/courses", i18n: "menu.courses" },
        ],
      },
      {
        i18n: "nav.programmes",
        links: [
          { href: "/what", i18n: "nav.individuals" },
          { href: "/programs", i18n: "nav.programmes" },
        ],
      },
      {
        i18n: "nav.group.practice",
        links: [
          { href: "/practices", i18n: "nav.practices" },
          { href: "/sample-report", i18n: "nav.sampleReport" },
          { href: "/verify", i18n: "menu.verify" },
        ],
      },
    ],
  },
  {
    id: "model",
    i18n: "nav.theModel",
    feature: "model",
    activePaths: ["/the-model", "/constructs", "/how", "/research", "/impact", "/why-leadership", "/leadership-challenges"],
    sections: [
      {
        i18n: "nav.model",
        links: [
          { href: "/the-model", i18n: "model.overview" },
          { href: "/constructs", i18n: "model.sixFaces" },
          { href: "/how", i18n: "nav.how" },
        ],
      },
      {
        i18n: "menu.evidence",
        links: [
          { href: "/research", i18n: "model.research" },
          { href: "/impact", i18n: "nav.impact" },
          { href: "/why-leadership", i18n: "nav.why" },
          { href: "/leadership-challenges", i18n: "nav.leadershipChallenges" },
        ],
      },
      { i18n: "model.facesHeading", links: [], faces: true },
    ],
  },
  {
    id: "books",
    i18n: "menu.books",
    feature: "book",
    activePaths: ["/book"],
    sections: [
      {
        // The book's title is never translated.
        text: "Leadership Is Learnable",
        links: [
          ...ext(paperback).map((l) => ({ ...l, i18n: "menu.paperback" as I18nKey })),
          ...ext(kindle).map((l) => ({ ...l, i18n: "menu.kindle" as I18nKey })),
          { href: `/book#${PAID_BOOK_DETAILS.anchor}`, i18n: "menu.aboutBook" },
        ],
      },
      {
        i18n: "footer.book",
        links: [{ href: "/book", i18n: "menu.freeBookRead" }],
      },
    ],
  },
  {
    id: "work",
    i18n: "footer.workWithUs",
    activePaths: ["/organisations", "/pilot-pack", "/team", "/certify", "/schools", "/speaking", "/media", "/facilitator", "/community"],
    sections: [
      {
        i18n: "nav.organisations",
        links: [
          { href: "/organisations", i18n: "nav.organisations" },
          { href: "/pilot-pack", i18n: "nav.pilotPack" },
          { href: "/pricing#pilot", i18n: "cta.bookPilot" },
          { href: "/team", i18n: "nav.team" },
          { href: "/certify", i18n: "nav.certify" },
        ],
      },
      {
        i18n: "menu.schoolsSpeaking",
        links: [
          { href: "/schools", i18n: "nav.schools" },
          { href: "/speaking", i18n: "nav.speaking" },
          { href: "/media", i18n: "nav.media" },
        ],
      },
      {
        i18n: "menu.coaches",
        links: [
          { href: "/facilitator", i18n: "nav.facilitator" },
          { href: "/learn/coach", i18n: "menu.coachTools" },
          { href: "/community", i18n: "nav.community" },
        ],
      },
    ],
  },
  {
    id: "company",
    i18n: "footer.company",
    activePaths: ["/about", "/news", "/insights", "/faq", "/contact"],
    sections: [
      {
        i18n: "menu.whoWeAre",
        links: [
          { href: "/about", i18n: "nav.about" },
          { href: "https://bigfivegroup.africa", text: "Big Five Group™", external: true },
          { href: "https://bigfivegroup.africa/leadership", text: "Big Five Learn", external: true },
        ],
      },
      {
        i18n: "menu.newsInsights",
        links: [
          { href: "/news", i18n: "nav.news" },
          { href: "/insights", i18n: "nav.insights" },
        ],
      },
      {
        i18n: "menu.help",
        links: [
          { href: "/faq", i18n: "nav.faq" },
          { href: "/contact", i18n: "nav.contact" },
          { href: "/login", i18n: "nav.signIn" },
        ],
      },
    ],
  },
];

/** Plain links after the menus (no panel), as Pricing and News sit in the Grok bar. */
export const siteBarLinks: NavLink[] = [{ href: "/pricing", i18n: "nav.pricing" }];

/** "You are here" for a menu button or bar link (English path, prefix match). */
export function pathIsUnder(pathname: string, href: string): boolean {
  const base = href.split(/[?#]/)[0] || "/";
  if (base === "/") return pathname === "/";
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function menuIsActive(menu: NavMenu, pathname: string): boolean {
  return menu.activePaths.some((p) => pathIsUnder(pathname, p));
}

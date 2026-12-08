"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { useLocale } from "@/components/LocaleProvider";
import { amazonBuyUrl, kindleBuyUrl } from "@/lib/book";
import { COMPANY_PROFILE } from "@/lib/company-profile";
import { constructs, site } from "@/lib/content";
import { faceI18n, isEnglishOnlyHref, mainNavI18n, moreLinkI18n, type I18nKey } from "@/lib/i18n";

/*
 * Footer: same design, layout and classes as the Big Five Group footer
 * (bigfivegroup.africa app/components/Footer.tsx), filled with Super-Cube® content.
 * Grey band → white rounded card → 12-col grid (brand column 4 / three link columns 8)
 * → legal bar. Every internal href below is a live route on super-cube.me.
 */

/** Grok catalogue footer: a small medium-weight heading over a short list. */
const groupLabelClass = "text-[0.8125rem] font-medium text-black dark:text-ink mb-1.5";

/** Links keep the site's 24px minimum target (.site-footer a), so list gaps are tightened to match BFG's rhythm. */
const linkClass = "ft-link"; // globals.css: one short class for ~40 links on every page

/** label: English fallback; key: optional dictionary key (otherwise the nav maps are used). */
type FooterLink = {
  href: string;
  label: string;
  key?: I18nKey;
  /** External site: plain <a>, opens in the same tab (same group of sites). */
  external?: boolean;
  /** Amazon: opens in a new tab. */
  newTab?: boolean;
  /** Construct colour (six faces). */
  /** The face's icon image (six faces). */
  icon?: string;
  /** A file (PDF): plain <a download>, never language-prefixed (the file is English). */
  file?: boolean;
};
type FooterGroup = { label: string; key?: I18nKey; links: FooterLink[] };

/*
 * Link columns, laid out like the learn.grok.com catalogue footer: five columns, each with two or
 * three stacked groups (a small heading, then a short list), beside the Big Five Group brand column.
 * Group names follow the header menus (src/lib/site-nav.ts), so the two always agree.
 */
type FooterColumn = FooterGroup[];

const paperbackUrl = amazonBuyUrl();
const kindleUrl = kindleBuyUrl();

const footerColumns: FooterColumn[] = [
  [
    {
      label: "Learn",
      key: "nav.learn",
      links: [
        { href: "/learn/start", label: "Free baseline assessment", key: "model.assessment" },
        { href: "/learn", label: "Learning dashboard", key: "menu.dashboard" },
        { href: "/learn/courses", label: "Courses", key: "menu.courses" },
        { href: "/what", label: "Individuals", key: "nav.individuals" },
        { href: "/programs", label: "Programmes", key: "nav.programmes" },
        { href: "/pricing", label: "Pricing" },
      ],
    },
    {
      label: "Account",
      key: "footer.account",
      links: [
        { href: "/login", label: "Sign in" },
        { href: "/signup", label: "Create account", key: "footer.createAccount" },
        { href: "/verify", label: "Verify a certificate", key: "menu.verify" },
      ],
    },
  ],
  [
    {
      label: "The Model",
      key: "nav.theModel",
      links: [
        { href: "/the-model", label: "The model" },
        { href: "/how", label: "How it works" },
        { href: "/practices", label: "Practices" },
        { href: "/sample-report", label: "Sample report" },
      ],
    },
    {
      label: "Six faces",
      key: "footer.sixFaces",
      links: constructs.map((c) => ({
        href: `/constructs#${c.id}`,
        label: c.shortName,
        key: faceI18n[c.id],
        icon: `/images/constructs/${c.id}-icon.png`,
      })),
    },
  ],
  [
    {
      label: "Work with us",
      key: "footer.workWithUs",
      links: [
        { href: "/organisations", label: "Organisations" },
        { href: "/pilot-pack", label: "Pilot pack" },
        { href: "/pricing#pilot", label: "Book a pilot" },
        { href: "/team", label: "Team cube" },
        { href: "/certify", label: "Certification" },
        { href: "/community", label: "Community" },
      ],
    },
    {
      label: "Schools & speaking",
      key: "menu.schoolsSpeaking",
      links: [
        { href: "/schools", label: "Schools" },
        { href: "/speaking", label: "Speaking" },
        { href: "/media", label: "Media kit" },
        { href: "/facilitator", label: "Facilitator kit" },
        { href: "/learn/coach", label: "Coach tools", key: "menu.coachTools" },
      ],
    },
  ],
  [
    {
      label: "Research & media",
      key: "footer.groupRead",
      links: [
        { href: "/research", label: "Research" },
        { href: "/impact", label: "Impact" },
        { href: "/why-leadership", label: "Why leadership" },
        { href: "/leadership-challenges", label: "Leadership challenges" },
        { href: "/insights", label: "Insights" },
        { href: "/news", label: "News", key: "nav.news" },
      ],
    },
    {
      label: "Books",
      key: "menu.books",
      links: [
        ...(paperbackUrl ? [{ href: paperbackUrl, label: "Paperback on Amazon", key: "menu.paperback" as I18nKey, external: true, newTab: true }] : []),
        ...(kindleUrl ? [{ href: kindleUrl, label: "Kindle e-book on Amazon", key: "menu.kindle" as I18nKey, external: true, newTab: true }] : []),
        { href: "/book", label: "Free book", key: "footer.book" },
        { href: COMPANY_PROFILE.href, label: "Company profile (PDF)", key: "footer.companyProfile", file: true },
      ],
    },
  ],
  [
    {
      label: "Company",
      key: "footer.company",
      links: [
        { href: "/about", label: "About" },
        { href: "/faq", label: "FAQ" },
        { href: "/contact", label: "Contact" },
      ],
    },
    {
      // Brand names: never translated. The same Platforms list as the bigfivegroup.africa footer.
      label: "Big Five Group",
      links: [
        { href: "https://bigfivegroup.africa", label: "Big Five Group™", external: true },
        { href: "https://bigfivegroup.africa/leadership", label: "Big Five Learn", external: true },
        { href: "https://www.supplieradvisor.com", label: "SupplierAdvisor®", external: true },
        { href: "https://bigfivegroup.africa/connect#case-study-schooladvisor", label: "SchoolAdvisor®", external: true },
      ],
    },
    {
      label: "Legal",
      key: "footer.legal",
      links: [
        { href: "/privacy", label: "Privacy", key: "footer.privacy" },
        { href: "/terms", label: "Terms", key: "footer.terms" },
        // The PAIA manual is the Group's (same legal entity), on bigfivegroup.africa.
        { href: "https://bigfivegroup.africa/paia", label: "PAIA", key: "footer.paia", external: true },
        { href: "/accessibility", label: "Accessibility", key: "footer.accessibility" },
      ],
    },
  ],
];

/** Legal entity, as in the bigfivegroup.africa footer (app/lib/contact.ts there). */
const LEGAL_ENTITY = "Big Five Foods (Pty) Ltd";
const LEGAL_ENTITY_LINE = "Big Five Foods (Pty) Ltd · Reg. 2025/108507/07 · VAT 4280321847";
const REGISTERED_ADDRESS = "21A Old Howick Road, Pietermaritzburg, KwaZulu-Natal, South Africa";
const PHONE_DISPLAY = "+27 (0) 82 581 4215";
const PHONE_TEL = "+27825814215";
const WHATSAPP_URL =
  "https://wa.me/27825814215?text=Hello%20Super-Cube%C2%AE%2C%20I%27d%20like%20to%20enquire%20about%3A%20";

const socialLinks = [
  // Same accounts and order as the bigfivegroup.africa footer, then Dr Muller's research profile.
  { href: "https://x.com/bigfivefoods", key: "footer.socialX", icon: XIcon },
  { href: "https://www.instagram.com/bigfivefoods/", key: "footer.socialInstagram", icon: InstagramIcon },
  { href: "https://www.facebook.com/p/Big-Five-Foods-61573499355123/", key: "footer.socialFacebook", icon: FacebookIcon },
  {
    href: "https://za.linkedin.com/in/craigmuller",
    key: "footer.socialLinkedIn",
    icon: LinkedInIcon,
  },
  {
    href: site.researchGateUrl,
    key: "footer.socialResearchGate",
    icon: ResearchGateIcon,
  },
] as const satisfies readonly { href: string; key: I18nKey; icon: () => ReactNode }[];

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-[1.3rem] w-[1.3rem]" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6" fill="currentColor">
      <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function ResearchGateIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6">
      <rect x="1" y="1" width="22" height="22" rx="3" fill="currentColor" />
      <text
        x="12"
        y="16.2"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="Inter, system-ui, sans-serif"
        className="fill-white dark:fill-black"
      >
        RG
      </text>
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
  );
}

const noopSubscribe = () => () => {};

/**
 * Copyright year that stays current without a rebuild: the server/prerendered year is
 * replaced by the visitor's year right after hydration.
 */
function CurrentYear() {
  const year = useSyncExternalStore(
    noopSubscribe,
    () => new Date().getFullYear(),
    () => null,
  );
  return <span suppressHydrationWarning>{year ?? new Date().getFullYear()}</span>;
}

type TFn = (key: I18nKey) => string;
type LabelFn = (l: FooterLink) => string;
/** Internal href in the page's language, plus hrefLang="en" when that page stays English. */
type HrefFn = (href: string) => { href: string; hrefLang?: string };

function linkLabel(l: FooterLink, t: TFn) {
  if (l.key) return t(l.key);
  const fromMap = mainNavI18n[l.href] || moreLinkI18n[l.href];
  return fromMap ? t(fromMap) : l.label;
}

function GroupedNav({
  groups,
  ariaLabel,
  label,
  t,
  to,
  fileLang,
}: {
  groups: FooterGroup[];
  ariaLabel: string;
  label: LabelFn;
  t: TFn;
  to: HrefFn;
  /** "en" on translated pages: downloadable files are in English. */
  fileLang?: string;
}) {
  return (
    <nav className="space-y-7" aria-label={ariaLabel}>
      {groups.map((group) => (
        <div key={group.label}>
          <div className={groupLabelClass}>{group.key ? t(group.key) : group.label}</div>
          <ul className="space-y-0.5">
            {group.links.map((l) => (
              <li key={l.href}>
                {l.file ? (
                  <a href={l.href} download hrefLang={fileLang} className={linkClass}>
                    <span className="inline-flex items-center gap-1.5">{label(l)}</span>
                  </a>
                ) : l.external ? (
                  <a href={l.href} className={linkClass} {...(l.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {/* Brand names read left to right (with their mark after) in every language */}
                    {l.key ? (
                      <span>{t(l.key)}</span>
                    ) : (
                      <span className="whitespace-nowrap" dir="ltr">
                        {l.label}
                      </span>
                    )}
                  </a>
                ) : (
                  <Link {...to(l.href)} prefetch={false} className={linkClass}>
                    <span className="inline-flex items-center gap-1.5">
                      {l.icon && (
                        // The face's own icon (as on the six-faces page), replacing the plain colour dot.
                        <Image
                          src={l.icon}
                          alt=""
                          width={20}
                          height={20}
                          sizes="20px"
                          className="h-5 w-5 shrink-0 object-contain"
                          style={{ height: 20, width: 20 }}
                          aria-hidden
                        />
                      )}
                      {label(l)}
                    </span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Footer() {
  const { t, L, locale } = useLocale();

  const label: LabelFn = (l) => linkLabel(l, t);
  const to: HrefFn = (href) => ({ href: L(href), hrefLang: isEnglishOnlyHref(locale, href) ? "en" : undefined });

  return (
    <footer className="site-footer bg-[#f3f4f6] text-black dark:bg-surface dark:text-ink">
      <div className="max-w-7xl 2xl:max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="rounded-[28px] border border-black/[0.06] bg-white px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-line dark:bg-elevated">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-3 min-w-0">
              <Link
                href={L("/")}
                prefetch={false}
                className="inline-flex items-center gap-2.5 group"
                aria-label={t("nav.homeLabel")}
              >
                <Image
                  src="/brand/logo.png"
                  alt=""
                  width={151}
                  height={32}
                  className="h-8 w-auto shrink-0 object-contain group-hover:opacity-70 transition-opacity dark:brightness-0 dark:invert"
                  // Inline size: the unlayered global `img { height: auto }` rule beats Tailwind's h-8.
                  style={{ height: 32, width: "auto" }}
                />
              </Link>
              {/* Same two lines, and the same classes, as the bigfivegroup.africa footer. */}
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#6b7280] dark:text-slate">
                {t("footer.groupMission")}
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#6b7280] dark:text-slate">
                {t("footer.groupMotto")}
              </p>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#6b7280] dark:text-slate">
                {t("footer.tagline")}
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#6b7280] dark:text-slate">
                {t("footer.credit")}
              </p>
              {/* 24px icons in 44×44 tap targets; -ms-2.5 keeps the first icon's ink aligned with the copy above */}
              <nav className="mt-4 -ms-2.5 flex items-center gap-1" aria-label={t("footer.social")}>
                {socialLinks.map((item) => (
                  <a
                    key={item.key}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(item.key)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-black dark:text-ink transition-opacity hover:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-white"
                  >
                    <item.icon />
                  </a>
                ))}
              </nav>
              <div className="mt-8 space-y-2.5 text-sm text-[#6b7280] dark:text-slate">
                <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-black dark:hover:text-ink">
                  <MailIcon />
                  <span className="break-all">{site.email}</span>
                </a>
                <a href={`tel:${PHONE_TEL}`} className="flex items-center gap-2 hover:text-black dark:hover:text-ink">
                  <PhoneIcon />
                  <span dir="ltr">{PHONE_DISPLAY}</span>
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-black dark:hover:text-ink"
                >
                  <MessageIcon />
                  WhatsApp
                </a>
                <p className="pt-1 text-xs">{t("footer.countries")}</p>
              </div>
              <div className="mt-8">
                <p className="text-sm font-semibold text-black dark:text-ink mb-3">{t("footer.newsletter")}</p>
                <p className="text-sm text-[#6b7280] dark:text-slate leading-relaxed mb-3">
                  {t("footer.newsletterBlurb")}
                </p>
                <NewsletterSignup source="footer" variant="footer" />
              </div>
            </div>

            {/* Grok-catalogue grid: five columns of stacked groups (3 on tablets, 2 on phones). */}
            <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-x-6 gap-y-9">
              {footerColumns.map((groups) => (
                <GroupedNav
                  key={groups[0]!.label}
                  groups={groups}
                  ariaLabel={groups[0]!.key ? t(groups[0]!.key) : groups[0]!.label}
                  label={label}
                  t={t}
                  to={to}
                  fileLang={locale === "en" ? undefined : "en"}
                />
              ))}
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-black/[0.06] dark:border-line flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#6b7280] dark:text-slate">
            <div className="space-y-1">
              <p>
                © <CurrentYear /> <span dir="ltr">{LEGAL_ENTITY}</span>. {t("footer.rights")}
              </p>
              <p>
                {t("footer.operatedBy")} <span dir="ltr">{LEGAL_ENTITY_LINE}</span> · {REGISTERED_ADDRESS}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

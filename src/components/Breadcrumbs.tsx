"use client";

import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { breadcrumbJsonLd, breadcrumbTone, breadcrumbTrail } from "@/lib/breadcrumbs";

/**
 * Breadcrumbs (Home › Section › Page) on every public page except home.
 *
 * Overlaid just below the fixed header, inside the hero's top padding, so it
 * never changes a hero's height. Rendered on the server too (usePathname works
 * during SSR), so the row and its BreadcrumbList JSON-LD are in the first HTML.
 * Pages whose title the route map can't know (News posts) render their own copy with `leafLabel`.
 */
export function Breadcrumbs({
  leafLabel,
  crumbs,
  inline = false,
}: {
  leafLabel?: string;
  /** A ready-made trail (English hrefs, labels already in the page's language): Learn builds its own. */
  crumbs?: { href: string; label: string }[];
  /** In the page flow (Learn's app shell) instead of overlaid on a hero. */
  inline?: boolean;
} = {}) {
  // The English path behind /fr/… etc.; labels and links follow the page's language.
  const { t, L, basePath: pathname } = useLocale();
  const english = crumbs ?? breadcrumbTrail(pathname, leafLabel);
  if (!english || english.length < 2) return null;
  const trail = english.map((c) => ({
    href: L(c.href),
    label: "i18n" in c && c.i18n ? t(c.i18n as Parameters<typeof t>[0]) : c.label,
  }));

  const tone = inline ? "plain" : breadcrumbTone(pathname);
  const linkCls =
    tone === "dark" ? "text-white/70 hover:text-white" : "text-slate hover:text-ink";
  const currentCls = tone === "dark" ? "text-white" : "text-ink";
  const sepCls = tone === "dark" ? "text-white/40" : "text-muted";
  const json = JSON.stringify(breadcrumbJsonLd(trail)).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      <nav
        aria-label={t("bc.label")}
        className={`site-breadcrumbs site-breadcrumbs--${tone}${inline ? " site-breadcrumbs--inline" : ""}`}
      >
        <ol className="site-breadcrumbs__list">
          {trail.map((crumb, i) => {
            const last = i === trail.length - 1;
            const label = crumb.label;
            return (
              <li key={`${i}-${crumb.href}`} className={last ? "min-w-0" : "shrink-0"}>
                {i > 0 && (
                  <span aria-hidden className={`site-breadcrumbs__sep ${sepCls}`}>
                    ›
                  </span>
                )}
                {last ? (
                  <span aria-current="page" title={label} className={`site-breadcrumbs__current ${currentCls}`}>
                    {label}
                  </span>
                ) : (
                  <Link href={crumb.href} className={`site-breadcrumbs__link ${linkCls}`}>
                    {label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

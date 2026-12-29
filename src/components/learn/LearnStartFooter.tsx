import Link from "next/link";
import { DICTS } from "@/lib/i18n/dictionaries";
import {
  DEFAULT_LOCALE,
  isEnglishOnlyHref,
  isPrefixedLocale,
  localizedPath,
  type Locale,
} from "@/lib/i18n/config";

/*
 * Compact Big Five Group legal footer for /learn/start (and /fr/learn/start, /ar/learn/start, …),
 * the guided first run. Same legal line and legal links as the site footer (src/components/Footer.tsx),
 * kept small so learners starting the assessment are not distracted. Server component: the strings
 * come from that language's dictionary at build time, so no extra JavaScript is sent.
 */

const LEGAL_ENTITY = "Big Five Foods (Pty) Ltd";
const LEGAL_ENTITY_LINE = "Big Five Foods (Pty) Ltd · Reg. 2025/108507/07 · VAT 4280321847";

const linkClass =
  "inline-flex min-h-6 items-center underline-offset-2 hover:text-black hover:underline dark:hover:text-ink";

export function LearnStartFooter({ locale: raw }: { locale?: string }) {
  const locale: Locale = raw && isPrefixedLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = DICTS[locale] as Record<string, string>;
  const t = (key: string) => dict[key] ?? (DICTS.en as Record<string, string>)[key] ?? key;
  const lang = (href: string) => (isEnglishOnlyHref(locale, href) ? "en" : undefined);
  const year = new Date().getFullYear();

  return (
    <footer
      className="learn-start-footer mt-6 border-t border-line bg-[#f3f4f6] text-xs text-[#6b7280] dark:bg-surface dark:text-slate"
      data-testid="learn-start-footer"
    >
      <div className="container-site flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="space-y-1">
          <p>
            © {year} <span dir="ltr">{LEGAL_ENTITY}</span>. {t("footer.rights")}
          </p>
          <p>
            {t("footer.operatedBy")} <span dir="ltr">{LEGAL_ENTITY_LINE}</span>
          </p>
        </div>
        <nav aria-label={t("footer.legal")} className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link href={localizedPath(locale, "/privacy")} hrefLang={lang("/privacy")} prefetch={false} className={linkClass}>
            {t("footer.privacy")}
          </Link>
          <Link href={localizedPath(locale, "/terms")} hrefLang={lang("/terms")} prefetch={false} className={linkClass}>
            {t("footer.terms")}
          </Link>
          <a href="https://bigfivegroup.africa/paia" className={linkClass}>
            {t("footer.paia")}
          </a>
          <Link
            href={localizedPath(locale, "/accessibility")}
            hrefLang={lang("/accessibility")}
            prefetch={false}
            className={linkClass}
          >
            {t("footer.accessibility")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}

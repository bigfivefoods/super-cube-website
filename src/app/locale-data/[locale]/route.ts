import { DICTS } from "@/lib/i18n/dictionaries";
import { PREFIXED_LOCALES, isPrefixedLocale } from "@/lib/i18n/config";

/**
 * One language's chrome strings as a small classic script: it sets
 * window.__SC_LOCALE_DATA__ before the page hydrates (see components/LocaleData).
 * Served once per language and cached by the browser, instead of repeating the
 * strings inside every translated page (HTML + RSC payload).
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

type Props = { params: Promise<{ locale: string }> };

export async function GET(_req: Request, { params }: Props) {
  const { locale } = await params;
  if (!isPrefixedLocale(locale)) return new Response("Not found", { status: 404 });
  const body = `window.__SC_LOCALE_DATA__=${JSON.stringify({ locale, dict: DICTS[locale] }).replace(/</g, "\\u003c")};`;
  return new Response(body, {
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}

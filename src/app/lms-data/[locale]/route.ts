import { LMS_MESSAGES } from "@/lib/i18n/lms/catalogues";
import { PREFIXED_LOCALES, isPrefixedLocale, type PrefixedLocale } from "@/lib/i18n/config";

/**
 * One language's full Learn catalogue as a classic script: it sets
 * window.__SC_LMS_LOCALE__ before hydration (see components/learn/LmsLocaleData).
 * Catalogue screens (/fr/learn, /fr/learn/courses, …) used to embed the whole catalogue
 * (about 0.5 MB) twice in every page. Now the browser downloads it once per language and reuses it.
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
  const body = `window.__SC_LMS_LOCALE__=${JSON.stringify({ locale, map: LMS_MESSAGES[locale as PrefixedLocale] }).replace(/</g, "\\u003c")};`;
  return new Response(body, {
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}

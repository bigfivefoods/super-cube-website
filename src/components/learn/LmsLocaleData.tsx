import Script from "next/script";
import { isPrefixedLocale, type PrefixedLocale } from "@/lib/i18n/config";
import { LMS_MESSAGES } from "@/lib/i18n/lms/catalogues";
import { pickLmsCatalogue } from "@/lib/i18n/lms/slice";
import { LMS_LOCALE_DATA_ID } from "@/lib/i18n/lms/text";

/**
 * This language's Learn catalogue, for client components under /fr/learn, /ar/learn, ….
 * `keys` limits the payload to the strings that screen can show (kept inline as inert JSON).
 * Screens that ship the whole catalogue load it from /lms-data/<locale> instead: a
 * beforeInteractive script that runs before hydration and sets window.__SC_LMS_LOCALE__
 * (read in src/lib/i18n/lms/text.ts). The catalogue is no longer repeated in the page.
 */
export function LmsLocaleData({ locale, keys }: { locale: string; keys?: readonly string[] }) {
  if (!isPrefixedLocale(locale)) return null;
  if (!keys) {
    return <Script id="sc-lms-locale-loader" src={`/lms-data/${locale}`} strategy="beforeInteractive" />;
  }
  const catalogue = LMS_MESSAGES[locale as PrefixedLocale];
  const slice = pickLmsCatalogue(catalogue, keys);
  const json = JSON.stringify(slice).replace(/</g, "\u003c");
  return (
    <script
      id={LMS_LOCALE_DATA_ID}
      type="application/json"
      data-locale={locale}
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

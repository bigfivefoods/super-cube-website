import Script from "next/script";
import type { Locale } from "@/lib/i18n";

/**
 * Loads this page language's strings from /locale-data/<locale>
 * (src/app/locale-data/[locale]/route.ts). beforeInteractive puts a classic script in the
 * initial HTML that runs before hydration, and sets window.__SC_LOCALE_DATA__, which client
 * chrome reads (src/lib/i18n/client.ts). The strings are therefore no longer repeated inside
 * every translated page's HTML and RSC payload, and the browser reuses the cached file.
 * If the file cannot load, client chrome falls back to loading that language's own chunk.
 */
export function LocaleData({ locale }: { locale: Locale }) {
  return <Script id="sc-locale-data-loader" src={`/locale-data/${locale}`} strategy="beforeInteractive" />;
}

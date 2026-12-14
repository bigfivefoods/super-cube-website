"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LMS_CATALOGUE_EVENT, LMS_LOCALE_DATA_ID, ensureLmsCatalogue } from "@/lib/i18n/lms/text";
import { useLocale } from "@/components/LocaleProvider";
import { rememberLocale } from "@/components/LanguageSwitcher";

/**
 * The URL is the language. Remember it so a later unprefixed /learn link
 * (a bookmark, or a control that still points at English) opens this language.
 * Middleware leaves /learn alone when the cookie is already English.
 */
export function LearnLocaleSync() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const [, setLoaded] = useState(0);
  useEffect(() => {
    rememberLocale(locale);
  }, [locale]);
  // Catalogue screens in another language load their strings from /lms-data/<locale>. After a
  // client-side navigation that script does not run again, so fetch them and re-render once.
  useEffect(() => {
    if (locale === "en" || document.getElementById(LMS_LOCALE_DATA_ID)) return;
    const onLoaded = () => setLoaded((n) => n + 1);
    window.addEventListener(LMS_CATALOGUE_EVENT, onLoaded);
    void ensureLmsCatalogue(locale);
    return () => window.removeEventListener(LMS_CATALOGUE_EVENT, onLoaded);
  }, [locale, pathname]);
  return null;
}

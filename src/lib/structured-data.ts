import { constructs, site } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

/**
 * schema.org structured data for inner pages (SEO tidy-up, Dec 2026).
 * Person: Dr Craig Muller on /about. Course: the Super-Cube® Learn construct courses.
 * Book data already lives on /book (src/components/pages/Book.tsx and book/PaidBook.tsx).
 */

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${absoluteUrl("/about")}#person`,
    name: "Dr Craig Ross Muller",
    alternateName: "Dr Craig R. Muller",
    honorificPrefix: "Dr",
    url: absoluteUrl("/about"),
    jobTitle: "Creator of the Super-Cube® Leadership Model",
    alumniOf: { "@type": "CollegeOrUniversity", name: "University of KwaZulu-Natal" },
    worksFor: { "@type": "Organization", name: "Big Five Group", url: "https://bigfivegroup.africa" },
    sameAs: [site.researchGateUrl],
  };
}

const LANGUAGES = ["en", "fr", "ar", "pt", "sw", "zu", "af"];

function provider() {
  return { "@type": "Organization", name: "Super-Cube® by Big Five Group", url: site.url };
}

/** The six construct courses, as one ItemList of Course entries, for /learn/courses. */
export function courseListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Super-Cube® Learn construct courses",
    url: absoluteUrl("/learn/courses"),
    itemListElement: constructs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Course",
        name: `Super-Cube® ${c.name} course`,
        description: `Super-Cube® ${c.name} course: sessions, practice labs and a quick check, for kids, adolescents and adults.`,
        url: absoluteUrl(`/learn/courses/${c.id}`),
        provider: provider(),
        inLanguage: LANGUAGES,
      },
    })),
  };
}

/** One construct course, for /learn/courses/<construct>. */
export function constructCourseJsonLd(constructId: string) {
  const c = constructs.find((x) => x.id === constructId);
  if (!c) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `Super-Cube® ${c.name} course`,
    description: `Super-Cube® ${c.name} course: sessions, practice labs and a quick check, for kids, adolescents and adults.`,
    url: absoluteUrl(`/learn/courses/${c.id}`),
    provider: provider(),
    inLanguage: LANGUAGES,
    isPartOf: { "@type": "Course", name: "Super-Cube® Learn", url: absoluteUrl("/learn") },
  };
}

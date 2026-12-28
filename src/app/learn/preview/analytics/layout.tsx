import { learnMetadata } from "@/lib/i18n/lms/meta";

const META = {
  title: "Organisation & cohort analytics",
  description:
    "Super-Cube® organisation and cohort analytics preview: before and after by face, completion funnels, CSV and xAPI exports. Example data.",
  path: "/learn/preview/analytics",
  noIndex: true,
};

export async function generateMetadata({ params }: { params: Promise<{ locale?: string }> }) {
  const { locale } = await params;
  return learnMetadata(locale, META);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

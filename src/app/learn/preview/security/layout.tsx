import { learnMetadata } from "@/lib/i18n/lms/meta";

const META = {
  title: "Security, assessment integrity & console",
  description:
    "Super-Cube® Learn preview: Content Security Policy, assessment integrity safeguards and the coach and admin console. Read-only.",
  path: "/learn/preview/security",
  noIndex: true,
};

export async function generateMetadata({ params }: { params: Promise<{ locale?: string }> }) {
  const { locale } = await params;
  return learnMetadata(locale, META);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

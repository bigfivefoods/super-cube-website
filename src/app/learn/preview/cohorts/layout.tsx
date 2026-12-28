import { learnMetadata } from "@/lib/i18n/lms/meta";

const META = {
  title: "Cohort scheduling & check-ins",
  description:
    "Super-Cube® cohort scheduling preview: start dates, 12-week pacing, facilitator live sessions, peer discussions and manager / 360 check-ins. Example data.",
  path: "/learn/preview/cohorts",
  noIndex: true,
};

export async function generateMetadata({ params }: { params: Promise<{ locale?: string }> }) {
  const { locale } = await params;
  return learnMetadata(locale, META);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

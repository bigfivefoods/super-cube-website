import type { Metadata } from "next";
import { learnMetadata } from "@/lib/i18n/lms/meta";
import { JsonLd } from "@/components/JsonLd";
import { courseListJsonLd } from "@/lib/structured-data";

const META = {
  title: "Construct courses",
  description:
    "Six Super-Cube® construct courses with sessions, practice labs and checks for kids, adolescents and adults.",
  path: "/learn/courses",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return learnMetadata(locale, META);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={courseListJsonLd()} />
      {children}
    </>
  );
}

import type { Metadata } from "next";
import { WELCOME_REDIRECT_SCRIPT } from "@/lib/lms/welcome-redirect";
import { learnMetadata } from "@/lib/i18n/lms/meta";
import { LearnStartFooter } from "@/components/learn/LearnStartFooter";

const META = {
  title: "Start your free baseline",
  description:
    "Start your free Super-Cube® leadership baseline in about 5 minutes, no payment needed.",
  path: "/learn/start",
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
      <head>
        <script dangerouslySetInnerHTML={{ __html: WELCOME_REDIRECT_SCRIPT }} />
      </head>
      {children}
      <LearnStartFooter />
    </>
  );
}

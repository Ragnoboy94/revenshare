import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { HomePillars } from "@/components/HomePillars";
import {
  HomeBlogTeaser,
  HomeCaseTeaser,
  HomeFaqTeaser,
  HomeNicheTeaser,
} from "@/components/HomeTeasers";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { ProblemSolution } from "@/components/ProblemSolution";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.home);

export default function HomePage() {
  return (
    <MarketingShell>
      <main id="main">
        <Hero />
        <ProblemSolution />
        <HomePillars />
        <HomeNicheTeaser />
        <HomeCaseTeaser />
        <HomeFaqTeaser />
        <HomeBlogTeaser />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}

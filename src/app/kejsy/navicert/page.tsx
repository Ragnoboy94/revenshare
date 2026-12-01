import type { Metadata } from "next";
import { CaseDetailView } from "@/components/CaseDetailView";
import { MarketingShell } from "@/components/MarketingShell";
import { getCase } from "@/content/cases";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.caseNavicert);

export default function NavicertCasePage() {
  const item = getCase("navicert");
  if (!item) return null;

  return (
    <MarketingShell>
      <main id="main">
        <CaseDetailView
          item={item}
          related={[
            {
              href: "/dlya/sertifikaciya",
              title: "Для сертификации",
              text: "Кому заходит похожий формат.",
            },
            {
              href: "/kejsy/flowexpert",
              title: "Кейс FlowExpert",
              text: "B2B-сайт системы заказов для медицины.",
            },
            {
              href: "/kejsy",
              title: "Все кейсы",
              text: "Индекс примеров.",
            },
          ]}
        />
      </main>
    </MarketingShell>
  );
}

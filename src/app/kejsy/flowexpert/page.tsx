import type { Metadata } from "next";
import { CaseDetailView } from "@/components/CaseDetailView";
import { MarketingShell } from "@/components/MarketingShell";
import { getCase } from "@/content/cases";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.caseFlowexpert);

export default function FlowExpertCasePage() {
  const item = getCase("flowexpert");
  if (!item) return null;

  return (
    <MarketingShell>
      <main id="main">
        <CaseDetailView
          item={item}
          related={[
            {
              href: "/dlya/medicina",
              title: "Для медицины",
              text: "Сайты под заявки для клиник и смежных направлений.",
            },
            {
              href: "/dlya/b2b",
              title: "Для B2B",
              text: "Когда важны прозрачный оффер и консультация.",
            },
            {
              href: "/kejsy/navicert",
              title: "Кейс Нависерт",
              text: "Сайт центра сертификации Navicert.",
            },
          ]}
        />
      </main>
    </MarketingShell>
  );
}

import type { Metadata } from "next";
import { FAQ } from "@/components/FAQ";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { PageJsonLd } from "@/components/PageJsonLd";
import { RelatedLinks } from "@/components/RelatedLinks";
import { buildFaqJsonLd } from "@/lib/jsonld";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.faq);

export default function FaqPage() {
  return (
    <MarketingShell>
      <PageJsonLd data={buildFaqJsonLd()} />
      <main id="main">
        <PageIntro
          eyebrow="Ответы"
          title="Частые вопросы"
          lead="Предоплата, демостенд, 10% от оплаченных заказов, выкуп, код, хостинг, реклама и рост до CRM."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "FAQ" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/usloviya", label: "Условия" },
          ]}
        />
        <FAQ showHeader={false} id="" />
        <RelatedLinks
          items={[
            {
              href: "/usloviya",
              title: "Условия",
              text: "Сводка цифр модели.",
            },
            {
              href: "/blog/vykup-sajta-ili-procent",
              title: "Выкуп или процент",
              text: "Как устроен выход.",
            },
            {
              href: "/kak-rabotaet",
              title: "Как работает",
              text: "Процесс по шагам.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}

import type { Metadata } from "next";
import { ContentProse, ProseBlock } from "@/components/ContentProse";
import { HowItWorks } from "@/components/HowItWorks";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { RelatedLinks } from "@/components/RelatedLinks";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.how);

export default function HowPage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="Процесс"
          title="Как работает RevenShare"
          lead="От созвона и демостенда до публикации, развития и ежемесячной сверки — без предоплаты за разработку."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Как работает" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/demostend", label: "Про демостенд" },
          ]}
        />
        <HowItWorks showHeader={false} showExtras id="" />
        <ContentProse>
          <ProseBlock title="Что важно понимать заранее">
            <p>
              Модель имеет смысл, когда сайт может стать каналом заявок: есть онлайн-спрос,
              маржа выдерживает 10% от оплаченных заказов, стороны готовы к учёту источников. Если это не так —
              честнее отказаться на созвоне.
            </p>
            <p>
              Реклама и SEO не входят в базовый процесс — отдельный счёт. Подробные цифры
              условий собраны на странице «Условия».
            </p>
          </ProseBlock>
        </ContentProse>
        <RelatedLinks
          items={[
            {
              href: "/demostend",
              title: "Демостенд",
              text: "Зачем собирать сайт до договора.",
            },
            {
              href: "/usloviya",
              title: "Условия",
              text: "0 ₽, 10%, хостинг, выкуп.",
            },
            {
              href: "/sravnenie",
              title: "Сравнение",
              text: "Студия с предоплатой vs RevenShare.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}

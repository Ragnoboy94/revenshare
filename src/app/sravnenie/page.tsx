import type { Metadata } from "next";
import { CompareTable } from "@/components/CompareTable";
import { ContentProse, ProseBlock } from "@/components/ContentProse";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { RelatedLinks } from "@/components/RelatedLinks";
import { COMPARE_ROWS } from "@/content/compare";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.compare);

export default function ComparePage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="Выбор формата"
          title="Обычная студия или RevenShare"
          lead="Короткое сравнение предоплаты за макет и модели без предоплаты за разработку — кто несёт риск и как устроены платежи."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Сравнение" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/usloviya", label: "Условия RevenShare" },
          ]}
        />
        <CompareTable
          title="По ключевым критериям"
          sub="Ориентир для разговора на созвоне, не оферта. Точные условия — в договоре."
          rows={COMPARE_ROWS}
        />
        <ContentProse>
          <ProseBlock title="Когда логичнее классическая студия">
            <p>
              Если нужен фиксированный объём «под ключ» с полной предоплатой, нет онлайн-заявок
              для учёта или маржа не выдерживает процент — обычный подряд может быть честнее.
            </p>
          </ProseBlock>
          <ProseBlock title="Когда заходит RevenShare">
            <p>
              Когда сайт должен стать каналом заявок, важен демостенд до договора и готовность
              к ежемесячной сверке источников. Тогда риск старта смещается с предоплаты макета
              на 10% от суммы оплаченных заказов с сайта.
            </p>
          </ProseBlock>
        </ContentProse>
        <RelatedLinks
          items={[
            {
              href: "/komu-podhodit",
              title: "Кому подходит",
              text: "Фильтр до старта.",
            },
            {
              href: "/usloviya",
              title: "Условия",
              text: "Цифры модели.",
            },
            {
              href: "/razrabotka-sajta-bez-predoplaty",
              title: "Без предоплаты",
              text: "Pillar-страница модели.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}

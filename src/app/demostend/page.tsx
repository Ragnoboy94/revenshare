import type { Metadata } from "next";
import Link from "next/link";
import { ContentProse, ProseBlock } from "@/components/ContentProse";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { RelatedLinks } from "@/components/RelatedLinks";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.demostend);

export default function DemostendPage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="До договора"
          title="Демостенд сайта"
          lead="Сначала живая версия и правки. Договор — когда устраивают результат и условия, а не предоплата «за макет»."
          crumbs={[
            { href: "/", label: "Главная" },
            { href: "/kak-rabotaet", label: "Как работает" },
            { label: "Демостенд" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/kak-rabotaet", label: "Весь процесс" },
          ]}
        />
        <ContentProse>
          <ProseBlock title="Что это такое">
            <p>
              Демостенд — версия сайта до договора. На ней можно оценить дизайн и
              функциональность и согласовать правки, пока не получится рабочая версия под
              заявки.
            </p>
          </ProseBlock>
          <ProseBlock title="Чем это не «бесплатный сайт»">
            <p>
              Модель называется «без предоплаты за разработку». После договора вы
              оплачиваете стоимость первых трёх месяцев хостинга; домен — на вас. Вознаграждение
              RevenShare — 10% от суммы оплаченных заказов с сайта либо выкуп по правилам договора.
            </p>
          </ProseBlock>
          <ProseBlock title="Что правим на демостенде">
            <ul>
              <li>Структуру услуг и подачу оффера</li>
              <li>Дизайн и ключевые экраны</li>
              <li>Формы заявок и базовую аналитику</li>
            </ul>
            <p>
              Когда стороны готовы, фиксируем в договоре ставку, атрибуцию, хостинг и выкуп.
              Дальше — публикация. Подробнее:{" "}
              <Link href="/usloviya">условия</Link> и{" "}
              <Link href="/blog/demostend-do-dogovora">статья про демостенд</Link>.
            </p>
          </ProseBlock>
        </ContentProse>
        <RelatedLinks
          items={[
            {
              href: "/blog/demostend-do-dogovora",
              title: "Статья: демостенд",
              text: "Зачем этап до договора.",
            },
            {
              href: "/usloviya",
              title: "Условия",
              text: "Что будет после публикации.",
            },
            {
              href: "/faq",
              title: "FAQ",
              text: "Частые вопросы про предоплату и демо.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}

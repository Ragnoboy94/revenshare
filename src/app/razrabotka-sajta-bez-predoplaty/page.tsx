import type { Metadata } from "next";
import Link from "next/link";
import { CompareTable } from "@/components/CompareTable";
import { ContentProse, ProseBlock } from "@/components/ContentProse";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { PageJsonLd } from "@/components/PageJsonLd";
import { RelatedLinks } from "@/components/RelatedLinks";
import { COMPARE_ROWS } from "@/content/compare";
import { buildServiceJsonLd } from "@/lib/jsonld";
import { absoluteUrl, PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.pillar);

export default function PillarPage() {
  const url = absoluteUrl(PAGE_SEO.pillar.path);

  return (
    <MarketingShell>
      <PageJsonLd
        data={buildServiceJsonLd({
          name: "Разработка сайта без предоплаты",
          description: PAGE_SEO.pillar.description,
          url,
        })}
      />
      <main id="main">
        <PageIntro
          eyebrow="Модель"
          title="Разработка сайта без предоплаты"
          lead="Сначала демостенд и правки. Договор — когда устраивают результат и условия. Дальше 10% от суммы оплаченных заказов с сайта или выкуп от 29 000 ₽."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Без предоплаты" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/usloviya", label: "Все условия" },
          ]}
        />
        <ContentProse>
          <ProseBlock title="В чём суть">
            <p>
              RevenShare разрабатывает сайты для бизнеса без предоплаты за разработку. Это не
              «полностью бесплатный сайт»: вы оплачиваете хостинг за первые три месяца и домен
              по себестоимости при необходимости. Вознаграждение студии — 10% от суммы оплаченных
              заказов клиентов, пришедших с сайта.
            </p>
          </ProseBlock>
          <ProseBlock title="Демостенд до договора">
            <p>
              До юридической фиксации собираем сайт на демостенде: можно оценить дизайн и
              функциональность и внести правки. Договор подписываем, когда устраивают и продукт,
              и коммерческие правила. Подробнее — на странице{" "}
              <Link href="/demostend">демостенда</Link>.
            </p>
          </ProseBlock>
          <ProseBlock title="10% от суммы оплаченных заказов с сайта">
            <p>
              Базовая ставка — 10% от суммы оплаченных заказов клиентов, пришедших с сайта, включая повторные
              обращения. Раз в месяц — сверка и выплата. Атрибуция опирается на Яндекс.Метрику,
              UTM и источник в CRM; правила закрепляются в договоре.
            </p>
          </ProseBlock>
          <ProseBlock title="Хостинг и домен">
            <p>
              Хостинг подготавливаем мы и публикуем сайт. Стоимость первых трёх месяцев
              оплачиваете вы; дальше — по договору. Домен оформляется на вас.
            </p>
          </ProseBlock>
          <ProseBlock title="Выкуп">
            <p>
              Если через три месяца после публикации оплаченных заказов с сайта нет, предусмотрен
              выкуп от 29 000 ₽ — это минимум. Если заказы были, цена выше и фиксируется в договоре.
              Код принадлежит RevenShare; контент и бренд — вам.
            </p>
          </ProseBlock>
          <ProseBlock title="Что не входит">
            <p>
              Реклама и SEO — отдельный бюджет. Гарантии числа заявок нет. Модель для бизнеса с
              онлайн-спросом и готовностью к прозрачному учёту — см.{" "}
              <Link href="/komu-podhodit">кому подходит</Link>.
            </p>
          </ProseBlock>
        </ContentProse>
        <CompareTable
          title="Коротко против предоплаты за макет"
          sub="Полная таблица — на странице сравнения."
          rows={COMPARE_ROWS.slice(0, 4)}
        />
        <RelatedLinks
          items={[
            {
              href: "/kak-rabotaet",
              title: "Как работает",
              text: "Процесс по шагам.",
            },
            {
              href: "/sravnenie",
              title: "Сравнение",
              text: "Студия vs RevenShare.",
            },
            {
              href: "/blog/chto-takoe-revenue-share-sajt",
              title: "Статья о модели",
              text: "Revenue share простыми словами.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}

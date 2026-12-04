import type { Metadata } from "next";
import Link from "next/link";
import { ContentProse, ProseBlock } from "@/components/ContentProse";
import { LeadForm } from "@/components/LeadForm";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { RelatedLinks } from "@/components/RelatedLinks";
import { TermsClear } from "@/components/TermsClear";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";

export const metadata: Metadata = pageMetadata(PAGE_SEO.terms);

export default function TermsPage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="Коммерция"
          title="Прозрачные условия"
          lead="Цифры и правила видны до заявки: без предоплаты за разработку, с понятным процентом и выходом."
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Условия" },
          ]}
          actions={[
            { href: "#lead", label: "Обсудить проект", primary: true },
            { href: "/sravnenie", label: "Сравнить со студией" },
          ]}
        />
        <TermsClear showHeader={false} id="" />
        <ContentProse>
          <ProseBlock title="Что входит в базовую модель">
            <ul>
              <li>Разработка без предоплаты, демостенд и правки до договора</li>
              <li>Подготовка хостинга и публикация сайта</li>
              <li>Учёт оплаченных заказов с сайта и ежемесячная сверка по правилам договора</li>
              <li>Развитие правками по запросу — вплоть до CRM</li>
            </ul>
          </ProseBlock>
          <ProseBlock title="Что оплачивает клиент отдельно">
            <ul>
              <li>Стоимость первых трёх месяцев хостинга</li>
              <li>Домен по себестоимости, если его ещё нет</li>
              <li>Реклама и SEO — отдельный счёт</li>
            </ul>
            <p>
              База процента и детали атрибуции фиксируются в договоре. Публично: 10% от суммы
              оплаченных заказов клиентов, пришедших с сайта, включая повторные. См. также{" "}
              <Link href="/blog/kak-schitayutsya-zayavki-s-sajta">как считаются 10%</Link> и{" "}
              <Link href="/blog/vykup-sajta-ili-procent">выкуп или процент</Link>.
            </p>
          </ProseBlock>
          <ProseBlock title="Права">
            <p>
              Код принадлежит RevenShare. Контент и бренд — ваши. Домен оформляется на вас.
              Условия выкупа и связанные права — в договоре.
            </p>
          </ProseBlock>
        </ContentProse>
        <RelatedLinks
          items={[
            {
              href: "/razrabotka-sajta-bez-predoplaty",
              title: "Модель без предоплаты",
              text: "Развёрнутый разбор оффера.",
            },
            {
              href: "/faq",
              title: "FAQ",
              text: "Ответы на частые вопросы.",
            },
            {
              href: "/kak-rabotaet",
              title: "Как работает",
              text: "Шаги сотрудничества.",
            },
          ]}
        />
        <LeadForm />
      </main>
    </MarketingShell>
  );
}

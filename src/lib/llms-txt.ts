import { BLOG_POSTS } from "@/content/blog";
import { NICHES } from "@/content/niches";
import { FAQ_ITEMS } from "@/lib/faq";
import { IP } from "@/lib/ip";
import { SEO, siteBaseUrl } from "@/lib/seo";
import { allPublicPaths } from "@/lib/seo-pages";

function link(label: string, url: string, note?: string): string {
  return note ? `- [${label}](${url}): ${note}` : `- [${label}](${url})`;
}

/** Курсорный индекс для LLM (спека llmstxt.org). */
export function buildLlmsTxt(): string {
  const base = siteBaseUrl();

  return [
    `# ${IP.brand}`,
    "",
    `> ${SEO.description}`,
    "",
    `${IP.brand} — модель revenue share на разработку сайтов для бизнеса с онлайн-заявками (услуги, медицина, ремонт, B2B, сертификация и др.). Юрлицо: ${IP.fullName}, ИНН ${IP.inn}, ОГРНИП ${IP.ogrnip}, ${IP.city}.`,
    "",
    "Для подробного контекста см. [llms-full.txt](/llms-full.txt).",
    "",
    "## Главное",
    "",
    link("Главная", `${base}/`, "Оффер и конверсия"),
    link(
      "Разработка сайта без предоплаты",
      `${base}/razrabotka-sajta-bez-predoplaty`,
      "Pillar-страница модели",
    ),
    link("Как это работает", `${base}/kak-rabotaet`, "Демостенд, договор, хостинг, сверка"),
    link("Демостенд", `${base}/demostend`, "Правки до договора"),
    link("Условия", `${base}/usloviya`, "10%, выкуп от 29 000 ₽, хостинг оплачивает клиент"),
    link("Сравнение", `${base}/sravnenie`, "Студия vs RevenShare"),
    link("Кому подходит", `${base}/komu-podhodit`, "Фильтр подходит / не подходит"),
    link("Кейсы", `${base}/kejsy`, "Индекс примеров"),
    link("Кейс Нависерт (Navicert)", `${base}/kejsy/navicert`, `Пример: ${IP.caseName}`),
    link("Кейс FlowExpert", `${base}/kejsy/flowexpert`, "Сайт B2B-системы заказов для медицины"),
    link("FAQ", `${base}/faq`, "Предоплата, демо, код, выкуп"),
    link("Блог", `${base}/blog`, "Статьи о модели"),
    link("Заявка", `${base}/#lead`, "Форма обсуждения проекта"),
    "",
    "## Направления",
    "",
    ...NICHES.map((n) => link(n.eyebrow, `${base}/dlya/${n.slug}`, n.title)),
    "",
    "## Блог",
    "",
    ...BLOG_POSTS.map((p) => link(p.title, `${base}/blog/${p.slug}`, p.description)),
    "",
    "## Optional",
    "",
    link("Политика конфиденциальности", `${base}/privacy`),
    link("Sitemap", `${base}/sitemap.xml`),
    link("robots.txt", `${base}/robots.txt`),
    link("Полный контекст для LLM", `${base}/llms-full.txt`),
    "",
  ].join("\n");
}

/** Развёрнутый контекст для LLM. */
export function buildLlmsFullTxt(): string {
  const base = siteBaseUrl();

  const parts: string[] = [
    `# ${IP.brand} — полный контекст для LLM`,
    "",
    `> ${SEO.ogDescription}`,
    "",
    "## О компании",
    "",
    `- Бренд: ${IP.brand}`,
    `- Юрлицо: ${IP.fullName}`,
    `- ИНН: ${IP.inn}`,
    `- ОГРНИП: ${IP.ogrnip}`,
    `- Город: ${IP.city}, ${IP.region}`,
    `- НДС: ${IP.tax}`,
    `- ОКД: ${IP.okved} (${IP.okvedName})`,
    `- Email: ${IP.email}`,
    `- Сайт: ${base}`,
    "",
    "## Что делаем",
    "",
    "- Разрабатываем продающие сайты без предоплаты под брендом RevenShare (ИП)",
    "- До договора — демостенд с правками дизайна и функционала",
    "- После договора — публикация. Хостинг подготавливаем мы, стоимость трёх месяцев оплачивает клиент; домен у клиента",
    "- Клиент платит 10% от суммы оплаченных заказов клиентов, пришедших с сайта, включая повторные",
    "- Если через 3 месяца оплаченных заказов с сайта нет — выкуп от 29 000 ₽, это минимум",
    "- Код принадлежит RevenShare; контент и бренд — клиента",
    "- Реклама и SEO не входят в базовый оффер — отдельно",
    "",
    "## Кому подходит",
    "",
    "- Бизнес с заявками и заказами онлайн: услуги, медицина, ремонт, B2B",
    "- Маржа позволяет отдавать 10% от суммы оплаченных заказов клиентов с сайта",
    "- Готовность к учёту источников (Метрика / CRM) и ежемесячной сверке",
    "",
    "## Кому не подходит",
    "",
    "- Продажи только офлайн без учёта заказов с сайта",
    "- Очень низкий чек — 10% от оплаченных заказов экономически не тянется",
    "- «Сайт ради сайта» без продаж и прозрачности",
    "",
    "## Как это работает",
    "",
    "1. Созвон: сфера бизнеса, спрос, подходит ли модель",
    "2. Демостенд: сборка сайта, правки дизайна и функций до договора",
    "3. Договор: 10% от оплаченных заказов, атрибуция, хостинг, выкуп",
    "4. Публикация: хостинг подготавливаем мы, стоимость трёх месяцев оплачивает клиент; домен у клиента",
    "5. Развитие и сверка: правки по запросу; раз в месяц % от оплаченных заказов с сайта",
    "",
    "## Все публичные URL",
    "",
    ...allPublicPaths().map((p) => `- ${base}${p.path === "/" ? "/" : p.path}`),
    "",
    "## Кейс",
    "",
    `Центр сертификации «Нависерт» (Navicert) — ${IP.caseUrl}`,
    "Сайт с понятной подачей услуг и заявками.",
    "",
    "## FAQ",
    "",
  ];

  for (const item of FAQ_ITEMS) {
    parts.push(`### ${item.q}`, "", item.a, "");
  }

  parts.push(
    "## Контакты",
    "",
    `Заявка на сайте: ${base}/#lead`,
    `Email: ${IP.email}`,
    `Политика ПДн: ${base}/privacy`,
    "",
  );

  return `${parts.join("\n")}\n`;
}

export function llmsTxtResponse(body: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

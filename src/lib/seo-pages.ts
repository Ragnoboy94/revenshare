import type { Metadata } from "next";
import { SEO, siteBaseUrl } from "@/lib/seo";

export type PageSeo = {
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  ogType?: "website" | "article";
};

export const PAGE_SEO = {
  home: {
    path: "/",
    title: SEO.title,
    description: SEO.description,
    keywords: [...SEO.keywords],
  },
  how: {
    path: "/kak-rabotaet",
    title: "Как работает модель",
    description:
      "Созвон, демостенд до договора, публикация, хостинг и ежемесячная сверка 10% от суммы оплаченных заказов с сайта — по шагам.",
    keywords: ["как работает RevenShare", "ревеншер", "демостенд до договора", "сайт за процент от оплаченных заказов"],
  },
  demostend: {
    path: "/demostend",
    title: "Демостенд до договора",
    description:
      "Демостенд RevenShare: сначала собираем сайт и правим дизайн с функционалом. Договор — когда результат и условия устраивают.",
    keywords: ["демостенд сайта", "правки до договора", "сайт без предоплаты", "RevenShare", "ревеншер"],
  },
  terms: {
    path: "/usloviya",
    title: "Условия: 0 ₽ предоплаты, 10%, выкуп",
    description:
      "Условия RevenShare (ревеншер): без предоплаты за разработку, 10% от суммы оплаченных заказов с сайта, хостинг 3 месяца оплачиваете вы, выкуп от 29 000 ₽.",
    keywords: [
      "условия разработки сайта без предоплаты",
      "10% от оплаченных заказов",
      "выкуп сайта от 29000",
      "RevenShare",
      "ревеншер",
    ],
  },
  compare: {
    path: "/sravnenie",
    title: "Обычная студия или RevenShare",
    description:
      "Студия с предоплатой или RevenShare: кто несёт риск, как платите и какой выход без предоплаты за разработку.",
    keywords: ["студия vs RevenShare", "ревеншер", "сайт без предоплаты сравнение"],
  },
  fit: {
    path: "/komu-podhodit",
    title: "Кому подходит модель",
    description:
      "Кому подходит сайт без предоплаты за процент от оплаченных заказов — и кому лучше выбрать другой формат.",
    keywords: ["кому подходит RevenShare", "ревеншер", "сайт под заявки"],
  },
  faq: {
    path: "/faq",
    title: "FAQ",
    description:
      "FAQ RevenShare: предоплата, демостенд, 10% от оплаченных заказов, выкуп, код, хостинг, реклама и рост до CRM.",
    keywords: ["faq RevenShare", "ревеншер", "сколько стоит сайт без предоплаты"],
  },
  cases: {
    path: "/kejsy",
    title: "Кейсы",
    description:
      "Кейсы RevenShare: Navicert (сертификация) и FlowExpert (B2B-система заказов для медицины).",
    keywords: [
      "кейсы RevenShare",
      "ревеншер",
      "примеры сайтов",
      "navicert",
      "нависерт",
      "flowexpert",
    ],
  },
  caseNavicert: {
    path: "/kejsy/navicert",
    title: "Кейс Нависерт (Navicert)",
    description:
      "Кейс Нависерт (Navicert): сайт центра сертификации — каталог услуг, чат, рассылка и админ-панель.",
    keywords: [
      "кейс Нависерт",
      "нависерт",
      "navicert",
      "сайт центра сертификации",
      "RevenShare",
      "ревеншер",
    ],
    ogType: "article",
  },
  caseFlowexpert: {
    path: "/kejsy/flowexpert",
    title: "Кейс FlowExpert",
    description:
      "Кейс FlowExpert: лендинг B2B-системы заказов для медицины и калькуляция для участия в медицинских тендерах.",
    keywords: [
      "кейс flowexpert",
      "сайт системы заказов медицина",
      "калькуляция медицинских тендеров",
      "RevenShare",
      "ревеншер",
    ],
    ogType: "article",
  },
  pillar: {
    path: "/razrabotka-sajta-bez-predoplaty",
    title: "Разработка сайта без предоплаты",
    description:
      "Разработка сайта без предоплаты по модели RevenShare (ревеншер): демостенд, 10% от оплаченных заказов, хостинг и выкуп от 29 000 ₽.",
    keywords: [
      "разработка сайта без предоплаты",
      "сайт за процент от оплаченных заказов",
      "revenue share сайт",
      "RevenShare",
      "ревеншер",
    ],
  },
  nicheUslugi: {
    path: "/dlya/uslugi",
    title: "Сайт для услуг без предоплаты",
    description:
      "Сайт для услуг без предоплаты от RevenShare (ревеншер): демостенд до договора и 10% от суммы оплаченных заказов клиентов с сайта.",
    keywords: [
      "сайт для услуг без предоплаты",
      "RevenShare услуги",
      "ревеншер",
      "сайт под заявки услуги",
      "разработка сайта за процент",
    ],
  },
  nicheMedicina: {
    path: "/dlya/medicina",
    title: "Сайт для медицины без предоплаты",
    description:
      "Сайт для медицины без предоплаты — RevenShare (ревеншер): клиника под заявки, демостенд и 10%. Пример в портфолио — кейс FlowExpert.",
    keywords: [
      "сайт для клиники без предоплаты",
      "сайт для медицины без предоплаты",
      "RevenShare медицина",
      "ревеншер",
      "сайт под заявки медицина",
      "кейс FlowExpert",
    ],
  },
  nicheRemont: {
    path: "/dlya/remont",
    title: "Сайт для ремонта без предоплаты",
    description:
      "Сайт для ремонта без предоплаты от RevenShare: канал заявок подрядчика, демостенд и 10% от суммы оплаченных заказов с сайта.",
    keywords: [
      "сайт для ремонта без предоплаты",
      "сайт подрядчика под заявки",
      "RevenShare ремонт",
      "ревеншер",
      "разработка сайта за процент",
    ],
  },
  nicheB2b: {
    path: "/dlya/b2b",
    title: "B2B-сайт без предоплаты",
    description:
      "B2B-сайт без предоплаты — RevenShare (ревеншер): атрибуция оплаченных заказов, сверка и кейс FlowExpert как пример витрины.",
    keywords: [
      "B2B сайт без предоплаты",
      "RevenShare B2B",
      "ревеншер",
      "сайт под заявки B2B",
      "revenue share сайт",
    ],
  },
  nicheSert: {
    path: "/dlya/sertifikaciya",
    title: "Сайт для сертификации без предоплаты",
    description:
      "Сайт для сертификации без предоплаты — RevenShare: структура услуг и заявки. В портфолио — кейс Нависерт (Navicert) как пример продукта в нише.",
    keywords: [
      "сайт центра сертификации",
      "сайт для сертификации без предоплаты",
      "RevenShare сертификация",
      "ревеншер",
      "кейс Нависерт",
      "нависерт",
      "navicert",
      "сайт под заявки сертификация",
    ],
  },
  blog: {
    path: "/blog",
    title: "Блог",
    description:
      "Статьи о модели RevenShare: revenue share, демостенд, заявки с сайта, выкуп и процент.",
  },
  blogRevenue: {
    path: "/blog/chto-takoe-revenue-share-sajt",
    title: "Что такое revenue share сайт",
    description:
      "Простыми словами: как устроена разработка сайта за процент от оплаченных заказов без предоплаты.",
    ogType: "article",
  },
  blogLeads: {
    path: "/blog/kak-schitayutsya-zayavki-s-sajta",
    title: "Как считаются 10% от оплаченных заказов",
    description:
      "Метрика, UTM, источник в CRM и ежемесячная сверка — как считается 10% от суммы оплаченных заказов в модели RevenShare.",
    ogType: "article",
  },
  blogBuyout: {
    path: "/blog/vykup-sajta-ili-procent",
    title: "Выкуп сайта или процент",
    description:
      "Когда платите 10% от оплаченных заказов, а когда возможен выкуп от 29 000 ₽ — как устроен выход.",
    ogType: "article",
  },
  blogDemo: {
    path: "/blog/demostend-do-dogovora",
    title: "Демостенд до договора",
    description:
      "Зачем собирать сайт на демостенде до договора и чем это отличается от предоплаты за макет.",
    ogType: "article",
  },
  privacy: {
    path: "/privacy",
    title: "Политика обработки персональных данных",
    description:
      "Политика обработки персональных данных RevenShare: заявки, справочный чат, аналитика и права субъектов.",
  },
  personalDataConsent: {
    path: "/personal-data-consent",
    title: "Согласие на обработку персональных данных",
    description:
      "Согласие на обработку персональных данных для рассмотрения заявки и связи по проекту RevenShare.",
  },
  cooperation: {
    path: "/usloviya-sotrudnichestva",
    title: "Условия сотрудничества",
    description:
      "Информация на сайте RevenShare носит ознакомительный характер и не является публичной офертой. Условия фиксируются в договоре.",
  },
} as const satisfies Record<string, PageSeo>;

export function pageMetadata(page: PageSeo, ogTitle?: string): Metadata {
  const url = page.path;
  const titleForOg = ogTitle ?? `${page.title} · RevenShare`;
  const ogType = page.ogType ?? "website";
  return {
    title: page.path === "/" ? { absolute: page.title } : page.title,
    description: page.description,
    keywords: page.keywords ? [...page.keywords] : undefined,
    alternates: { canonical: url },
    openGraph: {
      title: page.path === "/" ? page.title : titleForOg,
      description: page.description,
      url,
      locale: "ru_RU",
      type: ogType,
      siteName: "RevenShare",
      images: [{ url: "/opengraph-image" }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.path === "/" ? page.title : titleForOg,
      description: page.description,
      images: ["/opengraph-image"],
    },
    robots: { index: true, follow: true },
  };
}

/** Все публичные пути для sitemap (кроме служебных). */
export function allPublicPaths(): { path: string; priority: number; changeFrequency: MetadataRouteChangeFrequency }[] {
  return [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: PAGE_SEO.pillar.path, priority: 0.95, changeFrequency: "monthly" },
    { path: PAGE_SEO.how.path, priority: 0.9, changeFrequency: "monthly" },
    { path: PAGE_SEO.terms.path, priority: 0.9, changeFrequency: "monthly" },
    { path: PAGE_SEO.demostend.path, priority: 0.85, changeFrequency: "monthly" },
    { path: PAGE_SEO.compare.path, priority: 0.85, changeFrequency: "monthly" },
    { path: PAGE_SEO.fit.path, priority: 0.85, changeFrequency: "monthly" },
    { path: PAGE_SEO.faq.path, priority: 0.85, changeFrequency: "monthly" },
    { path: PAGE_SEO.cases.path, priority: 0.8, changeFrequency: "monthly" },
    { path: PAGE_SEO.caseNavicert.path, priority: 0.8, changeFrequency: "monthly" },
    { path: PAGE_SEO.caseFlowexpert.path, priority: 0.8, changeFrequency: "monthly" },
    { path: PAGE_SEO.nicheUslugi.path, priority: 0.75, changeFrequency: "monthly" },
    { path: PAGE_SEO.nicheMedicina.path, priority: 0.75, changeFrequency: "monthly" },
    { path: PAGE_SEO.nicheRemont.path, priority: 0.75, changeFrequency: "monthly" },
    { path: PAGE_SEO.nicheB2b.path, priority: 0.75, changeFrequency: "monthly" },
    { path: PAGE_SEO.nicheSert.path, priority: 0.75, changeFrequency: "monthly" },
    { path: PAGE_SEO.blog.path, priority: 0.7, changeFrequency: "weekly" },
    { path: PAGE_SEO.blogRevenue.path, priority: 0.65, changeFrequency: "monthly" },
    { path: PAGE_SEO.blogLeads.path, priority: 0.65, changeFrequency: "monthly" },
    { path: PAGE_SEO.blogBuyout.path, priority: 0.65, changeFrequency: "monthly" },
    { path: PAGE_SEO.blogDemo.path, priority: 0.65, changeFrequency: "monthly" },
    { path: PAGE_SEO.privacy.path, priority: 0.3, changeFrequency: "yearly" },
    { path: PAGE_SEO.personalDataConsent.path, priority: 0.3, changeFrequency: "yearly" },
    { path: PAGE_SEO.cooperation.path, priority: 0.3, changeFrequency: "yearly" },
  ];
}

type MetadataRouteChangeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export function absoluteUrl(path: string): string {
  const base = siteBaseUrl();
  if (path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export type CaseCard = {
  slug: string;
  niche: string;
  title: string;
  headline: string;
  summary: string;
  url: string;
  urlLabel: string;
  screenshot: string;
  task: string;
  solution: string;
  result: string;
  direction: string;
  delivered: string;
};

export const CASES: CaseCard[] = [
  {
    slug: "navicert",
    niche: "Сертификация",
    title: "Нависерт",
    headline: "Нависерт (Navicert) — центр сертификации",
    summary:
      "Нависерт — центр сертификации продукции и услуг: структура услуг, формы заявок и стабильный поток обращений с сайта.",
    url: "https://navicert.pro",
    urlLabel: "navicert.pro",
    screenshot: "/cases/navicert/screenshot.webp",
    task: "Собрать сайт центра сертификации «Нависерт» (Navicert): объяснить направления, упростить путь к заявке и сделать сайт рабочим каналом обращений.",
    solution:
      "Структура услуг, понятная подача и формы заявок. Акцент на продукте, который приводит обращения, а не на декоративном макете.",
    result:
      "Стабильный поток заявок с сайта Нависерт. Публичных цифр по выручке и конверсии нет — опираемся на качественный итог работы канала.",
    direction: "Центр сертификации продукции и услуг",
    delivered: "Сайт, структура услуг, формы заявок",
  },
  {
    slug: "flowexpert",
    niche: "Медицина / B2B",
    title: "FlowExpert",
    headline: "FlowExpert — система заказов для медицины",
    summary:
      "Маркетинговый сайт B2B-системы заказов лекарств и расходников для медицины (продукт ООО ИЦ «Аптекарь», flowexpert.ru).",
    url: "https://flowexpert.ru",
    urlLabel: "flowexpert.ru",
    screenshot: "/cases/flowexpert/screenshot.webp",
    task: "Собрать понятную витрину продукта для фарм- и медсегмента: объяснить оффер системы заказов, показать, кому она нужна, и вывести заявку на консультацию.",
    solution:
      "Hero с формулировкой системы, сетка сегментов (частные клиники, госучреждения, аптечные сети, региональные министерства), блок возможностей FlowExpert AI и короткий путь «заказать консультацию».",
    result:
      "Ранний портфолио-проект как ИП: сайт до сих пор живёт как витрина продукта. Публичных метрик по лидам нет — без выдуманных KPI и без привязки к модели RevenShare %.",
    direction: "B2B-система заказов для медицины и фарма",
    delivered: "Маркетинговый сайт продукта, структура сегментов, CTA на консультацию",
  },
];

export function getCase(slug: string): CaseCard | undefined {
  return CASES.find((c) => c.slug === slug);
}

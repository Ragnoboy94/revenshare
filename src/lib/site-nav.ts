/** Общие ссылки публичного сайта. */

export type NavItem = { href: string; label: string };

export const HEADER_NAV: NavItem[] = [
  { href: "/kak-rabotaet", label: "Как работает" },
  { href: "/usloviya", label: "Условия" },
  { href: "/komu-podhodit", label: "Кому подходит" },
  { href: "/kejsy", label: "Кейсы" },
  { href: "/faq", label: "FAQ" },
];

export const FOOTER_MODEL: NavItem[] = [
  { href: "/razrabotka-sajta-bez-predoplaty", label: "Модель без предоплаты" },
  { href: "/kak-rabotaet", label: "Как работает" },
  { href: "/demostend", label: "Демостенд" },
  { href: "/usloviya", label: "Условия" },
  { href: "/sravnenie", label: "Сравнение" },
  { href: "/faq", label: "FAQ" },
];

export const FOOTER_NICHES: NavItem[] = [
  { href: "/dlya/uslugi", label: "Для услуг" },
  { href: "/dlya/medicina", label: "Для медицины" },
  { href: "/dlya/remont", label: "Для ремонта" },
  { href: "/dlya/b2b", label: "Для B2B" },
  { href: "/dlya/sertifikaciya", label: "Для сертификации" },
];

export const FOOTER_COMPANY: NavItem[] = [
  { href: "/komu-podhodit", label: "Кому подходит" },
  { href: "/kejsy", label: "Кейсы" },
  { href: "/blog", label: "Блог" },
  { href: "/privacy", label: "Политика ПДн" },
  { href: "/personal-data-consent", label: "Согласие на ПДн" },
  { href: "/#lead", label: "Обсудить проект" },
];

export const NICHE_TEASERS: { href: string; title: string; text: string }[] = [
  {
    href: "/dlya/uslugi",
    title: "Услуги",
    text: "Сайт как канал заявок для сервисного бизнеса.",
  },
  {
    href: "/dlya/medicina",
    title: "Медицина",
    text: "Клиники под заявки — и кейс FlowExpert рядом.",
  },
  {
    href: "/dlya/remont",
    title: "Ремонт",
    text: "Подрядчики и бригады, которым нужны заявки с сайта.",
  },
  {
    href: "/dlya/b2b",
    title: "B2B",
    text: "Когда сделка длиннее, а источник заявки должен быть прозрачен.",
  },
  {
    href: "/dlya/sertifikaciya",
    title: "Сертификация",
    text: "Как Нависерт: каталог услуг и формы — пример продукта в нише.",
  },
];

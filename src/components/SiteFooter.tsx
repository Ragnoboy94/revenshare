import Link from "next/link";
import { IP } from "@/lib/ip";
import { MODEL_PAY_WITH } from "@/lib/model-copy";
import { FOOTER_COMPANY, FOOTER_MODEL, FOOTER_NICHES } from "@/lib/site-nav";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <p className={styles.brand}>{IP.brand}</p>
          <p className={styles.tag}>Сайты без предоплаты — {MODEL_PAY_WITH.toLowerCase()}</p>
          <a className={styles.mail} href={`mailto:${IP.email}`}>
            {IP.email}
          </a>
        </div>

        <nav className={styles.col} aria-label="Модель">
          <p className={styles.colTitle}>Модель</p>
          {FOOTER_MODEL.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <nav className={styles.col} aria-label="Направления">
          <p className={styles.colTitle}>Направления</p>
          {FOOTER_NICHES.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <nav className={styles.col} aria-label="Компания">
          <p className={styles.colTitle}>Компания</p>
          {FOOTER_COMPANY.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className={styles.legal}>
        <div className={styles.legalInner}>
          <p>
            © {new Date().getFullYear()} {IP.brand} · {IP.fullName} · ИНН {IP.inn} · ОГРНИП{" "}
            {IP.ogrnip}
          </p>
          <p className={styles.legalLinks}>
            <Link href="/privacy">Политика ПДн</Link>
            <span aria-hidden="true"> · </span>
            <Link href="/personal-data-consent">Согласие на ПДн</Link>
            <span aria-hidden="true"> · </span>
            <Link href="/usloviya-sotrudnichestva">Условия сотрудничества</Link>
            <span aria-hidden="true"> · </span>
            <Link href="/blog">Блог</Link>
          </p>
          <p className={styles.disclaimer}>
            Информация на сайте не является публичной офертой (
            <Link href="/usloviya-sotrudnichestva">ст. 437 ГК РФ</Link>).
          </p>
        </div>
      </div>
    </footer>
  );
}

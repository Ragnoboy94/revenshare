import type { Metadata } from "next";
import { MarketingShell } from "@/components/MarketingShell";
import { PageIntro } from "@/components/PageIntro";
import { IP } from "@/lib/ip";
import { PAGE_SEO, pageMetadata } from "@/lib/seo-pages";
import styles from "../privacy/privacy.module.css";

/** ConsultantPlus: ГК РФ ч.1 ст. 437 */
const GK_437_URL =
  "https://www.consultant.ru/document/cons_doc_LAW_5142/1a77b2ec302d6a384a228dff59e53680ccffaaca/";

export const metadata: Metadata = pageMetadata(PAGE_SEO.cooperation);

export default function CooperationTermsPage() {
  return (
    <MarketingShell>
      <main id="main">
        <PageIntro
          eyebrow="Документы"
          title="Условия сотрудничества"
          lead={`Ознакомительная информация о порядке работы с ${IP.brand}. Юридически значимые условия — только в договоре.`}
          crumbs={[
            { href: "/", label: "Главная" },
            { label: "Условия сотрудничества" },
          ]}
        />
        <div className={styles.body}>
          <p>
            Информация, размещённая на сайте {IP.brand}, носит ознакомительный характер и не
            является публичной офертой в соответствии со{" "}
            <a href={GK_437_URL} target="_blank" rel="noopener noreferrer">
              статьёй 437 Гражданского кодекса РФ
            </a>
            .
          </p>
          <p>
            Условия разработки, размещения и дальнейшего сопровождения сайта, порядок расчётов,
            распределение прав на результат работ и иные существенные условия сотрудничества
            согласовываются сторонами индивидуально и закрепляются в отдельном договоре.
          </p>
          <p>
            Направление заявки через сайт или обращение по электронной почте само по себе не
            означает заключения договора.
          </p>
        </div>
      </main>
    </MarketingShell>
  );
}

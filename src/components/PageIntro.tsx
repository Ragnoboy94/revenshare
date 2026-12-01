import Link from "next/link";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import styles from "./PageIntro.module.css";

type Cta = { href: string; label: string; primary?: boolean };

function ActionLink({ action, className }: { action: Cta; className: string }) {
  const external = /^https?:\/\//i.test(action.href);
  if (external) {
    return (
      <a
        href={action.href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {action.label}
      </a>
    );
  }
  return (
    <Link href={action.href} className={className}>
      {action.label}
    </Link>
  );
}

export function PageIntro({
  eyebrow,
  title,
  lead,
  actions,
  crumbs,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  actions?: Cta[];
  crumbs?: Crumb[];
}) {
  const hasActions = Boolean(actions && actions.length > 0);
  const useSidePanel = hasActions && (actions?.length ?? 0) >= 1;

  return (
    <header className={styles.section}>
      <div className={styles.inner}>
        {crumbs && crumbs.length > 0 ? (
          <div className={styles.crumbs}>
            <Breadcrumbs items={crumbs} embedded />
          </div>
        ) : null}

        <div className={`${styles.grid}${useSidePanel ? "" : ` ${styles.gridSolo}`}`}>
          <div>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.lead}>{lead}</p>
            {hasActions && !useSidePanel ? (
              <div className={styles.actionsInline}>
                {actions!.map((a) => (
                  <ActionLink
                    key={`${a.href}-${a.label}`}
                    action={a}
                    className={a.primary ? "btn" : styles.secondary}
                  />
                ))}
              </div>
            ) : null}
          </div>

          {useSidePanel ? (
            <aside className={styles.side} aria-label="Действия">
              <p className={styles.sideLabel}>Дальше</p>
              <div className={styles.actions}>
                {actions!.map((a) => (
                  <ActionLink
                    key={`${a.href}-${a.label}`}
                    action={a}
                    className={a.primary ? "btn" : styles.secondary}
                  />
                ))}
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </header>
  );
}

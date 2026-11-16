import { getSite } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import styles from "./Footer.module.scss";

export function Footer({ locale }: { locale: Locale }) {
  const site = getSite();
  const dict = getDictionary(locale);
  const name = t(site.name, locale);

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div>
          <p className={styles.name}>{name}</p>
          <p className={styles.muted}>{t(site.tagline, locale)}</p>
        </div>
        <address className={styles.contact}>
          <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`}>{site.contact.phone}</a>
          <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          <span>{t(site.contact.address, locale)}</span>
        </address>
        {site.social.length > 0 && (
          <ul className={styles.social}>
            {site.social.map((s) => (
              <li key={s.platform}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.platform}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className={styles.rights}>{dict.footer.rights(new Date().getFullYear(), name)}</p>
    </footer>
  );
}

import Link from "next/link";
import Image from "next/image";
import { getCategories, getSite } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import styles from "./Footer.module.scss";

export function Footer({ locale }: { locale: Locale }) {
  const site = getSite();
  const dict = getDictionary(locale);
  const c = site.contact;
  const host = new URL(site.url).host;

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Image
            src={site.logo.src}
            alt={t(site.logo.alt, locale)}
            width={site.logo.width}
            height={site.logo.height}
            unoptimized={site.logo.src.endsWith(".svg")}
          />
          <p>{t(site.blurb, locale)}</p>
        </div>

        <nav aria-labelledby="footer-services" className={styles.col}>
          <h2 id="footer-services">{dict.footer.services}</h2>
          <ul>
            {getCategories().map((cat) => (
              <li key={cat.slug}>
                <Link href={routes.category(locale, cat.slug)}>{t(cat.title, locale)}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-company" className={styles.col}>
          <h2 id="footer-company">{dict.footer.company}</h2>
          <ul>
            <li>
              <Link href={routes.about(locale)}>{dict.nav.about}</Link>
            </li>
            <li>
              <Link href={routes.portfolio(locale)}>{dict.nav.portfolio}</Link>
            </li>
            <li>
              <Link href={routes.contact(locale)}>{dict.nav.contact}</Link>
            </li>
          </ul>
        </nav>

        <div className={styles.col}>
          <h2>{dict.footer.contact}</h2>
          <address>
            <span>
              {dict.contact.phone} <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>
              {c.fax && (
                <>
                  {" · "}
                  {dict.contact.fax} {c.fax}
                </>
              )}
            </span>
            <a href={`mailto:${c.email}`}>{c.email}</a>
            <span>{t(c.address, locale)}</span>
          </address>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>{dict.footer.rights(new Date().getFullYear(), site.name.en.toUpperCase())}</p>
        <p>{host.toUpperCase()}</p>
      </div>
    </footer>
  );
}

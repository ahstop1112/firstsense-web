import { getPages, getSite } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const locale = assertLocale((await params).lang);
  const { contact } = getPages();
  return buildMetadata({ locale, path: routes.contact, title: t(contact.heading, locale), description: t(contact.intro, locale), seo: contact.seo });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const locale = assertLocale((await params).lang);
  const { contact } = getPages();
  const site = getSite();
  const dict = getDictionary(locale);
  const c = site.contact;

  return (
    <>
      <Breadcrumbs
        label={dict.breadcrumb}
        items={[
          { label: dict.nav.home, href: routes.home(locale) },
          { label: t(contact.heading, locale), href: routes.contact(locale) },
        ]}
      />
      <h1 className={styles.heading}>{t(contact.heading, locale)}</h1>
      <p className={styles.intro}>{t(contact.intro, locale)}</p>
      <dl className={styles.list} data-testid="contact-details">
        <div>
          <dt>{dict.contact.phone}</dt>
          <dd>
            <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>
          </dd>
        </div>
        {c.whatsapp && (
          <div>
            <dt>{dict.contact.whatsapp}</dt>
            <dd>
              <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer">
                {c.phone}
              </a>
            </dd>
          </div>
        )}
        <div>
          <dt>{dict.contact.email}</dt>
          <dd>
            <a href={`mailto:${c.email}`}>{c.email}</a>
          </dd>
        </div>
        <div>
          <dt>{dict.contact.address}</dt>
          <dd>{t(c.address, locale)}</dd>
        </div>
        {c.hours && (
          <div>
            <dt>{dict.contact.hours}</dt>
            <dd>{t(c.hours, locale)}</dd>
          </div>
        )}
      </dl>
    </>
  );
}

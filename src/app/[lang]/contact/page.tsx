import { getPages, getSite } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero/PageHero";
import { Section } from "@/components/ui/Section";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const locale = assertLocale((await params).lang);
  const { contact } = getPages();
  return buildMetadata({
    locale,
    path: routes.contact,
    title: getDictionary(locale).nav.contact,
    description: t(contact.intro, locale),
    seo: contact.seo,
  });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const locale = assertLocale((await params).lang);
  const { contact } = getPages();
  const site = getSite();
  const dict = getDictionary(locale);
  const c = site.contact;
  const tel = (n: string) => `tel:${n.replace(/\s/g, "")}`;

  const items: { label: string; value: React.ReactNode }[] = [
    { label: dict.contact.phone, value: <a href={tel(c.phone)}>{c.phone}</a> },
    ...(c.whatsapp
      ? [
          {
            label: dict.contact.whatsapp,
            value: (
              <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer">
                {c.phone}
              </a>
            ),
          },
        ]
      : []),
    ...(c.fax ? [{ label: dict.contact.fax, value: c.fax }] : []),
    { label: dict.contact.email, value: <a href={`mailto:${c.email}`}>{c.email}</a> },
    { label: dict.contact.address, value: t(c.address, locale) },
    ...(c.hours ? [{ label: dict.contact.hours, value: t(c.hours, locale) }] : []),
  ];

  return (
    <>
      <PageHero
        eyebrow={contact.eyebrow && t(contact.eyebrow, locale)}
        title={t(contact.heading, locale)}
        titleMuted={contact.headingMuted && t(contact.headingMuted, locale)}
        intro={t(contact.intro, locale)}
        crumbLabel={dict.breadcrumb}
        locale={locale}
        crumbs={[
          { label: dict.nav.home, href: routes.home(locale) },
          { label: dict.nav.contact, href: routes.contact(locale) },
        ]}
      />
      <Section tone="soft">
        <dl className={styles.grid} data-testid="contact-details">
          {items.map((it) => (
            <div key={it.label} className={styles.card}>
              <dt>{it.label}</dt>
              <dd>{it.value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}

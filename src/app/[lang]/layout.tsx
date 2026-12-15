import type { Metadata, Viewport } from "next";
import { getSite } from "@/content";
import { htmlLang, locales, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { ScrollRestoration } from "@/components/ScrollRestoration/ScrollRestoration";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import styles from "./layout.module.scss";
import "@fontsource/noto-sans-hk/400.css";
import "@fontsource/noto-sans-hk/500.css";
import "@fontsource/noto-sans-hk/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@/styles/globals.scss";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const locale = assertLocale((await params).lang);
  const site = getSite();
  return {
    metadataBase: new URL(site.url),
    title: { default: t(site.defaultSeo.title, locale), template: `%s｜${t(site.name, locale)}` },
    description: t(site.defaultSeo.description, locale),
    applicationName: t(site.name, locale),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const locale = assertLocale((await params).lang);
  const site = getSite();

  return (
    <html lang={htmlLang[locale]}>
      <body>
        <ScrollRestoration />
        <Header locale={locale} />
        <main id="main" className={styles.main}>
          {children}
        </main>
        <Footer locale={locale} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: t(site.name, locale),
            url: site.url,
            logo: `${site.url}${site.logo.src}`,
            email: site.contact.email,
            telephone: site.contact.phone,
            address: { "@type": "PostalAddress", streetAddress: t(site.contact.address, locale), addressCountry: "HK" },
            sameAs: site.social.map((s) => s.url),
          }}
        />
      </body>
    </html>
  );
}

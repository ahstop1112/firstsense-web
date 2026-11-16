import { getProjects } from "@/content";
import { getDictionary } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { PortfolioListing } from "@/components/PortfolioListing/PortfolioListing";

export async function generateMetadata({ params }: PageProps<"/[lang]/portfolio">) {
  const locale = assertLocale((await params).lang);
  const dict = getDictionary(locale);
  return buildMetadata({ locale, path: routes.portfolio, title: dict.portfolio.heading, description: dict.portfolio.intro });
}

export default async function PortfolioPage({ params }: PageProps<"/[lang]/portfolio">) {
  const locale = assertLocale((await params).lang);
  const dict = getDictionary(locale);
  return (
    <PortfolioListing
      locale={locale}
      heading={dict.portfolio.heading}
      intro={dict.portfolio.intro}
      projects={getProjects()}
      crumbs={[
        { label: dict.nav.home, href: routes.home(locale) },
        { label: dict.portfolio.heading, href: routes.portfolio(locale) },
      ]}
    />
  );
}

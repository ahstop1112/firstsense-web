import { notFound } from "next/navigation";
import { getCategories, getCategory, getProjectsBy } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { PortfolioListing } from "@/components/PortfolioListing/PortfolioListing";

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/portfolio/[category]">) {
  const { lang, category: slug } = await params;
  const locale = assertLocale(lang);
  const category = getCategory(slug);
  if (!category) notFound();
  return buildMetadata({
    locale,
    path: (l) => routes.category(l, slug),
    title: t(category.title, locale),
    description: t(category.description, locale),
    seo: category.seo,
    image: category.cover,
  });
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/portfolio/[category]">) {
  const { lang, category: slug } = await params;
  const locale = assertLocale(lang);
  const category = getCategory(slug);
  if (!category) notFound();
  const dict = getDictionary(locale);

  return (
    <PortfolioListing
      locale={locale}
      heading={t(category.title, locale)}
      intro={t(category.description, locale)}
      projects={getProjectsBy({ category: slug })}
      activeCategory={slug}
      crumbs={[
        { label: dict.nav.home, href: routes.home(locale) },
        { label: dict.portfolio.heading, href: routes.portfolio(locale) },
        { label: t(category.title, locale), href: routes.category(locale, slug) },
      ]}
    />
  );
}

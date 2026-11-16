import { notFound } from "next/navigation";
import { getCategories, getProjectsBy, getSubcategory } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { PortfolioListing } from "@/components/PortfolioListing/PortfolioListing";

export function generateStaticParams() {
  return getCategories().flatMap((c) => c.subcategories.map((s) => ({ category: c.slug, subcategory: s.slug })));
}

type Props = PageProps<"/[lang]/portfolio/[category]/[subcategory]">;

export async function generateMetadata({ params }: Props) {
  const { lang, category: c, subcategory: s } = await params;
  const locale = assertLocale(lang);
  const found = getSubcategory(c, s);
  if (!found) notFound();
  return buildMetadata({
    locale,
    path: (l) => routes.subcategory(l, c, s),
    title: `${t(found.subcategory.title, locale)} — ${t(found.category.title, locale)}`,
    description: t(found.subcategory.description, locale),
    seo: found.subcategory.seo,
  });
}

export default async function SubcategoryPage({ params }: Props) {
  const { lang, category: c, subcategory: s } = await params;
  const locale = assertLocale(lang);
  const found = getSubcategory(c, s);
  if (!found) notFound();
  const { category, subcategory } = found;
  const dict = getDictionary(locale);

  return (
    <PortfolioListing
      locale={locale}
      heading={t(subcategory.title, locale)}
      intro={t(subcategory.description, locale)}
      projects={getProjectsBy({ category: c, subcategory: s })}
      activeCategory={c}
      activeSubcategory={s}
      crumbs={[
        { label: dict.nav.home, href: routes.home(locale) },
        { label: dict.portfolio.heading, href: routes.portfolio(locale) },
        { label: t(category.title, locale), href: routes.category(locale, c) },
        { label: t(subcategory.title, locale), href: routes.subcategory(locale, c, s) },
      ]}
    />
  );
}

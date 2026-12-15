import { getCategory, type Project } from "@/content";
import { t, type Locale } from "@/i18n";

export function projectMeta(project: Project, locale: Locale): string {
  const cat = getCategory(project.category);
  const sub = cat?.subcategories.find((s) => s.slug === project.subcategory);
  const catTitle = cat && t(cat.title, locale);
  const subTitle = sub && t(sub.title, locale);

  if (catTitle && subTitle && catTitle === subTitle) {
    return catTitle;
  }

  return [catTitle, subTitle].filter(Boolean).join(" · ");
}

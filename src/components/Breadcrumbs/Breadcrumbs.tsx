import Link from "next/link";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { absoluteUrl } from "@/lib/seo";
import styles from "./Breadcrumbs.module.scss";

export interface Crumb {
  label: string;
  href: string;
}

/** Visible breadcrumb + BreadcrumbList structured data. Last item = current page. */
export function Breadcrumbs({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <>
      <nav aria-label={label} className={styles.nav}>
        <ol className={styles.list}>
          {items.map((c, i) => (
            <li key={c.href}>
              {i < items.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            item: absoluteUrl(c.href),
          })),
        }}
      />
    </>
  );
}

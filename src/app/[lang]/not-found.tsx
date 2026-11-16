import Link from "next/link";
import { lang } from "next/root-params";
import { defaultLocale, getDictionary, isLocale } from "@/i18n";
import { routes } from "@/lib/routes";
import styles from "./page.module.scss";

export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : defaultLocale;
  const dict = getDictionary(locale);
  return (
    <section className={styles.section} data-testid="not-found">
      <h1>{dict.notFound.heading}</h1>
      <p>{dict.notFound.body}</p>
      <Link href={routes.home(locale)}>{dict.notFound.back}</Link>
    </section>
  );
}

import { lang } from "next/root-params";
import { defaultLocale, getDictionary, isLocale } from "@/i18n";
import { routes } from "@/lib/routes";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import styles from "./not-found.module.scss";

export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : defaultLocale;
  const dict = getDictionary(locale);
  return (
    <Section tone="dark" testId="not-found">
      <div className={styles.wrap}>
        <p className={styles.code}>404</p>
        <h1>{dict.notFound.heading}</h1>
        <p className={styles.body}>{dict.notFound.body}</p>
        <Button href={routes.home(locale)}>{dict.notFound.back}</Button>
      </div>
    </Section>
  );
}

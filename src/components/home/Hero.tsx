import Link from "next/link";
import Image from "next/image";
import { getCategories, getProjects, type HomePage } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { hrefFor, routes } from "@/lib/routes";
import { Button } from "@/components/ui/Button";
import { Halftone } from "@/components/ui/Halftone";
import { joiner } from "@/lib/text";
import styles from "./Hero.module.scss";

export function Hero({ hero, clients, locale }: { hero: HomePage["hero"]; clients: HomePage["clients"]; locale: Locale }) {
  const dict = getDictionary(locale);
  const latest = hero.showLatestWork ? getProjects()[0] : undefined;

  return (
    <section className={styles.hero} data-tone="dark" aria-labelledby="hero-heading" data-testid="home-hero">
      <Halftone variant="hero" />
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{t(hero.eyebrow, locale)}</p>
          <h1 id="hero-heading" className={styles.title}>
            {t(hero.title, locale)}
            {hero.titleMuted && (
              <>
                {joiner(t(hero.title, locale))}
                <br />
                <span className={styles.muted}>{t(hero.titleMuted, locale)}</span>
              </>
            )}
          </h1>
          <p className={styles.text}>{t(hero.text, locale)}</p>
          <div className={styles.actions}>
            <Button href={hrefFor(hero.primaryCta.href, locale)}>{t(hero.primaryCta.label, locale)}</Button>
            {hero.secondaryCta && (
              <Button href={hrefFor(hero.secondaryCta.href, locale)} variant="link" icon={null}>
                {t(hero.secondaryCta.label, locale)}
              </Button>
            )}
          </div>
        </div>

        <div className={styles.footerRow}>
          <ul className={styles.quick}>
            {getCategories().map((c) => (
              <li key={c.slug}>
                <Link href={routes.category(locale, c.slug)}>{t(c.title, locale)}</Link>
              </li>
            ))}
          </ul>

          {latest && (
            <Link href={routes.project(locale, latest.slug)} className={styles.latest} data-testid="latest-work">
              <Image
                src={latest.cover.src}
                alt=""
                width={56}
                height={56}
                unoptimized={latest.cover.src.endsWith(".svg")}
                className={styles.latestImg}
              />
              <span>
                <span className={styles.latestLabel}>{dict.home.latestWork}</span>
                <span className={styles.latestTitle}>{t(latest.title, locale)}</span>
              </span>
            </Link>
          )}
        </div>
      </div>

      {clients && (
        <div className={styles.clients}>
          <div className={styles.clientsInner}>
            <p>{t(clients.text, locale)}</p>
            <ul aria-label={t(clients.text, locale)}>
              {clients.names.map((n, i) => (
                <li key={i}>{t(n, locale)}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

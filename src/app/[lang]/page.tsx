import { getPages } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { Hero } from "@/components/Home/Hero";
import { Intro } from "@/components/Home/Intro";
import { Work } from "@/components/Home/Work";
import { Services } from "@/components/Home/Services";
import { Process } from "@/components/Home/Process";
import { Stats } from "@/components/Home/Stats";
import { Testimonials } from "@/components/Home/Testimonials";
import { CtaBand } from "@/components/Home/CtaBand";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const locale = assertLocale((await params).lang);
  // No `title` → layout's default (full SEO title) is used on the home page.
  return buildMetadata({ locale, path: routes.home, seo: getPages().home.seo });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const locale = assertLocale((await params).lang);
  const { home } = getPages();
  const dict = getDictionary(locale);

  return (
    <>
      <Hero hero={home.hero} clients={home.clients} locale={locale} />
      <Intro intro={home.intro} locale={locale} />
      <Work work={home.work} locale={locale} />
      <Services services={home.services} locale={locale} />
      {home.process && <Process process={home.process} locale={locale} />}
      {home.stats && <Stats stats={home.stats} locale={locale} label={dict.home.stats} />}
      {home.testimonials && (
        <Section
          tone="grey"
          labelledBy={home.testimonials.title ? "testimonials-heading" : undefined}
          label={home.testimonials.eyebrow ? t(home.testimonials.eyebrow, locale) : undefined}
          testId="home-testimonials"
        >
          <SectionHeading
            locale={locale}
            id="testimonials-heading"
            eyebrow={home.testimonials.eyebrow}
            title={home.testimonials.title}
            titleMuted={home.testimonials.titleMuted}
            align="center"
          />
          <Testimonials
            items={home.testimonials.items.map((i) => ({
              quote: t(i.quote, locale),
              name: t(i.name, locale),
              org: i.org && t(i.org, locale),
            }))}
            labels={{
              prev: dict.home.prevTestimonial,
              next: dict.home.nextTestimonial,
              goTo: home.testimonials.items.map((_, n) => dict.home.goToTestimonial(n + 1)),
              readMore: dict.home.readMore,
              readLess: dict.home.readLess,
            }}
          />
        </Section>
      )}
      <CtaBand cta={home.cta} locale={locale} />
    </>
  );
}

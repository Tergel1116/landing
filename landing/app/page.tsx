import Image from "next/image";
import Link from "next/link";
import { NewsCard, PersonCard, ProjectCard } from "@/components/site/cards";
import { RichText } from "@/components/site/rich-text";
import { SiteShell } from "@/components/site/site-shell";
import { getHomePayload } from "@/lib/cms/queries";
import { localized, resolveLocale, withLocale } from "@/lib/utils/locale";

type HomeProps = {
  searchParams: Promise<{ lang?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { lang } = await searchParams;
  const locale = resolveLocale(lang);
  const payload = await getHomePayload();
  const hero = payload.sections.find((section) => section.key === "hero") ?? payload.sections[0];
  const conceptSections = payload.sections.filter((section) => section.key !== "hero");
  const featuredPeople = payload.peopleGroups.flatMap((group) =>
    (group.people ?? []).filter((person) => person.featured).map((person) => ({ ...person, group })),
  );

  const stats = [
    {
      value: String(hero?.meta?.statA ?? "58"),
      label: locale === "en" ? "Parliament members" : "УИХ-ын гишүүн",
    },
    {
      value: String(hero?.meta?.statB ?? "306821"),
      label: locale === "en" ? "Total members" : "Нийт гишүүд",
    },
    {
      value: String(hero?.meta?.statC ?? "21"),
      label: locale === "en" ? "Branches" : "Аймаг, дүүрэг",
    },
  ];

  return (
    <SiteShell settings={payload.settings} pages={payload.pages} locale={locale}>
      <main>
        <section className="hero-section">
          <div className="hero-media">
            {hero?.videoUrl ? (
              <video src={hero.videoUrl} autoPlay muted loop playsInline poster={hero.imageUrl} />
            ) : (
              <Image
                src={hero?.imageUrl || "/brand/hero.svg"}
                alt=""
                width={1600}
                height={1000}
                priority
              />
            )}
          </div>
          <div className="hero-copy">
            <span>{localized(locale, hero?.eyebrowMn, hero?.eyebrowEn)}</span>
            <h1>{localized(locale, hero?.titleMn, hero?.titleEn)}</h1>
            <p>{localized(locale, hero?.bodyMn, hero?.bodyEn)}</p>
            <div className="hero-actions">
              <Link href={withLocale(hero?.ctaHref || "/news", locale)}>
                {localized(locale, hero?.ctaLabelMn, hero?.ctaLabelEn) ||
                  (locale === "en" ? "Read more" : "Дэлгэрэнгүй")}
              </Link>
              <Link href={withLocale("/feedback", locale)}>
                {locale === "en" ? "Send feedback" : "Санал хүсэлт"}
              </Link>
            </div>
          </div>
        </section>

        <section className="stats-band" aria-label="Statistics">
          {stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </section>

        <section className="content-band">
          <div className="section-heading">
            <span>{locale === "en" ? "Concept" : "Үзэл баримтлал"}</span>
            <h2>
              {locale === "en"
                ? "A site where every front-page block is managed by admin"
                : "Нүүр хуудасны бүх блок админаас удирдагдана"}
            </h2>
          </div>
          <div className="concept-grid">
            {conceptSections.map((section, index) => (
              <article className="concept-card reveal-card" key={section.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{localized(locale, section.titleMn, section.titleEn)}</h3>
                <RichText html={localized(locale, section.bodyMn, section.bodyEn)} />
                {section.ctaHref ? (
                  <Link href={withLocale(section.ctaHref, locale)}>
                    {localized(locale, section.ctaLabelMn, section.ctaLabelEn) ||
                      (locale === "en" ? "Continue" : "Үргэлжлүүлэх")}
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section className="media-band">
          <Image src="/brand/project.svg" alt="" width={1200} height={800} />
          <div>
            <span>{locale === "en" ? "Motion ready" : "Animation бэлэн"}</span>
            <h2>{locale === "en" ? "Image and video sections" : "Зураг, видео хэсгүүд"}</h2>
            <p>
              {locale === "en"
                ? "Hero, feature media, news covers, profile photos, and footer assets are all replaceable from the CMS."
                : "Hero, онцлох зураг, мэдээний cover, гишүүдийн зураг, footer asset-ууд бүгд CMS-ээс солигдоно."}
            </p>
          </div>
        </section>

        <section className="content-band">
          <div className="section-heading row-heading">
            <div>
              <span>{locale === "en" ? "News" : "Мэдээ мэдээлэл"}</span>
              <h2>{locale === "en" ? "Latest updates" : "Сүүлийн үеийн мэдээ"}</h2>
            </div>
            <Link href={withLocale("/news", locale)}>{locale === "en" ? "All news" : "Бүх мэдээ"}</Link>
          </div>
          <div className="news-grid">
            {payload.news.map((post) => (
              <NewsCard key={post.id} post={post} locale={locale} />
            ))}
          </div>
        </section>

        <section className="content-band dark-band">
          <div className="section-heading row-heading">
            <div>
              <span>{locale === "en" ? "Structure" : "Бүтэц"}</span>
              <h2>{locale === "en" ? "Members and teams" : "Гишүүд ба бүтэц"}</h2>
            </div>
            <Link href={withLocale("/structure", locale)}>
              {locale === "en" ? "View structure" : "Бүтэц үзэх"}
            </Link>
          </div>
          <div className="people-rail">
            {featuredPeople.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                groupSlug={person.group.slug}
                locale={locale}
              />
            ))}
          </div>
        </section>

        <section className="content-band">
          <div className="section-heading">
            <span>{locale === "en" ? "Programs" : "Төсөл хөтөлбөр"}</span>
            <h2>{locale === "en" ? "Active programs" : "Хэрэгжүүлж буй төсөл, хөтөлбөрүүд"}</h2>
          </div>
          <div className="project-grid">
            {payload.projects.map((project) => (
              <ProjectCard key={project.id} project={project} locale={locale} />
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}

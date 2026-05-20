import Image from "next/image";
import { notFound } from "next/navigation";
import { RichText } from "@/components/site/rich-text";
import { SiteShell } from "@/components/site/site-shell";
import { getPageBySlug, getPages, getSiteSettings } from "@/lib/cms/queries";
import { localized, resolveLocale } from "@/lib/utils/locale";

type StaticPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export default async function StaticPage({ params, searchParams }: StaticPageProps) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(lang);
  const [settings, pages, page] = await Promise.all([
    getSiteSettings(),
    getPages(),
    getPageBySlug(slug),
  ]);

  if (!page) {
    notFound();
  }

  return (
    <SiteShell settings={settings} pages={pages} locale={locale}>
      <main className="article-page static-content-page">
        <article>
          <header className="article-header">
            <span>{locale === "en" ? "Party" : "Нам"}</span>
            <h1>{localized(locale, page.titleMn, page.titleEn)}</h1>
          </header>
          {page.heroImageUrl ? (
            <Image
              className="article-cover"
              src={page.heroImageUrl}
              alt=""
              width={1280}
              height={720}
              priority
            />
          ) : null}
          <RichText html={localized(locale, page.bodyMn, page.bodyEn)} className="article-body" />
        </article>
      </main>
    </SiteShell>
  );
}

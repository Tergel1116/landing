import { NewsCard } from "@/components/site/cards";
import { SiteShell } from "@/components/site/site-shell";
import { getNewsPosts, getPages, getSiteSettings } from "@/lib/cms/queries";
import { resolveLocale } from "@/lib/utils/locale";

type NewsPageProps = {
  searchParams: Promise<{ lang?: string }>;
};

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { lang } = await searchParams;
  const locale = resolveLocale(lang);
  const [settings, pages, posts] = await Promise.all([
    getSiteSettings(),
    getPages(),
    getNewsPosts(),
  ]);

  return (
    <SiteShell settings={settings} pages={pages} locale={locale}>
      <main className="subpage">
        <section className="subpage-hero">
          <span>{locale === "en" ? "News" : "Мэдээ"}</span>
          <h1>{locale === "en" ? "News and information" : "Мэдээ мэдээлэл"}</h1>
          <p>
            {locale === "en"
              ? "Articles, categories, images, galleries, and PDFs are managed from admin."
              : "Мэдээ, ангилал, зураг, gallery, PDF хавсралт бүгд админаас удирдагдана."}
          </p>
        </section>
        <section className="content-band">
          <div className="news-grid wide-news">
            {posts.map((post) => (
              <NewsCard key={post.id} post={post} locale={locale} />
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}

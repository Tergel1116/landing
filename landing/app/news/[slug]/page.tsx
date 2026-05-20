import Image from "next/image";
import { notFound } from "next/navigation";
import { RichText } from "@/components/site/rich-text";
import { SiteShell } from "@/components/site/site-shell";
import { getNewsPostBySlug, getPages, getSiteSettings } from "@/lib/cms/queries";
import { localized, resolveLocale } from "@/lib/utils/locale";

type NewsDetailProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export default async function NewsDetail({ params, searchParams }: NewsDetailProps) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(lang);
  const [settings, pages, post] = await Promise.all([
    getSiteSettings(),
    getPages(),
    getNewsPostBySlug(slug),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <SiteShell settings={settings} pages={pages} locale={locale}>
      <main className="article-page">
        <article>
          <header className="article-header">
            <span>
              {post.category ? localized(locale, post.category.nameMn, post.category.nameEn) : "News"}
            </span>
            <h1>{localized(locale, post.titleMn, post.titleEn)}</h1>
            <p>{post.authorName}</p>
          </header>
          <Image
            className="article-cover"
            src={post.coverImageUrl || "/brand/meeting.svg"}
            alt=""
            width={1280}
            height={720}
            priority
          />
          <RichText html={localized(locale, post.bodyMn, post.bodyEn)} className="article-body" />
          {post.pdfUrl ? (
            <a className="download-link" href={post.pdfUrl}>
              {locale === "en" ? "Open attachment" : "Хавсралт нээх"}
            </a>
          ) : null}
          {post.galleryUrls.length ? (
            <div className="gallery-grid">
              {post.galleryUrls.map((url) => (
                <Image key={url} src={url} alt="" width={640} height={420} />
              ))}
            </div>
          ) : null}
        </article>
      </main>
    </SiteShell>
  );
}

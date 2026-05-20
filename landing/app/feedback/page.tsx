import { submitFeedback } from "@/app/actions";
import { SiteShell } from "@/components/site/site-shell";
import { getPages, getSiteSettings } from "@/lib/cms/queries";
import { localized, resolveLocale } from "@/lib/utils/locale";

type FeedbackPageProps = {
  searchParams: Promise<{ lang?: string; sent?: string }>;
};

export default async function FeedbackPage({ searchParams }: FeedbackPageProps) {
  const { lang, sent } = await searchParams;
  const locale = resolveLocale(lang);
  const [settings, pages] = await Promise.all([getSiteSettings(), getPages()]);

  return (
    <SiteShell settings={settings} pages={pages} locale={locale}>
      <main className="subpage feedback-page">
        <section className="subpage-hero">
          <span>{locale === "en" ? "Contact" : "Санал хүсэлт"}</span>
          <h1>{locale === "en" ? "Send feedback" : "Санал, хүсэлт илгээх"}</h1>
          <p>{localized(locale, settings.addressMn, settings.addressEn)}</p>
        </section>
        <section className="feedback-panel">
          {sent ? (
            <p className="success-message">
              {locale === "en" ? "Your message has been received." : "Таны хүсэлтийг хүлээн авлаа."}
            </p>
          ) : null}
          <form action={submitFeedback}>
            <input name="name" placeholder={locale === "en" ? "Name" : "Нэр"} required />
            <input name="email" type="email" placeholder="Email" />
            <input name="phone" placeholder={locale === "en" ? "Phone" : "Утас"} />
            <input name="subject" placeholder={locale === "en" ? "Subject" : "Гарчиг"} />
            <textarea
              name="message"
              placeholder={locale === "en" ? "Message" : "Хүсэлтийн дэлгэрэнгүй"}
              rows={7}
              required
            />
            <button type="submit">{locale === "en" ? "Send" : "Илгээх"}</button>
          </form>
        </section>
      </main>
    </SiteShell>
  );
}

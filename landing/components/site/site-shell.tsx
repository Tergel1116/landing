import Image from "next/image";
import Link from "next/link";
import type { Locale, PageContent, SiteSettings } from "@/lib/cms/types";
import { localized, withLocale } from "@/lib/utils/locale";

type SiteShellProps = {
  settings: SiteSettings;
  pages: PageContent[];
  locale: Locale;
  children: React.ReactNode;
};

const primaryLinks = [
  { href: "/structure", mn: "Бүтэц", en: "Structure" },
  { href: "/news", mn: "Мэдээ", en: "News" },
  { href: "/feedback", mn: "Санал хүсэлт", en: "Feedback" },
];

export function SiteShell({ settings, pages, locale, children }: SiteShellProps) {
  const siteName = localized(locale, settings.siteNameMn, settings.siteNameEn);
  const navPages = pages.filter((page) =>
    ["history", "symbol", "concept", "constitution", "program", "reports", "organizations"].includes(
      page.key,
    ),
  );

  return (
    <div className="site-root">
      <header className="site-header">
        <Link className="brand-lockup" href={withLocale("/", locale)} aria-label={siteName}>
          <Image
            src={settings.logoLightUrl || "/brand/mark.svg"}
            alt=""
            width={44}
            height={44}
            priority
          />
          <span>{siteName}</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          {primaryLinks.slice(0, 1).map((link) => (
            <Link key={link.href} href={withLocale(link.href, locale)}>
              {locale === "en" ? link.en : link.mn}
            </Link>
          ))}
          <details>
            <summary>{locale === "en" ? "Party" : "Нам"}</summary>
            <div className="nav-menu">
              {navPages.map((page) => (
                <Link
                  key={page.id}
                  href={withLocale(`/${locale === "en" ? page.slugEn : page.slugMn}`, locale)}
                >
                  {localized(locale, page.titleMn, page.titleEn)}
                </Link>
              ))}
            </div>
          </details>
          {primaryLinks.slice(1).map((link) => (
            <Link key={link.href} href={withLocale(link.href, locale)}>
              {locale === "en" ? link.en : link.mn}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="lang-switch" href={locale === "en" ? "/" : "/?lang=en"}>
            {locale === "en" ? "Mn" : "En"}
          </Link>
          <Link className="membership-button" href={settings.membershipUrl || "/membership"}>
            {locale === "en" ? "Membership" : "Гишүүнчлэл"}
          </Link>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div>
          <Image src={settings.logoDarkUrl || "/brand/mark.svg"} alt="" width={52} height={52} />
          <h2>{siteName}</h2>
          <p>{localized(locale, settings.descriptionMn, settings.descriptionEn)}</p>
        </div>
        <div>
          <h3>{locale === "en" ? "Links" : "Холбоос"}</h3>
          {navPages.slice(0, 5).map((page) => (
            <Link
              key={page.id}
              href={withLocale(`/${locale === "en" ? page.slugEn : page.slugMn}`, locale)}
            >
              {localized(locale, page.titleMn, page.titleEn)}
            </Link>
          ))}
        </div>
        <div>
          <h3>{locale === "en" ? "Contact" : "Холбоо барих"}</h3>
          <p>{settings.email}</p>
          <p>{settings.phone}</p>
          <p>{localized(locale, settings.addressMn, settings.addressEn)}</p>
        </div>
        <p className="footer-note">{localized(locale, settings.footerNoteMn, settings.footerNoteEn)}</p>
      </footer>
    </div>
  );
}

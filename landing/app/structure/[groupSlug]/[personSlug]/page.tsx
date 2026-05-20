import Image from "next/image";
import { notFound } from "next/navigation";
import { RichText } from "@/components/site/rich-text";
import { SiteShell } from "@/components/site/site-shell";
import { getPages, getPersonBySlug, getSiteSettings } from "@/lib/cms/queries";
import { localized, resolveLocale } from "@/lib/utils/locale";

type PersonDetailProps = {
  params: Promise<{ groupSlug: string; personSlug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export default async function PersonDetail({ params, searchParams }: PersonDetailProps) {
  const [{ groupSlug, personSlug }, { lang }] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(lang);
  const [settings, pages, person] = await Promise.all([
    getSiteSettings(),
    getPages(),
    getPersonBySlug(groupSlug, personSlug),
  ]);

  if (!person) {
    notFound();
  }

  return (
    <SiteShell settings={settings} pages={pages} locale={locale}>
      <main className="profile-page">
        <section className="profile-hero">
          <Image src={person.imageUrl || "/brand/person.svg"} alt="" width={600} height={760} />
          <div>
            <span>{person.group ? localized(locale, person.group.nameMn, person.group.nameEn) : ""}</span>
            <h1>{localized(locale, person.fullNameMn, person.fullNameEn)}</h1>
            <p>{localized(locale, person.roleMn, person.roleEn)}</p>
            <dl>
              <dt>{locale === "en" ? "Profession" : "Мэргэжил"}</dt>
              <dd>{localized(locale, person.professionMn, person.professionEn)}</dd>
            </dl>
            <RichText html={localized(locale, person.bioMn, person.bioEn)} />
          </div>
        </section>
        <section className="content-band">
          <div className="section-heading">
            <span>{locale === "en" ? "Timeline" : "Ажил мэргэжил"}</span>
            <h2>{locale === "en" ? "Career history" : "Ажил мэргэжлийн түүх"}</h2>
          </div>
          <div className="timeline">
            {(person.careerItems ?? []).map((item) => (
              <article key={item.id}>
                <span>{localized(locale, item.sectorMn, item.sectorEn)}</span>
                <h3>{localized(locale, item.organizationMn, item.organizationEn)}</h3>
                <p>{localized(locale, item.positionMn, item.positionEn)}</p>
                <time>
                  {item.startDate} - {item.endDate || (locale === "en" ? "Present" : "Одоо")}
                </time>
              </article>
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}

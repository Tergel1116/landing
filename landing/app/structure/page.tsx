import { PersonCard } from "@/components/site/cards";
import { SiteShell } from "@/components/site/site-shell";
import { getPages, getPeopleGroupsWithPeople, getSiteSettings } from "@/lib/cms/queries";
import { localized, resolveLocale } from "@/lib/utils/locale";

type StructurePageProps = {
  searchParams: Promise<{ lang?: string }>;
};

export default async function StructurePage({ searchParams }: StructurePageProps) {
  const { lang } = await searchParams;
  const locale = resolveLocale(lang);
  const [settings, pages, groups] = await Promise.all([
    getSiteSettings(),
    getPages(),
    getPeopleGroupsWithPeople(),
  ]);

  return (
    <SiteShell settings={settings} pages={pages} locale={locale}>
      <main className="subpage">
        <section className="subpage-hero">
          <span>{locale === "en" ? "Structure" : "Бүтэц"}</span>
          <h1>{locale === "en" ? "Members and organization" : "Намын бүтэц ба гишүүд"}</h1>
          <p>
            {locale === "en"
              ? "Groups, member profiles, photos, roles, and timelines are editable from admin."
              : "Бүлэг, гишүүдийн профайл, зураг, албан тушаал, ажлын түүх бүгд админаас засагдана."}
          </p>
        </section>
        {groups.map((group) => (
          <section className="content-band" key={group.id}>
            <div className="section-heading">
              <span>{locale === "en" ? "Group" : "Бүтэц"}</span>
              <h2>{localized(locale, group.nameMn, group.nameEn)}</h2>
              <p>{localized(locale, group.descriptionMn, group.descriptionEn)}</p>
            </div>
            <div className="people-rail wrapped">
              {(group.people ?? []).map((person) => (
                <PersonCard key={person.id} person={person} groupSlug={group.slug} locale={locale} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </SiteShell>
  );
}

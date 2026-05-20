import Image from "next/image";
import Link from "next/link";
import type { Locale, NewsPost, Person, Project } from "@/lib/cms/types";
import { localized, withLocale } from "@/lib/utils/locale";

export function NewsCard({ post, locale }: { post: NewsPost; locale: Locale }) {
  const slug = locale === "en" ? post.slugEn : post.slugMn;
  return (
    <Link className="news-card reveal-card" href={withLocale(`/news/${slug}`, locale)}>
      <span className="media-frame">
        <Image
          src={post.coverImageUrl || "/brand/meeting.svg"}
          alt=""
          width={680}
          height={420}
        />
      </span>
      <span className="card-meta">
        {post.category ? localized(locale, post.category.nameMn, post.category.nameEn) : "News"}
      </span>
      <strong>{localized(locale, post.titleMn, post.titleEn)}</strong>
      <span>{localized(locale, post.excerptMn, post.excerptEn)}</span>
    </Link>
  );
}

export function PersonCard({
  person,
  groupSlug,
  locale,
}: {
  person: Person;
  groupSlug: string;
  locale: Locale;
}) {
  return (
    <Link
      className="person-card reveal-card"
      href={withLocale(`/structure/${groupSlug}/${person.slug}`, locale)}
    >
      <Image src={person.imageUrl || "/brand/person.svg"} alt="" width={360} height={440} />
      <span>{localized(locale, person.roleMn, person.roleEn)}</span>
      <strong>{localized(locale, person.fullNameMn, person.fullNameEn)}</strong>
    </Link>
  );
}

export function ProjectCard({ project, locale }: { project: Project; locale: Locale }) {
  return (
    <article className="project-card reveal-card">
      <span>{String(project.sortOrder + 1).padStart(2, "0")}</span>
      <h3>{localized(locale, project.titleMn, project.titleEn)}</h3>
      <p>{localized(locale, project.excerptMn, project.excerptEn)}</p>
    </article>
  );
}

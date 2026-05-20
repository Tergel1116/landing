import { asc, desc, eq, or } from "drizzle-orm";
import {
  demoAdmins,
  demoCategories,
  demoFeedback,
  demoHomePayload,
  demoHomeSections,
  demoMedia,
  demoNews,
  demoPages,
  demoPeople,
  demoPeopleGroups,
  demoProjects,
  demoSettings,
} from "@/lib/cms/demo-data";
import type {
  AdminUserPublic,
  FeedbackMessage,
  HomePayload,
  HomeSection,
  MediaAsset,
  NewsCategory,
  NewsPost,
  PageContent,
  PeopleGroup,
  Person,
  Project,
  SiteSettings,
} from "@/lib/cms/types";
import { getDb } from "@/lib/db";
import {
  adminUsers,
  careerItems,
  feedbackMessages,
  homeSections,
  mediaAssets,
  newsCategories,
  newsPosts,
  pages,
  people,
  peopleGroups,
  projects,
  siteSettings,
} from "@/lib/db/schema";

type QueryOptions = {
  all?: boolean;
  limit?: number;
};

function limitRows<T>(rows: T[], limit?: number) {
  return typeof limit === "number" ? rows.slice(0, limit) : rows;
}

function isVisible(status: string, publishedAt?: Date | string | null) {
  if (status !== "published") {
    return false;
  }
  if (!publishedAt) {
    return true;
  }
  return new Date(publishedAt).getTime() <= Date.now();
}

function mapPost(row: {
  post: typeof newsPosts.$inferSelect;
  category: typeof newsCategories.$inferSelect | null;
}): NewsPost {
  return {
    ...row.post,
    galleryUrls: row.post.galleryUrls ?? [],
    category: row.category,
  };
}

function attachPeopleToGroups(groups: PeopleGroup[], peopleRows: Person[]) {
  return groups.map((group) => ({
    ...group,
    people: peopleRows.filter((person) => person.groupId === group.id),
  }));
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = getDb();
  if (!db) {
    return demoSettings;
  }

  const rows = await db.select().from(siteSettings).limit(1);
  return rows[0] ?? demoSettings;
}

export async function getHomeSections(options: QueryOptions = {}): Promise<HomeSection[]> {
  const db = getDb();
  if (!db) {
    const rows = options.all
      ? demoHomeSections
      : demoHomeSections.filter((section) => section.isVisible);
    return limitRows(rows, options.limit);
  }

  const rows = await db.select().from(homeSections).orderBy(asc(homeSections.sortOrder));
  const filtered = options.all ? rows : rows.filter((section) => section.isVisible);
  return limitRows(filtered, options.limit);
}

export async function getNewsCategories(): Promise<NewsCategory[]> {
  const db = getDb();
  if (!db) {
    return demoCategories;
  }

  return db.select().from(newsCategories).orderBy(asc(newsCategories.sortOrder));
}

export async function getNewsPosts(options: QueryOptions = {}): Promise<NewsPost[]> {
  const db = getDb();
  if (!db) {
    const rows = options.all
      ? demoNews
      : demoNews.filter((post) => isVisible(post.status, post.publishedAt));
    return limitRows(rows, options.limit);
  }

  const rows = await db
    .select({ post: newsPosts, category: newsCategories })
    .from(newsPosts)
    .leftJoin(newsCategories, eq(newsPosts.categoryId, newsCategories.id))
    .orderBy(desc(newsPosts.pinned), desc(newsPosts.publishedAt), desc(newsPosts.updatedAt));

  const mapped = rows.map(mapPost);
  const filtered = options.all
    ? mapped
    : mapped.filter((post) => isVisible(post.status, post.publishedAt));

  return limitRows(filtered, options.limit);
}

export async function getNewsPostBySlug(slug: string, includeDraft = false) {
  const db = getDb();
  if (!db) {
    const post = demoNews.find((item) => item.slugMn === slug || item.slugEn === slug);
    if (!post || (!includeDraft && !isVisible(post.status, post.publishedAt))) {
      return null;
    }
    return post;
  }

  const rows = await db
    .select({ post: newsPosts, category: newsCategories })
    .from(newsPosts)
    .leftJoin(newsCategories, eq(newsPosts.categoryId, newsCategories.id))
    .where(or(eq(newsPosts.slugMn, slug), eq(newsPosts.slugEn, slug)))
    .limit(1);

  const post = rows[0] ? mapPost(rows[0]) : null;
  if (!post || (!includeDraft && !isVisible(post.status, post.publishedAt))) {
    return null;
  }
  return post;
}

export async function getPages(options: QueryOptions = {}): Promise<PageContent[]> {
  const db = getDb();
  if (!db) {
    const rows = options.all
      ? demoPages
      : demoPages.filter((page) => page.status === "published");
    return limitRows(rows, options.limit);
  }

  const rows = await db.select().from(pages).orderBy(asc(pages.sortOrder));
  const filtered = options.all ? rows : rows.filter((page) => page.status === "published");
  return limitRows(filtered, options.limit);
}

export async function getPageBySlug(slug: string, includeDraft = false) {
  const db = getDb();
  if (!db) {
    const page = demoPages.find(
      (item) => item.slugMn === slug || item.slugEn === slug || item.key === slug,
    );
    if (!page || (!includeDraft && page.status !== "published")) {
      return null;
    }
    return page;
  }

  const rows = await db
    .select()
    .from(pages)
    .where(or(eq(pages.slugMn, slug), eq(pages.slugEn, slug), eq(pages.key, slug)))
    .limit(1);

  const page = rows[0] ?? null;
  if (!page || (!includeDraft && page.status !== "published")) {
    return null;
  }
  return page;
}

export async function getPeopleGroupsWithPeople(
  options: QueryOptions = {},
): Promise<PeopleGroup[]> {
  const db = getDb();
  if (!db) {
    const visiblePeople = options.all
      ? demoPeople
      : demoPeople.filter((person) => person.status === "published");
    return limitRows(attachPeopleToGroups(demoPeopleGroups, visiblePeople), options.limit);
  }

  const groupRows = await db.select().from(peopleGroups).orderBy(asc(peopleGroups.sortOrder));
  const peopleRows = await db.select().from(people).orderBy(asc(people.sortOrder));
  const careerRows = await db.select().from(careerItems).orderBy(asc(careerItems.sortOrder));

  const mappedPeople = peopleRows
    .filter((person) => options.all || person.status === "published")
    .map<Person>((person) => ({
      ...person,
      careerItems: careerRows.filter((career) => career.personId === person.id),
    }));

  return limitRows(attachPeopleToGroups(groupRows, mappedPeople), options.limit);
}

export async function getPersonBySlug(groupSlug: string, personSlug: string, includeDraft = false) {
  const groups = await getPeopleGroupsWithPeople({ all: includeDraft });
  const group = groups.find((item) => item.slug === groupSlug);
  const person = group?.people?.find((item) => item.slug === personSlug) ?? null;
  if (!person || (!includeDraft && person.status !== "published")) {
    return null;
  }
  return {
    ...person,
    group: group ?? null,
  };
}

export async function getProjects(options: QueryOptions = {}): Promise<Project[]> {
  const db = getDb();
  if (!db) {
    const rows = options.all
      ? demoProjects
      : demoProjects.filter((project) => project.status === "published");
    return limitRows(rows, options.limit);
  }

  const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
  const filtered = options.all
    ? rows
    : rows.filter((project) => project.status === "published");
  return limitRows(filtered, options.limit);
}

export async function getMediaAssets(): Promise<MediaAsset[]> {
  const db = getDb();
  if (!db) {
    return demoMedia;
  }

  return db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
}

export async function getFeedbackMessages(): Promise<FeedbackMessage[]> {
  const db = getDb();
  if (!db) {
    return demoFeedback;
  }

  return db.select().from(feedbackMessages).orderBy(desc(feedbackMessages.createdAt));
}

export async function getAdminUsers(): Promise<AdminUserPublic[]> {
  const db = getDb();
  if (!db) {
    return demoAdmins;
  }

  const rows = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
      createdAt: adminUsers.createdAt,
    })
    .from(adminUsers)
    .orderBy(asc(adminUsers.email));

  return rows;
}

export async function getHomePayload(): Promise<HomePayload> {
  const db = getDb();
  if (!db) {
    return demoHomePayload;
  }

  const [settings, sections, news, peopleGrouped, projectRows, pageRows] = await Promise.all([
    getSiteSettings(),
    getHomeSections(),
    getNewsPosts({ limit: 6 }),
    getPeopleGroupsWithPeople(),
    getProjects({ limit: 3 }),
    getPages(),
  ]);

  return {
    settings,
    sections,
    news,
    peopleGroups: peopleGrouped,
    projects: projectRows,
    pages: pageRows,
  };
}

export async function getAdminDashboard() {
  const [news, pagesData, peopleData, media, feedback] = await Promise.all([
    getNewsPosts({ all: true }),
    getPages({ all: true }),
    getPeopleGroupsWithPeople({ all: true }),
    getMediaAssets(),
    getFeedbackMessages(),
  ]);

  return {
    newsCount: news.length,
    pagesCount: pagesData.length,
    peopleCount: peopleData.reduce((total, group) => total + (group.people?.length ?? 0), 0),
    mediaCount: media.length,
    unreadFeedbackCount: feedback.filter((item) => item.status === "new").length,
  };
}

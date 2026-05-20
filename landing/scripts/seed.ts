import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import {
  demoHomeSections,
  demoMedia,
  demoNews,
  demoPages,
  demoPeople,
  demoPeopleGroups,
  demoProjects,
  demoSettings,
} from "../lib/cms/demo-data";
import { getDb } from "../lib/db";
import {
  adminUsers,
  careerItems,
  homeSections,
  mediaAssets,
  newsCategories,
  newsPosts,
  pages,
  people,
  peopleGroups,
  projects,
  siteSettings,
} from "../lib/db/schema";

function withoutId<T extends { id: string }>(value: T) {
  const { id, ...rest } = value;
  void id;
  return rest;
}

async function main() {
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL is required to seed the CMS.");
  }

  const email = process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@example.mn";
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "change-me-strong-password";

  if (password.length < 8) {
    throw new Error("ADMIN_BOOTSTRAP_PASSWORD must be at least 8 characters.");
  }

  await db
    .insert(adminUsers)
    .values({
      email,
      name: "Owner Admin",
      role: "owner",
      passwordHash: await bcrypt.hash(password, 12),
    })
    .onConflictDoNothing({ target: adminUsers.email });

  await db
    .insert(siteSettings)
    .values(demoSettings)
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: {
        ...demoSettings,
        updatedAt: new Date(),
      },
    });

  for (const section of demoHomeSections) {
    const values = withoutId(section);
    await db
      .insert(homeSections)
      .values(values)
      .onConflictDoUpdate({
        target: homeSections.key,
        set: {
          ...values,
          updatedAt: new Date(),
        },
      });
  }

  for (const page of demoPages) {
    const values = withoutId(page);
    await db
      .insert(pages)
      .values(values)
      .onConflictDoUpdate({
        target: pages.key,
        set: {
          ...values,
          updatedAt: new Date(),
        },
      });
  }

  const categoryMap = new Map<string, string>();
  for (const post of demoNews) {
    if (!post.category) continue;
    const rows = await db
      .insert(newsCategories)
      .values(withoutId(post.category))
      .onConflictDoUpdate({
        target: newsCategories.slug,
        set: withoutId(post.category),
      })
      .returning();
    categoryMap.set(post.category.slug, rows[0].id);
  }

  for (const post of demoNews) {
    const categoryId = post.category ? categoryMap.get(post.category.slug) : null;
    const values = {
      slugMn: post.slugMn,
      slugEn: post.slugEn,
      titleMn: post.titleMn,
      titleEn: post.titleEn,
      excerptMn: post.excerptMn,
      excerptEn: post.excerptEn,
      bodyMn: post.bodyMn,
      bodyEn: post.bodyEn,
      coverImageUrl: post.coverImageUrl,
      galleryUrls: post.galleryUrls,
      pdfUrl: post.pdfUrl,
      status: post.status,
      publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
      featured: post.featured,
      pinned: post.pinned,
      authorName: post.authorName,
      seoTitleMn: post.seoTitleMn,
      seoTitleEn: post.seoTitleEn,
      seoDescriptionMn: post.seoDescriptionMn,
      seoDescriptionEn: post.seoDescriptionEn,
      categoryId,
      updatedAt: new Date(),
    };
    await db
      .insert(newsPosts)
      .values(values)
      .onConflictDoUpdate({
        target: newsPosts.slugMn,
        set: values,
      });
  }

  const groupMap = new Map<string, string>();
  for (const group of demoPeopleGroups) {
    const rest = { ...group };
    delete rest.people;
    const rows = await db
      .insert(peopleGroups)
      .values(withoutId(rest))
      .onConflictDoUpdate({
        target: peopleGroups.slug,
        set: withoutId(rest),
      })
      .returning();
    groupMap.set(group.slug, rows[0].id);
  }

  const personMap = new Map<string, string>();
  for (const person of demoPeople) {
    const groupSlug = demoPeopleGroups.find((group) => group.id === person.groupId)?.slug;
    const values = {
      groupId: groupSlug ? groupMap.get(groupSlug) ?? null : null,
      slug: person.slug,
      fullNameMn: person.fullNameMn,
      fullNameEn: person.fullNameEn,
      roleMn: person.roleMn,
      roleEn: person.roleEn,
      professionMn: person.professionMn,
      professionEn: person.professionEn,
      bioMn: person.bioMn,
      bioEn: person.bioEn,
      imageUrl: person.imageUrl,
      sortOrder: person.sortOrder,
      featured: person.featured,
      status: person.status,
      updatedAt: new Date(),
    };
    const rows = await db
      .insert(people)
      .values(values)
      .onConflictDoUpdate({
        target: people.slug,
        set: values,
      })
      .returning();
    personMap.set(person.slug, rows[0].id);
  }

  for (const person of demoPeople) {
    const personId = personMap.get(person.slug);
    if (!personId) continue;
    await db.delete(careerItems).where(eq(careerItems.personId, personId));
    for (const item of person.careerItems ?? []) {
      await db.insert(careerItems).values({
        personId,
        sectorMn: item.sectorMn,
        sectorEn: item.sectorEn,
        organizationMn: item.organizationMn,
        organizationEn: item.organizationEn,
        positionMn: item.positionMn,
        positionEn: item.positionEn,
        startDate: item.startDate,
        endDate: item.endDate,
        sortOrder: item.sortOrder,
      });
    }
  }

  for (const project of demoProjects) {
    const values = withoutId(project);
    await db
      .insert(projects)
      .values(values)
      .onConflictDoUpdate({
        target: projects.slugMn,
        set: {
          ...values,
          updatedAt: new Date(),
        },
      });
  }

  for (const asset of demoMedia) {
    const values = {
      url: asset.url,
      pathname: asset.pathname,
      filename: asset.filename,
      contentType: asset.contentType,
      size: asset.size,
      altMn: asset.altMn,
      altEn: asset.altEn,
      createdAt: asset.createdAt ? new Date(asset.createdAt) : new Date(),
    };
    await db.insert(mediaAssets).values(values).onConflictDoNothing();
  }

  console.log(`Seed complete. Owner admin: ${email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

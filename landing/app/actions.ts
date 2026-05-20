"use server";

import { put } from "@vercel/blob";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clearAdminSession, ensureAdmin, setAdminSession } from "@/lib/auth/session";
import type { AdminRole, FeedbackStatus, PublishStatus } from "@/lib/cms/types";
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
import { sanitizeRichText } from "@/lib/utils/html";

export type ActionState = {
  ok: boolean;
  message: string;
};

const emailSchema = z.email();

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function optionalText(formData: FormData, key: string) {
  return text(formData, key);
}

function intValue(formData: FormData, key: string) {
  const value = Number.parseInt(text(formData, key), 10);
  return Number.isFinite(value) ? value : 0;
}

function boolValue(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function statusValue(formData: FormData, key = "status"): PublishStatus {
  const value = text(formData, key);
  if (value === "published" || value === "scheduled") {
    return value;
  }
  return "draft";
}

function roleValue(formData: FormData): AdminRole {
  return text(formData, "role") === "owner" ? "owner" : "editor";
}

function feedbackStatusValue(formData: FormData): FeedbackStatus {
  const value = text(formData, "status");
  if (value === "read" || value === "archived") {
    return value;
  }
  return "new";
}

function lines(formData: FormData, key: string) {
  return text(formData, key)
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function dateValue(formData: FormData, key: string, status?: PublishStatus) {
  const value = text(formData, key);
  if (value) {
    return new Date(value);
  }
  return status === "published" ? new Date() : null;
}

function dbOrThrow() {
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL is required for admin mutations.");
  }
  return db;
}

function revalidateCms() {
  [
    "/",
    "/news",
    "/structure",
    "/feedback",
    "/concept",
    "/history",
    "/symbol",
    "/constitution",
    "/program",
    "/reports",
    "/organizations",
    "/membership",
  ].forEach((path) => revalidatePath(path));
}

function redirectBack(path: string) {
  revalidateCms();
  redirect(path);
}

export async function loginAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const db = getDb();
  if (!db) {
    return {
      ok: false,
      message: "DATABASE_URL тохируулаагүй байна. Эхлээд Neon database холбоно уу.",
    };
  }

  const email = text(formData, "email").toLowerCase();
  const password = text(formData, "password");

  if (!emailSchema.safeParse(email).success || password.length < 8) {
    return { ok: false, message: "Имэйл эсвэл нууц үг буруу байна." };
  }

  const rows = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { ok: false, message: "Имэйл эсвэл нууц үг буруу байна." };
  }

  await setAdminSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function saveSiteSettings(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const values = {
    id: "main",
    siteNameMn: text(formData, "siteNameMn"),
    siteNameEn: text(formData, "siteNameEn"),
    descriptionMn: text(formData, "descriptionMn"),
    descriptionEn: text(formData, "descriptionEn"),
    logoLightUrl: optionalText(formData, "logoLightUrl"),
    logoDarkUrl: optionalText(formData, "logoDarkUrl"),
    primaryColor: text(formData, "primaryColor") || "#c91921",
    accentColor: text(formData, "accentColor") || "#f8d34f",
    phone: optionalText(formData, "phone"),
    email: optionalText(formData, "email"),
    addressMn: optionalText(formData, "addressMn"),
    addressEn: optionalText(formData, "addressEn"),
    facebookUrl: optionalText(formData, "facebookUrl"),
    xUrl: optionalText(formData, "xUrl"),
    membershipUrl: optionalText(formData, "membershipUrl") || "/membership",
    footerNoteMn: optionalText(formData, "footerNoteMn"),
    footerNoteEn: optionalText(formData, "footerNoteEn"),
    updatedAt: new Date(),
  };

  await db
    .insert(siteSettings)
    .values(values)
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: values,
    });

  redirectBack("/admin/site-settings");
}

export async function saveHomeSection(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const id = text(formData, "id");
  const values = {
    key: text(formData, "key"),
    eyebrowMn: optionalText(formData, "eyebrowMn"),
    eyebrowEn: optionalText(formData, "eyebrowEn"),
    titleMn: text(formData, "titleMn"),
    titleEn: text(formData, "titleEn"),
    bodyMn: sanitizeRichText(formData.get("bodyMn")),
    bodyEn: sanitizeRichText(formData.get("bodyEn")),
    imageUrl: optionalText(formData, "imageUrl"),
    videoUrl: optionalText(formData, "videoUrl"),
    ctaLabelMn: optionalText(formData, "ctaLabelMn"),
    ctaLabelEn: optionalText(formData, "ctaLabelEn"),
    ctaHref: optionalText(formData, "ctaHref"),
    sortOrder: intValue(formData, "sortOrder"),
    isVisible: boolValue(formData, "isVisible"),
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(homeSections).set(values).where(eq(homeSections.id, id));
  } else {
    await db.insert(homeSections).values(values);
  }
  redirectBack("/admin/home");
}

export async function deleteHomeSection(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.delete(homeSections).where(eq(homeSections.id, text(formData, "id")));
  redirectBack("/admin/home");
}

export async function savePageContent(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const id = text(formData, "id");
  const values = {
    key: text(formData, "key"),
    slugMn: text(formData, "slugMn"),
    slugEn: text(formData, "slugEn"),
    titleMn: text(formData, "titleMn"),
    titleEn: text(formData, "titleEn"),
    bodyMn: sanitizeRichText(formData.get("bodyMn")),
    bodyEn: sanitizeRichText(formData.get("bodyEn")),
    heroImageUrl: optionalText(formData, "heroImageUrl"),
    seoTitleMn: optionalText(formData, "seoTitleMn"),
    seoTitleEn: optionalText(formData, "seoTitleEn"),
    seoDescriptionMn: optionalText(formData, "seoDescriptionMn"),
    seoDescriptionEn: optionalText(formData, "seoDescriptionEn"),
    status: statusValue(formData),
    sortOrder: intValue(formData, "sortOrder"),
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(pages).set(values).where(eq(pages.id, id));
  } else {
    await db.insert(pages).values(values);
  }
  redirectBack("/admin/pages");
}

export async function deletePageContent(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.delete(pages).where(eq(pages.id, text(formData, "id")));
  redirectBack("/admin/pages");
}

export async function saveNewsCategory(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const id = text(formData, "id");
  const values = {
    slug: text(formData, "slug"),
    nameMn: text(formData, "nameMn"),
    nameEn: text(formData, "nameEn"),
    sortOrder: intValue(formData, "sortOrder"),
  };

  if (id) {
    await db.update(newsCategories).set(values).where(eq(newsCategories.id, id));
  } else {
    await db.insert(newsCategories).values(values);
  }
  redirectBack("/admin/news");
}

export async function saveNewsPost(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const id = text(formData, "id");
  const status = statusValue(formData);
  const categoryId = text(formData, "categoryId") || null;
  const values = {
    categoryId,
    slugMn: text(formData, "slugMn"),
    slugEn: text(formData, "slugEn"),
    titleMn: text(formData, "titleMn"),
    titleEn: text(formData, "titleEn"),
    excerptMn: text(formData, "excerptMn"),
    excerptEn: text(formData, "excerptEn"),
    bodyMn: sanitizeRichText(formData.get("bodyMn")),
    bodyEn: sanitizeRichText(formData.get("bodyEn")),
    coverImageUrl: optionalText(formData, "coverImageUrl"),
    galleryUrls: lines(formData, "galleryUrls"),
    pdfUrl: optionalText(formData, "pdfUrl"),
    status,
    publishedAt: dateValue(formData, "publishedAt", status),
    featured: boolValue(formData, "featured"),
    pinned: boolValue(formData, "pinned"),
    authorName: optionalText(formData, "authorName") || "Админ",
    seoTitleMn: optionalText(formData, "seoTitleMn"),
    seoTitleEn: optionalText(formData, "seoTitleEn"),
    seoDescriptionMn: optionalText(formData, "seoDescriptionMn"),
    seoDescriptionEn: optionalText(formData, "seoDescriptionEn"),
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(newsPosts).set(values).where(eq(newsPosts.id, id));
  } else {
    await db.insert(newsPosts).values(values);
  }
  redirectBack("/admin/news");
}

export async function deleteNewsPost(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.delete(newsPosts).where(eq(newsPosts.id, text(formData, "id")));
  redirectBack("/admin/news");
}

export async function savePeopleGroup(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const id = text(formData, "id");
  const values = {
    slug: text(formData, "slug"),
    nameMn: text(formData, "nameMn"),
    nameEn: text(formData, "nameEn"),
    descriptionMn: text(formData, "descriptionMn"),
    descriptionEn: text(formData, "descriptionEn"),
    sortOrder: intValue(formData, "sortOrder"),
  };

  if (id) {
    await db.update(peopleGroups).set(values).where(eq(peopleGroups.id, id));
  } else {
    await db.insert(peopleGroups).values(values);
  }
  redirectBack("/admin/people");
}

export async function savePerson(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const id = text(formData, "id");
  const values = {
    groupId: text(formData, "groupId") || null,
    slug: text(formData, "slug"),
    fullNameMn: text(formData, "fullNameMn"),
    fullNameEn: text(formData, "fullNameEn"),
    roleMn: text(formData, "roleMn"),
    roleEn: text(formData, "roleEn"),
    professionMn: text(formData, "professionMn"),
    professionEn: text(formData, "professionEn"),
    bioMn: sanitizeRichText(formData.get("bioMn")),
    bioEn: sanitizeRichText(formData.get("bioEn")),
    imageUrl: optionalText(formData, "imageUrl"),
    sortOrder: intValue(formData, "sortOrder"),
    featured: boolValue(formData, "featured"),
    status: statusValue(formData),
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(people).set(values).where(eq(people.id, id));
  } else {
    await db.insert(people).values(values);
  }
  redirectBack("/admin/people");
}

export async function deletePerson(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.delete(people).where(eq(people.id, text(formData, "id")));
  redirectBack("/admin/people");
}

export async function saveCareerItem(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.insert(careerItems).values({
    personId: text(formData, "personId"),
    sectorMn: text(formData, "sectorMn"),
    sectorEn: text(formData, "sectorEn"),
    organizationMn: text(formData, "organizationMn"),
    organizationEn: text(formData, "organizationEn"),
    positionMn: text(formData, "positionMn"),
    positionEn: text(formData, "positionEn"),
    startDate: text(formData, "startDate"),
    endDate: text(formData, "endDate"),
    sortOrder: intValue(formData, "sortOrder"),
  });
  redirectBack("/admin/people");
}

export async function deleteCareerItem(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.delete(careerItems).where(eq(careerItems.id, text(formData, "id")));
  redirectBack("/admin/people");
}

export async function saveProject(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const id = text(formData, "id");
  const values = {
    slugMn: text(formData, "slugMn"),
    slugEn: text(formData, "slugEn"),
    titleMn: text(formData, "titleMn"),
    titleEn: text(formData, "titleEn"),
    excerptMn: text(formData, "excerptMn"),
    excerptEn: text(formData, "excerptEn"),
    bodyMn: sanitizeRichText(formData.get("bodyMn")),
    bodyEn: sanitizeRichText(formData.get("bodyEn")),
    coverImageUrl: optionalText(formData, "coverImageUrl"),
    status: statusValue(formData),
    sortOrder: intValue(formData, "sortOrder"),
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(projects).set(values).where(eq(projects.id, id));
  } else {
    await db.insert(projects).values(values);
  }
  redirectBack("/admin/projects");
}

export async function deleteProject(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.delete(projects).where(eq(projects.id, text(formData, "id")));
  redirectBack("/admin/projects");
}

export async function uploadMediaAction(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  const externalUrl = text(formData, "externalUrl");
  const file = formData.get("file");
  let record = {
    url: externalUrl,
    pathname: externalUrl,
    filename: text(formData, "filename") || externalUrl.split("/").pop() || "external-asset",
    contentType: text(formData, "contentType") || "text/uri-list",
    size: 0,
    altMn: optionalText(formData, "altMn"),
    altEn: optionalText(formData, "altEn"),
  };

  if (!externalUrl && file instanceof File && file.size > 0) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      throw new Error("BLOB_READ_WRITE_TOKEN is required for file uploads.");
    }
    const blob = await put(`cms/${Date.now()}-${file.name}`, file, {
      access: "public",
      addRandomSuffix: true,
    });
    record = {
      url: blob.url,
      pathname: blob.pathname,
      filename: file.name,
      contentType: file.type || "application/octet-stream",
      size: file.size,
      altMn: optionalText(formData, "altMn"),
      altEn: optionalText(formData, "altEn"),
    };
  }

  if (!record.url) {
    throw new Error("Choose a file or provide an external URL.");
  }

  await db.insert(mediaAssets).values(record);
  redirectBack("/admin/media");
}

export async function updateFeedbackStatus(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db
    .update(feedbackMessages)
    .set({ status: feedbackStatusValue(formData) })
    .where(eq(feedbackMessages.id, text(formData, "id")));
  redirectBack("/admin/feedback");
}

export async function deleteFeedback(formData: FormData) {
  await ensureAdmin();
  const db = dbOrThrow();
  await db.delete(feedbackMessages).where(eq(feedbackMessages.id, text(formData, "id")));
  redirectBack("/admin/feedback");
}

export async function submitFeedback(formData: FormData) {
  const db = getDb();
  if (db) {
    await db.insert(feedbackMessages).values({
      name: text(formData, "name"),
      email: optionalText(formData, "email"),
      phone: optionalText(formData, "phone"),
      subject: optionalText(formData, "subject"),
      message: text(formData, "message"),
    });
  }
  revalidatePath("/admin/feedback");
  redirect("/feedback?sent=1");
}

export async function createAdminUser(formData: FormData) {
  await ensureAdmin(["owner"]);
  const db = dbOrThrow();
  const email = text(formData, "email").toLowerCase();
  const password = text(formData, "password");
  if (!emailSchema.safeParse(email).success || password.length < 8) {
    throw new Error("Valid email and at least 8 characters password are required.");
  }

  await db.insert(adminUsers).values({
    email,
    name: text(formData, "name"),
    role: roleValue(formData),
    passwordHash: await bcrypt.hash(password, 12),
  });
  redirectBack("/admin/users");
}

export async function deleteAdminUser(formData: FormData) {
  const session = await ensureAdmin(["owner"]);
  const db = dbOrThrow();
  const id = text(formData, "id");
  if (id === session.id) {
    throw new Error("You cannot delete your own admin user.");
  }
  await db.delete(adminUsers).where(eq(adminUsers.id, id));
  redirectBack("/admin/users");
}

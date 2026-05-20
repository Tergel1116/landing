import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const publishStatusEnum = pgEnum("publish_status", [
  "draft",
  "published",
  "scheduled",
]);

export const adminRoleEnum = pgEnum("admin_role", ["owner", "editor"]);

export const feedbackStatusEnum = pgEnum("feedback_status", [
  "new",
  "read",
  "archived",
]);

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey().default("main"),
  siteNameMn: text("site_name_mn").notNull(),
  siteNameEn: text("site_name_en").notNull(),
  descriptionMn: text("description_mn").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  logoLightUrl: text("logo_light_url").notNull().default(""),
  logoDarkUrl: text("logo_dark_url").notNull().default(""),
  primaryColor: varchar("primary_color", { length: 24 }).notNull().default("#d71920"),
  accentColor: varchar("accent_color", { length: 24 }).notNull().default("#f5c542"),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  addressMn: text("address_mn").notNull().default(""),
  addressEn: text("address_en").notNull().default(""),
  facebookUrl: text("facebook_url").notNull().default(""),
  xUrl: text("x_url").notNull().default(""),
  membershipUrl: text("membership_url").notNull().default("/membership"),
  footerNoteMn: text("footer_note_mn").notNull().default(""),
  footerNoteEn: text("footer_note_en").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull(),
  pathname: text("pathname").notNull().default(""),
  filename: text("filename").notNull(),
  contentType: text("content_type").notNull().default("application/octet-stream"),
  size: integer("size").notNull().default(0),
  altMn: text("alt_mn").notNull().default(""),
  altEn: text("alt_en").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const pages = pgTable("pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  slugMn: text("slug_mn").notNull().unique(),
  slugEn: text("slug_en").notNull().unique(),
  titleMn: text("title_mn").notNull(),
  titleEn: text("title_en").notNull(),
  bodyMn: text("body_mn").notNull().default(""),
  bodyEn: text("body_en").notNull().default(""),
  heroImageUrl: text("hero_image_url").notNull().default(""),
  seoTitleMn: text("seo_title_mn").notNull().default(""),
  seoTitleEn: text("seo_title_en").notNull().default(""),
  seoDescriptionMn: text("seo_description_mn").notNull().default(""),
  seoDescriptionEn: text("seo_description_en").notNull().default(""),
  status: publishStatusEnum("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const homeSections = pgTable("home_sections", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  eyebrowMn: text("eyebrow_mn").notNull().default(""),
  eyebrowEn: text("eyebrow_en").notNull().default(""),
  titleMn: text("title_mn").notNull(),
  titleEn: text("title_en").notNull(),
  bodyMn: text("body_mn").notNull().default(""),
  bodyEn: text("body_en").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  videoUrl: text("video_url").notNull().default(""),
  ctaLabelMn: text("cta_label_mn").notNull().default(""),
  ctaLabelEn: text("cta_label_en").notNull().default(""),
  ctaHref: text("cta_href").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const newsCategories = pgTable("news_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameMn: text("name_mn").notNull(),
  nameEn: text("name_en").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const newsPosts = pgTable("news_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id").references(() => newsCategories.id, {
    onDelete: "set null",
  }),
  slugMn: text("slug_mn").notNull().unique(),
  slugEn: text("slug_en").notNull().unique(),
  titleMn: text("title_mn").notNull(),
  titleEn: text("title_en").notNull(),
  excerptMn: text("excerpt_mn").notNull().default(""),
  excerptEn: text("excerpt_en").notNull().default(""),
  bodyMn: text("body_mn").notNull().default(""),
  bodyEn: text("body_en").notNull().default(""),
  coverImageUrl: text("cover_image_url").notNull().default(""),
  galleryUrls: jsonb("gallery_urls").$type<string[]>().notNull().default([]),
  pdfUrl: text("pdf_url").notNull().default(""),
  status: publishStatusEnum("status").notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  featured: boolean("featured").notNull().default(false),
  pinned: boolean("pinned").notNull().default(false),
  authorName: text("author_name").notNull().default("Админ"),
  seoTitleMn: text("seo_title_mn").notNull().default(""),
  seoTitleEn: text("seo_title_en").notNull().default(""),
  seoDescriptionMn: text("seo_description_mn").notNull().default(""),
  seoDescriptionEn: text("seo_description_en").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const peopleGroups = pgTable("people_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  nameMn: text("name_mn").notNull(),
  nameEn: text("name_en").notNull(),
  descriptionMn: text("description_mn").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const people = pgTable("people", {
  id: uuid("id").primaryKey().defaultRandom(),
  groupId: uuid("group_id").references(() => peopleGroups.id, {
    onDelete: "set null",
  }),
  slug: text("slug").notNull().unique(),
  fullNameMn: text("full_name_mn").notNull(),
  fullNameEn: text("full_name_en").notNull(),
  roleMn: text("role_mn").notNull().default(""),
  roleEn: text("role_en").notNull().default(""),
  professionMn: text("profession_mn").notNull().default(""),
  professionEn: text("profession_en").notNull().default(""),
  bioMn: text("bio_mn").notNull().default(""),
  bioEn: text("bio_en").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  status: publishStatusEnum("status").notNull().default("draft"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const careerItems = pgTable("career_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  personId: uuid("person_id")
    .notNull()
    .references(() => people.id, { onDelete: "cascade" }),
  sectorMn: text("sector_mn").notNull().default(""),
  sectorEn: text("sector_en").notNull().default(""),
  organizationMn: text("organization_mn").notNull().default(""),
  organizationEn: text("organization_en").notNull().default(""),
  positionMn: text("position_mn").notNull().default(""),
  positionEn: text("position_en").notNull().default(""),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  slugMn: text("slug_mn").notNull().unique(),
  slugEn: text("slug_en").notNull().unique(),
  titleMn: text("title_mn").notNull(),
  titleEn: text("title_en").notNull(),
  excerptMn: text("excerpt_mn").notNull().default(""),
  excerptEn: text("excerpt_en").notNull().default(""),
  bodyMn: text("body_mn").notNull().default(""),
  bodyEn: text("body_en").notNull().default(""),
  coverImageUrl: text("cover_image_url").notNull().default(""),
  status: publishStatusEnum("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const feedbackMessages = pgTable("feedback_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  subject: text("subject").notNull().default(""),
  message: text("message").notNull(),
  status: feedbackStatusEnum("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: adminRoleEnum("role").notNull().default("editor"),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

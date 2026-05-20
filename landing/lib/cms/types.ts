export type Locale = "mn" | "en";

export type PublishStatus = "draft" | "published" | "scheduled";

export type AdminRole = "owner" | "editor";

export type FeedbackStatus = "new" | "read" | "archived";

export type SiteSettings = {
  id: string;
  siteNameMn: string;
  siteNameEn: string;
  descriptionMn: string;
  descriptionEn: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  primaryColor: string;
  accentColor: string;
  phone: string;
  email: string;
  addressMn: string;
  addressEn: string;
  facebookUrl: string;
  xUrl: string;
  membershipUrl: string;
  footerNoteMn: string;
  footerNoteEn: string;
};

export type MediaAsset = {
  id: string;
  url: string;
  pathname: string;
  filename: string;
  contentType: string;
  size: number;
  altMn: string;
  altEn: string;
  createdAt?: Date | string;
};

export type PageContent = {
  id: string;
  key: string;
  slugMn: string;
  slugEn: string;
  titleMn: string;
  titleEn: string;
  bodyMn: string;
  bodyEn: string;
  heroImageUrl: string;
  seoTitleMn: string;
  seoTitleEn: string;
  seoDescriptionMn: string;
  seoDescriptionEn: string;
  status: PublishStatus;
  sortOrder: number;
};

export type HomeSection = {
  id: string;
  key: string;
  eyebrowMn: string;
  eyebrowEn: string;
  titleMn: string;
  titleEn: string;
  bodyMn: string;
  bodyEn: string;
  imageUrl: string;
  videoUrl: string;
  ctaLabelMn: string;
  ctaLabelEn: string;
  ctaHref: string;
  sortOrder: number;
  isVisible: boolean;
  meta: Record<string, unknown>;
};

export type NewsCategory = {
  id: string;
  slug: string;
  nameMn: string;
  nameEn: string;
  sortOrder: number;
};

export type NewsPost = {
  id: string;
  categoryId: string | null;
  category?: NewsCategory | null;
  slugMn: string;
  slugEn: string;
  titleMn: string;
  titleEn: string;
  excerptMn: string;
  excerptEn: string;
  bodyMn: string;
  bodyEn: string;
  coverImageUrl: string;
  galleryUrls: string[];
  pdfUrl: string;
  status: PublishStatus;
  publishedAt: Date | string | null;
  featured: boolean;
  pinned: boolean;
  authorName: string;
  seoTitleMn: string;
  seoTitleEn: string;
  seoDescriptionMn: string;
  seoDescriptionEn: string;
};

export type PeopleGroup = {
  id: string;
  slug: string;
  nameMn: string;
  nameEn: string;
  descriptionMn: string;
  descriptionEn: string;
  sortOrder: number;
  people?: Person[];
};

export type CareerItem = {
  id: string;
  personId: string;
  sectorMn: string;
  sectorEn: string;
  organizationMn: string;
  organizationEn: string;
  positionMn: string;
  positionEn: string;
  startDate: string;
  endDate: string;
  sortOrder: number;
};

export type Person = {
  id: string;
  groupId: string | null;
  group?: PeopleGroup | null;
  slug: string;
  fullNameMn: string;
  fullNameEn: string;
  roleMn: string;
  roleEn: string;
  professionMn: string;
  professionEn: string;
  bioMn: string;
  bioEn: string;
  imageUrl: string;
  sortOrder: number;
  featured: boolean;
  status: PublishStatus;
  careerItems?: CareerItem[];
};

export type Project = {
  id: string;
  slugMn: string;
  slugEn: string;
  titleMn: string;
  titleEn: string;
  excerptMn: string;
  excerptEn: string;
  bodyMn: string;
  bodyEn: string;
  coverImageUrl: string;
  status: PublishStatus;
  sortOrder: number;
};

export type FeedbackMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: FeedbackStatus;
  createdAt?: Date | string;
};

export type AdminUserPublic = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  createdAt?: Date | string;
};

export type HomePayload = {
  settings: SiteSettings;
  sections: HomeSection[];
  news: NewsPost[];
  peopleGroups: PeopleGroup[];
  projects: Project[];
  pages: PageContent[];
};

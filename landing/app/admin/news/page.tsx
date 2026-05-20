import { deleteNewsPost, saveNewsCategory, saveNewsPost } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, StatusSelect, SubmitRow, TextArea } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getNewsCategories, getNewsPosts } from "@/lib/cms/queries";
import type { NewsCategory, NewsPost } from "@/lib/cms/types";

function CategoryForm({ category }: { category?: NewsCategory }) {
  return (
    <form className="admin-form-grid compact-grid" action={saveNewsCategory}>
      <input type="hidden" name="id" value={category?.id ?? ""} />
      <Field label="Slug" name="slug" defaultValue={category?.slug ?? ""} required />
      <Field label="Name MN" name="nameMn" defaultValue={category?.nameMn ?? ""} required />
      <Field label="Name EN" name="nameEn" defaultValue={category?.nameEn ?? ""} required />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={category?.sortOrder ?? 0} />
      <SubmitRow submitLabel={category ? "Update category" : "Create category"} />
    </form>
  );
}

function PostForm({ post, categories }: { post?: NewsPost; categories: NewsCategory[] }) {
  return (
    <form className="admin-form-grid" action={saveNewsPost}>
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <label className="field">
        <span>Category</span>
        <select name="categoryId" defaultValue={post?.categoryId ?? ""}>
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.nameMn}
            </option>
          ))}
        </select>
      </label>
      <StatusSelect defaultValue={post?.status ?? "draft"} />
      <Field label="Published at" name="publishedAt" type="datetime-local" defaultValue="" />
      <Field label="Slug MN" name="slugMn" defaultValue={post?.slugMn ?? ""} required />
      <Field label="Slug EN" name="slugEn" defaultValue={post?.slugEn ?? ""} required />
      <Field label="Title MN" name="titleMn" defaultValue={post?.titleMn ?? ""} required />
      <Field label="Title EN" name="titleEn" defaultValue={post?.titleEn ?? ""} required />
      <TextArea label="Excerpt MN" name="excerptMn" defaultValue={post?.excerptMn ?? ""} />
      <TextArea label="Excerpt EN" name="excerptEn" defaultValue={post?.excerptEn ?? ""} />
      <TextArea label="Body MN (HTML allowed)" name="bodyMn" defaultValue={post?.bodyMn ?? ""} rows={8} />
      <TextArea label="Body EN (HTML allowed)" name="bodyEn" defaultValue={post?.bodyEn ?? ""} rows={8} />
      <Field label="Cover image URL" name="coverImageUrl" defaultValue={post?.coverImageUrl ?? ""} />
      <TextArea
        label="Gallery URLs (one per line)"
        name="galleryUrls"
        defaultValue={(post?.galleryUrls ?? []).join("\n")}
      />
      <Field label="PDF URL" name="pdfUrl" defaultValue={post?.pdfUrl ?? ""} />
      <Field label="Author" name="authorName" defaultValue={post?.authorName ?? "Админ"} />
      <label className="checkbox-field">
        <input name="featured" type="checkbox" defaultChecked={post?.featured ?? false} />
        Featured
      </label>
      <label className="checkbox-field">
        <input name="pinned" type="checkbox" defaultChecked={post?.pinned ?? false} />
        Pinned
      </label>
      <Field label="SEO title MN" name="seoTitleMn" defaultValue={post?.seoTitleMn ?? ""} />
      <Field label="SEO title EN" name="seoTitleEn" defaultValue={post?.seoTitleEn ?? ""} />
      <TextArea
        label="SEO description MN"
        name="seoDescriptionMn"
        defaultValue={post?.seoDescriptionMn ?? ""}
      />
      <TextArea
        label="SEO description EN"
        name="seoDescriptionEn"
        defaultValue={post?.seoDescriptionEn ?? ""}
      />
      <SubmitRow submitLabel={post ? "Update post" : "Create post"} />
    </form>
  );
}

export default async function NewsAdminPage() {
  const session = await requireAdminPage();
  const [categories, posts] = await Promise.all([getNewsCategories(), getNewsPosts({ all: true })]);

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>News</span>
        <h1>Categories and posts</h1>
      </section>
      <div className="two-column-admin">
        <FormCard title="Create category">
          <CategoryForm />
        </FormCard>
        <FormCard title="Existing categories">
          {categories.map((category) => (
            <CategoryForm key={category.id} category={category} />
          ))}
        </FormCard>
      </div>
      <FormCard title="Create post">
        <PostForm categories={categories} />
      </FormCard>
      <div className="admin-list">
        {posts.map((post) => (
          <FormCard key={post.id} title={post.titleMn}>
            <PostForm post={post} categories={categories} />
            <form action={deleteNewsPost}>
              <input type="hidden" name="id" value={post.id} />
              <button className="danger-button" type="submit">
                Delete post
              </button>
            </form>
          </FormCard>
        ))}
      </div>
    </AdminShell>
  );
}

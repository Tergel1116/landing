import { deletePageContent, savePageContent } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, StatusSelect, SubmitRow, TextArea } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getPages } from "@/lib/cms/queries";
import type { PageContent } from "@/lib/cms/types";

function PageForm({ page }: { page?: PageContent }) {
  return (
    <form className="admin-form-grid" action={savePageContent}>
      <input type="hidden" name="id" value={page?.id ?? ""} />
      <Field label="Key" name="key" defaultValue={page?.key ?? ""} required />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={page?.sortOrder ?? 0} />
      <Field label="Slug MN" name="slugMn" defaultValue={page?.slugMn ?? ""} required />
      <Field label="Slug EN" name="slugEn" defaultValue={page?.slugEn ?? ""} required />
      <Field label="Title MN" name="titleMn" defaultValue={page?.titleMn ?? ""} required />
      <Field label="Title EN" name="titleEn" defaultValue={page?.titleEn ?? ""} required />
      <Field label="Hero image URL" name="heroImageUrl" defaultValue={page?.heroImageUrl ?? ""} />
      <StatusSelect defaultValue={page?.status ?? "draft"} />
      <TextArea label="Body MN (HTML allowed)" name="bodyMn" defaultValue={page?.bodyMn ?? ""} rows={8} />
      <TextArea label="Body EN (HTML allowed)" name="bodyEn" defaultValue={page?.bodyEn ?? ""} rows={8} />
      <Field label="SEO title MN" name="seoTitleMn" defaultValue={page?.seoTitleMn ?? ""} />
      <Field label="SEO title EN" name="seoTitleEn" defaultValue={page?.seoTitleEn ?? ""} />
      <TextArea
        label="SEO description MN"
        name="seoDescriptionMn"
        defaultValue={page?.seoDescriptionMn ?? ""}
      />
      <TextArea
        label="SEO description EN"
        name="seoDescriptionEn"
        defaultValue={page?.seoDescriptionEn ?? ""}
      />
      <SubmitRow />
    </form>
  );
}

export default async function PagesAdminPage() {
  const session = await requireAdminPage();
  const pages = await getPages({ all: true });

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Static pages</span>
        <h1>Party information pages</h1>
      </section>
      <FormCard title="Create page">
        <PageForm />
      </FormCard>
      <div className="admin-list">
        {pages.map((page) => (
          <FormCard key={page.id} title={page.titleMn}>
            <PageForm page={page} />
            <form action={deletePageContent}>
              <input type="hidden" name="id" value={page.id} />
              <button className="danger-button" type="submit">
                Delete page
              </button>
            </form>
          </FormCard>
        ))}
      </div>
    </AdminShell>
  );
}

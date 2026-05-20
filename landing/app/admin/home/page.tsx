import { deleteHomeSection, saveHomeSection } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, SubmitRow, TextArea } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getHomeSections } from "@/lib/cms/queries";
import type { HomeSection } from "@/lib/cms/types";

function SectionForm({ section }: { section?: HomeSection }) {
  return (
    <form className="admin-form-grid" action={saveHomeSection}>
      <input type="hidden" name="id" value={section?.id ?? ""} />
      <Field label="Key" name="key" defaultValue={section?.key ?? ""} required />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={section?.sortOrder ?? 0} />
      <Field label="Eyebrow MN" name="eyebrowMn" defaultValue={section?.eyebrowMn ?? ""} />
      <Field label="Eyebrow EN" name="eyebrowEn" defaultValue={section?.eyebrowEn ?? ""} />
      <Field label="Title MN" name="titleMn" defaultValue={section?.titleMn ?? ""} required />
      <Field label="Title EN" name="titleEn" defaultValue={section?.titleEn ?? ""} required />
      <TextArea label="Body MN" name="bodyMn" defaultValue={section?.bodyMn ?? ""} />
      <TextArea label="Body EN" name="bodyEn" defaultValue={section?.bodyEn ?? ""} />
      <Field label="Image URL" name="imageUrl" defaultValue={section?.imageUrl ?? ""} />
      <Field label="Video URL" name="videoUrl" defaultValue={section?.videoUrl ?? ""} />
      <Field label="CTA label MN" name="ctaLabelMn" defaultValue={section?.ctaLabelMn ?? ""} />
      <Field label="CTA label EN" name="ctaLabelEn" defaultValue={section?.ctaLabelEn ?? ""} />
      <Field label="CTA href" name="ctaHref" defaultValue={section?.ctaHref ?? ""} />
      <label className="checkbox-field">
        <input name="isVisible" type="checkbox" defaultChecked={section?.isVisible ?? true} />
        Visible on homepage
      </label>
      <SubmitRow />
    </form>
  );
}

export default async function HomeAdminPage() {
  const session = await requireAdminPage();
  const sections = await getHomeSections({ all: true });

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Homepage</span>
        <h1>Landing page sections</h1>
      </section>
      <FormCard title="Create section">
        <SectionForm />
      </FormCard>
      <div className="admin-list">
        {sections.map((section) => (
          <FormCard key={section.id} title={`${section.sortOrder}. ${section.key}`}>
            <SectionForm section={section} />
            <form action={deleteHomeSection}>
              <input type="hidden" name="id" value={section.id} />
              <button className="danger-button" type="submit">
                Delete section
              </button>
            </form>
          </FormCard>
        ))}
      </div>
    </AdminShell>
  );
}

import { uploadMediaAction } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, SubmitRow } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getMediaAssets } from "@/lib/cms/queries";

export default async function MediaAdminPage() {
  const session = await requireAdminPage();
  const media = await getMediaAssets();

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Assets</span>
        <h1>Media library</h1>
        <p>Upload to Vercel Blob or register an approved external URL.</p>
      </section>
      <FormCard title="Upload or register asset">
        <form className="admin-form-grid" action={uploadMediaAction}>
          <label className="field full-field">
            <span>File</span>
            <input name="file" type="file" accept="image/*,video/*,application/pdf" />
          </label>
          <Field label="External URL" name="externalUrl" />
          <Field label="Filename override" name="filename" />
          <Field label="Content type override" name="contentType" />
          <Field label="Alt MN" name="altMn" />
          <Field label="Alt EN" name="altEn" />
          <SubmitRow submitLabel="Save media" />
        </form>
      </FormCard>
      <section className="media-library">
        {media.map((asset) => (
          <article key={asset.id}>
            <strong>{asset.filename}</strong>
            <a href={asset.url} target="_blank" rel="noreferrer">
              {asset.url}
            </a>
            <span>{asset.contentType}</span>
          </article>
        ))}
      </section>
    </AdminShell>
  );
}

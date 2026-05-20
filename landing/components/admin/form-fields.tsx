import type { PublishStatus } from "@/lib/cms/types";

export function Field({
  label,
  name,
  defaultValue = "",
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} type={type} defaultValue={defaultValue ?? ""} required={required} />
    </label>
  );
}

export function TextArea({
  label,
  name,
  defaultValue = "",
  rows = 4,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  rows?: number;
}) {
  return (
    <label className="field full-field">
      <span>{label}</span>
      <textarea name={name} rows={rows} defaultValue={defaultValue ?? ""} />
    </label>
  );
}

export function StatusSelect({ defaultValue = "draft" }: { defaultValue?: PublishStatus }) {
  return (
    <label className="field">
      <span>Status</span>
      <select name="status" defaultValue={defaultValue}>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="scheduled">Scheduled</option>
      </select>
    </label>
  );
}

export function FormCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="form-card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function SubmitRow({ submitLabel = "Save" }: { submitLabel?: string }) {
  return (
    <div className="form-actions">
      <button className="primary-button" type="submit">
        {submitLabel}
      </button>
    </div>
  );
}

import { deleteProject, saveProject } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, StatusSelect, SubmitRow, TextArea } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getProjects } from "@/lib/cms/queries";
import type { Project } from "@/lib/cms/types";

function ProjectForm({ project }: { project?: Project }) {
  return (
    <form className="admin-form-grid" action={saveProject}>
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <StatusSelect defaultValue={project?.status ?? "draft"} />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={project?.sortOrder ?? 0} />
      <Field label="Slug MN" name="slugMn" defaultValue={project?.slugMn ?? ""} required />
      <Field label="Slug EN" name="slugEn" defaultValue={project?.slugEn ?? ""} required />
      <Field label="Title MN" name="titleMn" defaultValue={project?.titleMn ?? ""} required />
      <Field label="Title EN" name="titleEn" defaultValue={project?.titleEn ?? ""} required />
      <TextArea label="Excerpt MN" name="excerptMn" defaultValue={project?.excerptMn ?? ""} />
      <TextArea label="Excerpt EN" name="excerptEn" defaultValue={project?.excerptEn ?? ""} />
      <TextArea label="Body MN" name="bodyMn" defaultValue={project?.bodyMn ?? ""} rows={8} />
      <TextArea label="Body EN" name="bodyEn" defaultValue={project?.bodyEn ?? ""} rows={8} />
      <Field label="Cover image URL" name="coverImageUrl" defaultValue={project?.coverImageUrl ?? ""} />
      <SubmitRow submitLabel={project ? "Update project" : "Create project"} />
    </form>
  );
}

export default async function ProjectsAdminPage() {
  const session = await requireAdminPage();
  const projects = await getProjects({ all: true });

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Programs</span>
        <h1>Projects and programs</h1>
      </section>
      <FormCard title="Create project">
        <ProjectForm />
      </FormCard>
      <div className="admin-list">
        {projects.map((project) => (
          <FormCard key={project.id} title={project.titleMn}>
            <ProjectForm project={project} />
            <form action={deleteProject}>
              <input type="hidden" name="id" value={project.id} />
              <button className="danger-button" type="submit">
                Delete project
              </button>
            </form>
          </FormCard>
        ))}
      </div>
    </AdminShell>
  );
}

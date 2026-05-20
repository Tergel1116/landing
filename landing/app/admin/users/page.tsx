import { createAdminUser, deleteAdminUser } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, SubmitRow } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getAdminUsers } from "@/lib/cms/queries";

export default async function UsersAdminPage() {
  const session = await requireAdminPage();
  const users = await getAdminUsers();

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Access</span>
        <h1>Admin users</h1>
      </section>
      {session.role === "owner" ? (
        <FormCard title="Create admin user">
          <form className="admin-form-grid" action={createAdminUser}>
            <Field label="Name" name="name" required />
            <Field label="Email" name="email" type="email" required />
            <Field label="Password" name="password" type="password" required />
            <label className="field">
              <span>Role</span>
              <select name="role" defaultValue="editor">
                <option value="editor">Editor</option>
                <option value="owner">Owner</option>
              </select>
            </label>
            <SubmitRow submitLabel="Create user" />
          </form>
        </FormCard>
      ) : null}
      <div className="user-list">
        {users.map((user) => (
          <article key={user.id} className="message-card">
            <header>
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
              <span className="role-pill">{user.role}</span>
            </header>
            {session.role === "owner" && user.id !== session.id ? (
              <form action={deleteAdminUser}>
                <input type="hidden" name="id" value={user.id} />
                <button className="danger-button" type="submit">
                  Delete user
                </button>
              </form>
            ) : null}
          </article>
        ))}
      </div>
    </AdminShell>
  );
}

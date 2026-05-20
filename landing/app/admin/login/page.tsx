import { redirect } from "next/navigation";
import { LoginForm } from "./login-form";
import { getAdminSession } from "@/lib/auth/session";
import { hasDatabase } from "@/lib/db";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <main className="login-page">
      <section>
        <span>NAM CMS</span>
        <h1>Admin login</h1>
        <p>Use the seeded owner account after running migrations and the seed script.</p>
        {!hasDatabase() ? (
          <div className="setup-notice compact">
            `DATABASE_URL` is missing. Public pages will render demo content, but admin login needs
            Neon Postgres.
          </div>
        ) : null}
        <LoginForm />
      </section>
    </main>
  );
}

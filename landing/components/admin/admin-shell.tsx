import Link from "next/link";
import { logoutAction } from "@/app/actions";
import type { AdminSession } from "@/lib/auth/session";

const navItems = [
  ["/admin", "Dashboard"],
  ["/admin/home", "Home"],
  ["/admin/news", "News"],
  ["/admin/people", "People"],
  ["/admin/pages", "Pages"],
  ["/admin/projects", "Projects"],
  ["/admin/media", "Media"],
  ["/admin/feedback", "Feedback"],
  ["/admin/site-settings", "Settings"],
  ["/admin/users", "Users"],
];

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: React.ReactNode;
}) {
  return (
    <div className="admin-root">
      <aside className="admin-sidebar">
        <Link className="admin-logo" href="/admin">
          NAM CMS
        </Link>
        <nav>
          {navItems.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction}>
          <button className="secondary-button" type="submit">
            Logout
          </button>
        </form>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>Signed in</span>
            <strong>{session.name}</strong>
          </div>
          <span className="role-pill">{session.role}</span>
        </header>
        {children}
      </main>
    </div>
  );
}

export function SetupNotice() {
  return (
    <div className="setup-notice">
      <strong>Database is not connected.</strong>
      <p>
        Public pages are rendering seeded demo content. Configure `DATABASE_URL`, run migrations,
        and seed the first admin before using CMS mutations.
      </p>
    </div>
  );
}

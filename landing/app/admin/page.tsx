import Link from "next/link";
import { AdminShell, SetupNotice } from "@/components/admin/admin-shell";
import { getAdminDashboard } from "@/lib/cms/queries";
import { hasDatabase } from "@/lib/db";
import { requireAdminPage } from "@/lib/auth/guards";

const cards = [
  ["newsCount", "News", "/admin/news"],
  ["pagesCount", "Pages", "/admin/pages"],
  ["peopleCount", "People", "/admin/people"],
  ["mediaCount", "Media", "/admin/media"],
  ["unreadFeedbackCount", "New feedback", "/admin/feedback"],
] as const;

export default async function AdminDashboardPage() {
  const session = await requireAdminPage();
  const dashboard = await getAdminDashboard();

  return (
    <AdminShell session={session}>
      {!hasDatabase() ? <SetupNotice /> : null}
      <section className="admin-heading">
        <span>Overview</span>
        <h1>Content dashboard</h1>
        <p>Manage the public website without code changes.</p>
      </section>
      <div className="dashboard-grid">
        {cards.map(([key, label, href]) => (
          <Link className="metric-card" href={href} key={key}>
            <span>{label}</span>
            <strong>{dashboard[key]}</strong>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}

import { deleteFeedback, updateFeedbackStatus } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/auth/guards";
import { getFeedbackMessages } from "@/lib/cms/queries";

export default async function FeedbackAdminPage() {
  const session = await requireAdminPage();
  const messages = await getFeedbackMessages();

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Inbox</span>
        <h1>Feedback messages</h1>
      </section>
      <div className="message-list">
        {messages.map((message) => (
          <article key={message.id} className="message-card">
            <header>
              <div>
                <strong>{message.subject || "No subject"}</strong>
                <span>
                  {message.name} | {message.email} | {message.phone}
                </span>
              </div>
              <span className="role-pill">{message.status}</span>
            </header>
            <p>{message.message}</p>
            <form className="inline-form" action={updateFeedbackStatus}>
              <input type="hidden" name="id" value={message.id} />
              <select name="status" defaultValue={message.status}>
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="archived">Archived</option>
              </select>
              <button className="secondary-button" type="submit">
                Update status
              </button>
            </form>
            <form action={deleteFeedback}>
              <input type="hidden" name="id" value={message.id} />
              <button className="danger-button" type="submit">
                Delete
              </button>
            </form>
          </article>
        ))}
        {!messages.length ? <p className="empty-state">No messages yet.</p> : null}
      </div>
    </AdminShell>
  );
}

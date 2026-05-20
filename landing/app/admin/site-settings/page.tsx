import { saveSiteSettings } from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, SubmitRow, TextArea } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getSiteSettings } from "@/lib/cms/queries";

export default async function SiteSettingsAdminPage() {
  const session = await requireAdminPage();
  const settings = await getSiteSettings();

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Global</span>
        <h1>Site settings</h1>
      </section>
      <FormCard title="Brand, contact, footer">
        <form className="admin-form-grid" action={saveSiteSettings}>
          <Field label="Site name MN" name="siteNameMn" defaultValue={settings.siteNameMn} required />
          <Field label="Site name EN" name="siteNameEn" defaultValue={settings.siteNameEn} required />
          <TextArea label="Description MN" name="descriptionMn" defaultValue={settings.descriptionMn} />
          <TextArea label="Description EN" name="descriptionEn" defaultValue={settings.descriptionEn} />
          <Field label="Light logo URL" name="logoLightUrl" defaultValue={settings.logoLightUrl} />
          <Field label="Dark logo URL" name="logoDarkUrl" defaultValue={settings.logoDarkUrl} />
          <Field label="Primary color" name="primaryColor" defaultValue={settings.primaryColor} />
          <Field label="Accent color" name="accentColor" defaultValue={settings.accentColor} />
          <Field label="Phone" name="phone" defaultValue={settings.phone} />
          <Field label="Email" name="email" defaultValue={settings.email} />
          <TextArea label="Address MN" name="addressMn" defaultValue={settings.addressMn} />
          <TextArea label="Address EN" name="addressEn" defaultValue={settings.addressEn} />
          <Field label="Facebook URL" name="facebookUrl" defaultValue={settings.facebookUrl} />
          <Field label="X URL" name="xUrl" defaultValue={settings.xUrl} />
          <Field label="Membership URL" name="membershipUrl" defaultValue={settings.membershipUrl} />
          <TextArea label="Footer note MN" name="footerNoteMn" defaultValue={settings.footerNoteMn} />
          <TextArea label="Footer note EN" name="footerNoteEn" defaultValue={settings.footerNoteEn} />
          <SubmitRow />
        </form>
      </FormCard>
    </AdminShell>
  );
}

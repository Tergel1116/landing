import {
  deleteCareerItem,
  deletePerson,
  saveCareerItem,
  savePeopleGroup,
  savePerson,
} from "@/app/actions";
import { AdminShell } from "@/components/admin/admin-shell";
import { Field, FormCard, StatusSelect, SubmitRow, TextArea } from "@/components/admin/form-fields";
import { requireAdminPage } from "@/lib/auth/guards";
import { getPeopleGroupsWithPeople } from "@/lib/cms/queries";
import type { PeopleGroup, Person } from "@/lib/cms/types";

function GroupForm({ group }: { group?: PeopleGroup }) {
  return (
    <form className="admin-form-grid compact-grid" action={savePeopleGroup}>
      <input type="hidden" name="id" value={group?.id ?? ""} />
      <Field label="Slug" name="slug" defaultValue={group?.slug ?? ""} required />
      <Field label="Name MN" name="nameMn" defaultValue={group?.nameMn ?? ""} required />
      <Field label="Name EN" name="nameEn" defaultValue={group?.nameEn ?? ""} required />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={group?.sortOrder ?? 0} />
      <TextArea label="Description MN" name="descriptionMn" defaultValue={group?.descriptionMn ?? ""} />
      <TextArea label="Description EN" name="descriptionEn" defaultValue={group?.descriptionEn ?? ""} />
      <SubmitRow submitLabel={group ? "Update group" : "Create group"} />
    </form>
  );
}

function PersonForm({ person, groups }: { person?: Person; groups: PeopleGroup[] }) {
  return (
    <form className="admin-form-grid" action={savePerson}>
      <input type="hidden" name="id" value={person?.id ?? ""} />
      <label className="field">
        <span>Group</span>
        <select name="groupId" defaultValue={person?.groupId ?? ""}>
          <option value="">No group</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.nameMn}
            </option>
          ))}
        </select>
      </label>
      <StatusSelect defaultValue={person?.status ?? "draft"} />
      <Field label="Slug" name="slug" defaultValue={person?.slug ?? ""} required />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={person?.sortOrder ?? 0} />
      <Field label="Full name MN" name="fullNameMn" defaultValue={person?.fullNameMn ?? ""} required />
      <Field label="Full name EN" name="fullNameEn" defaultValue={person?.fullNameEn ?? ""} required />
      <Field label="Role MN" name="roleMn" defaultValue={person?.roleMn ?? ""} />
      <Field label="Role EN" name="roleEn" defaultValue={person?.roleEn ?? ""} />
      <Field label="Profession MN" name="professionMn" defaultValue={person?.professionMn ?? ""} />
      <Field label="Profession EN" name="professionEn" defaultValue={person?.professionEn ?? ""} />
      <Field label="Image URL" name="imageUrl" defaultValue={person?.imageUrl ?? ""} />
      <TextArea label="Bio MN" name="bioMn" defaultValue={person?.bioMn ?? ""} rows={6} />
      <TextArea label="Bio EN" name="bioEn" defaultValue={person?.bioEn ?? ""} rows={6} />
      <label className="checkbox-field">
        <input name="featured" type="checkbox" defaultChecked={person?.featured ?? false} />
        Featured on homepage
      </label>
      <SubmitRow submitLabel={person ? "Update person" : "Create person"} />
    </form>
  );
}

function CareerForm({ person }: { person: Person }) {
  return (
    <form className="admin-form-grid compact-grid" action={saveCareerItem}>
      <input type="hidden" name="personId" value={person.id} />
      <Field label="Sector MN" name="sectorMn" />
      <Field label="Sector EN" name="sectorEn" />
      <Field label="Organization MN" name="organizationMn" />
      <Field label="Organization EN" name="organizationEn" />
      <Field label="Position MN" name="positionMn" />
      <Field label="Position EN" name="positionEn" />
      <Field label="Start date" name="startDate" type="date" />
      <Field label="End date" name="endDate" type="date" />
      <Field label="Sort order" name="sortOrder" type="number" defaultValue={0} />
      <SubmitRow submitLabel="Add career item" />
    </form>
  );
}

export default async function PeopleAdminPage() {
  const session = await requireAdminPage();
  const groups = await getPeopleGroupsWithPeople({ all: true });
  const people = groups.flatMap((group) => group.people ?? []);

  return (
    <AdminShell session={session}>
      <section className="admin-heading">
        <span>Structure</span>
        <h1>Groups and member profiles</h1>
      </section>
      <div className="two-column-admin">
        <FormCard title="Create group">
          <GroupForm />
        </FormCard>
        <FormCard title="Existing groups">
          {groups.map((group) => (
            <GroupForm key={group.id} group={group} />
          ))}
        </FormCard>
      </div>
      <FormCard title="Create person">
        <PersonForm groups={groups} />
      </FormCard>
      <div className="admin-list">
        {people.map((person) => (
          <FormCard key={person.id} title={person.fullNameMn}>
            <PersonForm person={person} groups={groups} />
            <div className="career-admin">
              <h3>Career timeline</h3>
              <CareerForm person={person} />
              {(person.careerItems ?? []).map((item) => (
                <form className="inline-delete" action={deleteCareerItem} key={item.id}>
                  <input type="hidden" name="id" value={item.id} />
                  <span>
                    {item.startDate} - {item.endDate || "Present"} | {item.organizationMn} |{" "}
                    {item.positionMn}
                  </span>
                  <button className="danger-button" type="submit">
                    Delete
                  </button>
                </form>
              ))}
            </div>
            <form action={deletePerson}>
              <input type="hidden" name="id" value={person.id} />
              <button className="danger-button" type="submit">
                Delete person
              </button>
            </form>
          </FormCard>
        ))}
      </div>
    </AdminShell>
  );
}

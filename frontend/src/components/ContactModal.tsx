import { useState } from "react";
import {
  createCaseContact,
  deleteCaseContact,
  updateCaseContact,
  updateSelectedContacts,
  uploadContactPhoto,
} from "../services/caseContactService";
import styles from "./PropertyDetailsModal.module.css";
import contactStyles from "./ContactModal.module.css";
import defaultAvatar from "../assets/default-avatar.png";
import editIcon from "../assets/edit.svg";
import deleteIcon from "../assets/delete.svg";
import selectedIcon from "../assets/selected.svg";

import type { CaseContact } from "../types/caseContact";

type ContactModalProps = {
  listingCaseId: number;
  contacts: CaseContact[];
  onClose: () => void;
  initialSelectedIds: number[];
  onChange: (contacts: CaseContact[]) => void;
  onSaved: (selectedIds: number[]) => void;
};

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  companyName: "",
};

const formFields = [
  { name: "firstName", label: "First name", type: "text" },
  { name: "lastName", label: "Last name", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "phoneNumber", label: "Phone number", type: "tel" },
  { name: "companyName", label: "Team or office name", type: "text" },
] as const;

function ContactModal({
  listingCaseId,
  contacts,
  onClose,
  initialSelectedIds,
  onChange,
  onSaved,
}: ContactModalProps) {
  const [creating, setCreating] = useState(false);
  const [editingContact, setEditingContact] = useState<CaseContact | null>(
    null,
  );
  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState<File | null>(null);
  const [selectedIds, setSelectedIds] = useState(initialSelectedIds);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const formFilled = Object.values(form).every((value) => value.trim() !== "");

  function openEdit(contact: CaseContact) {
    setEditingContact(contact);
    setForm({
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phoneNumber: contact.phoneNumber,
      companyName: contact.companyName,
    });
  }

  function closeForm() {
    setCreating(false);
    setEditingContact(null);
    setForm(emptyForm);
    setPhoto(null);
    setError("");
  }

  async function handleSubmit() {
    setSaving(true);
    setError("");

    try {
      if (editingContact) {
        const profileUrl = photo
          ? await uploadContactPhoto(photo)
          : editingContact.profileUrl;
        const updatedContact = await updateCaseContact(
          editingContact.contactId,
          { ...form, profileUrl, listingCaseId },
        );
        onChange(
          contacts.map((contact) =>
            contact.contactId === updatedContact.contactId
              ? updatedContact
              : contact,
          ),
        );
      } else {
        const profileUrl = photo ? await uploadContactPhoto(photo) : "";
        const newContact = await createCaseContact({
          ...form,
          profileUrl,
          listingCaseId,
        });
        onChange([...contacts, newContact]);
      }
      closeForm();
    } catch {
      setError("Could not save the agent. Please check the details.");
    }
    setSaving(false);
  }

  function toggleContact(contactId: number) {
    if (selectedIds.includes(contactId)) {
      setSelectedIds(selectedIds.filter((id) => id !== contactId));
    } else {
      setSelectedIds([...selectedIds, contactId]);
    }
  }

  async function handleSaveSelection() {
    setSaving(true);
    setError("");

    try {
      await updateSelectedContacts(listingCaseId, selectedIds);
      onSaved(selectedIds);
    } catch {
      setError("Could not save the selected agents. Please try again.");
    }
    setSaving(false);
  }

  async function handleDelete(contactId: number) {
    setDeletingId(null);
    setError("");

    try {
      await deleteCaseContact(contactId);
      onChange(contacts.filter((contact) => contact.contactId !== contactId));
      setSelectedIds(selectedIds.filter((id) => id !== contactId));
    } catch {
      setError("Could not delete the agent. Please try again.");
    }
  }

  if (creating || editingContact) {
    return (
      <div className={styles.overlay}>
        <div className={styles.modal}>
          <div className={styles.header}>
            <div>
              <h2 className={styles.title}>
                {editingContact ? "Edit agent" : "Create a new agent"}
              </h2>
              <p className={styles.subtitle}>
                Please complete below information.
              </p>
            </div>
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Back to agents"
              onClick={closeForm}
            >
              ✕
            </button>
          </div>

          <div className={styles.body}>
            <div className={contactStyles.form}>
              <label className={contactStyles.photoPicker}>
                {photo || editingContact?.profileUrl ? (
                  <img
                    className={contactStyles.photoCircle}
                    src={
                      photo
                        ? URL.createObjectURL(photo)
                        : editingContact?.profileUrl
                    }
                    alt=""
                  />
                ) : (
                  <span
                    className={`${contactStyles.photoCircle} ${contactStyles.plus}`}
                  />
                )}
                Photo
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  hidden
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
              </label>
              {formFields.map((field) => (
                <label key={field.name} className={contactStyles.field}>
                  {field.label}
                  <input
                    type={field.type}
                    value={form[field.name]}
                    onChange={(e) =>
                      setForm({ ...form, [field.name]: e.target.value })
                    }
                  />
                </label>
              ))}
            </div>
          </div>

          <div className={styles.footer}>
            {error && <p className={styles.error}>{error}</p>}
            <button
              type="button"
              className={styles.saveButton}
              disabled={!formFilled || saving}
              onClick={handleSubmit}
            >
              {saving ? "Saving..." : editingContact ? "Save" : "Create"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Agents Contact</h2>
            <p className={styles.subtitle}>
              Please complete the contact information.
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <button
            type="button"
            className={contactStyles.createButton}
            onClick={() => setCreating(true)}
          >
            Create a new agent
          </button>

          <h3 className={styles.sectionTitle}>Saved agents</h3>
          <ul className={contactStyles.list}>
            {contacts.map((contact) => (
              <li key={contact.contactId} className={contactStyles.row}>
                <img
                  className={contactStyles.avatar}
                  src={contact.profileUrl || defaultAvatar}
                  alt=""
                />
                <div className={contactStyles.info}>
                  <span className={contactStyles.name}>
                    {contact.firstName} {contact.lastName}
                  </span>
                  <span className={contactStyles.company}>
                    {contact.companyName}
                  </span>
                </div>
                <button
                  type="button"
                  className={`${contactStyles.iconButton} ${contactStyles.editButton}`}
                  aria-label={`Edit ${contact.firstName} ${contact.lastName}`}
                  onClick={() => openEdit(contact)}
                >
                  <img src={editIcon} alt="" />
                </button>
                <button
                  type="button"
                  className={`${contactStyles.iconButton} ${contactStyles.deleteButton}`}
                  aria-label={`Delete ${contact.firstName} ${contact.lastName}`}
                  onClick={() => setDeletingId(contact.contactId)}
                >
                  <img src={deleteIcon} alt="" />
                </button>
                <button
                  type="button"
                  className={contactStyles.checkButton}
                  aria-label={`Select ${contact.firstName} ${contact.lastName}`}
                  aria-pressed={selectedIds.includes(contact.contactId)}
                  onClick={() => toggleContact(contact.contactId)}
                >
                  {selectedIds.includes(contact.contactId) ? (
                    <img src={selectedIcon} alt="" />
                  ) : (
                    <span />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.footer}>
          {error && <p className={styles.error}>{error}</p>}
          <button
            type="button"
            className={styles.saveButton}
            disabled={selectedIds.length === 0 || saving}
            onClick={handleSaveSelection}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {deletingId !== null && (
        <div className={styles.overlay}>
          <div className={contactStyles.confirmBox}>
            <button
              type="button"
              className={`${styles.closeButton} ${contactStyles.confirmClose}`}
              aria-label="Cancel"
              onClick={() => setDeletingId(null)}
            >
              ✕
            </button>
            <h2 className={styles.title}>Delete agent information</h2>
            <p className={styles.subtitle}>
              Are you sure to delete this agent?
            </p>
            <button
              type="button"
              className={styles.saveButton}
              onClick={() => handleDelete(deletingId)}
            >
              Sure
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ContactModal;

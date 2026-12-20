import { useState } from "react";
import { updateListingCaseDescription } from "../services/listingCaseService";
import styles from "./PropertyDetailsModal.module.css";
import descriptionStyles from "./DescriptionModal.module.css";

import type { ListingCase } from "../types/listingCase";

type DescriptionModalProps = {
  listingCaseId: number;
  initialText: string;
  onClose: () => void;
  onSaved: (updatedListing: ListingCase) => void;
};

function DescriptionModal({
  listingCaseId,
  initialText,
  onClose,
  onSaved,
}: DescriptionModalProps) {
  const [text, setText] = useState(initialText);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setSaving(true);
    setError("");

    try {
      const updatedListing = await updateListingCaseDescription(
        listingCaseId,
        text,
      );
      onSaved(updatedListing);
    } catch {
      setError("Could not save the description. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Property Description</h2>
            <p className={styles.subtitle}>
              Please describe the key features and highlights of the property.
            </p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <textarea
            className={descriptionStyles.textarea}
            aria-label="Property description"
            maxLength={2000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        <div className={styles.footer}>
          {error && <p className={styles.error}>{error}</p>}
          <div className={styles.footerButtons}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.saveButton}
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DescriptionModal;

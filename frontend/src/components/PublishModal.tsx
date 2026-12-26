import { useState } from "react";
import { publishListingCase } from "../services/listingCaseService";
import styles from "./PropertyDetailsModal.module.css";
import publishStyles from "./PublishModal.module.css";

import type { ListingCase } from "../types/listingCase";

type PublishModalProps = {
  listing: ListingCase;
  onClose: () => void;
  onPublished: (updatedListing: ListingCase) => void;
};

function PublishModal({ listing, onClose, onPublished }: PublishModalProps) {
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const isPublished = listing.listcaseStatus === "Delivered";
  const link = `${window.location.origin}/property/${listing.id}`;

  async function handlePublish() {
    setPublishing(true);
    setError("");

    try {
      const updatedListing = await publishListingCase(listing.id);
      onPublished(updatedListing);
    } catch {
      setError("Could not publish the property. Please try again.");
    }
    setPublishing(false);
  }

  async function handleCopy() {
    setError("");

    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setError("Could not copy. Please select the link and copy it.");
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={publishStyles.box} role="dialog">
        <button
          type="button"
          className={`${styles.closeButton} ${publishStyles.close}`}
          onClick={onClose}
        >
          ✕
        </button>

        <h2 className={styles.title}>
          {isPublished ? "Property published" : "Publish property"}
        </h2>
        <p className={styles.subtitle}>
          {isPublished
            ? "Anyone with this link can view the property."
            : "Are you sure you want to publish this property?"}
        </p>

        {isPublished && (
          <input
            className={publishStyles.link}
            value={link}
            readOnly
            onFocus={(e) => e.target.select()}
          />
        )}

        {error && <p className={styles.error}>{error}</p>}

        {isPublished ? (
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleCopy}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        ) : (
          <button
            type="button"
            className={styles.saveButton}
            disabled={publishing}
            onClick={handlePublish}
          >
            {publishing ? "Publishing..." : "Publish"}
          </button>
        )}
      </div>
    </div>
  );
}

export default PublishModal;

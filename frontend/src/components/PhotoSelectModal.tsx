import { useState } from "react";
import { updateSelectedPhotos } from "../services/mediaService";
import styles from "./PropertyDetailsModal.module.css";
import selectStyles from "./MediaSelect.module.css";
import selectedIcon from "../assets/selected.svg";
import selectAllIcon from "../assets/selectall.svg";
import unselectedIcon from "../assets/unselected.svg";
import MediaViewer from "./MediaViewer";

import type { MediaAsset } from "../types/media";

type PhotoSelectModalProps = {
  listingCaseId: number;
  photos: MediaAsset[];
  initialSelectedIds: number[];
  onClose: () => void;
  onSaved: (selectedIds: number[]) => void;
};

function PhotoSelectModal({
  listingCaseId,
  photos,
  initialSelectedIds,
  onClose,
  onSaved,
}: PhotoSelectModalProps) {
  const [selectedIds, setSelectedIds] = useState(initialSelectedIds);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const allSelected = selectedIds.length === photos.length;

  function togglePhoto(photoId: number) {
    if (selectedIds.includes(photoId)) {
      setSelectedIds(selectedIds.filter((id) => id !== photoId));
    } else {
      setSelectedIds([...selectedIds, photoId]);
    }
  }

  function toggleAll() {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(photos.map((photo) => photo.id));
    }
  }

  async function handleSave() {
    setSaving(true);
    setError("");

    try {
      await updateSelectedPhotos(listingCaseId, selectedIds);
      onSaved(selectedIds);
    } catch {
      setError("Could not save the selected photos. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Select display photos</h2>
            <p className={styles.subtitle}>
              Select the photos you want to display on the property page.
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
          <div className={selectStyles.grid}>
            {photos.map((photo, index) => (
              <div key={photo.id} className={selectStyles.item}>
                <div
                  className={
                    selectedIds.includes(photo.id)
                      ? selectStyles.thumb
                      : `${selectStyles.thumb} ${selectStyles.dimmed}`
                  }
                >
                  <button
                    type="button"
                    className={selectStyles.imageButton}
                    aria-label="View large photo"
                    onClick={() => setViewerIndex(index)}
                  >
                    <img src={photo.mediaUrl} alt="" />
                  </button>
                  <button
                    type="button"
                    className={selectStyles.checkButton}
                    aria-label="Select photo"
                    aria-pressed={selectedIds.includes(photo.id)}
                    onClick={() => togglePhoto(photo.id)}
                  >
                    {selectedIds.includes(photo.id) ? (
                      <img src={selectedIcon} alt="" />
                    ) : (
                      <span />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.footer}>
          {error && <p className={styles.error}>{error}</p>}
          <div className={selectStyles.footerRow}>
            <div className={selectStyles.selectAllRow}>
              <button
                type="button"
                className={selectStyles.selectAllButton}
                aria-pressed={allSelected}
                onClick={toggleAll}
              >
                <img
                  src={allSelected ? selectAllIcon : unselectedIcon}
                  alt=""
                  width={24}
                  height={24}
                />
                Select all
              </button>
              <span className={selectStyles.count}>
                <strong>
                  {selectedIds.length} / {photos.length}
                </strong>{" "}
                selected
              </span>
            </div>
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
      {viewerIndex !== null && (
        <MediaViewer
          photos={photos}
          startIndex={viewerIndex}
          selectedIds={selectedIds}
          onToggle={togglePhoto}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}

export default PhotoSelectModal;

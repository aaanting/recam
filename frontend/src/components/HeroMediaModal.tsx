import { useState } from "react";
import { setHeroMedia } from "../services/mediaService";
import styles from "./PropertyDetailsModal.module.css";
import selectStyles from "./MediaSelect.module.css";
import selectedIcon from "../assets/selected.svg";
import MediaViewer from "./MediaViewer";

import type { MediaAsset } from "../types/media";

type HeroMediaModalProps = {
  mediaList: MediaAsset[];
  currentHeroId: number;
  onClose: () => void;
  onSaved: (heroId: number) => void;
};

function HeroMediaModal({
  mediaList,
  currentHeroId,
  onClose,
  onSaved,
}: HeroMediaModalProps) {
  const [selectedId, setSelectedId] = useState(currentHeroId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  async function handleSave() {
    setSaving(true);
    setError("");

    try {
      await setHeroMedia(selectedId);
      onSaved(selectedId);
    } catch {
      setError("Could not save the hero media. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Hero media</h2>
            <p className={styles.subtitle}>
              Please select ONE cover media to be displayed on the first page.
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
            {mediaList.map((media, index) => (
              <div key={media.id} className={selectStyles.item}>
                <div
                  className={
                    media.id === selectedId
                      ? selectStyles.thumb
                      : `${selectStyles.thumb} ${selectStyles.dimmed}`
                  }
                >
                  <button
                    type="button"
                    className={selectStyles.imageButton}
                    aria-label="View large media"
                    onClick={() => setViewerIndex(index)}
                  >
                    {media.mediaType === "Videography" ? (
                      <video src={media.mediaUrl} muted />
                    ) : (
                      <img src={media.mediaUrl} alt="" />
                    )}
                  </button>
                  {media.mediaType === "Videography" && (
                    <span className={selectStyles.play}>▶</span>
                  )}
                  <button
                    type="button"
                    className={selectStyles.checkButton}
                    aria-label="Select as cover"
                    aria-pressed={media.id === selectedId}
                    onClick={() => setSelectedId(media.id)}
                  >
                    {media.id === selectedId ? (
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
      {viewerIndex !== null && (
        <MediaViewer
          photos={mediaList}
          startIndex={viewerIndex}
          selectedIds={[selectedId]}
          onToggle={setSelectedId}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}

export default HeroMediaModal;

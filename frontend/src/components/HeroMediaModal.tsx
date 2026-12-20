import { useState } from "react";
import { setHeroMedia } from "../services/mediaService";
import styles from "./PropertyDetailsModal.module.css";
import heroStyles from "./HeroMediaModal.module.css";
import selectedIcon from "../assets/selected.svg";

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
          <div className={heroStyles.grid}>
            {mediaList.map((media) => (
              <button
                key={media.id}
                type="button"
                className={heroStyles.item}
                aria-pressed={media.id === selectedId}
                onClick={() => setSelectedId(media.id)}
              >
                <div
                  className={
                    media.id === selectedId
                      ? heroStyles.thumb
                      : `${heroStyles.thumb} ${heroStyles.dimmed}`
                  }
                >
                  {media.mediaType === "Videography" ? (
                    <>
                      <video src={media.mediaUrl} muted />
                      <span className={heroStyles.play}>▶</span>
                    </>
                  ) : (
                    <img src={media.mediaUrl} alt="" />
                  )}
                  {media.id === selectedId ? (
                    <img
                      className={heroStyles.check}
                      src={selectedIcon}
                      alt=""
                    />
                  ) : (
                    <span className={heroStyles.emptyCheck} />
                  )}
                </div>
              </button>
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
    </div>
  );
}

export default HeroMediaModal;

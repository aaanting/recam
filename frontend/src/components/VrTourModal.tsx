import { useRef, useState } from "react";
import { addVrTour, uploadMedia } from "../services/mediaService";
import type { MediaAsset } from "../types/media";
import styles from "./UploadMediaModal.module.css";

type VrTourModalProps = {
  listingCaseId: number;
  onClose: () => void;
  onAdded: (added: MediaAsset[]) => void;
};

function VrTourModal({ listingCaseId, onClose, onAdded }: VrTourModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(selectedFile: File | undefined) {
    if (!selectedFile) {
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".glb")) {
      setError("Please choose a .glb file.");
      return;
    }

    setFile(selectedFile);
    setUrl("");
    setError("");
  }

  async function handleSave() {
    if (!file && !url.startsWith("http://") && !url.startsWith("https://")) {
      setError("Link must start with http:// or https://");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (file) {
        const uploaded = await uploadMedia(listingCaseId, "VRTour", [file]);
        onAdded(uploaded);
      } else {
        const added = await addVrTour(listingCaseId, url);
        onAdded([added]);
      }
    } catch {
      setError("Could not save the VR tour. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Add VR tour</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.dropZone}>
            <p className={styles.dropText}>
              {file ? file.name : "Upload a .glb file from computer"}
            </p>
            <button
              type="button"
              className={styles.uploadButton}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload file
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".glb"
              className={styles.fileInput}
              onChange={(e) => {
                handleFileChange(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          <label className={styles.linkLabel}>
            Or paste a VR tour link
            <input
              type="url"
              className={styles.linkInput}
              placeholder="https://my.matterport.com/show/?m=..."
              value={url}
              onChange={(e) => {
                setUrl(e.target.value.trim());
                setFile(null);
              }}
            />
          </label>
        </div>

        <div className={styles.footer}>
          <p className={styles.error}>{error}</p>
          <button
            type="button"
            className={styles.submitButton}
            disabled={(url === "" && !file) || saving}
            onClick={handleSave}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default VrTourModal;

import { useState } from "react";
import { downloadMedia } from "../services/mediaService";
import styles from "./PropertyDetailsModal.module.css";
import selectStyles from "./MediaSelect.module.css";
import downloadStyles from "./DownloadModal.module.css";
import selectAllIcon from "../assets/selectall.svg";
import unselectedIcon from "../assets/unselected.svg";

import type { MediaAsset, MediaType } from "../types/media";

type DownloadModalProps = {
  listingCaseId: number;
  mediaAssets: MediaAsset[];
  onClose: () => void;
};

function DownloadModal({
  listingCaseId,
  mediaAssets,
  onClose,
}: DownloadModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  function countMedia(mediaType: MediaType) {
    return mediaAssets.filter((media) => media.mediaType === mediaType).length;
  }

  const options = [
    {
      id: "print",
      label: "Print Quality Photography",
      count: countMedia("Photo"),
    },
    { id: "web", label: "Web Quality Photography", count: countMedia("Photo") },
    { id: "floor-plans", label: "Floor Plan", count: countMedia("FloorPlan") },
    { id: "videos", label: "Videography", count: countMedia("Videography") },
  ].filter((option) => option.count > 0);

  const allSelected =
    options.length > 0 && selectedIds.length === options.length;

  function toggleOption(optionId: string) {
    if (selectedIds.includes(optionId)) {
      setSelectedIds(selectedIds.filter((id) => id !== optionId));
    } else {
      setSelectedIds([...selectedIds, optionId]);
    }
  }

  function toggleAll() {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(options.map((option) => option.id));
    }
  }

  async function handleDownload() {
    setDownloading(true);
    setError("");

    try {
      const zipFile = await downloadMedia(listingCaseId, selectedIds);
      const url = URL.createObjectURL(zipFile);
      const link = document.createElement("a");
      link.href = url;
      link.download = `property-${listingCaseId}.zip`;
      link.click();
      URL.revokeObjectURL(url);
      onClose();
    } catch {
      setError("Could not download the files. Please try again.");
      setDownloading(false);
    }
  }

  return (
    <div
      className={downloadStyles.box}
      role="dialog"
      aria-label="Download files"
    >
      <button
        type="button"
        className={`${styles.closeButton} ${downloadStyles.close}`}
        aria-label="Close"
        onClick={onClose}
      >
        ✕
      </button>

      <h2 className={`${styles.title} ${downloadStyles.title}`}>Download</h2>

      <div className={downloadStyles.options}>
        {options.length === 0 && <p>No files to download.</p>}
        {options.map((option) => (
          <label key={option.id} className={styles.option}>
            <input
              type="checkbox"
              checked={selectedIds.includes(option.id)}
              onChange={() => toggleOption(option.id)}
            />
            {option.label} ({option.count})
          </label>
        ))}
      </div>

      {error && (
        <p className={`${styles.error} ${downloadStyles.error}`}>{error}</p>
      )}

      <div className={selectStyles.footerRow}>
        <button
          type="button"
          className={`${selectStyles.selectAllButton} ${downloadStyles.selectAll}`}
          aria-pressed={allSelected}
          disabled={options.length === 0}
          onClick={toggleAll}
        >
          <img
            src={allSelected ? selectAllIcon : unselectedIcon}
            alt=""
            width={18}
            height={18}
          />
          Select all
        </button>
        <button
          type="button"
          className={`${styles.saveButton} ${downloadStyles.downloadButton}`}
          disabled={selectedIds.length === 0 || downloading}
          onClick={handleDownload}
        >
          {downloading ? "Wait..." : "Download"}
        </button>
      </div>
    </div>
  );
}

export default DownloadModal;

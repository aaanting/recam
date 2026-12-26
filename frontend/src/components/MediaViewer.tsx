import { useEffect, useRef, useState } from "react";
import { downloadSingleMedia } from "../services/mediaService";
import { saveFile } from "../utils/saveFile";
import styles from "./MediaViewer.module.css";
import selectedIcon from "../assets/selected.svg";
import downloadIcon from "../assets/download.svg";
import leftIcon from "../assets/left.svg";
import rightIcon from "../assets/right.svg";

import type { MediaAsset } from "../types/media";

type MediaViewerProps = {
  photos: MediaAsset[];
  startIndex: number;
  selectedIds: number[];
  onToggle: (photoId: number) => void;
  onClose: () => void;
};

function MediaViewer({
  photos,
  startIndex,
  selectedIds,
  onToggle,
  onClose,
}: MediaViewerProps) {
  const [index, setIndex] = useState(startIndex);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const photo = photos[index];
  const isSelected = selectedIds.includes(photo.id);
  const thumbsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentThumb = thumbsRef.current?.children[index];
    currentThumb?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [index]);

  async function handleDownload(quality: "web" | "print") {
    setDownloading(true);
    setError("");

    try {
      const file = await downloadSingleMedia(photo.id, quality);
      const extension =
        quality === "web" ? "jpg" : photo.mediaUrl.split(".").pop();
      saveFile(file, `${photo.mediaType}-${photo.id}-${quality}.${extension}`);
    } catch {
      setError("Could not download the file. Please try again.");
    }
    setDownloading(false);
  }

  return (
    <div className={styles.overlay}>
      <button
        type="button"
        className={styles.closeButton}
        aria-label="Close"
        onClick={onClose}
      >
        ✕
      </button>

      <div className={styles.main}>
        <button
          type="button"
          className={styles.arrow}
          aria-label="Previous photo"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          <img src={leftIcon} alt="" />
        </button>

        <div className={styles.imageWrapper}>
          {photo.mediaType === "Videography" ? (
            <video
              key={photo.id}
              className={styles.image}
              src={photo.mediaUrl}
              controls
            />
          ) : (
            <img className={styles.image} src={photo.mediaUrl} alt="Property" />
          )}
          <button
            type="button"
            className={styles.checkButton}
            aria-label="Select photo"
            aria-pressed={isSelected}
            onClick={() => onToggle(photo.id)}
          >
            {isSelected ? <img src={selectedIcon} alt="" /> : <span />}
          </button>
        </div>

        <button
          type="button"
          className={styles.arrow}
          aria-label="Next photo"
          disabled={index === photos.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          <img src={rightIcon} alt="" />
        </button>
      </div>

      <div className={styles.thumbs} ref={thumbsRef}>
        {photos.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            className={
              itemIndex === index
                ? `${styles.thumb} ${styles.current}`
                : styles.thumb
            }
            aria-label={`Show photo ${itemIndex + 1}`}
            onClick={() => setIndex(itemIndex)}
          >
            {item.mediaType === "Videography" ? (
              <video src={item.mediaUrl} muted />
            ) : (
              <img src={item.mediaUrl} alt="" />
            )}
            {selectedIds.includes(item.id) && (
              <img className={styles.thumbCheck} src={selectedIcon} alt="" />
            )}
          </button>
        ))}
      </div>

      <div className={styles.downloads}>
        {photo.mediaType !== "Videography" && (
          <button
            type="button"
            className={styles.downloadButton}
            disabled={downloading}
            onClick={() => handleDownload("web")}
          >
            <img src={downloadIcon} alt="" width={16} height={16} />
            Web quality Download
          </button>
        )}
        <button
          type="button"
          className={styles.downloadButton}
          disabled={downloading}
          onClick={() => handleDownload("print")}
        >
          <img src={downloadIcon} alt="" width={16} height={16} />
          {photo.mediaType === "Videography"
            ? "Download"
            : "Print quality Download"}
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

export default MediaViewer;

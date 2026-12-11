import { useRef, useState } from "react";
import { uploadMedia } from "../services/mediaService";
import type { MediaAsset, MediaType } from "../types/media";
import styles from "./UploadMediaModal.module.css";

type SelectedFile = {
  file: File;
  previewUrl: string;
};

type UploadMediaModalProps = {
  title: string;
  dropText: string;
  accept: string;
  multiple: boolean;
  listingCaseId: number;
  mediaType: MediaType;
  onClose: () => void;
  onUploaded: (uploaded: MediaAsset[]) => void;
};

function UploadMediaModal({
  title,
  dropText,
  accept,
  multiple,
  listingCaseId,
  mediaType,
  onClose,
  onUploaded,
}: UploadMediaModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const isVideo = mediaType === "Videography";

  function isAccepted(file: File) {
    const extension = "." + file.name.split(".").pop()?.toLowerCase();
    return accept.split(",").includes(extension);
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList) {
      return;
    }

    const newFiles = Array.from(fileList)
      .filter(isAccepted)
      .map((file) => ({ file: file, previewUrl: URL.createObjectURL(file) }));

    if (multiple) {
      setSelectedFiles([...selectedFiles, ...newFiles]);
      return;
    }

    if (newFiles.length > 0) {
      selectedFiles.forEach((selected) => URL.revokeObjectURL(selected.previewUrl));
      newFiles.slice(1).forEach((selected) => URL.revokeObjectURL(selected.previewUrl));
      setSelectedFiles([newFiles[0]]);
    }
  }

  function removeFile(index: number) {
    URL.revokeObjectURL(selectedFiles[index].previewUrl);
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  }

  async function handleUpload() {
    setUploading(true);
    setUploadError("");

    try {
      const uploaded = await uploadMedia(
        listingCaseId,
        mediaType,
        selectedFiles.map((selected) => selected.file),
      );
      selectedFiles.forEach((selected) => URL.revokeObjectURL(selected.previewUrl));
      onUploaded(uploaded);
    } catch {
      setUploadError("Upload failed. Please try again.");
      setUploading(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <div
            className={
              dragging
                ? `${styles.dropZone} ${styles.dropZoneActive}`
                : styles.dropZone
            }
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
          >
            <p className={styles.dropText}>{dropText}</p>
            <button
              type="button"
              className={styles.uploadButton}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              multiple={multiple}
              className={styles.fileInput}
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          {selectedFiles.length > 0 && (
            <div className={styles.previews}>
              {selectedFiles.map((selected, index) => (
                <div key={selected.previewUrl} className={styles.previewItem}>
                  <div className={styles.preview}>
                    {isVideo ? (
                      <video src={selected.previewUrl} muted />
                    ) : (
                      <img src={selected.previewUrl} alt={selected.file.name} />
                    )}
                    <button
                      type="button"
                      className={styles.removeButton}
                      onClick={() => removeFile(index)}
                    >
                      ✕
                    </button>
                  </div>
                  <p className={styles.fileName}>{selected.file.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <div className={styles.count}>
            <strong>{selectedFiles.length}</strong> {isVideo ? "videos" : "images"}
          </div>
          {uploadError && <p className={styles.error}>{uploadError}</p>}
          <button
            type="button"
            className={styles.submitButton}
            disabled={selectedFiles.length === 0 || uploading}
            onClick={handleUpload}
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default UploadMediaModal;

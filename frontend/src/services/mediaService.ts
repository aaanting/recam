import type { MediaAsset, MediaType } from "../types/media";
import { checkToken } from "./authService";

export async function uploadMedia(
  listingCaseId: number,
  mediaType: MediaType,
  files: File[],
): Promise<MediaAsset[]> {
  const token = checkToken();

  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  formData.append("mediaType", mediaType);

  const response = await fetch(`/api/ListingCase/${listingCaseId}/media`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload media.");
  }

  return await response.json();
}

export async function getMedia(listingCaseId: number): Promise<MediaAsset[]> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${listingCaseId}/media`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load media.");
  }

  return await response.json();
}

export async function addVrTour(
  listingCaseId: number,
  url: string,
): Promise<MediaAsset> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${listingCaseId}/vr-tour`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ url: url }),
  });

  if (!response.ok) {
    throw new Error("Failed to add VR tour.");
  }

  return await response.json();
}

export async function setHeroMedia(mediaId: number): Promise<void> {
  const token = checkToken();

  const response = await fetch(`/api/media/${mediaId}/hero`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to set hero media.");
  }
}

export async function updateSelectedPhotos(
  listingCaseId: number,
  mediaIds: number[],
): Promise<void> {
  const token = checkToken();

  const response = await fetch(
    `/api/ListingCase/${listingCaseId}/selected-photos`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ mediaIds }),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to save selected photos.");
  }
}

export async function downloadMedia(
  listingCaseId: number,
  types: string[],
): Promise<Blob> {
  const token = checkToken();
  const query = types.map((type) => `types=${type}`).join("&");

  const response = await fetch(
    `/api/ListingCase/${listingCaseId}/download?${query}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to download files.");
  }

  return await response.blob();
}

export async function downloadSingleMedia(
  mediaId: number,
  quality: "web" | "print",
): Promise<Blob> {
  const token = checkToken();

  const response = await fetch(
    `/api/media/${mediaId}/download?quality=${quality}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to download file.");
  }

  return await response.blob();
}

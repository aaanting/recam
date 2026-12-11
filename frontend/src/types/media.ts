export type MediaType = "Photo" | "Videography" | "FloorPlan" | "VRTour";

export type MediaAsset = {
  id: number;
  mediaType: MediaType;
  mediaUrl: string;
  uploadedAt: string;
  isSelect: boolean;
  isHero: boolean;
};

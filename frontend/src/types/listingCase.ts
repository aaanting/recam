import type { Agent } from "./agent";

export type ListingCase = {
  id: number;
  description: string | null;
  propertyType: string;
  saleCategory: string;
  bedrooms: number;
  bathrooms: number;
  garages: number;
  floorArea: number;
  street: string;
  city: string;
  state: string;
  postcode: number;
  createdAt: string;
  listcaseStatus: string;
  serviceStaff: string | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  hasPhotography: boolean;
  hasFloorPlan: boolean;
  hasVideography: boolean;
  hasVRTour: boolean;
  sectionOrder: string[];
  hiddenSections: string[];
  // Only returned by the listing list API
  agents?: Agent[];
};

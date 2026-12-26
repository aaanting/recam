import type { Agent } from "../types/agent";
import type { ListingCase } from "../types/listingCase";
import type { PublicProperty } from "../types/publicProperty";
import { checkToken } from "./authService";

export type CreateListingCaseRequest = {
  title: string;
  description: string;
  street: string;
  city: string;
  state: string;
  postcode: number;
  longitude: number;
  latitude: number;
  price: number;
  bedrooms: number;
  bathrooms: number;
  garages: number;
  floorArea: number;
  propertyType: string;
  saleCategory: string;
  agentId: string | null;
  serviceStaff: string | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  hasPhotography: boolean;
  hasFloorPlan: boolean;
  hasVideography: boolean;
  hasVRTour: boolean;
};

export async function getListingCases(): Promise<ListingCase[]> {
  const token = checkToken();

  const response = await fetch("/api/ListingCase", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch listing cases.");
  }

  return await response.json();
}

export async function createListingCase(
  listingCase: CreateListingCaseRequest,
): Promise<ListingCase> {
  const token = checkToken();

  const response = await fetch("/api/ListingCase", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(listingCase),
  });

  if (!response.ok) {
    throw new Error("Failed to create listing case.");
  }

  // The backend returns the new listing case, including its id
  return await response.json();
}

export async function getListingCaseById(id: string): Promise<ListingCase> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch listing case.");
  }

  return await response.json();
}

export async function deleteListingCase(id: number) {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete listing case.");
  }
}

export async function getListingCaseAgents(id: string): Promise<Agent[]> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}/agents`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch agents.");
  }

  return await response.json();
}

export async function assignAgentToListingCase(id: string, agentId: string) {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}/agents`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ agentId: agentId }),
  });

  if (!response.ok) {
    throw new Error("Failed to assign agent.");
  }
}

export type UpdateListingCaseRequest = {
  street: string;
  city: string;
  state: string;
  postcode: number;
  saleCategory: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  garages: number;
  floorArea: number;
};

export async function updateListingCase(
  id: number,
  listingCase: UpdateListingCaseRequest,
): Promise<ListingCase> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(listingCase),
  });

  if (!response.ok) {
    throw new Error("Failed to update listing case.");
  }

  return await response.json();
}

export type UpdateOrderDetailsRequest = {
  agentId: string;
  street: string;
  city: string;
  state: string;
  postcode: number;
  serviceStaff: string | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  hasPhotography: boolean;
  hasFloorPlan: boolean;
  hasVideography: boolean;
  hasVRTour: boolean;
};

export async function updateOrderDetails(
  id: number,
  orderDetails: UpdateOrderDetailsRequest,
): Promise<ListingCase> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}/order-details`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderDetails),
  });

  if (!response.ok) {
    throw new Error("Failed to update order details.");
  }

  return await response.json();
}

export async function updateListingCaseStatus(
  id: number,
  status: string,
): Promise<ListingCase> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: status }),
  });

  if (!response.ok) {
    throw new Error("Failed to update status.");
  }

  return await response.json();
}

export async function updateListingCaseDescription(
  id: number,
  description: string,
): Promise<ListingCase> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}/description`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ description: description }),
  });

  if (!response.ok) {
    throw new Error("Failed to update description.");
  }

  return await response.json();
}

export async function updateSectionLayout(
  id: number,
  sectionOrder: string[],
  hiddenSections: string[],
): Promise<void> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}/layout`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ sectionOrder, hiddenSections }),
  });

  if (!response.ok) {
    throw new Error("Failed to save section layout.");
  }
}

export async function publishListingCase(id: number): Promise<ListingCase> {
  const token = checkToken();

  const response = await fetch(`/api/ListingCase/${id}/publish`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to publish property.");
  }

  return await response.json();
}

export async function getPublicProperty(id: number): Promise<PublicProperty> {
  const response = await fetch(`/api/ListingCase/${id}/public`);

  if (!response.ok) {
    throw new Error("Failed to load property.");
  }

  return await response.json();
}

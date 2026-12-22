import type { CaseContact } from "../types/caseContact";
import { checkToken } from "./authService";

export type CreateCaseContactRequest = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  companyName: string;
  profileUrl: string;
  listingCaseId: number;
};

export async function getCaseContacts(
  listingCaseId: number,
): Promise<CaseContact[]> {
  const token = checkToken();

  const response = await fetch(
    `/api/CaseContact/ListingCase/${listingCaseId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to load contacts.");
  }

  return await response.json();
}

export async function createCaseContact(
  contact: CreateCaseContactRequest,
): Promise<CaseContact> {
  const token = checkToken();

  const response = await fetch("/api/CaseContact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(contact),
  });

  if (!response.ok) {
    throw new Error("Failed to create contact.");
  }

  return await response.json();
}

export async function deleteCaseContact(contactId: number): Promise<void> {
  const token = checkToken();

  const response = await fetch(`/api/CaseContact/${contactId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to delete contact.");
  }
}

export async function uploadContactPhoto(file: File): Promise<string> {
  const token = checkToken();

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/CaseContact/photo", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload photo.");
  }

  const data: { url: string } = await response.json();
  return data.url;
}

export async function updateCaseContact(
  contactId: number,
  contact: CreateCaseContactRequest,
): Promise<CaseContact> {
  const token = checkToken();

  const response = await fetch(`/api/CaseContact/${contactId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(contact),
  });

  if (!response.ok) {
    throw new Error("Failed to update contact.");
  }

  return await response.json();
}

export async function updateSelectedContacts(
  listingCaseId: number,
  contactIds: number[],
): Promise<void> {
  const token = checkToken();

  const response = await fetch(
    `/api/CaseContact/ListingCase/${listingCaseId}/selected`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ contactIds }),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to save selected contacts.");
  }
}

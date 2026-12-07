const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export type AddressSuggestion = {
  placeId: string;
  label: string;
  mainText: string;
};

export type AddressDetails = {
  street: string;
  city: string;
  state: string;
  postcode: string;
};

type AutocompleteResponse = {
  suggestions?: {
    placePrediction?: {
      placeId: string;
      text: { text: string };
      structuredFormat?: { mainText?: { text: string } };
    };
  }[];
};

type AddressComponent = {
  longText: string;
  shortText: string;
  types: string[];
};

type PlaceDetailsResponse = {
  addressComponents?: AddressComponent[];
};

export function createSessionToken() {
  return crypto.randomUUID();
}

export async function searchAddresses(
  query: string,
  sessionToken: string,
): Promise<AddressSuggestion[]> {
  const response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
    },
    body: JSON.stringify({
      input: query,
      includedRegionCodes: ["au"],
      sessionToken: sessionToken,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Google address search failed:", response.status, errorText);
    throw new Error(`Address search failed (${response.status}).`);
  }

  const data: AutocompleteResponse = await response.json();

  return (data.suggestions ?? [])
    .filter((suggestion) => suggestion.placePrediction)
    .map((suggestion) => ({
      placeId: suggestion.placePrediction!.placeId,
      label: suggestion.placePrediction!.text.text,
      mainText: suggestion.placePrediction!.structuredFormat?.mainText?.text ?? "",
    }));
}

export async function getAddressDetails(
  address: AddressSuggestion,
  sessionToken: string,
): Promise<AddressDetails> {
  const response = await fetch(
    `https://places.googleapis.com/v1/places/${address.placeId}?sessionToken=${sessionToken}`,
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "addressComponents",
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to get address details.");
  }

  const data: PlaceDetailsResponse = await response.json();
  const components = data.addressComponents ?? [];

  function findComponent(type: string) {
    return components.find((component) => component.types.includes(type));
  }

  const unit = findComponent("subpremise")?.longText;
  const number = findComponent("street_number")?.longText;
  const road = findComponent("route")?.longText ?? "";
  const houseNumber = unit && number ? `${unit}/${number}` : number;

  const streetFromParts = houseNumber ? `${houseNumber} ${road}` : road;
  const useMainText = road !== "" && address.mainText.includes(road);

  return {
    street: useMainText ? address.mainText : streetFromParts,
    city: findComponent("locality")?.longText ?? "",
    state: findComponent("administrative_area_level_1")?.shortText ?? "",
    postcode: findComponent("postal_code")?.longText ?? "",
  };
}

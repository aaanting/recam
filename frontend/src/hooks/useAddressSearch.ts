import { useEffect, useState } from "react";
import {
  createSessionToken,
  getAddressDetails,
  searchAddresses,
} from "../services/addressService";
import type { AddressDetails, AddressSuggestion } from "../services/addressService";

type UseAddressSearchOptions = {
  initialText?: string;
  onSelect: (details: AddressDetails) => void;
  onSelectError: () => void;
};

export function useAddressSearch({
  initialText = "",
  onSelect,
  onSelectError,
}: UseAddressSearchOptions) {
  const [searchText, setSearchText] = useState(initialText);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [sessionToken, setSessionToken] = useState(createSessionToken);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    if (!showSuggestions || searchText.trim().length < 3) {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const results = await searchAddresses(searchText.trim(), sessionToken);
        if (!cancelled) {
          setSuggestions(results);
          setSearchError("");
        }
      } catch (err) {
        if (!cancelled) {
          setSuggestions([]);
          setSearchError(err instanceof Error ? err.message : "Address search failed.");
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchText, showSuggestions, sessionToken]);

  function handleSearchChange(value: string) {
    setSearchText(value);
    setSuggestions([]);
    setSearching(true);
    setShowSuggestions(true);
  }

  function handleSearchFocus() {
    setSearching(true);
    setShowSuggestions(true);
  }

  function handleSearchBlur() {
    setShowSuggestions(false);
  }

  async function handleSelectAddress(address: AddressSuggestion) {
    setSearchText(address.label);
    setShowSuggestions(false);

    try {
      const details = await getAddressDetails(address.placeId, sessionToken);
      onSelect(details);
    } catch {
      onSelectError();
    } finally {
      setSessionToken(createSessionToken());
    }
  }

  const showList = showSuggestions && searchText.trim().length >= 3;

  return {
    searchText,
    setSearchText,
    suggestions,
    searching,
    searchError,
    showList,
    handleSearchChange,
    handleSearchFocus,
    handleSearchBlur,
    handleSelectAddress,
  };
}

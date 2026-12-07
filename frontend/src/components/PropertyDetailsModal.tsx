import { useState } from "react";
import searchIcon from "../assets/search.svg";
import bedIcon from "../assets/bed-icon.svg";
import bathIcon from "../assets/bath-icon.svg";
import carIcon from "../assets/car-icon.svg";
import areaIcon from "../assets/area-icon.svg";
import { updateListingCase } from "../services/listingCaseService";
import { useAddressSearch } from "../hooks/useAddressSearch";
import styles from "./PropertyDetailsModal.module.css";

import type { ListingCase } from "../types/listingCase";

const saleCategoryOptions = [
  { value: "ForSale", label: "For Sale" },
  { value: "Auction", label: "Auction" },
  { value: "ForRent", label: "For Rent" },
];

const propertyTypeOptions = [
  { value: "House", label: "House" },
  { value: "Townhouse", label: "Townhouse" },
  { value: "Villa", label: "Villa" },
  { value: "Unit", label: "Apartment / Unit" },
  { value: "Others", label: "Others" },
];

type PropertyDetailsModalProps = {
  listing: ListingCase;
  onClose: () => void;
  onSaved: (listing: ListingCase) => void;
};

function PropertyDetailsModal({ listing, onClose, onSaved }: PropertyDetailsModalProps) {
  const [street, setStreet] = useState(listing.street);
  const [city, setCity] = useState(listing.city);
  const [state, setState] = useState(listing.state);
  const [postcode, setPostcode] = useState(listing.postcode ? String(listing.postcode) : "");
  const [saleCategory, setSaleCategory] = useState(listing.saleCategory);
  const [propertyType, setPropertyType] = useState(listing.propertyType);
  const [bedrooms, setBedrooms] = useState(listing.bedrooms);
  const [bathrooms, setBathrooms] = useState(listing.bathrooms);
  const [garages, setGarages] = useState(listing.garages);
  const [floorArea, setFloorArea] = useState(String(listing.floorArea));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const {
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
  } = useAddressSearch({
    initialText: [listing.street, listing.city, listing.state].filter(Boolean).join(", "),
    onSelect: (details) => {
      setError("");
      setStreet(details.street);
      setCity(details.city);
      setState(details.state);
      setPostcode(details.postcode);
    },
    onSelectError: () => setError("Could not load the address details."),
  });

  function handleClearAddress() {
    setSearchText("");
    setStreet("");
    setCity("");
    setState("");
    setPostcode("");
  }

  const counters = [
    { label: "Bed", icon: bedIcon, value: bedrooms, setValue: setBedrooms },
    { label: "Bath", icon: bathIcon, value: bathrooms, setValue: setBathrooms },
    { label: "Car", icon: carIcon, value: garages, setValue: setGarages },
  ];

  async function handleSave() {
    if (
      street.trim() === "" ||
      city.trim() === "" ||
      state.trim() === "" ||
      !(Number(postcode) > 0)
    ) {
      setError("Please complete the property address.");
      return;
    }

    if (floorArea === "" || Number(floorArea) < 0) {
      setError("Please enter a valid area.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updatedListing = await updateListingCase(listing.id, {
        street: street.trim(),
        city: city.trim(),
        state: state.trim(),
        postcode: Number(postcode),
        saleCategory: saleCategory,
        propertyType: propertyType,
        bedrooms: bedrooms,
        bathrooms: bathrooms,
        garages: garages,
        floorArea: Number(floorArea),
      });

      onSaved(updatedListing);
    } catch {
      setError("Could not save property details.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Property details</h2>
            <p className={styles.subtitle}>
              Please take a moment to review and complete all property details.
            </p>
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Property Address</h3>
            <div className={styles.searchWrapper}>
              <label className={styles.searchBox}>
                <img src={searchIcon} alt="" width={20} height={20} />
                <input
                  type="search"
                  placeholder="Search the property address"
                  value={searchText}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                />
              </label>

              {showList && (
                <ul className={styles.suggestions}>
                  {searching && suggestions.length === 0 && (
                    <li className={styles.suggestionHint}>Searching...</li>
                  )}

                  {!searching && searchError && (
                    <li className={styles.suggestionHint}>{searchError}</li>
                  )}

                  {!searching && !searchError && suggestions.length === 0 && (
                    <li className={styles.suggestionHint}>No address found</li>
                  )}

                  {suggestions.map((address) => (
                    <li key={address.placeId}>
                      <button
                        type="button"
                        className={styles.suggestionItem}
                        onMouseDown={() => handleSelectAddress(address)}
                      >
                        {address.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label className={styles.field}>
              Address
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </label>

            <div className={styles.addressRow}>
              <label className={styles.field}>
                City
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
              <label className={styles.field}>
                State
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </label>
              <label className={styles.field}>
                Postal Code
                <input
                  type="number"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                />
              </label>
            </div>

            <div className={styles.clearRow}>
              <button
                type="button"
                className={styles.clearButton}
                onClick={handleClearAddress}
              >
                Clear all
              </button>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Property Status</h3>
            <div className={styles.options}>
              {saleCategoryOptions.map((option) => (
                <label key={option.value} className={styles.option}>
                  <input
                    type="radio"
                    name="saleCategory"
                    value={option.value}
                    checked={saleCategory === option.value}
                    onChange={(e) => setSaleCategory(e.target.value)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Property Type</h3>
            <div className={styles.options}>
              {propertyTypeOptions.map((option) => (
                <label key={option.value} className={styles.option}>
                  <input
                    type="radio"
                    name="propertyType"
                    value={option.value}
                    checked={propertyType === option.value}
                    onChange={(e) => setPropertyType(e.target.value)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </section>

          <section className={styles.basicSection}>
            <h3 className={styles.sectionTitle}>Basic Information</h3>
            <div className={styles.basicGrid}>
              {counters.map((counter) => (
                <div key={counter.label} className={styles.infoCard}>
                  <img src={counter.icon} alt="" width={36} height={36} />
                  <span>{counter.label}</span>
                  <div className={styles.stepper}>
                    <button
                      type="button"
                      onClick={() => counter.setValue(counter.value - 1)}
                      disabled={counter.value <= 0}
                    >
                      −
                    </button>
                    <span>{counter.value}</span>
                    <button
                      type="button"
                      onClick={() => counter.setValue(counter.value + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              <div className={styles.infoCard}>
                <img src={areaIcon} alt="" width={36} height={36} />
                <span>Area</span>
                <input
                  type="number"
                  min="0"
                  className={styles.areaInput}
                  value={floorArea}
                  onChange={(e) => setFloorArea(e.target.value)}
                />
                <span>m²</span>
              </div>
            </div>
          </section>
        </div>

        <div className={styles.footer}>
          {error && <p className={styles.error}>{error}</p>}
          <div className={styles.footerButtons}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.saveButton}
              onClick={handleSave}
              disabled={saving}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetailsModal;

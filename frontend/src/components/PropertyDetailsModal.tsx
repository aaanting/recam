import { useState } from "react";
import bedIcon from "../assets/bed-icon.svg";
import bathIcon from "../assets/bath-icon.svg";
import carIcon from "../assets/car-icon.svg";
import areaIcon from "../assets/area-icon.svg";
import { updateListingCase } from "../services/listingCaseService";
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
  const [saleCategory, setSaleCategory] = useState(listing.saleCategory);
  const [propertyType, setPropertyType] = useState(listing.propertyType);
  const [bedrooms, setBedrooms] = useState(listing.bedrooms);
  const [bathrooms, setBathrooms] = useState(listing.bathrooms);
  const [garages, setGarages] = useState(listing.garages);
  const [floorArea, setFloorArea] = useState(String(listing.floorArea));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const counters = [
    { label: "Bed", icon: bedIcon, value: bedrooms, setValue: setBedrooms },
    { label: "Bath", icon: bathIcon, value: bathrooms, setValue: setBathrooms },
    { label: "Car", icon: carIcon, value: garages, setValue: setGarages },
  ];

  async function handleSave() {
    if (floorArea === "" || Number(floorArea) < 0) {
      setError("Please enter a valid area.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updatedListing = await updateListingCase(listing.id, {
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
          <h2 className={styles.title}>Property details</h2>
          <button type="button" className={styles.closeButton} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className={styles.body}>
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
  );
}

export default PropertyDetailsModal;

import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getListingCaseById } from "../services/listingCaseService";
import photographyIcon from "../assets/photography-icon.svg";
import floorPlanIcon from "../assets/floorplan-icon.svg";
import videoIcon from "../assets/video-icon.svg";
import vrIcon from "../assets/vr-icon.svg";
import propertyDetailsIcon from "../assets/property-details-icon.svg";
import tickIcon from "../assets/tick.svg";
import PropertyDetailsModal from "../components/PropertyDetailsModal";
import Breadcrumb from "../components/Breadcrumb";
import styles from "./DeliveryPage.module.css";

import type { ListingCase } from "../types/listingCase";

function DeliveryPage() {
  const { id } = useParams();
  const [listing, setListing] = useState<ListingCase | null>(null);
  const [error, setError] = useState("");
  const [showPropertyDetails, setShowPropertyDetails] = useState(false);

  useEffect(() => {
    async function fetchListing() {
      try {
        const data = await getListingCaseById(id!);
        setListing(data);
      } catch {
        setError("Could not load listing case.");
      }
    }

    fetchListing();
  }, [id]);

  if (error) {
    return <main className={styles.page}>{error}</main>;
  }

  if (!listing) {
    return <main className={styles.page}>Loading...</main>;
  }

  const address = `${listing.street}, ${listing.city}, ${listing.state}, ${listing.postcode}`;

  const propertyDetailsFilled =
    listing.bedrooms > 0 ||
    listing.bathrooms > 0 ||
    listing.garages > 0 ||
    listing.floorArea > 0;

  const cards = [
    { name: "Photography", icon: photographyIcon, enabled: listing.hasPhotography, completed: false },
    { name: "Floor Plan", icon: floorPlanIcon, enabled: listing.hasFloorPlan, completed: false },
    { name: "Videography", icon: videoIcon, enabled: listing.hasVideography, completed: false },
    { name: "VR Tour", icon: vrIcon, enabled: listing.hasVRTour, completed: false },
    {
      name: "Property details",
      icon: propertyDetailsIcon,
      enabled: true,
      completed: propertyDetailsFilled,
      onClick: () => setShowPropertyDetails(true),
    },
  ];

  return (
    <main className={styles.page}>
      <Breadcrumb
        items={[
          { label: "Orders", to: "/dashboard" },
          { label: address, to: `/listing-cases/${id}` },
          { label: "Delivery" },
        ]}
      />

      <div className={styles.cards}>
        {cards.map((card) => (
          <button
            key={card.name}
            type="button"
            className={styles.card}
            disabled={!card.enabled}
            onClick={card.onClick}
          >
            {card.completed && (
              <img src={tickIcon} alt="Completed" className={styles.tick} />
            )}
            <img src={card.icon} alt="" width={40} height={40} />
            {card.name}
          </button>
        ))}
      </div>

      <button type="button" className={styles.deliveryButton}>
        Delivery
      </button>

      {showPropertyDetails && (
        <PropertyDetailsModal
          listing={listing}
          onClose={() => setShowPropertyDetails(false)}
          onSaved={(updatedListing) => {
            setListing(updatedListing);
            setShowPropertyDetails(false);
          }}
        />
      )}
    </main>
  );
}

export default DeliveryPage;

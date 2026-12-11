import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getListingCaseById, updateListingCaseStatus } from "../services/listingCaseService";
import { getMedia } from "../services/mediaService";
import photographyIcon from "../assets/photography-icon.svg";
import floorPlanIcon from "../assets/floorplan-icon.svg";
import videoIcon from "../assets/video-icon.svg";
import vrIcon from "../assets/vr-icon.svg";
import propertyDetailsIcon from "../assets/property-details-icon.svg";
import tickIcon from "../assets/tick.svg";
import PropertyDetailsModal from "../components/PropertyDetailsModal";
import UploadMediaModal from "../components/UploadMediaModal";
import VrTourModal from "../components/VrTourModal";
import Breadcrumb from "../components/Breadcrumb";
import styles from "./DeliveryPage.module.css";

import type { ListingCase } from "../types/listingCase";
import type { MediaAsset } from "../types/media";

type UploadType = "Photo" | "FloorPlan" | "Videography";

const uploadSettings = {
  Photo: {
    title: "Upload photography from computer",
    dropText: "Drop your images here to upload",
    accept: ".jpg,.jpeg,.png",
    multiple: true,
  },
  FloorPlan: {
    title: "Upload floor plan from computer",
    dropText: "Drop your floor plan here to upload",
    accept: ".jpg,.jpeg,.png",
    multiple: false,
  },
  Videography: {
    title: "Upload videography from computer",
    dropText: "Drop your video here to upload",
    accept: ".mp4,.mov",
    multiple: false,
  },
};

function DeliveryPage() {
  const { id } = useParams();
  const [listing, setListing] = useState<ListingCase | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [error, setError] = useState("");
  const [showPropertyDetails, setShowPropertyDetails] = useState(false);
  const [uploadMediaType, setUploadMediaType] = useState<UploadType | null>(null);
  const [showVrTour, setShowVrTour] = useState(false);
  const [delivering, setDelivering] = useState(false);
  const [deliveryError, setDeliveryError] = useState("");

  useEffect(() => {
    async function fetchListing() {
      try {
        const data = await getListingCaseById(id!);
        setListing(data);
      } catch {
        setError("Could not load listing case.");
      }
    }

    async function fetchMedia() {
      try {
        const data = await getMedia(Number(id));
        setMediaAssets(data);
      } catch {
        setMediaAssets([]);
      }
    }

    fetchListing();
    fetchMedia();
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

  const photoCount = mediaAssets.filter((media) => media.mediaType === "Photo").length;
  const floorPlanCount = mediaAssets.filter((media) => media.mediaType === "FloorPlan").length;
  const videoCount = mediaAssets.filter((media) => media.mediaType === "Videography").length;
  const vrTourCount = mediaAssets.filter((media) => media.mediaType === "VRTour").length;

  const cards = [
    {
      name: "Photography",
      icon: photographyIcon,
      enabled: listing.hasPhotography,
      completed: false,
      count: photoCount,
      onClick: () => setUploadMediaType("Photo"),
    },
    {
      name: "Floor Plan",
      icon: floorPlanIcon,
      enabled: listing.hasFloorPlan,
      completed: false,
      count: floorPlanCount,
      onClick: () => setUploadMediaType("FloorPlan"),
    },
    {
      name: "Videography",
      icon: videoIcon,
      enabled: listing.hasVideography,
      completed: false,
      count: videoCount,
      onClick: () => setUploadMediaType("Videography"),
    },
    {
      name: "VR Tour",
      icon: vrIcon,
      enabled: listing.hasVRTour,
      completed: false,
      count: vrTourCount,
      onClick: () => setShowVrTour(true),
    },
    {
      name: "Property details",
      icon: propertyDetailsIcon,
      enabled: true,
      completed: propertyDetailsFilled,
      onClick: () => setShowPropertyDetails(true),
    },
  ];

  const isScheduled = listing.listcaseStatus === "Scheduled";
  const allMediaUploaded = cards
    .filter((card) => card.enabled && card.count !== undefined)
    .every((card) => (card.count ?? 0) > 0);

  async function handleDelivery() {
    setDelivering(true);
    setDeliveryError("");

    try {
      const updatedListing = await updateListingCaseStatus(Number(id), "Pending");
      setListing(updatedListing);
    } catch {
      setDeliveryError("Delivery failed. Please try again.");
    }

    setDelivering(false);
  }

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
            {card.count !== undefined && card.count > 0 && (
              <span className={styles.countBadge}>{card.count}</span>
            )}
            <img src={card.icon} alt="" width={40} height={40} />
            {card.name}
          </button>
        ))}
      </div>

      <button
        type="button"
        className={styles.deliveryButton}
        disabled={!isScheduled || !allMediaUploaded || delivering}
        onClick={handleDelivery}
      >
        {delivering ? "Delivering..." : isScheduled ? "Delivery" : "Delivered"}
      </button>
      {deliveryError && <p className={styles.deliveryError}>{deliveryError}</p>}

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

      {uploadMediaType && (
        <UploadMediaModal
          title={uploadSettings[uploadMediaType].title}
          dropText={uploadSettings[uploadMediaType].dropText}
          accept={uploadSettings[uploadMediaType].accept}
          multiple={uploadSettings[uploadMediaType].multiple}
          listingCaseId={listing.id}
          mediaType={uploadMediaType}
          onClose={() => setUploadMediaType(null)}
          onUploaded={(uploaded) => {
            setMediaAssets([...mediaAssets, ...uploaded]);
            setUploadMediaType(null);
          }}
        />
      )}

      {showVrTour && (
        <VrTourModal
          listingCaseId={listing.id}
          onClose={() => setShowVrTour(false)}
          onAdded={(added) => {
            setMediaAssets([...mediaAssets, ...added]);
            setShowVrTour(false);
          }}
        />
      )}
    </main>
  );
}

export default DeliveryPage;

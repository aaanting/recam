import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getListingCaseById } from "../services/listingCaseService";
import { getMedia } from "../services/mediaService";
import ServiceIcon from "../components/ServiceIcon";
import penIcon from "../assets/pen.svg";
import downloadIcon from "../assets/download.svg";
import returnIcon from "../assets/return.svg";
import bedIcon from "../assets/bed-icon.svg";
import bathIcon from "../assets/bath-icon.svg";
import carIcon from "../assets/car-icon.svg";
import areaIcon from "../assets/area-icon.svg";
import styles from "./PropertyPage.module.css";

import type { ListingCase } from "../types/listingCase";
import type { MediaAsset } from "../types/media";

function PropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<ListingCase | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const listingData = await getListingCaseById(id!);
        const mediaData = await getMedia(Number(id));
        setListing(listingData);
        setMediaAssets(mediaData);
      } catch {
        setError("Could not load property.");
      }
    }

    fetchData();
  }, [id]);

  if (error) {
    return <main className={styles.page}>{error}</main>;
  }

  if (!listing) {
    return <main className={styles.page}>Loading...</main>;
  }

  const backButton = (
    <button
      type="button"
      className={styles.backButton}
      onClick={() => navigate("/my-property")}
    >
      <img src={returnIcon} alt="Back" width={32} height={32} />
    </button>
  );

  if (listing.listcaseStatus === "Scheduled") {
    const shootTime = new Date(listing.scheduleStart!).toLocaleString("en-AU", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    return (
      <main className={styles.page}>
        <div className={styles.toolbar}>{backButton}</div>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            {listing.street}, {listing.city}, {listing.state},{" "}
            {listing.postcode}
          </h2>
          <p className={styles.placeholder}>Shoot scheduled for {shootTime}</p>
          <p className={styles.placeholder}>
            Awaiting photography company to upload media.
          </p>
          <button onClick={() => navigate("/my-property")}>Return</button>
        </section>
      </main>
    );
  }

  const photos = mediaAssets.filter((media) => media.mediaType === "Photo");
  const floorPlans = mediaAssets.filter(
    (media) => media.mediaType === "FloorPlan",
  );
  const videos = mediaAssets.filter(
    (media) => media.mediaType === "Videography",
  );
  const vrTours = mediaAssets.filter((media) => media.mediaType === "VRTour");
  const cover = photos.find((photo) => photo.isHero) ?? photos[0];

  const sections = [
    {
      id: "description",
      label: "Property Description",
      show: true,
      content: (
        <>
          <h2 className={styles.sectionTitle}>Property Description</h2>
          <p className={styles.placeholder}>
            Please add property description here
          </p>
          <button type="button" className={styles.addLink}>
            Click to add
          </button>
        </>
      ),
    },
    {
      id: "photos",
      label: "Photos",
      show: photos.length > 0,
      content: (
        <>
          <h2 className={styles.sectionTitle}>Photography</h2>
          <div className={styles.photoGrid}>
            {photos.map((photo) => (
              <img key={photo.id} src={photo.mediaUrl} alt="Property" />
            ))}
          </div>
        </>
      ),
    },
    {
      id: "floor-plans",
      label: "Floor Plans",
      show: floorPlans.length > 0,
      content: (
        <>
          <h2 className={styles.sectionTitle}>Floor Plan</h2>
          {floorPlans.map((floorPlan) => (
            <img
              key={floorPlan.id}
              src={floorPlan.mediaUrl}
              alt="Floor plan"
              className={styles.wideMedia}
            />
          ))}
        </>
      ),
    },
    {
      id: "video",
      label: "Video",
      show: videos.length > 0,
      content: (
        <>
          <h2 className={styles.sectionTitle}>Videography</h2>
          {videos.map((video) => (
            <video
              key={video.id}
              src={video.mediaUrl}
              controls
              className={styles.wideMedia}
            />
          ))}
        </>
      ),
    },
    {
      id: "vr-tour",
      label: "VR Tour",
      show: vrTours.length > 0,
      content: (
        <>
          <h2 className={styles.sectionTitle}>VR Tour</h2>
          {vrTours.map((vrTour) =>
            vrTour.mediaUrl.toLowerCase().endsWith(".glb") ? (
              <a
                key={vrTour.id}
                href={vrTour.mediaUrl}
                className={styles.placeholder}
              >
                Download 3D model
              </a>
            ) : (
              <iframe
                key={vrTour.id}
                src={vrTour.mediaUrl}
                title="VR tour"
                className={styles.vrFrame}
              />
            ),
          )}
        </>
      ),
    },
    {
      id: "location",
      label: "Location",
      show: true,
      content: (
        <>
          <h2 className={styles.sectionTitle}>Location</h2>
          <p className={styles.placeholder}>
            {listing.street}, {listing.city}, {listing.state},{" "}
            {listing.postcode}
          </p>
        </>
      ),
    },
    {
      id: "contacts",
      label: "Contacts",
      show: true,
      content: (
        <>
          <h2 className={styles.sectionTitle}>Contact</h2>
          <p className={styles.placeholder}>Please add agents contact</p>
          <button type="button" className={styles.addLink}>
            Click to add
          </button>
        </>
      ),
    },
  ];

  const visibleSections = sections.filter((section) => section.show);

  function goToSection(sectionId: string) {
    setActiveSection(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className={styles.page}>
      <div className={styles.stickyHeader}>
        <div className={styles.toolbar}>
          {backButton}
          <button type="button" className={styles.downloadButton}>
            <img src={downloadIcon} alt="" width={16} height={16} />
            Download files
          </button>
          <div className={styles.toolbarRight}>
            <button type="button" className={styles.outlineButton}>
              Preview
            </button>
            <button type="button" className={styles.outlineButton}>
              <img src={penIcon} alt="" width={16} height={16} />
              Edit
            </button>
            <button type="button" className={styles.outlineButton}>
              Publish
            </button>
          </div>
        </div>

        <nav className={styles.sectionNav}>
          {visibleSections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={
                activeSection === section.id
                  ? `${styles.navItem} ${styles.navItemActive}`
                  : styles.navItem
              }
              onClick={() => goToSection(section.id)}
            >
              {section.label}
            </button>
          ))}
        </nav>
      </div>

      <section className={styles.hero}>
        <div className={styles.heroImage}>
          {cover && <img src={cover.mediaUrl} alt="Cover" />}
        </div>
        <div className={styles.heroInfo}>
          <span className={styles.category}>
            {listing.propertyType} for {listing.saleCategory}
          </span>
          <h1 className={styles.street}>{listing.street}</h1>
          <p className={styles.suburb}>
            {listing.city}, {listing.state}, {listing.postcode}
          </p>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <ServiceIcon icon={bedIcon} size={36} color="#fff" />
              {listing.bedrooms} Beds
            </div>
            <div className={styles.stat}>
              <ServiceIcon icon={bathIcon} size={36} color="#fff" />
              {listing.bathrooms} Baths
            </div>
            <div className={styles.stat}>
              <ServiceIcon icon={carIcon} size={36} color="#fff" />
              {listing.garages} Garages
            </div>
            <div className={styles.stat}>
              <ServiceIcon icon={areaIcon} size={36} color="#fff" />
              {listing.floorArea} m²
            </div>
          </div>
        </div>
      </section>

      {visibleSections.map((section) => (
        <section key={section.id} id={section.id} className={styles.section}>
          {section.content}
        </section>
      ))}
    </main>
  );
}

export default PropertyPage;

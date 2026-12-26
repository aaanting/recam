import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  getListingCaseById,
  getPublicProperty,
  updateSectionLayout,
} from "../services/listingCaseService";
import { getMedia } from "../services/mediaService";
import ServiceIcon from "../components/ServiceIcon";
import DescriptionModal from "../components/DescriptionModal";
import DescriptionText from "../components/DescriptionText";
import PropertyDetailsModal from "../components/PropertyDetailsModal";
import HeroMediaModal from "../components/HeroMediaModal";
import PhotoSelectModal from "../components/PhotoSelectModal";
import ContactModal from "../components/ContactModal";
import PublishModal from "../components/PublishModal";
import DownloadModal from "../components/DownloadModal";
import defaultAvatar from "../assets/default-avatar.png";
import callIcon from "../assets/call.svg";
import contactIcon from "../assets/contact.svg";
import modalStyles from "../components/PropertyDetailsModal.module.css";
import emailIcon from "../assets/email.svg";
import { getCaseContacts } from "../services/caseContactService";
import type { CaseContact } from "../types/caseContact";
import penIcon from "../assets/pen.svg";
import downloadIcon from "../assets/download.svg";
import returnIcon from "../assets/return.svg";
import upIcon from "../assets/up.svg";
import downIcon from "../assets/down.svg";
import visibleIcon from "../assets/visible.svg";
import invisibleIcon from "../assets/invisible.svg";
import bedIcon from "../assets/bed-icon.svg";
import bathIcon from "../assets/bath-icon.svg";
import carIcon from "../assets/car-icon.svg";
import areaIcon from "../assets/area-icon.svg";
import styles from "./PropertyPage.module.css";

import type { ListingCase } from "../types/listingCase";
import type { MediaAsset } from "../types/media";

const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const saleCategoryText: Record<string, string> = {
  ForSale: "for Sale",
  ForRent: "for Rent",
  Auction: "for Auction",
};

type PropertyPageProps = {
  isPublic?: boolean;
};

function PropertyPage({ isPublic = false }: PropertyPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<ListingCase | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [publicCover, setPublicCover] = useState<MediaAsset | null>(null);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showDescriptionModal, setShowDescriptionModal] = useState(false);
  const [showPropertyDetails, setShowPropertyDetails] = useState(false);
  const [showHeroModal, setShowHeroModal] = useState(false);
  const [showPhotoSelect, setShowPhotoSelect] = useState(false);
  const [contacts, setContacts] = useState<CaseContact[]>([]);
  const [showContactModal, setShowContactModal] = useState(false);
  const [selectedContactIds, setSelectedContactIds] = useState<number[]>([]);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [savingLayout, setSavingLayout] = useState(false);
  const [layoutError, setLayoutError] = useState("");
  const [isPreview, setIsPreview] = useState(isPublic);
  const [showContactPopup, setShowContactPopup] = useState(false);
  const [hiddenSections, setHiddenSections] = useState<string[]>([]);
  const [sectionOrder, setSectionOrder] = useState([
    "description",
    "photos",
    "floor-plans",
    "video",
    "vr-tour",
    "location",
    "contacts",
  ]);

  useEffect(() => {
    async function fetchPublicData() {
      try {
        const property = await getPublicProperty(Number(id));
        setListing(property);
        if (property.sectionOrder.length > 0) {
          setSectionOrder(property.sectionOrder);
        }
        setHiddenSections(property.hiddenSections);
        setPublicCover(property.cover);
        setMediaAssets(property.mediaAssets);
        setContacts(property.contacts);
        setSelectedContactIds(
          property.contacts.map((contact) => contact.contactId),
        );
      } catch {
        setError("Property not found.");
      }
    }

    async function fetchData() {
      try {
        const listingData = await getListingCaseById(id!);
        const mediaData = await getMedia(Number(id));
        const contactData = await getCaseContacts(Number(id));
        setListing(listingData);
        if (listingData.sectionOrder.length > 0) {
          setSectionOrder(listingData.sectionOrder);
        }
        setHiddenSections(listingData.hiddenSections);
        setMediaAssets(mediaData);
        setContacts(contactData);
        setSelectedContactIds(
          contactData
            .filter((contact) => contact.isSelected)
            .map((contact) => contact.contactId),
        );
      } catch {
        setError("Could not load property.");
      }
    }

    if (isPublic) {
      fetchPublicData();
    } else {
      fetchData();
    }
  }, [id, isPublic]);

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
      onClick={() => navigate("..", { relative: "path" })}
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
          <button onClick={() => navigate("..", { relative: "path" })}>
            Return
          </button>
        </section>
      </main>
    );
  }

  const publishButton = (
    <button
      type="button"
      className={styles.outlineButton}
      onClick={() => setShowPublishModal(true)}
    >
      Publish
    </button>
  );

  const showEditTools = isEditing && !isPreview;

  const photos = mediaAssets.filter((media) => media.mediaType === "Photo");
  const floorPlans = mediaAssets.filter(
    (media) => media.mediaType === "FloorPlan",
  );
  const videos = mediaAssets.filter(
    (media) => media.mediaType === "Videography",
  );
  const vrTours = mediaAssets.filter((media) => media.mediaType === "VRTour");
  const shownContacts = contacts.filter((contact) =>
    selectedContactIds.includes(contact.contactId),
  );
  const showContactButton =
    isPreview &&
    shownContacts.length > 0 &&
    !hiddenSections.includes("contacts");
  const selectedPhotos = photos.some((photo) => photo.isSelect)
    ? photos.filter((photo) => photo.isSelect)
    : photos;
  const heroOptions = [...videos, ...floorPlans, ...photos];
  const cover =
    publicCover ?? heroOptions.find((media) => media.isHero) ?? heroOptions[0];

  const contactList = (
    <div className={styles.contactList}>
      {shownContacts.map((contact) => (
        <div key={contact.contactId} className={styles.contactCard}>
          <img
            className={styles.contactPhoto}
            src={contact.profileUrl || defaultAvatar}
            alt=""
          />
          <div className={styles.contactInfo}>
            <span className={styles.contactName}>
              {contact.firstName} {contact.lastName}
            </span>
            <span className={styles.contactCompany}>{contact.companyName}</span>
          </div>
          <a className={styles.callButton} href={`tel:${contact.phoneNumber}`}>
            <img src={callIcon} alt="" />
            Call
          </a>
          <a className={styles.emailButton} href={`mailto:${contact.email}`}>
            <img src={emailIcon} alt="" />
            Email
          </a>
        </div>
      ))}
    </div>
  );

  const sections = [
    {
      id: "description",
      label: "Property Description",
      show: !isPreview || !!listing.description,
      editButton: "Edit",
      editHint: "Add property description",
      content: (
        <>
          <h2 className={styles.sectionTitle}>Property Description</h2>
          {listing.description ? (
            <DescriptionText
              key={listing.description}
              text={listing.description}
            />
          ) : (
            <>
              <p className={styles.placeholder}>
                Please add property description here
              </p>
              <button
                type="button"
                className={styles.addLink}
                onClick={() => setShowDescriptionModal(true)}
              >
                Click to add
              </button>
            </>
          )}
        </>
      ),
    },
    {
      id: "photos",
      label: "Photos",
      show: photos.length > 0,
      editButton: "Select display images",
      editHint: "Select the images you want to display here",
      content: (
        <>
          <h2 className={styles.sectionTitle}>Photography</h2>
          <div className={styles.photoGrid}>
            {selectedPhotos.map((photo) => (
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
      editButton: "",
      editHint: "",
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
      editButton: "",
      editHint: "",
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
      editButton: "",
      editHint: "",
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
      editButton: "",
      editHint: "",
      content: (
        <>
          <h2 className={styles.sectionTitle}>Location</h2>
          <p className={styles.placeholder}>
            {listing.street}, {listing.city}, {listing.state},{" "}
            {listing.postcode}
          </p>
          <iframe
            title="Property location"
            className={styles.map}
            src={`https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${encodeURIComponent(
              `${listing.street}, ${listing.city} ${listing.state} ${listing.postcode}`,
            )}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </>
      ),
    },
    {
      id: "contacts",
      label: "Contacts",
      show: !isPreview,
      editButton: "Edit",
      editHint: "Add agents contact",
      content: (
        <>
          <h2 className={styles.sectionTitle}>Contact</h2>
          {shownContacts.length === 0 ? (
            <>
              <p className={styles.placeholder}>Please add agents contact</p>
              <button
                type="button"
                className={styles.addLink}
                onClick={() => setShowContactModal(true)}
              >
                Click to add
              </button>
            </>
          ) : (
            contactList
          )}
        </>
      ),
    },
  ];

  const visibleSections = sections
    .filter((section) => section.show)
    .filter((section) => !isPreview || !hiddenSections.includes(section.id))
    .sort((a, b) => sectionOrder.indexOf(a.id) - sectionOrder.indexOf(b.id));

  async function saveLayout(newOrder: string[], newHidden: string[]) {
    setSavingLayout(true);
    setLayoutError("");

    try {
      await updateSectionLayout(Number(id), newOrder, newHidden);
      setSectionOrder(newOrder);
      setHiddenSections(newHidden);
    } catch {
      setLayoutError("Could not save the layout. Please try again.");
    }
    setSavingLayout(false);
  }

  function moveSection(index: number, step: number) {
    const fromId = visibleSections[index].id;
    const toId = visibleSections[index + step].id;
    const newOrder = [...sectionOrder];
    newOrder[sectionOrder.indexOf(fromId)] = toId;
    newOrder[sectionOrder.indexOf(toId)] = fromId;
    saveLayout(newOrder, hiddenSections);
  }

  function renderEditOverlay(
    buttonText: string,
    hint: string,
    onClick?: () => void,
    disabled = false,
  ) {
    return (
      <div className={styles.editOverlay}>
        {buttonText && (
          <button
            type="button"
            className={styles.editButton}
            onClick={onClick}
            disabled={disabled}
          >
            {buttonText === "Edit" && (
              <img src={penIcon} alt="" width={14} height={14} />
            )}
            {buttonText}
          </button>
        )}
        {hint && <p className={styles.editHint}>{hint}</p>}
      </div>
    );
  }

  function openPreview() {
    setIsPreview(true);
    window.scrollTo(0, 0);
  }

  function showSaved() {
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  }

  function toggleHidden(sectionId: string) {
    if (hiddenSections.includes(sectionId)) {
      saveLayout(
        sectionOrder,
        hiddenSections.filter((id) => id !== sectionId),
      );
    } else {
      saveLayout(sectionOrder, [...hiddenSections, sectionId]);
    }
  }

  function goToSection(sectionId: string) {
    setActiveSection(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className={styles.page}>
      {!isPublic && (
        <div className={styles.stickyHeader}>
          {isPreview ? (
            <div className={styles.toolbar}>
              <div className={styles.toolbarRight}>
                <button
                  type="button"
                  className={styles.outlineButton}
                  onClick={() => setIsPreview(false)}
                >
                  Exit
                </button>
                {publishButton}
              </div>
            </div>
          ) : isEditing ? (
            <div className={styles.toolbar}>
              <div className={styles.toolbarRight}>
                <button
                  type="button"
                  className={styles.outlineButton}
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.outlineButton}
                  onClick={openPreview}
                >
                  Preview
                </button>
                {publishButton}
              </div>
            </div>
          ) : (
            <div className={styles.toolbar}>
              {backButton}
              <div className={styles.downloadArea}>
                <button
                  type="button"
                  className={styles.downloadButton}
                  onClick={() => setShowDownloadModal(!showDownloadModal)}
                >
                  <img src={downloadIcon} alt="" width={16} height={16} />
                  Download files
                </button>
                {showDownloadModal && (
                  <DownloadModal
                    listingCaseId={listing.id}
                    mediaAssets={mediaAssets}
                    onClose={() => setShowDownloadModal(false)}
                  />
                )}
              </div>
              <div className={styles.toolbarRight}>
                <button
                  type="button"
                  className={styles.outlineButton}
                  onClick={openPreview}
                >
                  Preview
                </button>
                <button
                  type="button"
                  className={styles.outlineButton}
                  onClick={() => setIsEditing(true)}
                >
                  <img src={penIcon} alt="" width={16} height={16} />
                  Edit
                </button>
                {publishButton}
              </div>
            </div>
          )}

          {!isEditing && !isPreview && (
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
          )}
        </div>
      )}

      <section className={styles.hero}>
        <div className={styles.heroImage}>
          {cover?.mediaType === "Videography" && (
            <video src={cover.mediaUrl} autoPlay muted loop />
          )}
          {cover && cover.mediaType !== "Videography" && (
            <img src={cover.mediaUrl} alt="Cover" />
          )}
          {showEditTools &&
            renderEditOverlay(
              "Edit",
              "Select a cover media to be displayed on the first page",
              () => setShowHeroModal(true),
            )}
        </div>
        <div className={styles.heroInfo}>
          <span className={styles.category}>
            {listing.propertyType} {saleCategoryText[listing.saleCategory]}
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
          {showEditTools &&
            renderEditOverlay("Edit", "Add property details", () =>
              setShowPropertyDetails(true),
            )}
        </div>
      </section>

      {visibleSections.map((section, index) => (
        <section key={section.id} id={section.id} className={styles.section}>
          {section.content}
          {showEditTools && (
            <>
              {renderEditOverlay(
                section.editButton,
                section.editHint,
                section.id === "description"
                  ? () => setShowDescriptionModal(true)
                  : section.id === "photos"
                    ? () => setShowPhotoSelect(true)
                    : section.id === "contacts"
                      ? () => setShowContactModal(true)
                      : undefined,
                hiddenSections.includes(section.id),
              )}
              <div className={styles.sectionControls}>
                <button
                  type="button"
                  className={styles.controlButton}
                  aria-label="Move up"
                  onClick={() => moveSection(index, -1)}
                  disabled={
                    savingLayout ||
                    index === 0 ||
                    hiddenSections.includes(section.id)
                  }
                >
                  <img src={upIcon} alt="" width={24} height={24} />
                </button>
                <button
                  type="button"
                  className={styles.controlButton}
                  aria-label="Move down"
                  onClick={() => moveSection(index, 1)}
                  disabled={
                    savingLayout ||
                    index === visibleSections.length - 1 ||
                    hiddenSections.includes(section.id)
                  }
                >
                  <img src={downIcon} alt="" width={24} height={24} />
                </button>
                <button
                  type="button"
                  className={styles.controlButton}
                  aria-label={
                    hiddenSections.includes(section.id)
                      ? "Show section"
                      : "Hide section"
                  }
                  onClick={() => toggleHidden(section.id)}
                  disabled={savingLayout}
                >
                  <img
                    src={
                      hiddenSections.includes(section.id)
                        ? invisibleIcon
                        : visibleIcon
                    }
                    alt=""
                    width={24}
                    height={24}
                  />
                </button>
              </div>
            </>
          )}
        </section>
      ))}

      {showDescriptionModal && (
        <DescriptionModal
          listingCaseId={listing.id}
          initialText={listing.description ?? ""}
          onClose={() => setShowDescriptionModal(false)}
          onSaved={(updatedListing) => {
            setListing(updatedListing);
            setShowDescriptionModal(false);
          }}
        />
      )}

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

      {showHeroModal && cover && (
        <HeroMediaModal
          mediaList={heroOptions}
          currentHeroId={cover.id}
          onClose={() => setShowHeroModal(false)}
          onSaved={(heroId) => {
            setMediaAssets(
              mediaAssets.map((media) => ({
                ...media,
                isHero: media.id === heroId,
              })),
            );
            setShowHeroModal(false);
            showSaved();
          }}
        />
      )}

      {showPhotoSelect && (
        <PhotoSelectModal
          listingCaseId={listing.id}
          photos={photos}
          initialSelectedIds={selectedPhotos.map((photo) => photo.id)}
          onClose={() => setShowPhotoSelect(false)}
          onSaved={(selectedIds) => {
            setMediaAssets(
              mediaAssets.map((media) =>
                media.mediaType === "Photo"
                  ? { ...media, isSelect: selectedIds.includes(media.id) }
                  : media,
              ),
            );
            setShowPhotoSelect(false);
            showSaved();
          }}
        />
      )}

      {showContactModal && (
        <ContactModal
          listingCaseId={listing.id}
          contacts={contacts}
          onClose={() => setShowContactModal(false)}
          initialSelectedIds={selectedContactIds}
          onChange={setContacts}
          onSaved={(selectedIds) => {
            setSelectedContactIds(selectedIds);
            setShowContactModal(false);
            showSaved();
          }}
        />
      )}

      {showContactButton && (
        <button
          type="button"
          className={styles.floatingContact}
          onClick={() => setShowContactPopup(true)}
        >
          <img src={contactIcon} alt="" width={24} height={24} />
          Contact
        </button>
      )}

      {showContactPopup && (
        <div className={modalStyles.overlay}>
          <div
            className={modalStyles.modal}
            role="dialog"
            aria-label="Agents contact"
          >
            <div className={styles.contactPopup}>
              <button
                type="button"
                className={`${modalStyles.closeButton} ${styles.popupClose}`}
                aria-label="Close"
                onClick={() => setShowContactPopup(false)}
              >
                ✕
              </button>
              {contactList}
            </div>
          </div>
        </div>
      )}

      {showPublishModal && (
        <PublishModal
          listing={listing}
          onClose={() => setShowPublishModal(false)}
          onPublished={setListing}
        />
      )}

      {layoutError && (
        <div className={styles.toast} role="alert">
          {layoutError}
        </div>
      )}

      {showSavedToast && (
        <div className={styles.toast} role="status">
          <span className={styles.toastIcon}>✓</span>
          Saved successfully!
        </div>
      )}
    </main>
  );
}

export default PropertyPage;

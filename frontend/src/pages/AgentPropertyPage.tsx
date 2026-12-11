import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getListingCases } from "../services/listingCaseService";
import StatusBadge from "../components/StatusBadge";
import ServiceTag from "../components/ServiceTag";
import { serviceItemOptions } from "../constants/serviceItems";
import searchIcon from "../assets/search.svg";
import styles from "./AgentPropertyPage.module.css";

import type { ListingCase } from "../types/listingCase";

const statusTabs = ["All", "Scheduled", "Pending", "Delivered"];

type AgentPropertyPageProps = {
  onLogout: () => void;
};

function AgentPropertyPage({ onLogout }: AgentPropertyPageProps) {
  const navigate = useNavigate();
  const [listings, setListings] = useState<ListingCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  useEffect(() => {
    async function fetchListings() {
      try {
        const data = await getListingCases();
        setListings(data);
      } catch {
        setError("Could not load orders.");
      } finally {
        setLoading(false);
      }
    }

    fetchListings();
  }, []);

  const shownListings =
    selectedStatus === "All"
      ? listings
      : listings.filter((listing) => listing.listcaseStatus === selectedStatus);

  const hasPending = listings.some((listing) => listing.listcaseStatus === "Pending");

  function formatOrderNumber(id: number) {
    return String(id).padStart(12, "0").match(/.{3}/g)!.join("-");
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatAddress(listing: ListingCase) {
    return `${listing.street}, ${listing.city}, ${listing.state}, ${listing.postcode}`;
  }

  function getServiceItems(listing: ListingCase) {
    return serviceItemOptions.filter(
      (option) =>
        (option.name === "Photography" && listing.hasPhotography) ||
        (option.name === "Floor Plan" && listing.hasFloorPlan) ||
        (option.name === "Videography" && listing.hasVideography) ||
        (option.name === "VR Tour" && listing.hasVRTour),
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.greetingRow}>
            <p className={styles.greeting}>Hi, Welcome</p>
            <button type="button" className={styles.logoutButton} onClick={onLogout}>
              Logout
            </button>
          </div>

          <div className={styles.titleRow}>
            <h1 className={styles.title}>My Order</h1>
            <label className={styles.searchBar}>
              <img src={searchIcon} alt="" width={24} height={24} />
              <input type="search" placeholder="Search My Order" />
            </label>
          </div>
        </div>
      </header>

      <div className={styles.layout}>
        <nav className={styles.tabs}>
          {statusTabs.map((status) => (
            <button
              key={status}
              type="button"
              className={
                selectedStatus === status ? `${styles.tab} ${styles.tabActive}` : styles.tab
              }
              onClick={() => setSelectedStatus(status)}
            >
              {status}
              {status === "Pending" && hasPending && (
                <span className={styles.newBadge}>New</span>
              )}
            </button>
          ))}
        </nav>

        <div className={styles.cards}>
          {loading && <p className={styles.message}>Loading...</p>}

          {!loading && error && <p className={styles.message}>{error}</p>}

          {!loading && !error && shownListings.length === 0 && (
            <p className={styles.message}>No orders found.</p>
          )}

          {!loading &&
            !error &&
            shownListings.map((listing) => (
              <article key={listing.id} className={styles.card}>
                <div className={styles.badge}>
                  <StatusBadge status={listing.listcaseStatus} />
                </div>

                <div className={styles.cardHeader}>
                  <p className={styles.orderNumber}>
                    Order # {formatOrderNumber(listing.id)}
                  </p>
                  <p className={styles.orderedOn}>
                    Ordered on {formatDate(listing.createdAt)}
                  </p>
                </div>

                <h2 className={styles.address}>{formatAddress(listing)}</h2>

                <div className={styles.tags}>
                  {getServiceItems(listing).map((option) => (
                    <ServiceTag
                      key={option.name}
                      name={option.name}
                      icon={option.icon}
                      compact
                    />
                  ))}
                </div>

                <div className={styles.detailsRow}>
                  <button
                    type="button"
                    className={styles.detailsLink}
                    onClick={() => navigate(`/my-property/${listing.id}`)}
                  >
                    View order details »
                  </button>
                </div>
              </article>
            ))}
        </div>
      </div>
    </main>
  );
}

export default AgentPropertyPage;

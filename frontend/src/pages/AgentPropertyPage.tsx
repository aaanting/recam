import { useEffect, useState } from "react";
import { getListingCases } from "../services/listingCaseService";
import styles from "./AgentPropertyPage.module.css";
import StatusBadge from "../components/StatusBadge";

import type { ListingCase } from "../types/listingCase";

const statusTabs = ["All", "Scheduled", "Pending", "Delivered"];

type AgentPropertyPageProps = {
  onLogout: () => void;
};

function AgentPropertyPage({ onLogout }: AgentPropertyPageProps) {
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
        setError("Could not load properties.");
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

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatAddress(listing: ListingCase) {
    return `${listing.street}, ${listing.city}, ${listing.state}, ${listing.postcode}`;
  }

  return (
    <main>
      <button type="button" onClick={onLogout}>
        Logout
      </button>

      <h1>My Property</h1>

      <input type="search" placeholder="Search My Property" />

      <div className={styles.layout}>
        <div className={styles.tabs}>
          {statusTabs.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              disabled={selectedStatus === status}
            >
              {status}
            </button>
          ))}
        </div>

        <div className={styles.cards}>
          {loading && <p>Loading...</p>}

          {!loading && error && <p>{error}</p>}

          {!loading && !error && shownListings.length === 0 && (
            <p>No properties found.</p>
          )}

          {!loading &&
            !error &&
            shownListings.map((listing) => (
              <div key={listing.id}>
                <StatusBadge status={listing.listcaseStatus} />
                <p>Property # {listing.id}</p>
                <p>Created on {formatDate(listing.createdAt)}</p>
                <h2>{formatAddress(listing)}</h2>
              </div>
            ))}
        </div>
      </div>
    </main>
  );
}

export default AgentPropertyPage;

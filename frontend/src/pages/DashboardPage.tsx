import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  deleteListingCase,
  getListingCases,
} from "../services/listingCaseService";
import searchIcon from "../assets/search.svg";
import actionIcon from "../assets/action-icon.svg";
import styles from "./DashboardPage.module.css";
import StatusBadge from "../components/StatusBadge";

import type { ListingCase } from "../types/listingCase";

function DashboardPage() {
  const [listings, setListings] = useState<ListingCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchListings() {
      try {
        const data = await getListingCases();
        setListings(data);
      } catch {
        setError("Could not load listing cases.");
      } finally {
        setLoading(false);
      }
    }

    fetchListings();
  }, []);

  function toggleMenu(id: number) {
    setOpenMenuId(openMenuId === id ? null : id);
  }

  async function handleDelete(id: number) {
    setDeletingId(null);
    setDeleteError("");

    try {
      await deleteListingCase(id);
      const data = await getListingCases();
      setListings(data);
    } catch {
      setDeleteError("Could not delete listing case.");
    }
  }

  function formatDate(date: string) {
    const parts = date.slice(0, 10).split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  // The client is the first agent assigned to the listing case
  function formatClientName(listing: ListingCase) {
    if (!listing.agents || listing.agents.length === 0) {
      return "-";
    }
    const agent = listing.agents[0];
    return `${agent.agentFirstName} ${agent.agentLastName}`;
  }

  function formatAddress(listing: ListingCase) {
    return `${listing.street}, ${listing.city}, ${listing.state}, ${listing.postcode}`;
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Hi, welcome User</h1>

      <div className={styles.toolbar}>
        <label className={styles.searchBar}>
          <img src={searchIcon} alt="" width={20} height={20} />

          <input
            className={styles.search}
            type="search"
            aria-label="Search listing cases"
            placeholder="Search from listing case"
          />
        </label>

        <button
          className={styles.primaryButton}
          type="button"
          onClick={() => navigate("/listing-cases/new")}
        >
          + Create Property
        </button>
      </div>

      {deleteError && <p className={styles.errorText}>{deleteError}</p>}

      {deletingId !== null && (
        <div>
          <p>Delete this listing case?</p>
          <button type="button" onClick={() => handleDelete(deletingId)}>
            Delete
          </button>
          <button type="button" onClick={() => setDeletingId(null)}>
            Cancel
          </button>
        </div>
      )}

      <div className={styles.tableContainer}>
        <table className={styles.table} aria-label="Listing cases">
          <thead>
            <tr>
              <th>Property #</th>
              <th>Client Name</th>
              <th>Property Address</th>
              <th>Created At</th>
              <th>Status</th>
              <th className={styles.actions}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={6}>Loading listing cases...</td>
              </tr>
            )}

            {!loading && error && (
              <tr>
                <td colSpan={6}>{error}</td>
              </tr>
            )}

            {!loading && !error && listings.length === 0 && (
              <tr>
                <td colSpan={6}>No listing cases found.</td>
              </tr>
            )}

            {!loading &&
              !error &&
              listings.map((listing) => (
                <tr key={listing.id}>
                  <td>{String(listing.id).padStart(6, "0")}</td>
                  <td>{formatClientName(listing)}</td>
                  <td>{formatAddress(listing)}</td>
                  <td>{formatDate(listing.createdAt)}</td>
                  <td>
                    <StatusBadge status={listing.listcaseStatus} />
                  </td>
                  <td className={styles.actions}>
                    <div className={styles.menuWrapper}>
                      <button
                        type="button"
                        className={styles.moreButton}
                        onClick={() => toggleMenu(listing.id)}
                      >
                        <img
                          src={actionIcon}
                          alt="Actions"
                          width={16}
                          height={4}
                        />
                      </button>

                      {openMenuId === listing.id && (
                        <div className={styles.menu}>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/listing-cases/${listing.id}`)
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setDeletingId(listing.id);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export default DashboardPage;

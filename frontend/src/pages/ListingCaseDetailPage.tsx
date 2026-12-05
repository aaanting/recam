import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getListingCaseById } from "../services/listingCaseService";
import styles from "./ListingCaseDetailPage.module.css";

import type { ListingCase } from "../types/listingCase";

function ListingCaseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<ListingCase | null>(null);
  const [error, setError] = useState("");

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

  return (
    <main className={styles.page}>
      <p>
        <Link to="/dashboard">Property</Link> &gt; {address}
      </p>

      <div className={styles.cards}>
        <button type="button">Photography</button>
        <button type="button">Floor Plan</button>
        <button type="button">Videography</button>
        <button type="button">VR Tour</button>

        <button
          type="button"
          onClick={() => navigate(`/listing-cases/${id}/agents`)}
        >
          Agents
        </button>

        <button type="button">
          Property details
        </button>
      </div>
    </main>
  );
}

export default ListingCaseDetailPage;

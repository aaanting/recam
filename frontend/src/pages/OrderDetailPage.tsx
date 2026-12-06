import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  getListingCaseAgents,
  getListingCaseById,
} from "../services/listingCaseService";
import { formatTime } from "../utils/formatTime";
import StatusBadge from "../components/StatusBadge";
import Breadcrumb from "../components/Breadcrumb";
import { serviceItemOptions } from "../constants/serviceItems";
import styles from "./OrderDetailPage.module.css";

import type { Agent } from "../types/agent";
import type { ListingCase } from "../types/listingCase";

function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<ListingCase | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const data = await getListingCaseById(id!);
        setListing(data);

        // The client is the agent assigned to this listing case
        const agentData = await getListingCaseAgents(id!);
        setAgents(agentData);
      } catch {
        setError("Could not load order.");
      }
    }

    fetchOrder();
  }, [id]);

  if (error) {
    return <main className={styles.page}>{error}</main>;
  }

  if (!listing) {
    return <main className={styles.page}>Loading...</main>;
  }

  const address = `${listing.street}, ${listing.city}, ${listing.state}, ${listing.postcode}`;

  const orderNumber = String(listing.id)
    .padStart(12, "0")
    .match(/.{3}/g)!
    .join("-");

  const orderedOn = new Date(listing.createdAt).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const clientName =
    agents.length > 0
      ? `${agents[0].agentFirstName} ${agents[0].agentLastName} ( ${agents[0].email} )`
      : "-";

  function toMinutes(dateTime: string) {
    const hour = Number(dateTime.slice(11, 13));
    const minute = Number(dateTime.slice(14, 16));
    return hour * 60 + minute;
  }

  const scheduleText =
    listing.scheduleStart && listing.scheduleEnd
      ? `${listing.scheduleStart.slice(0, 10)}   ${formatTime(toMinutes(listing.scheduleStart)).replace(" ", "")} - ${formatTime(toMinutes(listing.scheduleEnd)).replace(" ", "")}`
      : "-";

  const serviceItems: string[] = [];
  if (listing.hasPhotography) serviceItems.push("Photography");
  if (listing.hasFloorPlan) serviceItems.push("Floor Plan");
  if (listing.hasVideography) serviceItems.push("Videography");
  if (listing.hasVRTour) serviceItems.push("VR Tour");

  const selectedServiceItems = serviceItemOptions.filter((option) =>
    serviceItems.includes(option.name),
  );

  return (
    <main className={styles.page}>
      <Breadcrumb items={[{ label: "Orders", to: "/dashboard" }, { label: address }]} />

      <div className={styles.content}>
        <div className={styles.card}>
          <p className={styles.orderNumber}>Order # {orderNumber}</p>
          <p className={styles.orderedOn}>Ordered on {orderedOn}</p>

          <div className={styles.details}>
            <div>
              <h3 className={styles.label}>Client name</h3>
              <p className={styles.value}>{clientName}</p>
            </div>

            <div>
              <h3 className={styles.label}>Property address</h3>
              <p className={styles.value}>{address}</p>
            </div>

            <div>
              <h3 className={styles.label}>Scheduled time</h3>
              <p className={styles.value}>{scheduleText}</p>
            </div>

            <div>
              <h3 className={styles.label}>Service staff</h3>
              <p className={styles.value}>{listing.serviceStaff || "-"}</p>
            </div>

            <div>
              <h3 className={styles.label}>Service item</h3>
              <div className={styles.tags}>
                {selectedServiceItems.map((option) => (
                  <span key={option.name} className={styles.tag}>
                    <span
                      className={styles.tagIcon}
                      style={{
                        maskImage: `url("${option.icon}")`,
                        WebkitMaskImage: `url("${option.icon}")`,
                      }}
                    />
                    {option.name}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className={styles.label}>Status</h3>
              <StatusBadge status={listing.listcaseStatus} />
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.editLink}
          onClick={() => navigate(`/listing-cases/${id}/edit`)}
        >
          Edit details
        </button>

        <button
          type="button"
          className={styles.deliveryButton}
          onClick={() => navigate(`/listing-cases/${id}/delivery`)}
        >
          Delivery
        </button>
      </div>
    </main>
  );
}

export default OrderDetailPage;

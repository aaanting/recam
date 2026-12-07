import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getCompanyAgents } from "../services/agentService";
import {
  createListingCase,
  getListingCaseAgents,
  getListingCaseById,
  updateOrderDetails,
} from "../services/listingCaseService";
import OrderDetailsModal from "../components/OrderDetailsModal";
import TimeRangePicker from "../components/TimeRangePicker";
import { formatTime } from "../utils/formatTime";
import searchIcon from "../assets/search.svg";
import dateIcon from "../assets/date-icon.svg";
import staffIcon from "../assets/staff-icon.svg";
import { serviceItemOptions } from "../constants/serviceItems";
import { useAddressSearch } from "../hooks/useAddressSearch";
import Breadcrumb from "../components/Breadcrumb";
import styles from "./CreateListingCasePage.module.css";

import type { Agent } from "../types/agent";

function CreateListingCasePage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = id !== undefined;
  const [clientName, setClientName] = useState("");
  const [companyAgents, setCompanyAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [showClientList, setShowClientList] = useState(false);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postcode, setPostcode] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [serviceStaff, setServiceStaff] = useState("");
  const [serviceItems, setServiceItems] = useState<string[]>([]);
  const [formError, setFormError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const addressSearch = useAddressSearch({
    onSelect: (details) => {
      setFormError("");
      setStreet(details.street);
      setCity(details.city);
      setState(details.state);
      setPostcode(details.postcode);
    },
    onSelectError: () => setFormError("Could not load the address details."),
  });

  useEffect(() => {
    async function fetchCompanyAgents() {
      try {
        const data = await getCompanyAgents();
        setCompanyAgents(data);
      } catch {
        setFormError("Could not load clients.");
      }
    }

    fetchCompanyAgents();
  }, []);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    async function fetchOrder() {
      try {
        const listing = await getListingCaseById(id!);
        setStreet(listing.street);
        setCity(listing.city);
        setState(listing.state);
        setPostcode(String(listing.postcode));
        setServiceStaff(listing.serviceStaff ?? "");

        if (listing.scheduleStart && listing.scheduleEnd) {
          setScheduleDate(listing.scheduleStart.slice(0, 10));
          setStartTime(toMinutes(listing.scheduleStart));
          setEndTime(toMinutes(listing.scheduleEnd));
        }

        const items: string[] = [];
        if (listing.hasPhotography) items.push("Photography");
        if (listing.hasFloorPlan) items.push("Floor Plan");
        if (listing.hasVideography) items.push("Videography");
        if (listing.hasVRTour) items.push("VR Tour");
        setServiceItems(items);

        const agents = await getListingCaseAgents(id!);
        if (agents.length > 0) {
          setSelectedAgent(agents[0]);
          setClientName(formatAgent(agents[0]));
        }
      } catch {
        setFormError("Could not load order.");
      }
    }

    fetchOrder();
  }, [id, isEditing]);

  const searchText = clientName.trim().toLowerCase();
  const matchedAgents = companyAgents.filter((agent) => {
    const name = `${agent.agentFirstName} ${agent.agentLastName}`.toLowerCase();
    const email = (agent.email ?? "").toLowerCase();
    return name.includes(searchText) || email.includes(searchText);
  });

  function formatAgent(agent: Agent) {
    return `${agent.agentFirstName} ${agent.agentLastName} ( ${agent.email} )`;
  }

  function handleClientChange(value: string) {
    setClientName(value);
    setSelectedAgent(null);
    setShowClientList(true);
  }

  function handleSelectAgent(agent: Agent) {
    setSelectedAgent(agent);
    setClientName(formatAgent(agent));
    setShowClientList(false);
  }

  const canCreate =
    selectedAgent !== null &&
    street.trim() !== "" &&
    city.trim() !== "" &&
    state.trim() !== "" &&
    postcode !== "" &&
    serviceItems.length > 0;

  function toggleServiceItem(item: string) {
    if (serviceItems.includes(item)) {
      setServiceItems(serviceItems.filter((selected) => selected !== item));
    } else {
      setServiceItems([...serviceItems, item]);
    }
  }

  const hasSchedule =
    scheduleDate !== "" && startTime !== null && endTime !== null;

  const scheduleText = hasSchedule
    ? `${scheduleDate}   ${formatTime(startTime).replace(" ", "")} - ${formatTime(endTime).replace(" ", "")}`
    : "";

  function toMinutes(dateTime: string) {
    const hour = Number(dateTime.slice(11, 13));
    const minute = Number(dateTime.slice(14, 16));
    return hour * 60 + minute;
  }

  function toDateTime(date: string, minutes: number) {
    const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
    const minute = String(minutes % 60).padStart(2, "0");
    return `${date}T${hour}:${minute}:00`;
  }

  async function handleCreate() {
    setFormError("");
    setSubmitting(true);

    try {
      const newListingCase = await createListingCase({
        title: street,
        description: street,
        street: street,
        city: city,
        state: state,
        postcode: Number(postcode),
        longitude: 0,
        latitude: 0,
        price: 0,
        bedrooms: 0,
        bathrooms: 0,
        garages: 0,
        floorArea: 0,
        propertyType: "House",
        saleCategory: "ForSale",
        agentId: selectedAgent ? selectedAgent.id : null,
        serviceStaff: serviceStaff.trim() || null,
        scheduleStart: hasSchedule ? toDateTime(scheduleDate, startTime) : null,
        scheduleEnd: hasSchedule ? toDateTime(scheduleDate, endTime) : null,
        hasPhotography: serviceItems.includes("Photography"),
        hasFloorPlan: serviceItems.includes("Floor Plan"),
        hasVideography: serviceItems.includes("Videography"),
        hasVRTour: serviceItems.includes("VR Tour"),
      });

      navigate(`/listing-cases/${newListingCase.id}`);
    } catch {
      setShowConfirm(false);
      setFormError("Could not create listing case.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSave() {
    if (!selectedAgent) {
      return;
    }

    setFormError("");
    setSubmitting(true);

    try {
      await updateOrderDetails(Number(id), {
        agentId: selectedAgent.id,
        street: street,
        city: city,
        state: state,
        postcode: Number(postcode),
        serviceStaff: serviceStaff.trim() || null,
        scheduleStart: hasSchedule ? toDateTime(scheduleDate, startTime) : null,
        scheduleEnd: hasSchedule ? toDateTime(scheduleDate, endTime) : null,
        hasPhotography: serviceItems.includes("Photography"),
        hasFloorPlan: serviceItems.includes("Floor Plan"),
        hasVideography: serviceItems.includes("Videography"),
        hasVRTour: serviceItems.includes("VR Tour"),
      });

      navigate(`/listing-cases/${id}`);
    } catch {
      setFormError("Could not save order details.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <Breadcrumb
        items={
          isEditing
            ? [
                { label: "Orders", to: "/dashboard" },
                { label: "Order Details", to: `/listing-cases/${id}` },
                { label: "Edit Order" },
              ]
            : [
                { label: "Orders", to: "/dashboard" },
                { label: "Create New Order" },
              ]
        }
      />

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          if (isEditing) {
            handleSave();
          } else {
            setShowConfirm(true);
          }
        }}
      >
        <section>
          <h2 className={styles.label}>Client name</h2>
          <div className={styles.searchWrapper}>
            <label className={styles.inputBox}>
              <img src={searchIcon} alt="" width={20} height={20} />
              <input
                type="search"
                placeholder="Search client name/email"
                value={clientName}
                onChange={(e) => handleClientChange(e.target.value)}
                onFocus={() => setShowClientList(true)}
                onBlur={() => setShowClientList(false)}
              />
            </label>

            {showClientList && searchText !== "" && !selectedAgent && (
              <ul className={styles.dropdown}>
                {matchedAgents.length === 0 && (
                  <li className={styles.noResult}>No client found</li>
                )}

                {matchedAgents.map((agent) => (
                  <li key={agent.id}>
                    <button
                      type="button"
                      className={styles.dropdownItem}
                      onMouseDown={() => handleSelectAgent(agent)}
                    >
                      {agent.agentFirstName} {agent.agentLastName} ({" "}
                      <span className={styles.email}>{agent.email}</span> )
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => navigate("/clients/new")}
          >
            Create New Client
          </button>
        </section>

        <section>
          <h2 className={styles.label}>Property address</h2>
          <div className={styles.searchWrapper}>
            <label className={styles.inputBox}>
              <img src={searchIcon} alt="" width={20} height={20} />
              <input
                type="search"
                placeholder="Input the property address"
                value={addressSearch.searchText}
                onChange={(e) => addressSearch.handleSearchChange(e.target.value)}
                onFocus={addressSearch.handleSearchFocus}
                onBlur={addressSearch.handleSearchBlur}
              />
            </label>

            {addressSearch.showList && (
              <ul className={styles.dropdown}>
                {addressSearch.searching && addressSearch.suggestions.length === 0 && (
                  <li className={styles.noResult}>Searching...</li>
                )}

                {!addressSearch.searching && addressSearch.searchError && (
                  <li className={styles.noResult}>{addressSearch.searchError}</li>
                )}

                {!addressSearch.searching &&
                  !addressSearch.searchError &&
                  addressSearch.suggestions.length === 0 && (
                    <li className={styles.noResult}>No address found</li>
                  )}

                {addressSearch.suggestions.map((address) => (
                  <li key={address.placeId}>
                    <button
                      type="button"
                      className={styles.dropdownItem}
                      onMouseDown={() => addressSearch.handleSelectAddress(address)}
                    >
                      {address.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={styles.row}>
            <label className={styles.inputBox}>
              <input
                type="text"
                placeholder="Street"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </label>
            <label className={styles.inputBox}>
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </label>
            <label className={styles.inputBox}>
              <input
                type="text"
                placeholder="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </label>
            <label className={styles.inputBox}>
              <input
                type="number"
                placeholder="Postcode"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
              />
            </label>
          </div>
        </section>

        <section>
          <h2 className={styles.label}>Schedule</h2>
          <div className={styles.scheduleRow}>
            <label className={styles.inputBox}>
              <img src={dateIcon} alt="" width={20} height={20} />
              <input
                type="date"
                className={styles.dateInput}
                onClick={(e) => e.currentTarget.showPicker()}
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
              />
            </label>
            <TimeRangePicker
              startTime={startTime}
              endTime={endTime}
              onConfirm={(start, end) => {
                setStartTime(start);
                setEndTime(end);
              }}
            />
          </div>
        </section>

        <section>
          <h2 className={styles.label}>Service staff</h2>
          <label className={`${styles.inputBox} ${styles.staffBox}`}>
            <img src={staffIcon} alt="" width={20} height={20} />
            <input
              type="text"
              placeholder="Staff"
              value={serviceStaff}
              onChange={(e) => setServiceStaff(e.target.value)}
            />
          </label>
        </section>

        <section>
          <h2 className={styles.label}>Service items</h2>
          <div className={styles.serviceItems}>
            {serviceItemOptions.map((item) => (
              <button
                key={item.name}
                type="button"
                className={
                  serviceItems.includes(item.name)
                    ? `${styles.serviceItem} ${styles.serviceItemSelected}`
                    : styles.serviceItem
                }
                onClick={() => toggleServiceItem(item.name)}
              >
                <span
                  className={styles.serviceIcon}
                  style={{
                    maskImage: `url("${item.icon}")`,
                    WebkitMaskImage: `url("${item.icon}")`,
                  }}
                />
                {item.name}
              </button>
            ))}
          </div>
        </section>

        {formError && <p className={styles.error}>{formError}</p>}

        <button
          type="submit"
          className={styles.createButton}
          disabled={!canCreate || submitting}
        >
          {isEditing ? "Save" : "Create"}
        </button>
      </form>

      {showConfirm && (
        <OrderDetailsModal
          clientName={clientName}
          address={`${street}, ${city}, ${state}, ${postcode}`}
          schedule={scheduleText}
          serviceStaff={serviceStaff}
          serviceItems={serviceItems}
          submitting={submitting}
          onClose={() => setShowConfirm(false)}
          onConfirm={handleCreate}
        />
      )}
    </main>
  );
}

export default CreateListingCasePage;

import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createListingCase } from "../services/listingCaseService";
import TimeRangePicker from "../components/TimeRangePicker";
import searchIcon from "../assets/search.svg";
import styles from "./CreateListingCasePage.module.css";

const serviceItemOptions = [
  "Photography",
  "Floor Plan",
  "Videography",
  "VR Tour",
];

function CreateListingCasePage() {
  const navigate = useNavigate();
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postcode, setPostcode] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [serviceItems, setServiceItems] = useState<string[]>([]);
  const [formError, setFormError] = useState("");

  const canCreate =
    street.trim() !== "" &&
    city.trim() !== "" &&
    state.trim() !== "" &&
    postcode !== "";

  function toggleServiceItem(item: string) {
    if (serviceItems.includes(item)) {
      setServiceItems(serviceItems.filter((selected) => selected !== item));
    } else {
      setServiceItems([...serviceItems, item]);
    }
  }

  async function handleCreate() {
    setFormError("");

    try {
      await createListingCase({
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
      });

      navigate("/dashboard");
    } catch {
      setFormError("Could not create listing case.");
    }
  }

  return (
    <main className={styles.page}>
      <p className={styles.breadcrumb}>
        <Link to="/dashboard">Orders</Link>
        <span>&gt;</span>
        <strong>Create New Order</strong>
      </p>

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          handleCreate();
        }}
      >
        <section>
          <h2 className={styles.label}>Client name</h2>
          <label className={styles.inputBox}>
            <img src={searchIcon} alt="" width={20} height={20} />
            <input type="search" placeholder="Search client name/email" />
          </label>
          <button type="button" className={styles.linkButton}>
            Create New Client
          </button>
        </section>

        <section>
          <h2 className={styles.label}>Property address</h2>
          <label className={styles.inputBox}>
            <img src={searchIcon} alt="" width={20} height={20} />
            <input type="search" placeholder="Input the property address" />
          </label>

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
              <input type="date" />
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
            <input type="text" placeholder="Staff" />
          </label>
        </section>

        <section>
          <h2 className={styles.label}>Service items</h2>
          <div className={styles.serviceItems}>
            {serviceItemOptions.map((item) => (
              <button
                key={item}
                type="button"
                className={
                  serviceItems.includes(item)
                    ? `${styles.serviceItem} ${styles.serviceItemSelected}`
                    : styles.serviceItem
                }
                onClick={() => toggleServiceItem(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {formError && <p className={styles.error}>{formError}</p>}

        <button
          type="submit"
          className={styles.createButton}
          disabled={!canCreate}
        >
          Create
        </button>
      </form>
    </main>
  );
}

export default CreateListingCasePage;

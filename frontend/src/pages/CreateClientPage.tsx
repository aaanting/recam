import { useState } from "react";
import { useNavigate } from "react-router";
import { addAgent } from "../services/agentService";
import staffIcon from "../assets/staff-icon.svg";
import mailIcon from "../assets/mail.svg";
import phoneIcon from "../assets/phone.svg";
import companyIcon from "../assets/company.svg";
import addIcon from "../assets/add.svg";
import styles from "./CreateClientPage.module.css";

function CreateClientPage() {
  const navigate = useNavigate();
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [logoPreview, setLogoPreview] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canCreate =
    lastName.trim() !== "" && firstName.trim() !== "" && email.trim() !== "";

  function handleLogoChange(file: File | undefined) {
    if (!file) {
      return;
    }
    setLogoPreview(URL.createObjectURL(file));
  }

  async function handleCreate() {
    setFormError("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      const data = await addAgent({
        email: email.trim(),
        agentFirstName: firstName.trim(),
        agentLastName: lastName.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        companyName: companyName.trim() || undefined,
      });

      setSuccessMessage(`Client created. Email: ${data.email}  Password: ${data.password}`);
      setLastName("");
      setFirstName("");
      setEmail("");
      setPhoneNumber("");
      setCompanyName("");
      setLogoPreview("");
    } catch {
      setFormError("Could not create client.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate(-1)}
        >
          ‹
        </button>
        <h1 className={styles.title}>Create New Client</h1>
      </div>

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          handleCreate();
        }}
      >
        <div className={styles.twoColumns}>
          <div>
            <h2 className={styles.label}>Last Name</h2>
            <label className={styles.inputBox}>
              <img src={staffIcon} alt="" width={20} height={20} />
              <input
                type="text"
                placeholder="Client Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </label>
          </div>

          <div>
            <h2 className={styles.label}>First Name</h2>
            <label className={styles.inputBox}>
              <img src={staffIcon} alt="" width={20} height={20} />
              <input
                type="text"
                placeholder="Client First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div>
          <h2 className={styles.label}>Email Address</h2>
          <label className={styles.inputBox}>
            <img src={mailIcon} alt="" width={20} height={20} />
            <input
              type="email"
              placeholder="Client Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        </div>

        <div className={styles.phoneRow}>
          <div>
            <h2 className={styles.label}>Phone Number</h2>
            <label className={styles.inputBox}>
              <img src={phoneIcon} alt="" width={20} height={20} />
              <input
                type="tel"
                placeholder="Client Phone Number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </label>
          </div>

          <div>
            <h2 className={styles.label}>Company</h2>
            <label className={styles.inputBox}>
              <img src={companyIcon} alt="" width={20} height={20} />
              <input
                type="text"
                placeholder="Client Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div>
          <h2 className={styles.label}>Company Logo</h2>
          <label className={styles.logoBox}>
            {logoPreview ? (
              <img src={logoPreview} alt="Company logo" className={styles.logoPreview} />
            ) : (
              <img src={addIcon} alt="" width={27} height={27} />
            )}
            <input
              type="file"
              accept="image/*"
              className={styles.fileInput}
              onChange={(e) => handleLogoChange(e.target.files?.[0])}
            />
          </label>
        </div>

        {formError && <p className={styles.error}>{formError}</p>}
        {successMessage && <p className={styles.success}>{successMessage}</p>}

        <button
          type="submit"
          className={styles.createButton}
          disabled={!canCreate || submitting}
        >
          Create
        </button>
      </form>
    </main>
  );
}

export default CreateClientPage;

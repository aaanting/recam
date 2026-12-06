import { serviceItemOptions } from "../constants/serviceItems";
import styles from "./OrderDetailsModal.module.css";

type OrderDetailsModalProps = {
  clientName: string;
  address: string;
  schedule: string;
  serviceStaff: string;
  serviceItems: string[];
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

function OrderDetailsModal({
  clientName,
  address,
  schedule,
  serviceStaff,
  serviceItems,
  submitting,
  onClose,
  onConfirm,
}: OrderDetailsModalProps) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <button type="button" className={styles.closeButton} onClick={onClose}>
          ✕
        </button>

        <h2 className={styles.title}>Order Details</h2>

        <div className={styles.detailsBox}>
          <div>
            <h3 className={styles.label}>Client name</h3>
            <p className={styles.value}>{clientName || "-"}</p>
          </div>

          <div>
            <h3 className={styles.label}>Property address</h3>
            <p className={styles.value}>{address}</p>
          </div>

          <div>
            <h3 className={styles.label}>Time schedule</h3>
            <p className={styles.value}>{schedule || "-"}</p>
          </div>

          <div>
            <h3 className={styles.label}>Service staff</h3>
            <p className={styles.value}>{serviceStaff || "-"}</p>
          </div>

          <div>
            <h3 className={styles.label}>Service item</h3>
            <div className={styles.tags}>
              {serviceItemOptions
                .filter((option) => serviceItems.includes(option.name))
                .map((option) => (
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
        </div>

        <button
          type="button"
          className={styles.createButton}
          onClick={onConfirm}
          disabled={submitting}
        >
          Create
        </button>
      </div>
    </div>
  );
}

export default OrderDetailsModal;

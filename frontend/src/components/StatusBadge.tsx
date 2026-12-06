import styles from "./StatusBadge.module.css";

type StatusBadgeProps = {
  status: string;
};

function StatusBadge({ status }: StatusBadgeProps) {
  const colorClass = styles[status.toLowerCase()];

  return <span className={`${styles.badge} ${colorClass}`}>{status}</span>;
}

export default StatusBadge;

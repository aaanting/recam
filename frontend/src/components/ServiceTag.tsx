import ServiceIcon from "./ServiceIcon";
import styles from "./ServiceTag.module.css";

type ServiceTagProps = {
  name: string;
  icon: string;
  compact?: boolean;
};

function ServiceTag({ name, icon, compact = false }: ServiceTagProps) {
  return (
    <span className={compact ? `${styles.tag} ${styles.compact}` : styles.tag}>
      <ServiceIcon icon={icon} size={compact ? 16 : 14} />
      {name}
    </span>
  );
}

export default ServiceTag;

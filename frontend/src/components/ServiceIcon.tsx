import styles from "./ServiceIcon.module.css";

type ServiceIconProps = {
  icon: string;
  size: number;
  color?: string;
};

function ServiceIcon({ icon, size, color }: ServiceIconProps) {
  return (
    <span
      className={styles.icon}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        maskImage: `url("${icon}")`,
        WebkitMaskImage: `url("${icon}")`,
      }}
    />
  );
}

export default ServiceIcon;

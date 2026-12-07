import styles from "./ServiceIcon.module.css";

type ServiceIconProps = {
  icon: string;
  size: number;
};

function ServiceIcon({ icon, size }: ServiceIconProps) {
  return (
    <span
      className={styles.icon}
      style={{
        width: size,
        height: size,
        maskImage: `url("${icon}")`,
        WebkitMaskImage: `url("${icon}")`,
      }}
    />
  );
}

export default ServiceIcon;

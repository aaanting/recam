import { Fragment } from "react";
import { Link } from "react-router";
import styles from "./Breadcrumb.module.css";

type BreadcrumbItem = {
  label: string;
  to?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <p className={styles.breadcrumb}>
      {items.map((item, index) => (
        <Fragment key={item.label}>
          {index > 0 && <span className={styles.separator}>&gt;</span>}

          {item.to ? (
            <Link to={item.to} className={styles.item}>
              {item.label}
            </Link>
          ) : (
            <strong className={`${styles.item} ${styles.current}`}>
              {item.label}
            </strong>
          )}
        </Fragment>
      ))}
    </p>
  );
}

export default Breadcrumb;

import type { StatusLaporan } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/validation";
import styles from "./StatusBadge.module.css";

interface StatusBadgeProps {
  status: StatusLaporan;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}

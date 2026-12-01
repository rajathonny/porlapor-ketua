import type { ReactNode } from "react";
import styles from "./Alert.module.css";

interface AlertProps {
  variant?: "error" | "success" | "warning";
  children: ReactNode;
}

export default function Alert({ variant = "error", children }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`${styles.alert} ${styles[variant]}`}
    >
      {children}
    </div>
  );
}

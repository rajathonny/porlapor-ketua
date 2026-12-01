"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";
import styles from "./AdminNav.module.css";

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <div className={styles.bar}>
      <div className={styles.links}>
        <Link
          href="/admin"
          className={`${styles.tab} ${
            pathname === "/admin" || pathname.startsWith("/admin/laporan")
              ? styles.tabActive
              : ""
          }`}
        >
          Kelola Laporan
        </Link>
        <Link
          href="/admin/kategori"
          className={`${styles.tab} ${
            pathname === "/admin/kategori" ? styles.tabActive : ""
          }`}
        >
          Kelola Kategori
        </Link>
      </div>

      <form action={logoutAction}>
        <button type="submit" className={styles.logoutBtn}>
          Keluar
        </button>
      </form>
    </div>
  );
}

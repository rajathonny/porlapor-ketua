import Link from "next/link";
import styles from "@/app/not-found.module.css";

export default function LaporanNotFound() {
  return (
    <div className="container">
      <div className={styles.box}>
        <span className={styles.code}>404</span>
        <h1>Laporan Tidak Ditemukan</h1>
        <p>
          Kode laporan yang Anda buka tidak valid atau tidak terdaftar dalam
          sistem. Pastikan format kode seperti <code>LP-0001</code>.
        </p>
        <div className={styles.actions}>
          <Link href="/lacak" className={styles.primary}>
            Lacak Kode Lain
          </Link>
          <Link href="/laporan" className={styles.secondary}>
            Lihat Daftar Laporan
          </Link>
        </div>
      </div>
    </div>
  );
}

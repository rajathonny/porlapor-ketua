import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className="container">
      <div className={styles.box}>
        <span className={styles.code}>404</span>
        <h1>Halaman Tidak Ditemukan</h1>
        <p>
          Maaf, halaman atau data laporan yang Anda cari tidak tersedia di
          LaporKu.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>
            Kembali ke Beranda
          </Link>
          <Link href="/laporan" className={styles.secondary}>
            Daftar Laporan
          </Link>
        </div>
      </div>
    </div>
  );
}

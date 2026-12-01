import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.info}>
          <p className={styles.title}>
            <strong>LaporKu</strong> — Sistem Pelaporan Kerusakan Fasilitas Sekolah
          </p>
          <p className={styles.subtitle}>
            Memudahkan murid, guru, dan tenaga kependidikan melaporkan serta memantau perbaikan fasilitas sekolah secara transparan.
          </p>
        </div>

        <nav className={styles.links} aria-label="Tautan footer">
          <Link href="/laporan">Daftar Laporan</Link>
          <Link href="/lapor">Buat Laporan</Link>
          <Link href="/lacak">Lacak Laporan</Link>
          <Link href="/login">Masuk Petugas</Link>
        </nav>
      </div>

      <div className={`container ${styles.bottom}`}>
        <span>© 2026 LaporKu Sekolah. Gunakan data fiktif untuk pengujian.</span>
      </div>
    </footer>
  );
}

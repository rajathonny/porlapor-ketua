"use client";

import Link from "next/link";
import styles from "./error.module.css";

interface ErrorPageProps {
  reset: () => void;
}

export default function GlobalError({ reset }: ErrorPageProps) {
  return (
    <div className="container">
      <div className={styles.box} role="alert">
        <h1>Terjadi Gangguan Sementara</h1>
        <p>
          Maaf, sistem sedang mengalami kendala saat memproses permintaan Anda.
          Silakan coba muat ulang halaman atau kembali ke beranda.
        </p>
        <div className={styles.actions}>
          <button type="button" onClick={() => reset()} className={styles.retry}>
            Coba Lagi
          </button>
          <Link href="/" className={styles.home}>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

import LaporForm from "@/components/LaporForm";
import { getAllKategori } from "@/lib/data";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function LaporPage() {
  const categories = await getAllKategori();

  return (
    <div className="container">
      <div className={styles.wrapper}>
        <header className={styles.header}>
          <h1>Buat Laporan Kerusakan Fasilitas</h1>
          <p>
            Isi formulir berikut dengan data yang jelas dan fiktif (untuk
            keperluan uji coba). Semua kolom wajib divalidasi di server.
          </p>
        </header>

        <div className={styles.card}>
          <LaporForm categories={categories} />
        </div>
      </div>
    </div>
  );
}

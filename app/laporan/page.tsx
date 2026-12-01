import Link from "next/link";
import LaporanFilters from "@/components/LaporanFilters";
import ReportCard from "@/components/ReportCard";
import { getAllKategori, getFilteredLaporan } from "@/lib/data";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

interface LaporanListPageProps {
  searchParams: Promise<{
    kategori?: string;
    status?: string;
    q?: string;
  }>;
}

export default async function LaporanListPage({
  searchParams,
}: LaporanListPageProps) {
  const params = await searchParams;
  const kategori = params.kategori ?? "";
  const status = params.status ?? "";
  const q = params.q ?? "";

  const [categories, reports] = await Promise.all([
    getAllKategori(),
    getFilteredLaporan({ kategori, status, q }),
  ]);

  return (
    <div className="container">
      <header className={styles.header}>
        <div>
          <h1>Daftar Laporan Kerusakan</h1>
          <p className={styles.subtitle}>
            Telusuri laporan fasilitas sekolah berdasarkan kategori, status, dan
            kata kunci melalui URL.
          </p>
        </div>
        <Link href="/lapor" className={styles.createBtn}>
          + Buat Laporan Baru
        </Link>
      </header>

      <LaporanFilters
        key={`${kategori}-${status}-${q}`}
        categories={categories}
        initialKategori={kategori}
        initialStatus={status}
        initialQuery={q}
      />

      <p className={styles.countBar}>
        Menampilkan <strong>{reports.length}</strong> laporan
      </p>

      {reports.length === 0 ? (
        <div className={styles.emptyBox}>
          <h2>Tidak Ada Laporan yang Cocok</h2>
          <p>
            Coba ubah filter kategori, status, atau kata kunci pencarian Anda.
          </p>
          <Link href="/laporan" className={styles.resetLink}>
            Tampilkan Semua Laporan
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {reports.map((laporan) => (
            <ReportCard key={laporan.id} laporan={laporan} />
          ))}
        </div>
      )}
    </div>
  );
}

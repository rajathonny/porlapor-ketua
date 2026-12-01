import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import { requireAdminPage } from "@/lib/auth";
import { getFilteredLaporan, getLaporanCounts } from "@/lib/data";
import { formatTanggal } from "@/lib/format";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminPage();

  const [counts, reports] = await Promise.all([
    getLaporanCounts(),
    getFilteredLaporan(),
  ]);

  return (
    <div className="container">
      <AdminNav />

      <header className={styles.header}>
        <div>
          <h1>Panel Admin — Daftar Semua Laporan</h1>
          <p className={styles.subtitle}>
            Perbarui status penanganan, berikan tanggapan resmi, atau kelola
            kategori fasilitas sekolah.
          </p>
        </div>

        <div className={styles.summaryPills}>
          <span>Total: {counts.total}</span>
          <span>Baru: {counts.baru}</span>
          <span>Diproses: {counts.diproses}</span>
          <span>Selesai: {counts.selesai}</span>
        </div>
      </header>

      {reports.length === 0 ? (
        <EmptyState
          title="Belum Ada Laporan Masuk"
          description="Laporan kerusakan dari warga sekolah akan muncul di halaman ini."
        />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Judul &amp; Lokasi</th>
                <th>Kategori</th>
                <th>Pelapor</th>
                <th>Status</th>
                <th>Dukungan</th>
                <th>Tanggal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((laporan) => (
                <tr key={laporan.id}>
                  <td data-label="Kode">
                    <span className={styles.kode}>{laporan.kode}</span>
                  </td>
                  <td data-label="Judul & Lokasi">
                    <div className={styles.titleCell}>
                      <strong>{laporan.judul}</strong>
                      <small>{laporan.lokasi}</small>
                    </div>
                  </td>
                  <td data-label="Kategori">{laporan.kategori_nama}</td>
                  <td data-label="Pelapor">{laporan.pelapor}</td>
                  <td data-label="Status">
                    <StatusBadge status={laporan.status} />
                  </td>
                  <td data-label="Dukungan">{laporan.dukungan}</td>
                  <td data-label="Tanggal">{formatTanggal(laporan.dibuat)}</td>
                  <td data-label="Aksi">
                    <Link
                      href={`/admin/laporan/${laporan.id}`}
                      className={styles.manageBtn}
                    >
                      Kelola →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import AdminEditReportForm from "@/components/AdminEditReportForm";
import AdminNav from "@/components/AdminNav";
import StatusBadge from "@/components/StatusBadge";
import { requireAdminPage } from "@/lib/auth";
import { getLaporanById } from "@/lib/data";
import { formatTanggalWaktu } from "@/lib/format";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

interface AdminEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditLaporanPage({
  params,
}: AdminEditPageProps) {
  await requireAdminPage();

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const laporan = await getLaporanById(numericId);
  if (!laporan) {
    notFound();
  }

  return (
    <div className="container">
      <AdminNav />

      <div className={styles.topBar}>
        <Link href="/admin" className={styles.backLink}>
          ← Kembali ke Daftar Admin
        </Link>
        <Link
          href={`/laporan/${laporan.kode}`}
          className={styles.publicLink}
        >
          Lihat Halaman Publik ({laporan.kode}) →
        </Link>
      </div>

      <div className={styles.layout}>
        <section className={styles.infoCard}>
          <div className={styles.codeRow}>
            <span className={styles.kode}>{laporan.kode}</span>
            <StatusBadge status={laporan.status} />
          </div>

          <h1>{laporan.judul}</h1>

          <dl className={styles.metaList}>
            <div>
              <dt>Kategori</dt>
              <dd>{laporan.kategori_nama}</dd>
            </div>
            <div>
              <dt>Lokasi</dt>
              <dd>{laporan.lokasi}</dd>
            </div>
            <div>
              <dt>Pelapor</dt>
              <dd>{laporan.pelapor}</dd>
            </div>
            <div>
              <dt>Dukungan</dt>
              <dd>{laporan.dukungan} dukungan</dd>
            </div>
            <div>
              <dt>Dibuat</dt>
              <dd>{formatTanggalWaktu(laporan.dibuat)}</dd>
            </div>
            <div>
              <dt>Diperbarui</dt>
              <dd>{formatTanggalWaktu(laporan.diperbarui)}</dd>
            </div>
          </dl>

          <div className={styles.descBox}>
            <h2>Deskripsi Kerusakan</h2>
            <p>{laporan.deskripsi}</p>
          </div>
        </section>

        <section className={styles.editCard}>
          <h2>Perbarui Status &amp; Tanggapan</h2>
          <AdminEditReportForm key={laporan.diperbarui} laporan={laporan} />
        </section>
      </div>
    </div>
  );
}

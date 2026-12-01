import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import ReportCard from "@/components/ReportCard";
import { getLaporanCounts, getRecentLaporan } from "@/lib/data";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [counts, recentReports] = await Promise.all([
    getLaporanCounts(),
    getRecentLaporan(5),
  ]);

  return (
    <div className="container">
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}>
            Portal Sarana &amp; Prasarana Sekolah
          </span>
          <h1 className={styles.heroTitle}>
            Laporkan Kerusakan Fasilitas Sekolah dengan Cepat dan Terpantau
          </h1>
          <p className={styles.heroText}>
            Murid, guru, dan tenaga kependidikan dapat melaporkan AC rusak,
            proyektor bermasalah, keran bocor, hingga kursi kelas rusak tanpa
            kertas atau pesan berantai.
          </p>
          <div className={styles.heroActions}>
            <Link href="/lapor" className={styles.btnPrimary}>
              + Laporkan Kerusakan
            </Link>
            <Link href="/lacak" className={styles.btnSecondary}>
              Lacak dengan Kode
            </Link>
            <Link href="/laporan" className={styles.btnGhost}>
              Lihat Semua Laporan
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.statsSection} aria-labelledby="ringkasan-title">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="ringkasan-title">Ringkasan Status Laporan</h2>
            <p className={styles.sectionSubtitle}>
              Rekapitulasi seluruh laporan kerusakan yang masuk ke petugas.
            </p>
          </div>
        </div>

        <div className={styles.statsGrid}>
          <Link href="/laporan" className={styles.statCard}>
            <span className={styles.statLabel}>Total Laporan</span>
            <strong className={styles.statValue}>{counts.total}</strong>
            <span className={styles.statHint}>Semua laporan tercatat</span>
          </Link>

          <Link
            href="/laporan?status=baru"
            className={`${styles.statCard} ${styles.statBaru}`}
          >
            <span className={styles.statLabel}>Baru Masuk</span>
            <strong className={styles.statValue}>{counts.baru}</strong>
            <span className={styles.statHint}>Menunggu verifikasi petugas</span>
          </Link>

          <Link
            href="/laporan?status=diproses"
            className={`${styles.statCard} ${styles.statDiproses}`}
          >
            <span className={styles.statLabel}>Sedang Diproses</span>
            <strong className={styles.statValue}>{counts.diproses}</strong>
            <span className={styles.statHint}>Dalam tahap perbaikan</span>
          </Link>

          <Link
            href="/laporan?status=selesai"
            className={`${styles.statCard} ${styles.statSelesai}`}
          >
            <span className={styles.statLabel}>Sudah Selesai</span>
            <strong className={styles.statValue}>{counts.selesai}</strong>
            <span className={styles.statHint}>Tuntas ditangani petugas</span>
          </Link>
        </div>
      </section>

      <section className={styles.recentSection} aria-labelledby="terbaru-title">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="terbaru-title">Laporan Terbaru</h2>
            <p className={styles.sectionSubtitle}>
              Pantau perkembangan terbaru dan berikan dukungan pada laporan yang
              mendesak.
            </p>
          </div>
          <Link href="/laporan" className={styles.viewAllLink}>
            Semua Laporan →
          </Link>
        </div>

        {recentReports.length === 0 ? (
          <EmptyState
            title="Belum Ada Laporan Masuk"
            description="Saat ini belum ada laporan kerusakan fasilitas yang tercatat."
            actionHref="/lapor"
            actionLabel="Buat Laporan Pertama"
          />
        ) : (
          <div className={styles.reportGrid}>
            {recentReports.map((laporan) => (
              <ReportCard key={laporan.id} laporan={laporan} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

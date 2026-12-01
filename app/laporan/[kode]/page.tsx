import Link from "next/link";
import { notFound } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import SupportButton from "@/components/SupportButton";
import { getLaporanByKode } from "@/lib/data";
import { formatTanggalWaktu } from "@/lib/format";
import { isValidKodeFormat } from "@/lib/validation";
import { parseSupportedCookie } from "./actions";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

interface DetailPageProps {
  params: Promise<{ kode: string }>;
}

export default async function LaporanDetailPage({ params }: DetailPageProps) {
  const { kode } = await params;
  const normalized = kode.trim().toUpperCase();

  if (!isValidKodeFormat(normalized)) {
    notFound();
  }

  const [laporan, supportedCodes] = await Promise.all([
    getLaporanByKode(normalized),
    parseSupportedCookie(),
  ]);

  if (!laporan) {
    notFound();
  }

  const alreadySupported = supportedCodes.includes(laporan.kode);

  return (
    <div className="container">
      <nav className={styles.breadcrumb} aria-label="Navigasi halaman">
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/laporan">Daftar Laporan</Link>
        <span aria-hidden="true">/</span>
        <span>{laporan.kode}</span>
      </nav>

      <article className={styles.card}>
        <header className={styles.header}>
          <div className={styles.codeRow}>
            <span className={styles.kode}>{laporan.kode}</span>
            <StatusBadge status={laporan.status} />
          </div>
          <h1 className={styles.title}>{laporan.judul}</h1>
          <p className={styles.subtitle}>
            Dilaporkan oleh <strong>{laporan.pelapor}</strong> pada{" "}
            {formatTanggalWaktu(laporan.dibuat)}
          </p>
        </header>

        <dl className={styles.metaGrid}>
          <div className={styles.metaItem}>
            <dt>Kategori Fasilitas</dt>
            <dd>{laporan.kategori_nama}</dd>
          </div>
          <div className={styles.metaItem}>
            <dt>Lokasi Kerusakan</dt>
            <dd>{laporan.lokasi}</dd>
          </div>
          <div className={styles.metaItem}>
            <dt>Pembaruan Terakhir</dt>
            <dd>{formatTanggalWaktu(laporan.diperbarui)}</dd>
          </div>
        </dl>

        <section className={styles.section}>
          <h2>Deskripsi Kerusakan</h2>
          <p className={styles.description}>{laporan.deskripsi}</p>
        </section>

        <section className={styles.responseSection}>
          <h2>Tanggapan Petugas Sarana-Prasarana</h2>
          {laporan.tanggapan ? (
            <p className={styles.responseText}>{laporan.tanggapan}</p>
          ) : (
            <p className={styles.responseEmpty}>
              Belum ada tanggapan resmi dari petugas. Laporan sedang menunggu
              peninjauan lebih lanjut.
            </p>
          )}
        </section>

        <footer className={styles.footer}>
          <div className={styles.supportBox}>
            <div>
              <h3>Dukung Laporan Ini</h3>
              <p className={styles.supportHint}>
                Satu pengunjung dapat memberikan 1 dukungan untuk menandai
                urgensi perbaikan.
              </p>
            </div>
            <SupportButton
              kode={laporan.kode}
              initialDukungan={laporan.dukungan}
              initiallySupported={alreadySupported}
            />
          </div>

          <div className={styles.navActions}>
            <Link href="/laporan" className={styles.backLink}>
              ← Kembali ke Daftar Laporan
            </Link>
            <Link href="/lapor" className={styles.secondaryLink}>
              Buat Laporan Lain
            </Link>
          </div>
        </footer>
      </article>
    </div>
  );
}

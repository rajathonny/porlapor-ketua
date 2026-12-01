import Link from "next/link";
import type { Laporan } from "@/lib/types";
import { formatTanggal } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import styles from "./ReportCard.module.css";

interface ReportCardProps {
  laporan: Laporan;
}

export default function ReportCard({ laporan }: ReportCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.topRow}>
        <span className={styles.kode}>{laporan.kode}</span>
        <StatusBadge status={laporan.status} />
      </div>

      <h3 className={styles.title}>
        <Link href={`/laporan/${laporan.kode}`} className={styles.titleLink}>
          {laporan.judul}
        </Link>
      </h3>

      <p className={styles.description}>{laporan.deskripsi}</p>

      <dl className={styles.meta}>
        <div className={styles.metaItem}>
          <dt>Kategori</dt>
          <dd>{laporan.kategori_nama}</dd>
        </div>
        <div className={styles.metaItem}>
          <dt>Lokasi</dt>
          <dd>{laporan.lokasi}</dd>
        </div>
        <div className={styles.metaItem}>
          <dt>Pelapor</dt>
          <dd>{laporan.pelapor}</dd>
        </div>
      </dl>

      <div className={styles.footer}>
        <span className={styles.date}>{formatTanggal(laporan.dibuat)}</span>
        <div className={styles.actions}>
          <span className={styles.supportPill} title="Jumlah dukungan warga">
            ▲ {laporan.dukungan} Dukungan
          </span>
          <Link href={`/laporan/${laporan.kode}`} className={styles.detailLink}>
            Lihat Detail →
          </Link>
        </div>
      </div>
    </article>
  );
}

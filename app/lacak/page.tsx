import Link from "next/link";
import ReportCard from "@/components/ReportCard";
import { getLaporanByKode } from "@/lib/data";
import { isValidKodeFormat, normalizeTrackKode } from "@/lib/validation";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

interface LacakPageProps {
  searchParams: Promise<{ kode?: string }>;
}

export default async function LacakPage({ searchParams }: LacakPageProps) {
  const { kode = "" } = await searchParams;
  const rawInput = kode.trim();
  const normalized = rawInput ? normalizeTrackKode(rawInput) : "";

  const isValidQuery = normalized ? isValidKodeFormat(normalized) : false;
  const laporan = isValidQuery ? await getLaporanByKode(normalized) : null;

  return (
    <div className="container">
      <section className={styles.card}>
        <header className={styles.header}>
          <h1>Lacak Status Laporan</h1>
          <p>
            Masukkan kode laporan Anda (misalnya <code>LP-0007</code>) untuk
            memeriksa status penanganan dan tanggapan petugas sarana-prasarana.
          </p>
        </header>

        <form method="GET" action="/lacak" className={styles.searchForm}>
          <label htmlFor="kode-input" className="sr-only">
            Kode Laporan
          </label>
          <input
            id="kode-input"
            name="kode"
            type="text"
            defaultValue={rawInput}
            placeholder="Contoh: LP-0007"
            className={styles.input}
            required
          />
          <button type="submit" className={styles.submitBtn}>
            Cari Laporan
          </button>
        </form>

        <div className={styles.tips}>
          <span>Contoh kode aktif: </span>
          <Link href="/lacak?kode=LP-0001">LP-0001</Link>
          <Link href="/lacak?kode=LP-0002">LP-0002</Link>
          <Link href="/lacak?kode=LP-0003">LP-0003</Link>
        </div>

        {rawInput && !isValidQuery && (
          <div className={styles.alertWarning} role="status">
            Format kode <strong>{rawInput}</strong> tidak dikenali. Gunakan
            format seperti <code>LP-0007</code> atau angka nomor laporan.
          </div>
        )}

        {rawInput && isValidQuery && !laporan && (
          <div className={styles.alertError} role="status">
            Laporan dengan kode <strong>{normalized}</strong> tidak ditemukan.
            Periksa kembali kode yang Anda terima saat mengirim laporan.
          </div>
        )}

        {laporan && (
          <div className={styles.resultBox}>
            <div className={styles.resultHeader}>
              <h2>Hasil Pencarian untuk {laporan.kode}</h2>
              <Link
                href={`/laporan/${laporan.kode}`}
                className={styles.openDetailBtn}
              >
                Buka Halaman Detail →
              </Link>
            </div>
            <ReportCard laporan={laporan} />
          </div>
        )}
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Kategori } from "@/lib/types";
import styles from "./LaporanFilters.module.css";

interface LaporanFiltersProps {
  categories: Kategori[];
  initialKategori: string;
  initialStatus: string;
  initialQuery: string;
}

export default function LaporanFilters({
  categories,
  initialKategori,
  initialStatus,
  initialQuery,
}: LaporanFiltersProps) {
  const router = useRouter();
  const [kategori, setKategori] = useState(initialKategori);
  const [status, setStatus] = useState(initialStatus);
  const [q, setQ] = useState(initialQuery);

  const hasFilters = Boolean(kategori || status || q.trim());

  function pushFilters(nextKategori: string, nextStatus: string, nextQ: string) {
    const params = new URLSearchParams();
    if (nextKategori) params.set("kategori", nextKategori);
    if (nextStatus) params.set("status", nextStatus);
    if (nextQ.trim()) params.set("q", nextQ.trim());

    const qs = params.toString();
    router.push(qs ? `/laporan?${qs}` : "/laporan");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pushFilters(kategori, status, q);
  }

  return (
    <form
      method="GET"
      action="/laporan"
      onSubmit={handleSubmit}
      className={styles.filterBar}
      aria-label="Filter daftar laporan"
    >
      <div className={styles.field}>
        <label htmlFor="filter-q" className={styles.label}>
          Kata Kunci
        </label>
        <input
          id="filter-q"
          name="q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari judul, lokasi, pelapor, atau kode..."
          className={styles.control}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="filter-kategori" className={styles.label}>
          Kategori
        </label>
        <select
          id="filter-kategori"
          name="kategori"
          value={kategori}
          onChange={(e) => {
            const val = e.target.value;
            setKategori(val);
            pushFilters(val, status, q);
          }}
          className={styles.control}
        >
          <option value="">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={String(cat.id)}>
              {cat.nama}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="filter-status" className={styles.label}>
          Status
        </label>
        <select
          id="filter-status"
          name="status"
          value={status}
          onChange={(e) => {
            const val = e.target.value;
            setStatus(val);
            pushFilters(kategori, val, q);
          }}
          className={styles.control}
        >
          <option value="">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.applyBtn}>
          Terapkan
        </button>
        {hasFilters && (
          <Link href="/laporan" className={styles.resetBtn}>
            Reset
          </Link>
        )}
      </div>
    </form>
  );
}

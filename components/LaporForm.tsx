"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  createLaporanAction,
  type LaporActionState,
} from "@/app/lapor/actions";
import type { Kategori } from "@/lib/types";
import styles from "@/app/lapor/page.module.css";

interface LaporFormProps {
  categories: Kategori[];
}

const initialState: LaporActionState = {
  success: false,
};

export default function LaporForm({ categories }: LaporFormProps) {
  const [state, formAction, isPending] = useActionState(
    createLaporanAction,
    initialState
  );

  const [kategoriId, setKategoriId] = useState(
    state.values?.kategori_id ?? (categories[0]?.id ? String(categories[0].id) : "")
  );
  const [judul, setJudul] = useState(state.values?.judul ?? "");
  const [lokasi, setLokasi] = useState(state.values?.lokasi ?? "");
  const [pelapor, setPelapor] = useState(state.values?.pelapor ?? "");
  const [deskripsi, setDeskripsi] = useState(state.values?.deskripsi ?? "");

  if (state.success && state.createdKode) {
    return (
      <div className={styles.successBox} role="status" aria-live="polite">
        <div className={styles.successIcon} aria-hidden="true">
          ✓
        </div>
        <h2>Laporan Berhasil Dikirim!</h2>
        <p>
          Simpan kode laporan Anda untuk memantau perkembangan perbaikan oleh
          petugas sarana-prasarana:
        </p>
        <div className={styles.createdKode}>{state.createdKode}</div>
        <div className={styles.successActions}>
          <Link
            href={`/laporan/${state.createdKode}`}
            className={styles.submitBtn}
          >
            Lihat Detail Laporan
          </Link>
          <Link href="/laporan" className={styles.secondaryBtn}>
            Daftar Semua Laporan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className={styles.form} noValidate>
      {state.message && !state.success && (
        <div className={styles.formAlert} role="alert" aria-live="polite">
          {state.message}
        </div>
      )}

      <div className={styles.fieldGroup}>
        <label htmlFor="kategori_id" className={styles.label}>
          Kategori Fasilitas <span className={styles.required}>*</span>
        </label>
        <select
          id="kategori_id"
          name="kategori_id"
          value={kategoriId}
          onChange={(e) => setKategoriId(e.target.value)}
          className={`${styles.control} ${
            state.fieldErrors?.kategori_id ? styles.controlError : ""
          }`}
          aria-invalid={Boolean(state.fieldErrors?.kategori_id)}
          aria-describedby={
            state.fieldErrors?.kategori_id ? "err-kategori" : undefined
          }
          required
        >
          <option value="">-- Pilih kategori fasilitas --</option>
          {categories.map((kat) => (
            <option key={kat.id} value={kat.id}>
              {kat.nama}
            </option>
          ))}
        </select>
        {state.fieldErrors?.kategori_id && (
          <p id="err-kategori" className={styles.fieldError}>
            {state.fieldErrors.kategori_id}
          </p>
        )}
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="judul" className={styles.label}>
          Judul Kerusakan <span className={styles.required}>*</span>
        </label>
        <input
          id="judul"
          name="judul"
          type="text"
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          placeholder="Contoh: AC ruang kelas XI IPA 2 tidak dingin"
          maxLength={80}
          className={`${styles.control} ${
            state.fieldErrors?.judul ? styles.controlError : ""
          }`}
          aria-invalid={Boolean(state.fieldErrors?.judul)}
          aria-describedby={state.fieldErrors?.judul ? "err-judul" : "hint-judul"}
          required
        />
        <span id="hint-judul" className={styles.fieldHint}>
          5–80 huruf ({judul.trim().length}/80)
        </span>
        {state.fieldErrors?.judul && (
          <p id="err-judul" className={styles.fieldError}>
            {state.fieldErrors.judul}
          </p>
        )}
      </div>

      <div className={styles.twoCols}>
        <div className={styles.fieldGroup}>
          <label htmlFor="lokasi" className={styles.label}>
            Lokasi Fasilitas <span className={styles.required}>*</span>
          </label>
          <input
            id="lokasi"
            name="lokasi"
            type="text"
            value={lokasi}
            onChange={(e) => setLokasi(e.target.value)}
            placeholder="Contoh: Gedung B - Ruang XI IPA 2"
            maxLength={60}
            className={`${styles.control} ${
              state.fieldErrors?.lokasi ? styles.controlError : ""
            }`}
            aria-invalid={Boolean(state.fieldErrors?.lokasi)}
            aria-describedby={
              state.fieldErrors?.lokasi ? "err-lokasi" : "hint-lokasi"
            }
            required
          />
          <span id="hint-lokasi" className={styles.fieldHint}>
            3–60 huruf
          </span>
          {state.fieldErrors?.lokasi && (
            <p id="err-lokasi" className={styles.fieldError}>
              {state.fieldErrors.lokasi}
            </p>
          )}
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="pelapor" className={styles.label}>
            Nama Pelapor <span className={styles.required}>*</span>
          </label>
          <input
            id="pelapor"
            name="pelapor"
            type="text"
            value={pelapor}
            onChange={(e) => setPelapor(e.target.value)}
            placeholder="Contoh: Raka Pratama / Ibu Sari"
            maxLength={40}
            className={`${styles.control} ${
              state.fieldErrors?.pelapor ? styles.controlError : ""
            }`}
            aria-invalid={Boolean(state.fieldErrors?.pelapor)}
            aria-describedby={
              state.fieldErrors?.pelapor ? "err-pelapor" : "hint-pelapor"
            }
            required
          />
          <span id="hint-pelapor" className={styles.fieldHint}>
            3–40 huruf (maks. 3 laporan berstatus baru sekaligus)
          </span>
          {state.fieldErrors?.pelapor && (
            <p id="err-pelapor" className={styles.fieldError}>
              {state.fieldErrors.pelapor}
            </p>
          )}
        </div>
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="deskripsi" className={styles.label}>
          Deskripsi Kerusakan <span className={styles.required}>*</span>
        </label>
        <textarea
          id="deskripsi"
          name="deskripsi"
          rows={5}
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          placeholder="Jelaskan kondisi kerusakan secara rinci agar petugas dapat membawa perlengkapan yang tepat..."
          maxLength={500}
          className={`${styles.control} ${styles.textarea} ${
            state.fieldErrors?.deskripsi ? styles.controlError : ""
          }`}
          aria-invalid={Boolean(state.fieldErrors?.deskripsi)}
          aria-describedby={
            state.fieldErrors?.deskripsi ? "err-deskripsi" : "hint-deskripsi"
          }
          required
        />
        <span id="hint-deskripsi" className={styles.fieldHint}>
          10–500 huruf ({deskripsi.trim().length}/500)
        </span>
        {state.fieldErrors?.deskripsi && (
          <p id="err-deskripsi" className={styles.fieldError}>
            {state.fieldErrors.deskripsi}
          </p>
        )}
      </div>

      <div className={styles.formFooter}>
        <Link href="/laporan" className={styles.secondaryBtn}>
          Batal
        </Link>
        <button type="submit" disabled={isPending} className={styles.submitBtn}>
          {isPending ? "Mengirim Laporan..." : "Kirim Laporan"}
        </button>
      </div>
    </form>
  );
}

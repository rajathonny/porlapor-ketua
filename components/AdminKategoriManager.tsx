"use client";

import { useActionState, useEffect, useState } from "react";
import {
  createKategoriAction,
  deleteKategoriAction,
  type KategoriActionState,
} from "@/app/admin/actions";
import type { Kategori } from "@/lib/types";
import styles from "@/app/admin/kategori/page.module.css";

interface AdminKategoriManagerProps {
  categories: Kategori[];
}

const initialState: KategoriActionState = {
  success: false,
};

function DeleteCategoryRowButton({ kategori }: { kategori: Kategori }) {
  const boundDelete = deleteKategoriAction.bind(null, kategori.id);
  const [state, formAction, isPending] = useActionState(
    boundDelete,
    initialState
  );

  return (
    <div className={styles.rowActions}>
      <form action={formAction}>
        <button
          type="submit"
          disabled={isPending}
          className={styles.deleteBtn}
        >
          {isPending ? "Menghapus..." : "Hapus"}
        </button>
      </form>
      {state.message && !state.success && (
        <p className={styles.rowError} role="alert">
          {state.message}
        </p>
      )}
    </div>
  );
}

export default function AdminKategoriManager({
  categories,
}: AdminKategoriManagerProps) {
  const [createState, createFormAction, isCreating] = useActionState(
    createKategoriAction,
    initialState
  );
  const [nama, setNama] = useState("");

  useEffect(() => {
    if (createState.success) {
      setNama("");
    }
  }, [createState]);

  return (
    <div className={styles.grid}>
      <section className={styles.card}>
        <h2>Tambah Kategori Baru</h2>
        <p className={styles.cardHint}>
          Nama kategori harus unik dan terdiri dari 3–30 huruf.
        </p>

        <form action={createFormAction} className={styles.form} noValidate>
          {createState.message && (
            <div
              role="alert"
              aria-live="polite"
              className={
                createState.success ? styles.alertSuccess : styles.alertError
              }
            >
              {createState.message}
            </div>
          )}

          <div className={styles.fieldGroup}>
            <label htmlFor="nama-kategori" className={styles.label}>
              Nama Kategori
            </label>
            <input
              id="nama-kategori"
              name="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Jaringan & Wi-Fi"
              maxLength={30}
              className={styles.input}
              required
            />
            {createState.fieldErrors?.nama && (
              <p className={styles.fieldError}>
                {createState.fieldErrors.nama}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isCreating}
            className={styles.submitBtn}
          >
            {isCreating ? "Menyimpan..." : "+ Tambah Kategori"}
          </button>
        </form>
      </section>

      <section className={styles.card}>
        <h2>Daftar Kategori ({categories.length})</h2>
        <p className={styles.cardHint}>
          Kategori yang masih dipakai oleh laporan tidak dapat dihapus.
        </p>

        {categories.length === 0 ? (
          <p className={styles.emptyText}>Belum ada kategori terdaftar.</p>
        ) : (
          <ul className={styles.list}>
            {categories.map((kat) => (
              <li key={kat.id} className={styles.listItem}>
                <span className={styles.catName}>{kat.nama}</span>
                <DeleteCategoryRowButton kategori={kat} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

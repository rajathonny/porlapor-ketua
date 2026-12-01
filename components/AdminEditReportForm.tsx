"use client";

import { useActionState, useState } from "react";
import {
  deleteLaporanAction,
  updateLaporanAction,
  type UpdateLaporanActionState,
} from "@/app/admin/actions";
import type { Laporan, StatusLaporan } from "@/lib/types";
import { canTransitionStatus, STATUS_LABELS } from "@/lib/validation";
import styles from "@/app/admin/laporan/[id]/page.module.css";

interface AdminEditReportFormProps {
  laporan: Laporan;
}

const ALL_STATUSES: StatusLaporan[] = ["baru", "diproses", "selesai"];

const initialState: UpdateLaporanActionState = {
  success: false,
};

export default function AdminEditReportForm({
  laporan,
}: AdminEditReportFormProps) {
  const boundUpdate = updateLaporanAction.bind(null, laporan.id);
  const [state, formAction, isPending] = useActionState(
    boundUpdate,
    initialState
  );

  const [status, setStatus] = useState<StatusLaporan>(
    (state.values?.status as StatusLaporan | undefined) ?? laporan.status
  );
  const [tanggapan, setTanggapan] = useState(
    state.values?.tanggapan ?? laporan.tanggapan ?? ""
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  const boundDelete = deleteLaporanAction.bind(null, laporan.id);

  return (
    <div className={styles.formsStack}>
      <form action={formAction} className={styles.form} noValidate>
        {state.message && (
          <div
            role="alert"
            aria-live="polite"
            className={
              state.success ? styles.alertSuccess : styles.alertError
            }
          >
            {state.message}
          </div>
        )}

        <div className={styles.fieldGroup}>
          <label htmlFor="admin-status" className={styles.label}>
            Status Penanganan
          </label>
          <select
            id="admin-status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusLaporan)}
            className={`${styles.control} ${
              state.fieldErrors?.status ? styles.controlError : ""
            }`}
          >
            {ALL_STATUSES.map((opt) => {
              const allowed = canTransitionStatus(laporan.status, opt);
              return (
                <option key={opt} value={opt} disabled={!allowed}>
                  {STATUS_LABELS[opt]}
                  {!allowed ? " (tidak bisa mundur)" : ""}
                </option>
              );
            })}
          </select>
          <span className={styles.hint}>
            Alur status hanya boleh maju: Baru → Diproses → Selesai.
          </span>
          {state.fieldErrors?.status && (
            <p className={styles.fieldError}>{state.fieldErrors.status}</p>
          )}
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="admin-tanggapan" className={styles.label}>
            Tanggapan Petugas{" "}
            {status === "selesai" && (
              <span className={styles.required}>(wajib min. 10 huruf)</span>
            )}
          </label>
          <textarea
            id="admin-tanggapan"
            name="tanggapan"
            rows={4}
            value={tanggapan}
            onChange={(e) => setTanggapan(e.target.value)}
            placeholder="Tuliskan tindakan pemeriksaan atau perbaikan yang sudah dilakukan..."
            className={`${styles.control} ${styles.textarea} ${
              state.fieldErrors?.tanggapan ? styles.controlError : ""
            }`}
          />
          <span className={styles.hint}>
            Panjang saat ini: {tanggapan.trim().length} huruf.
          </span>
          {state.fieldErrors?.tanggapan && (
            <p className={styles.fieldError}>{state.fieldErrors.tanggapan}</p>
          )}
        </div>

        <div className={styles.submitRow}>
          <button
            type="submit"
            disabled={isPending}
            className={styles.saveBtn}
          >
            {isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>

      <div className={styles.dangerZone}>
        <div>
          <h3>Hapus Laporan</h3>
          <p className={styles.dangerHint}>
            Tindakan ini menghapus laporan secara permanen dari basis data.
          </p>
        </div>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className={styles.dangerOutlineBtn}
          >
            Hapus Laporan Ini
          </button>
        ) : (
          <div className={styles.confirmGroup}>
            <form
              action={async () => {
                await boundDelete();
              }}
            >
              <button type="submit" className={styles.dangerBtn}>
                Ya, Hapus Permanen
              </button>
            </form>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className={styles.cancelBtn}
            >
              Batal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

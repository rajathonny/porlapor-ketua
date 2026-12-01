"use client";

import { useActionState } from "react";
import {
  supportLaporanAction,
  type SupportActionState,
} from "@/app/laporan/[kode]/actions";
import styles from "./SupportButton.module.css";

interface SupportButtonProps {
  kode: string;
  initialDukungan: number;
  initiallySupported: boolean;
}

export default function SupportButton({
  kode,
  initialDukungan,
  initiallySupported,
}: SupportButtonProps) {
  const initialState: SupportActionState = {
    dukungan: initialDukungan,
    supported: initiallySupported,
  };

  const actionWithKode = supportLaporanAction.bind(null, kode);
  const [state, formAction, isPending] = useActionState(
    actionWithKode,
    initialState
  );

  return (
    <div className={styles.wrapper}>
      <form action={formAction}>
        <button
          type="submit"
          disabled={state.supported || isPending}
          className={`${styles.button} ${
            state.supported ? styles.supported : ""
          }`}
        >
          <span aria-hidden="true">▲</span>
          <span>
            {isPending
              ? "Mengirim..."
              : state.supported
                ? `Sudah Didukung (${state.dukungan})`
                : `Dukung Laporan (${state.dukungan})`}
          </span>
        </button>
      </form>

      {state.message && (
        <p
          role="status"
          aria-live="polite"
          className={state.isError ? styles.feedbackError : styles.feedbackOk}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}

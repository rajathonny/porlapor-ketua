"use client";

import { useActionState } from "react";
import { loginAction, type LoginActionState } from "@/app/login/actions";
import styles from "@/app/login/page.module.css";

const initialState: LoginActionState = {};

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState
  );

  return (
    <form action={formAction} className={styles.form} noValidate>
      {state.error && (
        <div className={styles.alertError} role="alert" aria-live="polite">
          {state.error}
        </div>
      )}

      <div className={styles.fieldGroup}>
        <label htmlFor="admin-password" className={styles.label}>
          Kata Sandi Petugas
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi admin"
          className={styles.input}
          required
        />
      </div>

      <button type="submit" disabled={isPending} className={styles.submitBtn}>
        {isPending ? "Memeriksa..." : "Masuk ke Panel Admin"}
      </button>
    </form>
  );
}

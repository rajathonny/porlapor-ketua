"use server";

import { redirect } from "next/navigation";
import { setAdminSession, verifyAdminPassword } from "@/lib/auth";

export interface LoginActionState {
  error?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const password = String(formData.get("password") ?? "");

  if (!password.trim()) {
    return { error: "Kata sandi admin wajib diisi." };
  }

  const check = verifyAdminPassword(password);
  if (!check.configured) {
    return {
      error:
        "Konfigurasi keamanan server (ADMIN_PASSWORD / SESSION_SECRET) belum diatur.",
    };
  }

  if (!check.valid) {
    return {
      error: "Kata sandi admin salah. Silakan periksa kembali dan coba lagi.",
    };
  }

  await setAdminSession();
  redirect("/admin");
}

"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { incrementDukungan } from "@/lib/data";
import { isValidKodeFormat } from "@/lib/validation";

const SUPPORT_COOKIE = "laporku_supported";

export interface SupportActionState {
  dukungan: number;
  supported: boolean;
  message?: string;
  isError?: boolean;
}

export async function parseSupportedCookie(): Promise<string[]> {
  const store = await cookies();
  const raw = store.get(SUPPORT_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

export async function supportLaporanAction(
  kode: string,
  prevState: SupportActionState
): Promise<SupportActionState> {
  const normalized = kode.trim().toUpperCase();
  if (!isValidKodeFormat(normalized)) {
    return {
      ...prevState,
      isError: true,
      message: "Kode laporan tidak valid.",
    };
  }

  const supportedList = await parseSupportedCookie();
  if (supportedList.includes(normalized)) {
    return {
      dukungan: prevState.dukungan,
      supported: true,
      isError: true,
      message: "Anda sudah memberikan dukungan untuk laporan ini sebelumnya.",
    };
  }

  const result = await incrementDukungan(normalized);
  if (!result.ok) {
    return {
      ...prevState,
      isError: true,
      message: result.error,
    };
  }

  const nextList = [...supportedList, normalized].slice(-100);
  const store = await cookies();
  store.set(SUPPORT_COOKIE, JSON.stringify(nextList), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  revalidatePath(`/laporan/${normalized}`);
  revalidatePath("/laporan");
  revalidatePath("/");

  return {
    dukungan: result.dukungan,
    supported: true,
    isError: false,
    message: "Terima kasih! Dukungan Anda berhasil dicatat.",
  };
}

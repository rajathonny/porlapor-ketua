"use server";

import { revalidatePath } from "next/cache";
import { createLaporan } from "@/lib/data";
import type { ActionState } from "@/lib/types";
import { validateLaporanInput, type LaporField } from "@/lib/validation";

export type LaporActionState = ActionState<LaporField>;

export async function createLaporanAction(
  _prevState: LaporActionState,
  formData: FormData
): Promise<LaporActionState> {
  const raw = {
    kategori_id: String(formData.get("kategori_id") ?? ""),
    judul: String(formData.get("judul") ?? ""),
    deskripsi: String(formData.get("deskripsi") ?? ""),
    lokasi: String(formData.get("lokasi") ?? ""),
    pelapor: String(formData.get("pelapor") ?? ""),
  };

  const validation = validateLaporanInput(raw);
  if (!validation.data) {
    return {
      success: false,
      message: "Mohon perbaiki isian yang belum memenuhi ketentuan.",
      fieldErrors: validation.fieldErrors,
      values: raw,
    };
  }

  const created = await createLaporan(validation.data);
  if (!created.ok) {
    return {
      success: false,
      message: created.error,
      fieldErrors: {},
      values: raw,
    };
  }

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath("/admin");

  return {
    success: true,
    message: `Laporan berhasil dikirim dengan kode ${created.laporan.kode}.`,
    createdKode: created.laporan.kode,
  };
}

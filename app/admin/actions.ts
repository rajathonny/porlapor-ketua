"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearAdminSession, isAdminAuthenticated } from "@/lib/auth";
import {
  createKategoriAdmin,
  deleteKategoriAdmin,
  deleteLaporanAdmin,
  getLaporanById,
  updateLaporanAdmin,
} from "@/lib/data";
import type { ActionState } from "@/lib/types";
import {
  validateAdminUpdateLaporan,
  validateKategoriNama,
} from "@/lib/validation";

export type UpdateLaporanActionState = ActionState<"status" | "tanggapan">;
export type KategoriActionState = ActionState<"nama">;

export async function logoutAction(): Promise<void> {
  await clearAdminSession();
  redirect("/login");
}

export async function updateLaporanAction(
  id: number,
  _prevState: UpdateLaporanActionState,
  formData: FormData
): Promise<UpdateLaporanActionState> {
  if (!(await isAdminAuthenticated())) {
    return {
      success: false,
      message: "Sesi petugas tidak valid atau telah berakhir. Silakan masuk kembali.",
    };
  }

  const current = await getLaporanById(id);
  if (!current) {
    return {
      success: false,
      message: "Laporan yang akan diperbarui tidak ditemukan.",
    };
  }

  const nextStatusRaw = String(formData.get("status") ?? "");
  const tanggapanRaw = String(formData.get("tanggapan") ?? "");

  const validation = validateAdminUpdateLaporan(
    current.status,
    nextStatusRaw,
    tanggapanRaw
  );

  if (!validation.status) {
    return {
      success: false,
      message: validation.message ?? "Periksa kembali status dan tanggapan.",
      fieldErrors: validation.fieldErrors,
      values: { status: nextStatusRaw, tanggapan: tanggapanRaw },
    };
  }

  const result = await updateLaporanAdmin(
    id,
    validation.status,
    validation.tanggapan ?? null
  );

  if (!result.ok) {
    return {
      success: false,
      message: result.error,
      values: { status: nextStatusRaw, tanggapan: tanggapanRaw },
    };
  }

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath(`/laporan/${current.kode}`);
  revalidatePath("/admin");
  revalidatePath(`/admin/laporan/${id}`);

  return {
    success: true,
    message: `Laporan ${current.kode} berhasil diperbarui.`,
  };
}

export async function deleteLaporanAction(
  id: number
): Promise<{ ok: false; message: string } | void> {
  if (!(await isAdminAuthenticated())) {
    redirect("/login");
  }

  const existing = await getLaporanById(id);
  if (!existing) {
    return { ok: false, message: "Laporan tidak ditemukan." };
  }

  const result = await deleteLaporanAdmin(id);
  if (!result.ok) {
    return { ok: false, message: result.error };
  }

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath(`/laporan/${existing.kode}`);
  revalidatePath("/admin");

  redirect("/admin");
}

export async function createKategoriAction(
  _prevState: KategoriActionState,
  formData: FormData
): Promise<KategoriActionState> {
  if (!(await isAdminAuthenticated())) {
    return {
      success: false,
      message: "Akses ditolak. Silakan masuk sebagai petugas terlebih dahulu.",
    };
  }

  const rawNama = String(formData.get("nama") ?? "");
  const validation = validateKategoriNama(rawNama);
  if (!validation.value) {
    return {
      success: false,
      message: validation.error,
      fieldErrors: { nama: validation.error },
      values: { nama: rawNama },
    };
  }

  const result = await createKategoriAdmin(validation.value);
  if (!result.ok) {
    return {
      success: false,
      message: result.error,
      fieldErrors: { nama: result.error },
      values: { nama: rawNama },
    };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/laporan");
  revalidatePath("/lapor");

  return {
    success: true,
    message: `Kategori "${result.kategori.nama}" berhasil ditambahkan.`,
  };
}

export async function deleteKategoriAction(
  id: number,
  _prevState: KategoriActionState
): Promise<KategoriActionState> {
  void _prevState;
  if (!(await isAdminAuthenticated())) {
    return {
      success: false,
      message: "Akses ditolak. Silakan masuk sebagai petugas terlebih dahulu.",
    };
  }

  const result = await deleteKategoriAdmin(id);
  if (!result.ok) {
    return {
      success: false,
      message: result.error,
    };
  }

  revalidatePath("/admin/kategori");
  revalidatePath("/laporan");
  revalidatePath("/lapor");

  return {
    success: true,
    message: "Kategori berhasil dihapus.",
  };
}

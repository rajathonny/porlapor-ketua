import type { FieldErrors, StatusLaporan } from "./types";

export const STATUS_ORDER: Record<StatusLaporan, number> = {
  baru: 1,
  diproses: 2,
  selesai: 3,
};

export const STATUS_LABELS: Record<StatusLaporan, string> = {
  baru: "Baru",
  diproses: "Diproses",
  selesai: "Selesai",
};

export function isValidStatus(value: string): value is StatusLaporan {
  return value === "baru" || value === "diproses" || value === "selesai";
}

export function canTransitionStatus(
  current: StatusLaporan,
  next: StatusLaporan
): boolean {
  return STATUS_ORDER[next] >= STATUS_ORDER[current];
}

export function isValidKodeFormat(kode: string): boolean {
  return /^LP-\d{4,}$/.test(kode.trim().toUpperCase());
}

export function normalizeTrackKode(input: string): string {
  const cleaned = input.trim().toUpperCase();
  if (/^\d{1,6}$/.test(cleaned)) {
    return `LP-${cleaned.padStart(4, "0")}`;
  }
  if (/^LP-?\d{1,6}$/.test(cleaned)) {
    const digits = cleaned.replace(/^LP-?/, "");
    return `LP-${digits.padStart(4, "0")}`;
  }
  return cleaned;
}

export type LaporField =
  | "kategori_id"
  | "judul"
  | "deskripsi"
  | "lokasi"
  | "pelapor";

export interface ValidatedLaporanInput {
  kategori_id: number;
  judul: string;
  deskripsi: string;
  lokasi: string;
  pelapor: string;
}

export function validateLaporanInput(raw: {
  kategori_id: string;
  judul: string;
  deskripsi: string;
  lokasi: string;
  pelapor: string;
}): {
  data?: ValidatedLaporanInput;
  fieldErrors: FieldErrors<LaporField>;
} {
  const fieldErrors: FieldErrors<LaporField> = {};

  const kategoriId = Number(raw.kategori_id);
  if (!Number.isInteger(kategoriId) || kategoriId <= 0) {
    fieldErrors.kategori_id = "Pilih kategori fasilitas yang valid.";
  }

  const judul = raw.judul.trim();
  if (judul.length < 5 || judul.length > 80) {
    fieldErrors.judul = "Judul laporan wajib diisi antara 5 hingga 80 huruf.";
  }

  const deskripsi = raw.deskripsi.trim();
  if (deskripsi.length < 10 || deskripsi.length > 500) {
    fieldErrors.deskripsi =
      "Deskripsi kerusakan wajib diisi antara 10 hingga 500 huruf.";
  }

  const lokasi = raw.lokasi.trim();
  if (lokasi.length < 3 || lokasi.length > 60) {
    fieldErrors.lokasi = "Lokasi fasilitas wajib diisi antara 3 hingga 60 huruf.";
  }

  const pelapor = raw.pelapor.trim();
  if (pelapor.length < 3 || pelapor.length > 40) {
    fieldErrors.pelapor = "Nama pelapor wajib diisi antara 3 hingga 40 huruf.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      kategori_id: kategoriId,
      judul,
      deskripsi,
      lokasi,
      pelapor,
    },
    fieldErrors,
  };
}

export function validateKategoriNama(nama: string): {
  value?: string;
  error?: string;
} {
  const trimmed = nama.trim();
  if (trimmed.length < 3 || trimmed.length > 30) {
    return {
      error: "Nama kategori wajib diisi antara 3 hingga 30 huruf.",
    };
  }
  return { value: trimmed };
}

export function validateAdminUpdateLaporan(
  currentStatus: StatusLaporan,
  nextStatusRaw: string,
  tanggapanRaw: string
): {
  status?: StatusLaporan;
  tanggapan?: string | null;
  fieldErrors: FieldErrors<"status" | "tanggapan">;
  message?: string;
} {
  const fieldErrors: FieldErrors<"status" | "tanggapan"> = {};

  if (!isValidStatus(nextStatusRaw)) {
    fieldErrors.status = "Status laporan tidak valid.";
    return { fieldErrors, message: "Status yang dipilih tidak valid." };
  }

  if (!canTransitionStatus(currentStatus, nextStatusRaw)) {
    const msg = `Status hanya boleh maju (${STATUS_LABELS[currentStatus]} tidak dapat diubah mundur menjadi ${STATUS_LABELS[nextStatusRaw]}).`;
    fieldErrors.status = msg;
    return { fieldErrors, message: msg };
  }

  const tanggapan = tanggapanRaw.trim();
  if (nextStatusRaw === "selesai" && tanggapan.length < 10) {
    const msg =
      "Status selesai wajib disertai tanggapan petugas minimal 10 huruf.";
    fieldErrors.tanggapan = msg;
    return { fieldErrors, message: msg };
  }

  return {
    status: nextStatusRaw,
    tanggapan: tanggapan.length > 0 ? tanggapan : null,
    fieldErrors,
  };
}

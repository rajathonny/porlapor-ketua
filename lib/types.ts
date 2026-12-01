export type StatusLaporan = "baru" | "diproses" | "selesai";

export interface Kategori {
  id: number;
  nama: string;
}

export interface Laporan {
  id: number;
  kode: string;
  kategori_id: number;
  kategori_nama: string;
  judul: string;
  deskripsi: string;
  lokasi: string;
  pelapor: string;
  status: StatusLaporan;
  tanggapan: string | null;
  dukungan: number;
  dibuat: string;
  diperbarui: string;
}

export interface LaporanCounts {
  total: number;
  baru: number;
  diproses: number;
  selesai: number;
}

export interface LaporanFilter {
  kategori?: string;
  status?: string;
  q?: string;
}

export type FieldErrors<K extends string = string> = Partial<Record<K, string>>;

export interface ActionState<TFields extends string = string> {
  success: boolean;
  message?: string;
  fieldErrors?: FieldErrors<TFields>;
  values?: Partial<Record<TFields, string>>;
  createdKode?: string;
}

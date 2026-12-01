import type { Kategori, Laporan, StatusLaporan } from "./types";

interface MockDatabase {
  categories: Kategori[];
  reports: Omit<Laporan, "kategori_nama">[];
  nextCategoryId: number;
  nextReportId: number;
}

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

function createInitialMockDatabase(): MockDatabase {
  return {
    nextCategoryId: 6,
    nextReportId: 11,
    categories: [
      { id: 1, nama: "Pendingin Ruangan (AC)" },
      { id: 2, nama: "Proyektor & Multimedia" },
      { id: 3, nama: "Sanitasi & Air" },
      { id: 4, nama: "Meja & Kursi Kelas" },
      { id: 5, nama: "Kelistrikan & Lampu" },
    ],
    reports: [
      {
        id: 1,
        kode: "LP-0001",
        kategori_id: 1,
        judul: "AC ruang kelas tidak mengeluarkan hawa dingin",
        deskripsi:
          "Unit AC di bagian depan kelas XI IPA 2 menyala, namun angin yang keluar terasa panas dan meneteskan air ke papan tulis.",
        lokasi: "Gedung B - Ruang XI IPA 2",
        pelapor: "Raka Pratama",
        status: "baru",
        tanggapan: null,
        dukungan: 7,
        dibuat: new Date(now - 6 * day).toISOString(),
        diperbarui: new Date(now - 6 * day).toISOString(),
      },
      {
        id: 2,
        kode: "LP-0002",
        kategori_id: 2,
        judul: "Kabel HDMI proyektor sering putus sambung",
        deskripsi:
          "Saat digunakan untuk presentasi materi matematika, tampilan layar proyektor berkedip dan sering hilang sinyal.",
        lokasi: "Gedung A - Ruang X Merdeka 1",
        pelapor: "Ibu Sari Wijaya",
        status: "diproses",
        tanggapan:
          "Teknisi sudah memeriksa port proyektor dan sedang menyiapkan penggantian kabel HDMI baru sepanjang 10 meter.",
        dukungan: 5,
        dibuat: new Date(now - 5 * day).toISOString(),
        diperbarui: new Date(now - 2 * day).toISOString(),
      },
      {
        id: 3,
        kode: "LP-0003",
        kategori_id: 3,
        judul: "Keran wastafel toilet siswa lantai 2 patah",
        deskripsi:
          "Keran air paling kiri di toilet siswa putra lantai 2 patah pada bagian tuas sehingga air terus menetes.",
        lokasi: "Toilet Putra Lantai 2 - Gedung C",
        pelapor: "Bagas Setiawan",
        status: "selesai",
        tanggapan:
          "Keran lama sudah diganti dengan keran kuningan baru dan saluran air kembali berfungsi normal tanpa kebocoran.",
        dukungan: 11,
        dibuat: new Date(now - 9 * day).toISOString(),
        diperbarui: new Date(now - 3 * day).toISOString(),
      },
      {
        id: 4,
        kode: "LP-0004",
        kategori_id: 4,
        judul: "Engsel sandaran tiga kursi siswa lepas",
        deskripsi:
          "Tiga kursi di baris belakang mengalami baut engsel lepas sehingga sandaran goyang dan berisiko melukai siswa.",
        lokasi: "Gedung A - Ruang XII IPS 1",
        pelapor: "Dina Lestari",
        status: "baru",
        tanggapan: null,
        dukungan: 4,
        dibuat: new Date(now - 4 * day).toISOString(),
        diperbarui: new Date(now - 4 * day).toISOString(),
      },
      {
        id: 5,
        kode: "LP-0005",
        kategori_id: 5,
        judul: "Dua lampu LED perpustakaan berkedip terus",
        deskripsi:
          "Lampu bagian area rak buku sains berkedip sejak kemarin pagi sehingga membuat suasana baca kurang nyaman.",
        lokasi: "Perpustakaan Utama - Area Sains",
        pelapor: "Ibu Ratna Dewi",
        status: "selesai",
        tanggapan:
          "Dua unit lampu TL LED 18W beserta ballast telah diganti oleh petugas kelistrikan sekolah.",
        dukungan: 9,
        dibuat: new Date(now - 8 * day).toISOString(),
        diperbarui: new Date(now - 1 * day).toISOString(),
      },
      {
        id: 6,
        kode: "LP-0006",
        kategori_id: 2,
        judul: "Layar gulung proyektor macet tidak mau naik",
        deskripsi:
          "Layar gulung manual di laboratorium komputer tertahan di posisi setengah terbuka setelah upacara selesai.",
        lokasi: "Laboratorium Komputer 1",
        pelapor: "Pak Hendra Kusuma",
        status: "diproses",
        tanggapan:
          "Per gulung layar sedang dibongkar untuk dibersihkan dan diberi pelumas; target selesai besok siang.",
        dukungan: 6,
        dibuat: new Date(now - 3 * day).toISOString(),
        diperbarui: new Date(now - 1 * day).toISOString(),
      },
      {
        id: 7,
        kode: "LP-0007",
        kategori_id: 3,
        judul: "Saluran pembuangan lapangan basket tersumbat",
        deskripsi:
          "Air hujan menggenang di sisi timur lapangan basket karena grill saluran tertutup sampah daun dan pasir.",
        lokasi: "Lapangan Basket Outdoor",
        pelapor: "Fajar Nugroho",
        status: "baru",
        tanggapan: null,
        dukungan: 14,
        dibuat: new Date(now - 2 * day).toISOString(),
        diperbarui: new Date(now - 2 * day).toISOString(),
      },
      {
        id: 8,
        kode: "LP-0008",
        kategori_id: 5,
        judul: "Stopkontak dinding belakang ruang guru longgar",
        deskripsi:
          "Stopkontak dua lubang terasa panas ringan dan colokan mudah lepas saat dipakai mengisi daya laptop.",
        lokasi: "Ruang Guru Utama - Sisi Selatan",
        pelapor: "Pak Agus Salim",
        status: "diproses",
        tanggapan:
          "Aliran pada jalur tersebut sementara dimatikan dan penggantian modul stopkontak dijadwalkan sore ini.",
        dukungan: 3,
        dibuat: new Date(now - 3 * day).toISOString(),
        diperbarui: new Date(now - 12 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 9,
        kode: "LP-0009",
        kategori_id: 4,
        judul: "Papan meja praktikum lab kimia terkelupas",
        deskripsi:
          "Lapisan pelindung meja nomor 4 di lab kimia mulai terkelupas di bagian sudut dan perlu penambalan ulang.",
        lokasi: "Laboratorium Kimia - Meja 4",
        pelapor: "Nadia Putri",
        status: "selesai",
        tanggapan:
          "Permukaan meja praktikum telah diamplas ulang dan dilapisi ulang dengan cat tahan bahan kimia.",
        dukungan: 2,
        dibuat: new Date(now - 10 * day).toISOString(),
        diperbarui: new Date(now - 4 * day).toISOString(),
      },
      {
        id: 10,
        kode: "LP-0010",
        kategori_id: 1,
        judul: "Remot kontrol AC aula tidak merespons",
        deskripsi:
          "AC aula tetap menyala pada suhu 16 derajat karena remot kontrol tidak dapat mengubah mode walaupun baterai sudah baru.",
        lokasi: "Aula Serbaguna Sekolah",
        pelapor: "Tania Maharani",
        status: "baru",
        tanggapan: null,
        dukungan: 8,
        dibuat: new Date(now - 1 * day).toISOString(),
        diperbarui: new Date(now - 1 * day).toISOString(),
      },
    ],
  };
}

const globalForMock = globalThis as unknown as {
  __laporkuMockDb?: MockDatabase;
};

export function getMockDb(): MockDatabase {
  if (!globalForMock.__laporkuMockDb) {
    globalForMock.__laporkuMockDb = createInitialMockDatabase();
  }
  return globalForMock.__laporkuMockDb;
}

export function formatMockReport(
  row: Omit<Laporan, "kategori_nama">,
  categories: Kategori[]
): Laporan {
  const cat = categories.find((c) => c.id === row.kategori_id);
  return {
    ...row,
    kategori_nama: cat ? cat.nama : "Lainnya",
  };
}

export function createMockKode(id: number): string {
  return `LP-${String(id).padStart(4, "0")}`;
}

export function sortMockReportsDesc(
  rows: Omit<Laporan, "kategori_nama">[]
): Omit<Laporan, "kategori_nama">[] {
  return [...rows].sort(
    (a, b) => new Date(b.dibuat).getTime() - new Date(a.dibuat).getTime()
  );
}

export type MockStatus = StatusLaporan;

import "server-only";
import { isSupabaseConfigured } from "./env";
import {
  createMockKode,
  formatMockReport,
  getMockDb,
  sortMockReportsDesc,
} from "./mock-store";
import { createPublicSupabaseClient, createSecretSupabaseClient } from "./supabase";
import type {
  Kategori,
  Laporan,
  LaporanCounts,
  LaporanFilter,
  StatusLaporan,
} from "./types";
import {
  canTransitionStatus,
  isValidKodeFormat,
  isValidStatus,
  type ValidatedLaporanInput,
} from "./validation";

interface SupabaseLaporanRow {
  id: number;
  kode: string;
  kategori_id: number;
  judul: string;
  deskripsi: string;
  lokasi: string;
  pelapor: string;
  status: StatusLaporan;
  tanggapan: string | null;
  dukungan: number;
  dibuat: string;
  diperbarui: string;
  kategori?: { nama: string } | { nama: string }[] | null;
}

function mapLaporanRow(row: SupabaseLaporanRow): Laporan {
  let kategoriNama = "Lainnya";
  if (Array.isArray(row.kategori)) {
    kategoriNama = row.kategori[0]?.nama ?? "Lainnya";
  } else if (row.kategori && typeof row.kategori === "object") {
    kategoriNama = row.kategori.nama ?? "Lainnya";
  }

  return {
    id: row.id,
    kode: row.kode,
    kategori_id: row.kategori_id,
    kategori_nama: kategoriNama,
    judul: row.judul,
    deskripsi: row.deskripsi,
    lokasi: row.lokasi,
    pelapor: row.pelapor,
    status: row.status,
    tanggapan: row.tanggapan,
    dukungan: row.dukungan,
    dibuat: row.dibuat,
    diperbarui: row.diperbarui,
  };
}

export async function getAllKategori(): Promise<Kategori[]> {
  if (isSupabaseConfigured()) {
    const client =
      createPublicSupabaseClient() ?? createSecretSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from("kategori")
      .select("id, nama")
      .order("nama", { ascending: true });

    if (error) {
      throw new Error("Gagal memuat daftar kategori dari basis data.");
    }
    return (data ?? []) as Kategori[];
  }

  const db = getMockDb();
  return [...db.categories].sort((a, b) => a.nama.localeCompare(b.nama, "id"));
}

export async function getLaporanCounts(): Promise<LaporanCounts> {
  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) {
      return { total: 0, baru: 0, diproses: 0, selesai: 0 };
    }

    const { data, error } = await client.from("laporan").select("status");
    if (error) {
      throw new Error("Gagal memuat ringkasan laporan.");
    }

    const counts: LaporanCounts = { total: 0, baru: 0, diproses: 0, selesai: 0 };
    for (const row of data ?? []) {
      counts.total += 1;
      if (row.status === "baru") counts.baru += 1;
      if (row.status === "diproses") counts.diproses += 1;
      if (row.status === "selesai") counts.selesai += 1;
    }
    return counts;
  }

  const db = getMockDb();
  const counts: LaporanCounts = { total: 0, baru: 0, diproses: 0, selesai: 0 };
  for (const row of db.reports) {
    counts.total += 1;
    counts[row.status] += 1;
  }
  return counts;
}

export async function getRecentLaporan(limit = 5): Promise<Laporan[]> {
  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from("laporan")
      .select(
        "id, kode, kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, diperbarui, kategori(nama)"
      )
      .order("dibuat", { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error("Gagal memuat laporan terbaru.");
    }

    return ((data ?? []) as unknown as SupabaseLaporanRow[]).map(mapLaporanRow);
  }

  const db = getMockDb();
  return sortMockReportsDesc(db.reports)
    .slice(0, limit)
    .map((row) => formatMockReport(row, db.categories));
}

export async function getFilteredLaporan(
  filter: LaporanFilter = {}
): Promise<Laporan[]> {
  const kategoriId =
    filter.kategori && /^\d+$/.test(filter.kategori)
      ? Number(filter.kategori)
      : null;
  const status =
    filter.status && isValidStatus(filter.status) ? filter.status : null;
  const keyword = filter.q?.trim() ?? "";

  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) return [];

    let query = client
      .from("laporan")
      .select(
        "id, kode, kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, diperbarui, kategori(nama)"
      )
      .order("dibuat", { ascending: false });

    if (kategoriId) {
      query = query.eq("kategori_id", kategoriId);
    }
    if (status) {
      query = query.eq("status", status);
    }
    if (keyword.length > 0) {
      const safeKeyword = keyword.replace(/[,%()]/g, " ").trim();
      if (safeKeyword.length > 0) {
        query = query.or(
          `judul.ilike.%${safeKeyword}%,lokasi.ilike.%${safeKeyword}%,kode.ilike.%${safeKeyword}%,pelapor.ilike.%${safeKeyword}%`
        );
      }
    }

    const { data, error } = await query;
    if (error) {
      throw new Error("Gagal memuat daftar laporan.");
    }

    return ((data ?? []) as unknown as SupabaseLaporanRow[]).map(mapLaporanRow);
  }

  const db = getMockDb();
  const qLower = keyword.toLowerCase();

  return sortMockReportsDesc(db.reports)
    .filter((row) => {
      if (kategoriId && row.kategori_id !== kategoriId) return false;
      if (status && row.status !== status) return false;
      if (qLower) {
        const haystack =
          `${row.kode} ${row.judul} ${row.lokasi} ${row.pelapor} ${row.deskripsi}`.toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }
      return true;
    })
    .map((row) => formatMockReport(row, db.categories));
}

export async function getLaporanByKode(kode: string): Promise<Laporan | null> {
  const normalized = kode.trim().toUpperCase();
  if (!isValidKodeFormat(normalized)) {
    return null;
  }

  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) return null;

    const { data, error } = await client
      .from("laporan")
      .select(
        "id, kode, kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, diperbarui, kategori(nama)"
      )
      .eq("kode", normalized)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return mapLaporanRow(data as unknown as SupabaseLaporanRow);
  }

  const db = getMockDb();
  const row = db.reports.find((r) => r.kode === normalized);
  return row ? formatMockReport(row, db.categories) : null;
}

export async function getLaporanById(id: number): Promise<Laporan | null> {
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) return null;

    const { data, error } = await client
      .from("laporan")
      .select(
        "id, kode, kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, diperbarui, kategori(nama)"
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return mapLaporanRow(data as unknown as SupabaseLaporanRow);
  }

  const db = getMockDb();
  const row = db.reports.find((r) => r.id === id);
  return row ? formatMockReport(row, db.categories) : null;
}

export async function createLaporan(
  input: ValidatedLaporanInput
): Promise<{ ok: true; laporan: Laporan } | { ok: false; error: string }> {
  const normalizedReporter = input.pelapor.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) {
      return { ok: false, error: "Konfigurasi basis data belum tersedia." };
    }

    const { data: catExists } = await client
      .from("kategori")
      .select("id")
      .eq("id", input.kategori_id)
      .maybeSingle();

    if (!catExists) {
      return { ok: false, error: "Kategori fasilitas yang dipilih tidak ditemukan." };
    }

    const { data: existingBaru, error: countErr } = await client
      .from("laporan")
      .select("id, pelapor")
      .eq("status", "baru");

    if (countErr) {
      return { ok: false, error: "Gagal memeriksa batas laporan aktif pelapor." };
    }

    const activeCount = (existingBaru ?? []).filter(
      (r) => r.pelapor.trim().toLowerCase() === normalizedReporter
    ).length;

    if (activeCount >= 3) {
      return {
        ok: false,
        error: `Pelapor "${input.pelapor}" sudah memiliki 3 laporan berstatus baru sekaligus. Tunggu salah satunya diproses terlebih dahulu.`,
      };
    }

    const placeholderKode = `LP-TMP-${Date.now()}`;
    const { data, error } = await client
      .from("laporan")
      .insert({
        kode: placeholderKode,
        kategori_id: input.kategori_id,
        judul: input.judul,
        deskripsi: input.deskripsi,
        lokasi: input.lokasi,
        pelapor: input.pelapor,
        status: "baru",
        dukungan: 0,
      })
      .select(
        "id, kode, kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, diperbarui, kategori(nama)"
      )
      .single();

    if (error) {
      if (error.message.includes("3 laporan berstatus baru")) {
        return {
          ok: false,
          error: `Pelapor "${input.pelapor}" sudah memiliki 3 laporan berstatus baru sekaligus.`,
        };
      }
      return {
        ok: false,
        error: "Gagal menyimpan laporan. Periksa kembali isian formulir Anda.",
      };
    }

    return {
      ok: true,
      laporan: mapLaporanRow(data as unknown as SupabaseLaporanRow),
    };
  }

  const db = getMockDb();
  const cat = db.categories.find((c) => c.id === input.kategori_id);
  if (!cat) {
    return { ok: false, error: "Kategori fasilitas yang dipilih tidak ditemukan." };
  }

  const activeCount = db.reports.filter(
    (r) =>
      r.status === "baru" &&
      r.pelapor.trim().toLowerCase() === normalizedReporter
  ).length;

  if (activeCount >= 3) {
    return {
      ok: false,
      error: `Pelapor "${input.pelapor}" sudah memiliki 3 laporan berstatus baru sekaligus. Tunggu salah satunya diproses terlebih dahulu.`,
    };
  }

  const id = db.nextReportId++;
  const timestamp = new Date().toISOString();
  const created = {
    id,
    kode: createMockKode(id),
    kategori_id: input.kategori_id,
    judul: input.judul,
    deskripsi: input.deskripsi,
    lokasi: input.lokasi,
    pelapor: input.pelapor,
    status: "baru" as const,
    tanggapan: null,
    dukungan: 0,
    dibuat: timestamp,
    diperbarui: timestamp,
  };
  db.reports.push(created);

  return { ok: true, laporan: formatMockReport(created, db.categories) };
}

export async function incrementDukungan(
  kode: string
): Promise<{ ok: true; dukungan: number } | { ok: false; error: string }> {
  const normalized = kode.trim().toUpperCase();
  if (!isValidKodeFormat(normalized)) {
    return { ok: false, error: "Kode laporan tidak valid." };
  }

  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) {
      return { ok: false, error: "Konfigurasi basis data belum tersedia." };
    }

    const { data: current, error: fetchError } = await client
      .from("laporan")
      .select("id, dukungan")
      .eq("kode", normalized)
      .maybeSingle();

    if (fetchError || !current) {
      return { ok: false, error: "Laporan tidak ditemukan." };
    }

    const nextCount = current.dukungan + 1;
    const { data: updated, error: updateError } = await client
      .from("laporan")
      .update({ dukungan: nextCount })
      .eq("id", current.id)
      .select("dukungan")
      .single();

    if (updateError || !updated) {
      return { ok: false, error: "Gagal menambahkan dukungan laporan." };
    }

    return { ok: true, dukungan: updated.dukungan };
  }

  const db = getMockDb();
  const report = db.reports.find((r) => r.kode === normalized);
  if (!report) {
    return { ok: false, error: "Laporan tidak ditemukan." };
  }

  report.dukungan += 1;
  report.diperbarui = new Date().toISOString();
  return { ok: true, dukungan: report.dukungan };
}

export async function updateLaporanAdmin(
  id: number,
  nextStatus: StatusLaporan,
  tanggapan: string | null
): Promise<{ ok: true } | { ok: false; error: string }> {
  const current = await getLaporanById(id);
  if (!current) {
    return { ok: false, error: "Laporan tidak ditemukan." };
  }

  if (!canTransitionStatus(current.status, nextStatus)) {
    return {
      ok: false,
      error: "Status laporan hanya boleh maju dan tidak boleh mundur.",
    };
  }

  if (nextStatus === "selesai" && (!tanggapan || tanggapan.trim().length < 10)) {
    return {
      ok: false,
      error: "Status selesai wajib memiliki tanggapan minimal 10 huruf.",
    };
  }

  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) {
      return { ok: false, error: "Konfigurasi basis data belum tersedia." };
    }

    const { error } = await client
      .from("laporan")
      .update({
        status: nextStatus,
        tanggapan,
      })
      .eq("id", id);

    if (error) {
      return {
        ok: false,
        error: error.message || "Gagal memperbarui status laporan.",
      };
    }

    return { ok: true };
  }

  const db = getMockDb();
  const report = db.reports.find((r) => r.id === id);
  if (!report) {
    return { ok: false, error: "Laporan tidak ditemukan." };
  }

  report.status = nextStatus;
  report.tanggapan = tanggapan;
  report.diperbarui = new Date().toISOString();
  return { ok: true };
}

export async function deleteLaporanAdmin(
  id: number
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) {
      return { ok: false, error: "Konfigurasi basis data belum tersedia." };
    }

    const { error } = await client.from("laporan").delete().eq("id", id);
    if (error) {
      return { ok: false, error: "Gagal menghapus laporan." };
    }
    return { ok: true };
  }

  const db = getMockDb();
  const idx = db.reports.findIndex((r) => r.id === id);
  if (idx === -1) {
    return { ok: false, error: "Laporan tidak ditemukan." };
  }
  db.reports.splice(idx, 1);
  return { ok: true };
}

export async function createKategoriAdmin(
  nama: string
): Promise<{ ok: true; kategori: Kategori } | { ok: false; error: string }> {
  const cleaned = nama.trim();

  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) {
      return { ok: false, error: "Konfigurasi basis data belum tersedia." };
    }

    const { data: existing } = await client.from("kategori").select("id, nama");
    const dup = (existing ?? []).some(
      (k) => k.nama.trim().toLowerCase() === cleaned.toLowerCase()
    );
    if (dup) {
      return { ok: false, error: `Kategori "${cleaned}" sudah ada.` };
    }

    const { data, error } = await client
      .from("kategori")
      .insert({ nama: cleaned })
      .select("id, nama")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { ok: false, error: `Kategori "${cleaned}" sudah terdaftar.` };
      }
      return { ok: false, error: "Gagal menambahkan kategori baru." };
    }

    return { ok: true, kategori: data as Kategori };
  }

  const db = getMockDb();
  const dup = db.categories.some(
    (c) => c.nama.trim().toLowerCase() === cleaned.toLowerCase()
  );
  if (dup) {
    return { ok: false, error: `Kategori "${cleaned}" sudah terdaftar.` };
  }

  const created: Kategori = {
    id: db.nextCategoryId++,
    nama: cleaned,
  };
  db.categories.push(created);
  return { ok: true, kategori: created };
}

export async function deleteKategoriAdmin(
  id: number
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (isSupabaseConfigured()) {
    const client = createSecretSupabaseClient();
    if (!client) {
      return { ok: false, error: "Konfigurasi basis data belum tersedia." };
    }

    const { count, error: countErr } = await client
      .from("laporan")
      .select("id", { count: "exact", head: true })
      .eq("kategori_id", id);

    if (countErr) {
      return { ok: false, error: "Gagal memeriksa penggunaan kategori." };
    }

    if ((count ?? 0) > 0) {
      return {
        ok: false,
        error: `Kategori tidak dapat dihapus karena masih digunakan oleh ${count} laporan.`,
      };
    }

    const { error } = await client.from("kategori").delete().eq("id", id);
    if (error) {
      if (error.code === "23503") {
        return {
          ok: false,
          error: "Kategori tidak dapat dihapus karena masih dipakai oleh laporan.",
        };
      }
      return { ok: false, error: "Gagal menghapus kategori." };
    }

    return { ok: true };
  }

  const db = getMockDb();
  const usedCount = db.reports.filter((r) => r.kategori_id === id).length;
  if (usedCount > 0) {
    return {
      ok: false,
      error: `Kategori tidak dapat dihapus karena masih digunakan oleh ${usedCount} laporan.`,
    };
  }

  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) {
    return { ok: false, error: "Kategori tidak ditemukan." };
  }
  db.categories.splice(idx, 1);
  return { ok: true };
}

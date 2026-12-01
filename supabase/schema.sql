-- ============================================================================
-- LaporKu - Skema Basis Data, Aturan Dua Lapis, RLS, dan Data Contoh
-- Jalankan skrip ini di Supabase SQL Editor pada proyek baru.
-- ============================================================================

-- 1. Tabel kategori
create table if not exists public.kategori (
  id bigint generated always as identity primary key,
  nama text not null unique,
  constraint kategori_nama_length check (char_length(btrim(nama)) between 3 and 30)
);

-- Indeks unik tidak peka huruf besar/kecil untuk mencegah duplikasi kategori
create unique index if not exists kategori_nama_lower_unique
  on public.kategori (lower(btrim(nama)));

-- 2. Tabel laporan
create table if not exists public.laporan (
  id bigint generated always as identity primary key,
  kode text not null unique,
  kategori_id bigint not null references public.kategori(id) on delete restrict,
  judul text not null,
  deskripsi text not null,
  lokasi text not null,
  pelapor text not null,
  status text not null default 'baru',
  tanggapan text,
  dukungan integer not null default 0,
  dibuat timestamptz not null default now(),
  diperbarui timestamptz not null default now(),

  constraint laporan_judul_length check (char_length(btrim(judul)) between 5 and 80),
  constraint laporan_deskripsi_length check (char_length(btrim(deskripsi)) between 10 and 500),
  constraint laporan_lokasi_length check (char_length(btrim(lokasi)) between 3 and 60),
  constraint laporan_pelapor_length check (char_length(btrim(pelapor)) between 3 and 40),
  constraint laporan_status_valid check (status in ('baru', 'diproses', 'selesai')),
  constraint laporan_dukungan_non_negative check (dukungan >= 0),
  constraint laporan_selesai_wajib_tanggapan check (
    status <> 'selesai' or char_length(btrim(coalesce(tanggapan, ''))) >= 10
  )
);

create index if not exists laporan_kategori_id_idx on public.laporan (kategori_id);
create index if not exists laporan_status_idx on public.laporan (status);
create index if not exists laporan_pelapor_lower_idx on public.laporan (lower(btrim(pelapor)));

-- 3. Fungsi pembantu peringkat status untuk aturan "hanya boleh maju"
create or replace function public.laporan_status_rank(s text)
returns integer
language sql
immutable
as $$
  select case s
    when 'baru' then 1
    when 'diproses' then 2
    when 'selesai' then 3
    else 0
  end;
$$;

-- 4. Trigger BEFORE INSERT:
--    a) Membentuk kode otomatis LP-0001 dari id
--    b) Membatasi maksimal 3 laporan berstatus 'baru' per pelapor (tidak peka huruf besar)
create or replace function public.fn_laporan_before_insert()
returns trigger
language plpgsql
as $$
declare
  jumlah_baru integer;
begin
  NEW.kode := 'LP-' || lpad(NEW.id::text, 4, '0');
  NEW.judul := btrim(NEW.judul);
  NEW.deskripsi := btrim(NEW.deskripsi);
  NEW.lokasi := btrim(NEW.lokasi);
  NEW.pelapor := btrim(NEW.pelapor);

  if NEW.status = 'baru' then
    select count(*)
      into jumlah_baru
      from public.laporan
     where lower(btrim(pelapor)) = lower(btrim(NEW.pelapor))
       and status = 'baru';

    if jumlah_baru >= 3 then
      raise exception 'Pelapor "%" sudah memiliki 3 laporan berstatus baru yang belum diproses.', NEW.pelapor
        using errcode = 'P0001';
    end if;
  end if;

  return NEW;
end;
$$;

drop trigger if exists trg_laporan_before_insert on public.laporan;
create trigger trg_laporan_before_insert
  before insert on public.laporan
  for each row
  execute function public.fn_laporan_before_insert();

-- 5. Trigger BEFORE UPDATE:
--    a) Status hanya boleh maju (baru -> diproses -> selesai)
--    b) Memperbarui kolom diperbarui secara otomatis
create or replace function public.fn_laporan_before_update()
returns trigger
language plpgsql
as $$
begin
  if public.laporan_status_rank(NEW.status) < public.laporan_status_rank(OLD.status) then
    raise exception 'Status laporan tidak boleh mundur dari "%" ke "%".', OLD.status, NEW.status
      using errcode = 'P0001';
  end if;

  NEW.diperbarui := now();
  return NEW;
end;
$$;

drop trigger if exists trg_laporan_before_update on public.laporan;
create trigger trg_laporan_before_update
  before update on public.laporan
  for each row
  execute function public.fn_laporan_before_update();

-- ============================================================================
-- 6. Row Level Security (RLS) sesuai tabel hak akses E3:
--    - kategori: publishable (anon) = baca saja; secret (service_role) = penuh
--    - laporan : publishable (anon) = tidak ada; secret (service_role) = penuh
-- ============================================================================

alter table public.kategori enable row level security;
alter table public.laporan enable row level security;

drop policy if exists "kategori_public_read" on public.kategori;
create policy "kategori_public_read"
  on public.kategori
  for select
  to anon, authenticated
  using (true);

-- Tidak ada policy untuk anon/authenticated pada tabel laporan,
-- sehingga kunci publishable tidak dapat membaca, menambah, mengubah, atau menghapus laporan.

-- ============================================================================
-- 7. Data Contoh Awal (Minimal 5 kategori dan 10 laporan fiktif)
-- ============================================================================

insert into public.kategori (nama)
values
  ('Pendingin Ruangan (AC)'),
  ('Proyektor & Multimedia'),
  ('Sanitasi & Air'),
  ('Meja & Kursi Kelas'),
  ('Kelistrikan & Lampu')
on conflict (nama) do nothing;

-- Masukkan 10 laporan contoh hanya jika tabel laporan masih kosong
do $$
begin
  if not exists (select 1 from public.laporan) then
    insert into public.laporan (
      kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, diperbarui
    ) values
      (
        (select id from public.kategori where nama = 'Pendingin Ruangan (AC)'),
        'AC ruang kelas tidak mengeluarkan hawa dingin',
        'Unit AC di bagian depan kelas XI IPA 2 menyala, namun angin yang keluar terasa panas dan meneteskan air ke papan tulis.',
        'Gedung B - Ruang XI IPA 2',
        'Raka Pratama',
        'baru',
        null,
        7,
        now() - interval '6 days',
        now() - interval '6 days'
      ),
      (
        (select id from public.kategori where nama = 'Proyektor & Multimedia'),
        'Kabel HDMI proyektor sering putus sambung',
        'Saat digunakan untuk presentasi materi matematika, tampilan layar proyektor berkedip dan sering hilang sinyal.',
        'Gedung A - Ruang X Merdeka 1',
        'Ibu Sari Wijaya',
        'diproses',
        'Teknisi sudah memeriksa port proyektor dan sedang menyiapkan penggantian kabel HDMI baru sepanjang 10 meter.',
        5,
        now() - interval '5 days',
        now() - interval '2 days'
      ),
      (
        (select id from public.kategori where nama = 'Sanitasi & Air'),
        'Keran wastafel toilet siswa lantai 2 patah',
        'Keran air paling kiri di toilet siswa putra lantai 2 patah pada bagian tuas sehingga air terus menetes.',
        'Toilet Putra Lantai 2 - Gedung C',
        'Bagas Setiawan',
        'selesai',
        'Keran lama sudah diganti dengan keran kuningan baru dan saluran air kembali berfungsi normal tanpa kebocoran.',
        11,
        now() - interval '9 days',
        now() - interval '3 days'
      ),
      (
        (select id from public.kategori where nama = 'Meja & Kursi Kelas'),
        'Engsel sandaran tiga kursi siswa lepas',
        'Tiga kursi di baris belakang mengalami baut engsel lepas sehingga sandaran goyang dan berisiko melukai siswa.',
        'Gedung A - Ruang XII IPS 1',
        'Dina Lestari',
        'baru',
        null,
        4,
        now() - interval '4 days',
        now() - interval '4 days'
      ),
      (
        (select id from public.kategori where nama = 'Kelistrikan & Lampu'),
        'Dua lampu LED perpustakaan berkedip terus',
        'Lampu bagian area rak buku sains berkedip sejak kemarin pagi sehingga membuat suasana baca kurang nyaman.',
        'Perpustakaan Utama - Area Sains',
        'Ibu Ratna Dewi',
        'selesai',
        'Dua unit lampu TL LED 18W beserta ballast telah diganti oleh petugas kelistrikan sekolah.',
        9,
        now() - interval '8 days',
        now() - interval '1 day'
      ),
      (
        (select id from public.kategori where nama = 'Proyektor & Multimedia'),
        'Layar gulung proyektor macet tidak mau naik',
        'Layar gulung manual di laboratorium komputer tertahan di posisi setengah terbuka setelah upacara selesai.',
        'Laboratorium Komputer 1',
        'Pak Hendra Kusuma',
        'diproses',
        'Per gulung layar sedang dibongkar untuk dibersihkan dan diberi pelumas; target selesai besok siang.',
        6,
        now() - interval '3 days',
        now() - interval '1 day'
      ),
      (
        (select id from public.kategori where nama = 'Sanitasi & Air'),
        'Saluran pembuangan lapangan basket tersumbat',
        'Air hujan menggenang di sisi timur lapangan basket karena grill saluran tertutup sampah daun dan pasir.',
        'Lapangan Basket Outdoor',
        'Fajar Nugroho',
        'baru',
        null,
        14,
        now() - interval '2 days',
        now() - interval '2 days'
      ),
      (
        (select id from public.kategori where nama = 'Kelistrikan & Lampu'),
        'Stopkontak dinding belakang ruang guru longgar',
        'Stopkontak dua lubang terasa panas ringan dan colokan mudah lepas saat dipakai mengisi daya laptop.',
        'Ruang Guru Utama - Sisi Selatan',
        'Pak Agus Salim',
        'diproses',
        'Aliran pada jalur tersebut sementara dimatikan dan penggantian modul stopkontak dijadwalkan sore ini.',
        3,
        now() - interval '3 days',
        now() - interval '12 hours'
      ),
      (
        (select id from public.kategori where nama = 'Meja & Kursi Kelas'),
        'Papan meja praktikum lab kimia terkelupas',
        'Lapisan pelindung meja nomor 4 di lab kimia mulai terkelupas di bagian sudut dan perlu penambalan ulang.',
        'Laboratorium Kimia - Meja 4',
        'Nadia Putri',
        'selesai',
        'Permukaan meja praktikum telah diamplas ulang dan dilapisi ulang dengan cat tahan bahan kimia.',
        2,
        now() - interval '10 days',
        now() - interval '4 days'
      ),
      (
        (select id from public.kategori where nama = 'Pendingin Ruangan (AC)'),
        'Remot kontrol AC aula tidak merespons',
        'AC aula tetap menyala pada suhu 16 derajat karena remot kontrol tidak dapat mengubah mode walaupun baterai sudah baru.',
        'Aula Serbaguna Sekolah',
        'Tania Maharani',
        'baru',
        null,
        8,
        now() - interval '1 day',
        now() - interval '1 day'
      );
  end if;
end $$;

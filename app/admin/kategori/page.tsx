import AdminKategoriManager from "@/components/AdminKategoriManager";
import AdminNav from "@/components/AdminNav";
import { requireAdminPage } from "@/lib/auth";
import { getAllKategori } from "@/lib/data";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function AdminKategoriPage() {
  await requireAdminPage();
  const categories = await getAllKategori();

  return (
    <div className="container">
      <AdminNav />

      <header className={styles.header}>
        <h1>Kelola Kategori Fasilitas</h1>
        <p>
          Tambahkan kategori baru atau hapus kategori yang belum pernah dipakai
          laporan.
        </p>
      </header>

      <AdminKategoriManager categories={categories} />
    </div>
  );
}

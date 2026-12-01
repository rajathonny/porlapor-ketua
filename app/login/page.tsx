import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { isAdminAuthenticated } from "@/lib/auth";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  return (
    <div className="container">
      <section className={styles.card}>
        <header className={styles.header}>
          <span className={styles.badge}>Akses Petugas Sarana-Prasarana</span>
          <h1>Masuk Panel Admin</h1>
          <p>
            Masukkan kata sandi petugas untuk melihat semua laporan, memperbarui
            status, memberi tanggapan, dan mengelola kategori fasilitas.
          </p>
        </header>

        <LoginForm />

        <div className={styles.footerLink}>
          <Link href="/">← Kembali ke Beranda</Link>
        </div>
      </section>
    </div>
  );
}

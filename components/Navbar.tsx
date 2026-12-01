"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import styles from "./Navbar.module.css";

const navItems = [
  { href: "/", label: "Beranda" },
  { href: "/laporan", label: "Daftar Laporan" },
  { href: "/lacak", label: "Lacak Kode" },
  { href: "/admin", label: "Panel Admin" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link
          href="/"
          className={styles.brand}
          onClick={() => setMenuOpen(false)}
        >
          <span className={styles.brandBadge} aria-hidden="true">
            LK
          </span>
          <span className={styles.brandText}>
            <strong>LaporKu</strong>
            <small>Sarana &amp; Prasarana Sekolah</small>
          </span>
        </Link>

        <button
          type="button"
          className={styles.menuToggle}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className={styles.menuBar} />
          <span className={styles.menuBar} />
          <span className={styles.menuBar} />
        </button>

        <nav
          id="main-nav"
          className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`}
          aria-label="Navigasi utama"
        >
          <ul className={styles.navList}>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`${styles.navLink} ${
                    isActive(item.href) ? styles.navLinkActive : ""
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/lapor"
            className={`${styles.ctaButton} ${
              pathname === "/lapor" ? styles.ctaActive : ""
            }`}
            onClick={() => setMenuOpen(false)}
          >
            + Buat Laporan
          </Link>
        </nav>
      </div>
    </header>
  );
}

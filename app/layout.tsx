import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LaporKu — Pelaporan Kerusakan Fasilitas Sekolah",
    template: "%s | LaporKu",
  },
  description:
    "Aplikasi resmi pelaporan dan pemantauan perbaikan kerusakan fasilitas sekolah oleh warga sekolah dan petugas sarana-prasarana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <Navbar />
        <main className="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

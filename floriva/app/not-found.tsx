import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main
        style={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--neutral)",
        }}
      >
        <div style={{ textAlign: "center", padding: "48px 24px" }}>
          <div style={{ fontSize: "80px", marginBottom: "16px" }}>🌷</div>
          <h1
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "clamp(1.5rem, 4vw, 2.5rem)",
              color: "var(--text-primary)",
              marginBottom: "12px",
            }}
          >
            Halaman Tidak Ditemukan
          </h1>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "16px",
              marginBottom: "32px",
              maxWidth: "400px",
              margin: "0 auto 32px",
            }}
          >
            Sepertinya halaman yang Anda cari tidak ada atau telah dipindahkan.
            Yuk, kembali menjelajahi koleksi bunga Floriva!
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/" className="btn btn-primary">
              🏠 Kembali ke Beranda
            </Link>
            <Link href="/katalog" className="btn btn-outline">
              🌸 Lihat Katalog
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

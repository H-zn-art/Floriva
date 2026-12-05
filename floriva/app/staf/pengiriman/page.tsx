"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Info, Package, Truck } from "lucide-react";

/**
 * Halaman pemberitahuan bahwa alur pengiriman dan penyelesaian pesanan
 * ditangani oleh Admin setelah Staf menandai pesanan Siap Dikirim.
 */
export default function StafPengirimanInfoPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FAF7F2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "540px",
          background: "#FFFFFF",
          borderRadius: "24px",
          padding: "32px",
          border: "1px solid rgba(91, 117, 93, 0.16)",
          boxShadow: "0 12px 32px rgba(61, 53, 48, 0.06)",
        }}
      >
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "16px",
            background: "rgba(91, 117, 93, 0.1)",
            color: "#5B755D",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <Truck size={24} />
        </div>

        <h1
          style={{
            margin: "0 0 10px",
            fontSize: "22px",
            fontWeight: "700",
            color: "#3D3530",
            fontFamily: "var(--font-playfair), serif",
          }}
        >
          Pengiriman Dikelola oleh Admin
        </h1>

        <p
          style={{
            margin: "0 0 20px",
            fontSize: "14px",
            lineHeight: 1.65,
            color: "#6B5E58",
          }}
        >
          Pada alur kerja Floriva terbaru, tugas Staf Florist berfokus pada produksi
          rangkaian bunga hingga tahap <strong>Selesai Dirangkai / Siap Kirim</strong>{" "}
          beserta unggah foto bukti QC. Tahap pengiriman dan penyelesaian pesanan
          diproses oleh Admin.
        </p>

        <div
          style={{
            background: "#FDFBF9",
            border: "1px solid rgba(91, 117, 93, 0.14)",
            borderRadius: "16px",
            padding: "16px 18px",
            marginBottom: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            fontSize: "13px",
            color: "#3D3530",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "700" }}>
            <Info size={15} color="#5B755D" />
            <span>Alur Tugas Staf Florist</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#574C46" }}>
            <CheckCircle2 size={14} color="#5B755D" />
            <span>1. Admin verifikasi pembayaran &amp; menugaskan pesanan ke Staf</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#574C46" }}>
            <CheckCircle2 size={14} color="#5B755D" />
            <span>2. Staf konfirmasi <strong>Mulai Merangkai</strong> (Sedang Dirangkai)</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#574C46" }}>
            <CheckCircle2 size={14} color="#5B755D" />
            <span>3. Staf unggah foto hasil &amp; konfirmasi <strong>Siap Kirim</strong></span>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <Link
            href="/staf/pesanan"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 18px",
              borderRadius: "12px",
              background: "#5B755D",
              color: "#FFFFFF",
              fontSize: "13.5px",
              fontWeight: "700",
              textDecoration: "none",
            }}
          >
            <Package size={15} />
            <span>Ke Pesanan Saya</span>
          </Link>

          <Link
            href="/staf"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 18px",
              borderRadius: "12px",
              background: "transparent",
              border: "1px solid rgba(61, 53, 48, 0.16)",
              color: "#3D3530",
              fontSize: "13.5px",
              fontWeight: "600",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={15} />
            <span>Kembali ke Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

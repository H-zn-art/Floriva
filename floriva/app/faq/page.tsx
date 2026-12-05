import type { Metadata } from "next";
import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { buildWhatsAppContactUrl, normalizeWaNumber } from "@/lib/data";
import {
  Smartphone,
  CheckCircle2,
  CreditCard,
  Camera,
  Truck,
  Timer,
  RefreshCw,
  Banknote,
  PenLine,
  Palette,
  CircleDollarSign,
  MessageSquare,
  MessageCircle,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ & Bantuan",
  description:
    "Temukan jawaban atas pertanyaan umum seputar cara pesan, pembayaran, pengiriman, dan kebijakan Floriva.",
};

const FAQ_ITEMS = [
  {
    id: "cara-pesan",
    category: "Pemesanan",
    icon: <Smartphone size={18} />,
    question: "Bagaimana cara memesan produk di Floriva?",
    answer:
      "Pemesanan di Floriva sangat mudah! Pilih produk yang Anda inginkan dari katalog, pilih variasi yang sesuai, lalu klik tombol 'Pesan via WhatsApp'. Anda akan diarahkan ke WhatsApp dengan pesan otomatis berisi informasi produk. Admin kami akan segera merespons untuk mengkonfirmasi ketersediaan dan detail pesanan.",
  },
  {
    id: "konfirmasi-pesanan",
    category: "Pemesanan",
    icon: <CheckCircle2 size={18} />,
    question: "Apakah pesanan langsung dikonfirmasi setelah saya mengirim pesan WhatsApp?",
    answer:
      "Tidak. Membuka WhatsApp dan mengirim pesan hanyalah langkah awal komunikasi. Pesanan baru dikonfirmasi setelah Admin Floriva memverifikasi ketersediaan produk, menyepakati detail pesanan (variasi, jumlah, tanggal pengiriman), dan Anda telah melakukan pembayaran yang terverifikasi.",
  },
  {
    id: "cara-bayar",
    category: "Pembayaran",
    icon: <CreditCard size={18} />,
    question: "Bagaimana cara melakukan pembayaran?",
    answer:
      "Floriva menggunakan sistem pembayaran manual. Setelah Admin mengkonfirmasi pesanan dan total harga akhir (termasuk ongkos kirim), Admin akan menginformasikan metode dan instruksi pembayaran melalui WhatsApp. Anda kemudian melakukan pembayaran sesuai instruksi tersebut.",
  },
  {
    id: "bukti-bayar",
    category: "Pembayaran",
    icon: <Camera size={18} />,
    question: "Bagaimana cara mengirim bukti pembayaran?",
    answer:
      "Setelah melakukan pembayaran, foto atau screenshot bukti transfer/pembayaran Anda, lalu kirimkan melalui WhatsApp ke Admin Floriva. Admin akan memeriksa dan memverifikasi bukti pembayaran secara manual sebelum pesanan mulai diproses.",
  },
  {
    id: "area-pengiriman",
    category: "Pengiriman",
    icon: <Truck size={18} />,
    question: "Ke wilayah mana saja Floriva melayani pengiriman?",
    answer:
      "Floriva melayani pengiriman ke berbagai wilayah. Untuk informasi lengkap mengenai area pengiriman dan estimasi ongkos kirim, silakan tanyakan kepada Admin melalui WhatsApp. Ongkos kirim akan dikonfirmasi berdasarkan lokasi tujuan pengiriman Anda.",
  },
  {
    id: "estimasi-waktu",
    category: "Pengiriman",
    icon: <Timer size={18} />,
    question: "Berapa lama waktu persiapan dan pengiriman bunga?",
    answer:
      "Waktu persiapan bervariasi tergantung jenis produk, umumnya 1-3 hari kerja. Waktu pengiriman bergantung pada lokasi tujuan. Untuk produk tertentu yang memerlukan persiapan khusus atau jumlah besar, waktu persiapan bisa lebih lama. Informasi estimasi akan disampaikan oleh Admin saat konfirmasi pesanan.",
  },
  {
    id: "pembatalan",
    category: "Kebijakan",
    icon: <RefreshCw size={18} />,
    question: "Apakah pesanan bisa dibatalkan?",
    answer:
      "Pembatalan pesanan hanya dapat dilakukan sebelum proses persiapan dimulai. Jika Anda ingin membatalkan, segera hubungi Admin melalui WhatsApp secepat mungkin. Ketentuan pembatalan dan kemungkinan pengembalian dana akan dikomunikasikan langsung oleh Admin sesuai kebijakan yang berlaku.",
  },
  {
    id: "pengembalian",
    category: "Kebijakan",
    icon: <Banknote size={18} />,
    question: "Bagaimana kebijakan pengembalian dana?",
    answer:
      "Pengembalian dana (refund) dapat dipertimbangkan dalam kondisi tertentu, misalnya jika produk tidak tersedia setelah pembayaran dilakukan. Proses dan ketentuan pengembalian dana akan dikomunikasikan oleh Admin melalui WhatsApp. Keputusan akhir ada pada kebijakan Floriva.",
  },
  {
    id: "perubahan-pesanan",
    category: "Kebijakan",
    icon: <PenLine size={18} />,
    question: "Apakah saya bisa mengubah pesanan setelah dikonfirmasi?",
    answer:
      "Perubahan pesanan dapat diajukan melalui WhatsApp kepada Admin. Perubahan hanya dapat diakomodasi jika proses persiapan belum dimulai dan stok memungkinkan. Perubahan yang berdampak pada harga akan dikomunikasikan kembali untuk konfirmasi ulang.",
  },
  {
    id: "kustom",
    category: "Produk",
    icon: <Palette size={18} />,
    question: "Apakah Floriva menerima pesanan rangkaian bunga kustom?",
    answer:
      "Ya! Floriva dapat mengakomodasi permintaan khusus untuk rangkaian bunga kustom. Sampaikan kebutuhan Anda (tema, warna, anggaran, tujuan) kepada Admin melalui WhatsApp, dan kami akan berusaha mewujudkan rangkaian impian Anda sesuai kemampuan dan ketersediaan stok.",
  },
  {
    id: "harga-final",
    category: "Produk",
    icon: <CircleDollarSign size={18} />,
    question: "Apakah harga di website adalah harga final?",
    answer:
      "Harga yang ditampilkan di website adalah harga awal atau estimasi. Harga final (termasuk ongkos kirim) akan dikonfirmasi oleh Admin setelah mempertimbangkan variasi produk yang dipilih, permintaan khusus, dan lokasi pengiriman. Admin akan menginformasikan total akhir sebelum pembayaran dilakukan.",
  },
  {
    id: "kontak-layanan",
    category: "Lainnya",
    icon: <MessageSquare size={18} />,
    question: "Bagaimana cara menghubungi layanan pelanggan Floriva?",
    answer:
      "Anda dapat menghubungi Floriva melalui WhatsApp yang tersedia di tombol 'Pesan Sekarang' di navbar atau 'Chat via WhatsApp' di footer. Tim kami beroperasi setiap hari dan akan merespons pesan Anda secepatnya selama jam operasional.",
  },
];

// Default kebijakan — hanya dipakai jika database kosong
const DEFAULT_POLICY_SECTIONS = [
  {
    id: "pengiriman",
    title: "Kebijakan Pengiriman",
    icon: <Truck size={20} />,
    items: [
      "Pengiriman dilakukan ke wilayah layanan Floriva yang telah ditentukan",
      "Ongkos kirim dikonfirmasi oleh Admin berdasarkan lokasi tujuan",
      "Waktu pengiriman estimatif dan dapat berubah berdasarkan kondisi",
      "Floriva menggunakan packing khusus untuk menjaga kondisi bunga selama pengiriman",
      "Pengiriman same-day dapat dipertimbangkan berdasarkan ketersediaan dan waktu pemesanan",
      "Risiko kerusakan akibat kondisi di luar kendali Floriva akan dikomunikasikan",
    ],
  },
  {
    id: "pembatalan",
    title: "Kebijakan Pembatalan & Pengembalian",
    icon: <RefreshCw size={20} />,
    items: [
      "Pembatalan hanya dapat dilakukan sebelum proses persiapan produk dimulai",
      "Segera hubungi Admin via WhatsApp jika ingin membatalkan pesanan",
      "Pembatalan setelah proses persiapan dimulai tidak dapat diakomodasi",
      "Pengembalian dana dilakukan jika pembatalan memenuhi syarat yang berlaku",
      "Proses pengembalian dana akan dikomunikasikan oleh Admin secara langsung",
      "Floriva berhak menolak pesanan yang tidak memenuhi ketentuan layanan",
    ],
  },
];

function LeafDividerDown({ fill = "#F8F5F0" }: { fill?: string }) {
  return (
    <div style={{ lineHeight: 0, display: "block", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1440 60"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", width: "100%" }}
        preserveAspectRatio="none"
      >
        <path
          d="M0,0 C120,45 240,60 360,45 C480,30 600,0 720,15 C840,30 960,60 1080,45 C1200,30 1320,0 1440,30 L1440,60 L0,60 Z"
          fill={fill}
        />
        <ellipse cx="180" cy="38" rx="14" ry="6" fill={fill} opacity="0.7" transform="rotate(-20,180,38)" />
        <ellipse cx="360" cy="46" rx="12" ry="5" fill={fill} opacity="0.6" transform="rotate(15,360,46)" />
        <ellipse cx="540" cy="28" rx="14" ry="5" fill={fill} opacity="0.7" transform="rotate(-10,540,28)" />
        <ellipse cx="720" cy="16" rx="16" ry="6" fill={fill} opacity="0.6" transform="rotate(5,720,16)" />
        <ellipse cx="900" cy="32" rx="12" ry="5" fill={fill} opacity="0.7" transform="rotate(-15,900,32)" />
        <ellipse cx="1080" cy="46" rx="14" ry="5" fill={fill} opacity="0.6" transform="rotate(20,1080,46)" />
        <ellipse cx="1260" cy="34" rx="13" ry="5" fill={fill} opacity="0.7" transform="rotate(-8,1260,34)" />
      </svg>
    </div>
  );
}

export default async function FAQPage() {
  // Default: gunakan FAQ_ITEMS dummy hanya jika database kosong / tidak bisa diakses
  let faqItems: { id: string; category: string; icon: React.ReactNode; question: string; answer: string }[] = FAQ_ITEMS;
  let fromDatabase = false;

  // Tipe untuk section kebijakan
  type PolicySection = { id: string; title: string; icon: React.ReactNode; items: string[] };
  let policySections: PolicySection[] = DEFAULT_POLICY_SECTIONS;

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

  // Fetch nomor WhatsApp dinamis dari pengaturan admin
  let waContactUrl: string;
  try {
    const waRes = await fetch(`${API_BASE}/pengaturan/nomor_whatsapp`, { cache: "no-store" });
    if (waRes.ok) {
      const waData = await waRes.json();
      const waNumber = normalizeWaNumber(waData?.nilai || waData?.value || "");
      waContactUrl = buildWhatsAppContactUrl(waNumber || undefined);
    } else {
      waContactUrl = buildWhatsAppContactUrl();
    }
  } catch {
    waContactUrl = buildWhatsAppContactUrl();
  }

  // ── Fetch FAQ dari database ────────────────────────────────────────────────
  try {
    const res = await fetch(`${API_BASE}/faq`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        faqItems = data.map((f: any) => {
          let cat = f.kategori || "Pemesanan";
          if (cat === "Pembatalan") cat = "Kebijakan";

          let icon: React.ReactNode = <HelpCircle size={18} />;
          if (cat === "Pemesanan") icon = <Smartphone size={18} />;
          else if (cat === "Pembayaran") icon = <CreditCard size={18} />;
          else if (cat === "Pengiriman") icon = <Truck size={18} />;
          else if (cat === "Kebijakan") icon = <RefreshCw size={18} />;
          else if (cat === "Produk") icon = <CheckCircle2 size={18} />;
          else if (cat === "Lainnya") icon = <MessageSquare size={18} />;

          return {
            id: String(f.id),
            category: cat,
            icon,
            question: f.pertanyaan,
            answer: f.jawaban,
          };
        });
        fromDatabase = true;
      }
    }
  } catch {
    fromDatabase = false;
  }

  if (!fromDatabase) {
    faqItems = FAQ_ITEMS;
  }

  // ── Fetch Kebijakan dari PengaturanToko ───────────────────────────────────
  try {
    const [resPengiriman, resPembatalan] = await Promise.allSettled([
      fetch(`${API_BASE}/pengaturan/kebijakan_pengiriman`, { cache: "no-store" }),
      fetch(`${API_BASE}/pengaturan/kebijakan_pembatalan`, { cache: "no-store" }),
    ]);

    const dbSections: PolicySection[] = [];

    // Kebijakan Pengiriman
    if (resPengiriman.status === "fulfilled" && resPengiriman.value.ok) {
      const dataPengiriman = await resPengiriman.value.json();
      if (dataPengiriman?.nilai) {
        try {
          const poinPengiriman: string[] = JSON.parse(dataPengiriman.nilai);
          if (Array.isArray(poinPengiriman) && poinPengiriman.length > 0) {
            dbSections.push({
              id: "pengiriman",
              title: dataPengiriman.deskripsi || "Kebijakan Pengiriman",
              icon: <Truck size={20} />,
              items: poinPengiriman,
            });
          }
        } catch { /* JSON parse gagal, skip */ }
      }
    }

    // Kebijakan Pembatalan & Pengembalian
    if (resPembatalan.status === "fulfilled" && resPembatalan.value.ok) {
      const dataPembatalan = await resPembatalan.value.json();
      if (dataPembatalan?.nilai) {
        try {
          const poinPembatalan: string[] = JSON.parse(dataPembatalan.nilai);
          if (Array.isArray(poinPembatalan) && poinPembatalan.length > 0) {
            dbSections.push({
              id: "pembatalan",
              title: dataPembatalan.deskripsi || "Kebijakan Pembatalan & Pengembalian",
              icon: <RefreshCw size={20} />,
              items: poinPembatalan,
            });
          }
        } catch { /* JSON parse gagal, skip */ }
      }
    }

    // Jika ada kebijakan dari database, gunakan itu; jika tidak, tetap pakai default
    if (dbSections.length > 0) {
      policySections = dbSections;
    }
  } catch {
    // Fallback ke DEFAULT_POLICY_SECTIONS sudah diset di atas
  }

  const categories = [...new Set(faqItems.map((f) => f.category))];

  return (
    <>
      <Navbar />
      <main style={{ background: "#F8F5F0", minHeight: "70vh" }}>
        {/* Header — Dark Luxury Aesthetic matching Homepage */}
        <div
          style={{
            background: "#3D3530",
            paddingTop: "64px",
            paddingBottom: "48px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Subtle Ambient Glow */}
          <div
            style={{
              position: "absolute",
              top: "-80px",
              right: "-40px",
              width: "360px",
              height: "360px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(139,38,74,0.3) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "0",
              left: "5%",
              width: "250px",
              height: "250px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(91,117,93,0.15) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <div className="container-floriva" style={{ position: "relative", zIndex: 1 }}>
            {/* Breadcrumb */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
                fontSize: "13px",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              <Link href="/" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>
                Beranda
              </Link>
              <ChevronRight size={12} />
              <span style={{ color: "#F3D2D9" }}>FAQ & Bantuan</span>
            </div>

            <p
              style={{
                fontSize: "12px",
                fontWeight: "700",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#F3D2D9",
                marginBottom: "10px",
              }}
            >
              — Pusat Bantuan & Panduan —
            </p>

            <h1
              style={{
                fontFamily: "var(--font-playfair), serif",
                color: "white",
                fontSize: "clamp(2rem, 4.5vw, 3rem)",
                fontWeight: "700",
                marginBottom: "12px",
                lineHeight: 1.2,
              }}
            >
              Pertanyaan yang Sering Ditanyakan
            </h1>

            <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "15px", maxWidth: "600px", lineHeight: 1.6, marginBottom: "20px" }}>
              Temukan panduan lengkap seputar cara memesan rangkaian bunga, konfirmasi pembayaran, estimasi pengiriman, hingga kebijakan layanan Floriva.
            </p>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 14px",
                borderRadius: "100px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                fontSize: "13px",
                color: "#F3D2D9",
              }}
            >
              <HelpCircle size={14} />
              <span>{faqItems.length} Panduan Informasi Tersedia</span>
            </div>
          </div>
        </div>

        {/* Leaf Divider wave transition into cream content */}
        <div style={{ background: "#3D3530", lineHeight: 0, overflow: "hidden" }}>
          <LeafDividerDown fill="#F8F5F0" />
        </div>

        <div className="container-floriva" style={{ paddingTop: "40px", paddingBottom: "80px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: "36px", alignItems: "start" }}>
            {/* Sidebar Navigation */}
            <div
              style={{
                position: "sticky",
                top: "88px",
                background: "white",
                borderRadius: "16px",
                border: "1px solid rgba(139,38,74,0.08)",
                padding: "10px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{
                padding: "10px 14px 8px",
                fontSize: "11px",
                fontWeight: "700",
                color: "#2a2320",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}>
                Kategori Panduan
              </div>
              {categories.map((cat) => (
                <a
                  key={cat}
                  href={`#${cat.toLowerCase()}`}
                  className="faq-nav-link"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    fontSize: "13px",
                    fontWeight: "500",
                    color: "var(--text-secondary)",
                    textDecoration: "none",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span style={{ color: "var(--primary)", display: "flex" }}>{faqItems.find((f) => f.category === cat)?.icon}</span>
                  {cat}
                </a>
              ))}
              <div style={{ height: "1px", background: "var(--border-light)", margin: "10px 0" }} />
              <a
                href={waContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "11px 14px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#1A8A45",
                  textDecoration: "none",
                  background: "rgba(37,211,102,0.08)",
                  border: "1px solid rgba(37,211,102,0.2)",
                  transition: "all 0.2s",
                }}
              >
                <MessageCircle size={15} color="#25D366" />
                Tanya via WhatsApp
              </a>
            </div>

            {/* FAQ Content */}
            <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
              {categories.map((cat) => {
                const catItems = faqItems.filter((f) => f.category === cat);
                const catIcon = catItems[0]?.icon;
                return (
                  <div key={cat} id={cat.toLowerCase()}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        marginBottom: "18px",
                      }}
                    >
                      <div
                        style={{
                          width: "42px",
                          height: "42px",
                          borderRadius: "12px",
                          background: "rgba(139,38,74,0.08)",
                          border: "1px solid rgba(139,38,74,0.15)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "var(--primary)",
                          flexShrink: 0,
                        }}
                      >
                        {catIcon}
                      </div>
                      <h2
                        style={{
                          fontFamily: "var(--font-playfair), serif",
                          fontSize: "1.55rem",
                          fontWeight: "700",
                          color: "#2a2320",
                        }}
                      >
                        {cat}
                      </h2>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {catItems.map((item) => (
                        <FAQItem key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Policy Sections */}
              <div style={{ display: "flex", flexDirection: "column", gap: "24px", paddingTop: "16px" }}>
                <div style={{ paddingBottom: "12px", borderBottom: "2px solid rgba(139,38,74,0.12)" }}>
                  <p style={{
                    fontSize: "11px", fontWeight: "700", letterSpacing: "0.15em",
                    textTransform: "uppercase", color: "#8B264A", marginBottom: "4px",
                  }}>— Panduan & Ketentuan —</p>
                  <h2
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "1.75rem",
                      fontWeight: "700",
                      color: "#2a2320",
                    }}
                  >
                    Kebijakan Layanan Floriva
                  </h2>
                </div>

                {policySections.map((section) => (
                  <div
                    key={section.id}
                    id={section.id}
                    style={{
                      background: "white",
                      borderRadius: "16px",
                      border: "1px solid rgba(139,38,74,0.08)",
                      overflow: "hidden",
                      boxShadow: "0 2px 14px rgba(0,0,0,0.03)",
                    }}
                  >
                    <div
                      style={{
                        padding: "18px 24px",
                        borderBottom: "1px solid rgba(139,38,74,0.06)",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        background: "#FAF7F2",
                      }}
                    >
                      <div style={{
                        width: "36px", height: "36px",
                        borderRadius: "10px",
                        background: "rgba(139,38,74,0.08)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "var(--primary)",
                        flexShrink: 0,
                      }}>
                        {section.icon}
                      </div>
                      <h3
                        style={{
                          fontFamily: "var(--font-playfair), serif",
                          fontSize: "1.2rem",
                          fontWeight: "700",
                          color: "#2a2320",
                        }}
                      >
                        {section.title}
                      </h3>
                    </div>
                    <div style={{ padding: "22px 24px" }}>
                      <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "12px", margin: 0, padding: 0 }}>
                        {section.items.map((item, i) => (
                          <li
                            key={i}
                            style={{
                              display: "flex",
                              gap: "12px",
                              fontSize: "14px",
                              color: "var(--text-secondary)",
                              lineHeight: "1.6",
                              alignItems: "flex-start",
                            }}
                          >
                            <span style={{
                              width: "6px", height: "6px",
                              borderRadius: "50%",
                              background: "var(--primary)",
                              marginTop: "8px",
                              flexShrink: 0,
                            }} />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              {/* Still Need Help — Card matching landing page CTA */}
              <div
                style={{
                  background: "linear-gradient(135deg, #3D3530 0%, #2A2320 100%)",
                  borderRadius: "20px",
                  padding: "44px 32px",
                  textAlign: "center",
                  color: "white",
                  border: "1px solid rgba(243,210,217,0.2)",
                  boxShadow: "0 16px 48px rgba(0,0,0,0.25)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div style={{
                  position: "absolute",
                  top: "-50px", right: "-50px",
                  width: "200px", height: "200px",
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(139,38,74,0.35) 0%, transparent 70%)",
                  pointerEvents: "none",
                }} />

                <div style={{
                  width: "56px", height: "56px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 16px",
                  color: "#F3D2D9",
                }}>
                  <MessageSquare size={26} />
                </div>

                <p style={{
                  fontSize: "11px", fontWeight: "700", letterSpacing: "0.2em",
                  textTransform: "uppercase", color: "#F3D2D9", marginBottom: "8px",
                }}>— Konsultasi Florist —</p>

                <h3 style={{
                  fontFamily: "var(--font-playfair), serif",
                  color: "white",
                  fontSize: "clamp(1.4rem, 3vw, 1.85rem)",
                  fontWeight: "700",
                  marginBottom: "10px",
                }}>
                  Masih Memiliki Pertanyaan Lain?
                </h3>
                <p style={{
                  color: "rgba(255,255,255,0.75)",
                  marginBottom: "28px",
                  fontSize: "14px",
                  maxWidth: "500px",
                  margin: "0 auto 28px",
                  lineHeight: 1.6,
                }}>
                  Tim customer care Floriva siap melayani dan memberikan rekomendasi rangkaian bunga terbaik langsung via WhatsApp.
                </p>

                <a
                  href={waContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "9px",
                    padding: "13px 32px",
                    background: "white",
                    color: "var(--primary)",
                    borderRadius: "100px",
                    fontWeight: "700",
                    fontSize: "14px",
                    textDecoration: "none",
                    boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
                    transition: "all 0.2s",
                  }}
                >
                  <MessageCircle size={18} color="#25D366" />
                  Hubungi Kami via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <style>{`
        .faq-nav-link:hover {
          background: rgba(139,38,74,0.06) !important;
          color: var(--primary) !important;
        }
        @media (max-width: 768px) {
          main .container-floriva > div:last-child { grid-template-columns: 1fr !important; }
          main .container-floriva > div:last-child > div:first-child { position: relative !important; top: 0 !important; }
        }
      `}</style>
    </>
  );
}

function FAQItem({ item }: { item: { id: string; category: string; icon: React.ReactNode; question: string; answer: string } }) {
  return (
    <details
      style={{
        background: "white",
        borderRadius: "16px",
        border: "1px solid rgba(139,38,74,0.08)",
        overflow: "hidden",
        boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
        transition: "all 0.2s ease",
      }}
      id={`faq-${item.id}`}
      className="faq-detail-card"
    >
      <summary
        style={{
          padding: "16px 20px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "14px",
          listStyle: "none",
          userSelect: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "36px", height: "36px",
            borderRadius: "10px",
            background: "rgba(139,38,74,0.08)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "var(--primary)",
            flexShrink: 0,
          }}>
            {item.icon}
          </div>
          <span
            style={{
              fontSize: "15px",
              fontWeight: "600",
              color: "#2a2320",
              lineHeight: "1.4",
            }}
          >
            {item.question}
          </span>
        </div>
        <ChevronDown
          size={18}
          strokeWidth={2.2}
          color="#8B264A"
          className="faq-chevron"
          style={{ flexShrink: 0, transition: "transform 0.3s ease" }}
        />
      </summary>
      <div
        style={{
          padding: "0 20px 20px",
          paddingLeft: "70px",
          fontSize: "14px",
          color: "var(--text-secondary)",
          lineHeight: "1.75",
          borderTop: "1px solid rgba(139,38,74,0.06)",
          paddingTop: "16px",
        }}
      >
        {item.answer}
      </div>
      <style>{`
        details[open].faq-detail-card {
          border-color: rgba(139,38,74,0.25) !important;
          box-shadow: 0 8px 24px rgba(139,38,74,0.06) !important;
        }
        details[open] .faq-chevron {
          transform: rotate(180deg);
        }
        details summary::-webkit-details-marker {
          display: none;
        }
      `}</style>
    </details>
  );
}

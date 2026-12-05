import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import Image from "next/image";
import { buildWhatsAppContactUrl, normalizeWaNumber } from "@/lib/data";
import {
  Clock,
  Flower2,
  Leaf,
  Heart,
  Truck,
  MessageSquare,
  MessageCircle,
  ClipboardList,
  ChevronRight,
  MapPin,
  HelpCircle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Kontak & Bantuan | Floriva",
  description:
    "Hubungi Floriva melalui WhatsApp untuk pemesanan karangan bunga, konsultasi buket kustom, atau bantuan seputar produk kami.",
};

function InstagramIcon({ size = 20, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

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

export default async function KontakPage() {
  // Fetch nomor WhatsApp dinamis dari pengaturan admin
  let waContactUrl: string;
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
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

  return (
    <>
      <Navbar />
      <main style={{ background: "#F8F5F0", minHeight: "75vh" }}>
        {/* ══════════════════════════════════════════
            HERO HEADER — Dark Luxury Aesthetic matching Homepage
        ══════════════════════════════════════════ */}
        <section
          style={{
            background: "linear-gradient(135deg, #2a2320 0%, #3D3530 40%, #4a3c35 100%)",
            paddingTop: "72px",
            paddingBottom: "54px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Subtle Ambient Glows */}
          <div
            style={{
              position: "absolute",
              top: "-80px",
              right: "-40px",
              width: "420px",
              height: "420px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(139,38,74,0.32) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "0",
              left: "5%",
              width: "300px",
              height: "300px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(91,117,93,0.2) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <div className="container-floriva" style={{ position: "relative", zIndex: 1 }}>
            {/* Breadcrumb Navigation */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "20px",
                fontSize: "13px",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              <Link href="/" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>
                Beranda
              </Link>
              <ChevronRight size={13} style={{ color: "rgba(255,255,255,0.4)" }} />
              <span style={{ color: "#F3D2D9", fontWeight: "500" }}>Kontak & Bantuan</span>
            </div>

            {/* Hero 2-Column Grid */}
            <div
              className="kontak-hero-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1.2fr 0.8fr",
                gap: "48px",
                alignItems: "center",
              }}
            >
              {/* Left Column: Heading, description, CTA & Stats */}
              <div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "rgba(139,38,74,0.25)",
                    border: "1px solid rgba(139,38,74,0.4)",
                    borderRadius: "100px",
                    padding: "6px 16px",
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "#F3D2D9",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    marginBottom: "20px",
                  }}
                >
                  ✦ Hubungi Floriva
                </div>
                <h1
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    color: "white",
                    fontSize: "clamp(2rem, 4.5vw, 3rem)",
                    fontWeight: "800",
                    lineHeight: "1.15",
                    marginBottom: "16px",
                  }}
                >
                  Kami Siap Membantu{" "}
                  <span style={{ color: "#F3D2D9", fontStyle: "italic" }}>
                    Momen Spesial
                  </span>{" "}
                  Anda
                </h1>
                <p
                  style={{
                    color: "rgba(255,255,255,0.78)",
                    fontSize: "16px",
                    lineHeight: "1.75",
                    marginBottom: "32px",
                    maxWidth: "520px",
                  }}
                >
                  Butuh bantuan memilih buket, konsultasi pesanan khusus, atau ingin konfirmasi jadwal pengiriman hari ini? Tim florist Floriva siap melayani Anda melalui WhatsApp.
                </p>

                {/* CTA Action Buttons */}
                <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", marginBottom: "36px" }}>
                  <a
                    href={waContactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "13px 28px",
                      borderRadius: "100px",
                      background: "#25D366",
                      color: "white",
                      fontWeight: "700",
                      fontSize: "14px",
                      textDecoration: "none",
                      boxShadow: "0 4px 18px rgba(37,211,102,0.35)",
                    }}
                  >
                    <MessageCircle size={17} />
                    Chat WhatsApp Sekarang
                  </a>
                  <Link
                    href="/katalog"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "13px 26px",
                      borderRadius: "100px",
                      background: "rgba(255,255,255,0.1)",
                      border: "1.5px solid rgba(255,255,255,0.25)",
                      color: "white",
                      fontWeight: "600",
                      fontSize: "14px",
                      textDecoration: "none",
                    }}
                  >
                    <Flower2 size={16} />
                    Lihat Koleksi Bunga
                  </Link>
                </div>

                {/* Stats Row */}
                <div
                  style={{
                    display: "flex",
                    gap: "36px",
                    paddingTop: "24px",
                    borderTop: "1px solid rgba(255,255,255,0.12)",
                    flexWrap: "wrap",
                  }}
                >
                  {[
                    { value: "7 Hari", label: "Layanan Aktif Seminggu" },
                    { value: "Fast Response", label: "Respon Cepat WhatsApp" },
                    { value: "100%", label: "Bunga Segar Terjamin" },
                  ].map((s) => (
                    <div key={s.label}>
                      <div
                        style={{
                          fontFamily: "var(--font-playfair), serif",
                          fontSize: "22px",
                          fontWeight: "800",
                          color: "#F3D2D9",
                          lineHeight: 1,
                        }}
                      >
                        {s.value}
                      </div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", marginTop: "4px" }}>
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Arched Florist Workshop Photo */}
              <div
                className="kontak-hero-image-wrapper"
                style={{
                  position: "relative",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {/* Glow ring */}
                <div
                  style={{
                    position: "absolute",
                    width: "360px",
                    height: "360px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(139,38,74,0.3) 0%, transparent 70%)",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%,-50%)",
                    pointerEvents: "none",
                  }}
                />

                {/* Arched Photo Frame */}
                <div
                  style={{
                    width: "360px",
                    height: "440px",
                    borderRadius: "180px 180px 140px 140px",
                    overflow: "hidden",
                    position: "relative",
                    boxShadow: "0 28px 70px rgba(0,0,0,0.45)",
                    border: "3px solid rgba(243,210,217,0.22)",
                  }}
                >
                  <Image
                    src="/images/flower-shop.jpg"
                    alt="Floriva Studio Workshop"
                    fill
                    style={{ objectFit: "cover", objectPosition: "center" }}
                    priority
                  />
                </div>

                {/* Floating Badge 1: Layanan */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "40px",
                    left: "-10px",
                    background: "white",
                    borderRadius: "16px",
                    padding: "12px 18px",
                    boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: "rgba(37,211,102,0.15)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <MessageCircle size={18} color="#25D366" />
                  </div>
                  <div>
                    <div style={{ fontSize: "10px", color: "#6B7280", fontWeight: "600" }}>
                      WhatsApp Aktif
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "#1F2937" }}>
                      Layanan 7 Hari
                    </div>
                  </div>
                </div>

                {/* Floating Badge 2: Bunga Segar */}
                <div
                  style={{
                    position: "absolute",
                    top: "30px",
                    right: "-20px",
                    background: "#8B264A",
                    borderRadius: "14px",
                    padding: "10px 16px",
                    boxShadow: "0 8px 24px rgba(139,38,74,0.4)",
                    color: "white",
                    textAlign: "center",
                  }}
                >
                  <Flower2 size={20} color="white" style={{ margin: "0 auto" }} />
                  <div style={{ fontSize: "11px", fontWeight: "700", marginTop: "3px" }}>
                    Bunga Segar
                  </div>
                  <div style={{ fontSize: "9.5px", opacity: 0.85 }}>Dirangkai Hari Ini</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Transition Divider */}
        <LeafDividerDown fill="#F8F5F0" />

        {/* ══════════════════════════════════════════
            MAIN CONTENT AREA — Cream Background (#F8F5F0)
        ══════════════════════════════════════════ */}
        <div className="container-floriva" style={{ paddingTop: "20px", paddingBottom: "90px" }}>

          {/* ──────────────────────────────────────────
              SECTION 1: HUB SALURAN KONTAK & LAYANAN (3 Balanced Cards)
          ────────────────────────────────────────── */}
          <div style={{ marginBottom: "56px" }}>
            <div style={{ textAlign: "center", marginBottom: "36px" }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#8B264A",
                  marginBottom: "8px",
                }}
              >
                ✦ Saluran Komunikasi ✦
              </span>
              <h2
                style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "clamp(24px, 3.5vw, 34px)",
                  fontWeight: "800",
                  color: "#3D3530",
                }}
              >
                Hubungi &amp; Kunjungi Kami
              </h2>
            </div>

            {/* 3-Card Grid: WhatsApp Floriva, Jam Operasional, Ikuti & Kunjungi Kami */}
            <div
              className="kontak-hub-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "24px",
                alignItems: "stretch",
              }}
            >
              {/* ── CARD 1: WhatsApp Floriva ── */}
              <div
                style={{
                  background: "white",
                  borderRadius: "24px",
                  padding: "32px 28px",
                  border: "1.5px solid rgba(139,38,74,0.12)",
                  boxShadow: "0 10px 30px rgba(61,53,48,0.06)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "-30px",
                    right: "-30px",
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    background: "rgba(37,211,102,0.08)",
                  }}
                />
                <div>
                  <div
                    style={{
                      width: "52px",
                      height: "52px",
                      borderRadius: "16px",
                      background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      marginBottom: "18px",
                      boxShadow: "0 6px 18px rgba(37,211,102,0.3)",
                    }}
                  >
                    <MessageCircle size={26} />
                  </div>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "#16A34A",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      marginBottom: "8px",
                    }}
                  >
                    <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#16A34A" }} />
                    Layanan 7 Hari Seminggu
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "21px",
                      fontWeight: "800",
                      color: "#3D3530",
                      marginBottom: "10px",
                    }}
                  >
                    WhatsApp Floriva
                  </h3>
                  <p
                    style={{
                      fontSize: "14px",
                      color: "#6B7280",
                      lineHeight: "1.65",
                      marginBottom: "20px",
                    }}
                  >
                    Saluran utama untuk konsultasi buket bunga, cek stok bunga segar hari ini, konfirmasi custom ucapan, dan pemesanan cepat.
                  </p>
                </div>

                <div>
                  <div
                    style={{
                      background: "rgba(37,211,102,0.08)",
                      borderRadius: "12px",
                      padding: "10px 14px",
                      fontSize: "12px",
                      color: "#16A34A",
                      fontWeight: "600",
                      marginBottom: "16px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Clock size={14} /> Respons cepat · Siap melayani 7 hari
                  </div>
                  <a
                    href={waContactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-wa"
                    style={{
                      width: "100%",
                      justifyContent: "center",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "14px 20px",
                      fontSize: "14px",
                      borderRadius: "14px",
                      boxShadow: "0 4px 16px rgba(37,211,102,0.25)",
                    }}
                    id="wa-contact-btn"
                  >
                    <MessageCircle size={18} />
                    Chat WhatsApp Sekarang
                    <ArrowRight size={15} />
                  </a>
                </div>
              </div>

              {/* ── CARD 2: Jam Operasional ── */}
              <div
                style={{
                  background: "white",
                  borderRadius: "24px",
                  padding: "32px 28px",
                  border: "1px solid rgba(0,0,0,0.06)",
                  boxShadow: "0 10px 30px rgba(61,53,48,0.04)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      width: "52px",
                      height: "52px",
                      borderRadius: "16px",
                      background: "rgba(139,38,74,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#8B264A",
                      marginBottom: "18px",
                    }}
                  >
                    <Clock size={26} />
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "#8B264A",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      marginBottom: "8px",
                    }}
                  >
                    ✦ Jadwal Buka Florist
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "21px",
                      fontWeight: "800",
                      color: "#3D3530",
                      marginBottom: "14px",
                    }}
                  >
                    Jam Operasional
                  </h3>

                  {/* Operational Table */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
                    {[
                      { day: "Senin – Jumat", time: "08.00 – 20.00 WIB", active: true },
                      { day: "Sabtu", time: "08.00 – 18.00 WIB", active: false },
                      { day: "Minggu & Libur", time: "09.00 – 17.00 WIB", active: false },
                    ].map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "11px 14px",
                          borderRadius: "12px",
                          background: item.active ? "rgba(139,38,74,0.05)" : "var(--neutral)",
                          border: `1px solid ${item.active ? "rgba(139,38,74,0.15)" : "rgba(0,0,0,0.04)"}`,
                        }}
                      >
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: item.active ? "700" : "600",
                            color: item.active ? "#8B264A" : "#3D3530",
                          }}
                        >
                          {item.day}
                        </span>
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: item.active ? "700" : "500",
                            color: item.active ? "#8B264A" : "#6B7280",
                          }}
                        >
                          {item.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: "12px",
                    background: "rgba(37,211,102,0.08)",
                    border: "1px solid rgba(37,211,102,0.2)",
                    fontSize: "12px",
                    color: "#1A8A45",
                    display: "flex",
                    gap: "8px",
                    alignItems: "flex-start",
                    lineHeight: "1.5",
                  }}
                >
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#25D366", marginTop: "5px", flexShrink: 0 }} />
                  <span>Pesan masuk di luar jam buka akan direspons prioritas pada awal jam kerja berikutnya.</span>
                </div>
              </div>

              {/* ── CARD 3: Ikuti & Kunjungi Kami ── */}
              <div
                style={{
                  background: "white",
                  borderRadius: "24px",
                  padding: "32px 28px",
                  border: "1px solid rgba(0,0,0,0.06)",
                  boxShadow: "0 10px 30px rgba(61,53,48,0.04)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      width: "52px",
                      height: "52px",
                      borderRadius: "16px",
                      background: "rgba(91,117,93,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#5B755D",
                      marginBottom: "18px",
                    }}
                  >
                    <MapPin size={26} />
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "#5B755D",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      marginBottom: "8px",
                    }}
                  >
                    ✦ Studio &amp; Media Sosial
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "21px",
                      fontWeight: "800",
                      color: "#3D3530",
                      marginBottom: "14px",
                    }}
                  >
                    Ikuti &amp; Kunjungi Kami
                  </h3>

                  {/* Workshop & Social items */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "18px" }}>
                    {/* Instagram card */}
                    <a
                      href="https://instagram.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "12px 16px",
                        borderRadius: "14px",
                        background: "linear-gradient(135deg, #833ab4 0%, #fd1d1d 50%, #fcb045 100%)",
                        color: "white",
                        textDecoration: "none",
                        boxShadow: "0 4px 14px rgba(253,29,29,0.18)",
                        transition: "opacity 0.2s",
                      }}
                    >
                      <InstagramIcon size={20} color="white" />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "13px", fontWeight: "700" }}>Instagram Official</div>
                        <div style={{ fontSize: "11px", opacity: 0.9 }}>@floriva.official · Portofolio buket</div>
                      </div>
                      <ExternalLink size={14} color="white" />
                    </a>

                    {/* Workshop Studio info */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                        padding: "13px 16px",
                        borderRadius: "14px",
                        background: "var(--neutral)",
                        border: "1px solid rgba(0,0,0,0.05)",
                      }}
                    >
                      <MapPin size={18} style={{ color: "var(--primary)", marginTop: "2px", flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: "700", color: "#3D3530" }}>
                          Workshop Studio Jakarta
                        </div>
                        <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "2px", lineHeight: "1.4" }}>
                          Melayani pengiriman buket berpendingin ke seluruh Jakarta dan kota satelit.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: "12px", color: "#6B7280", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Truck size={15} style={{ color: "var(--secondary)" }} />
                  <span>Pengiriman khusus menjaga kesegaran bunga</span>
                </div>
              </div>
            </div>
          </div>

          {/* ──────────────────────────────────────────
              SECTION 2: TENTANG FLORIVA & ALUR PEMESANAN (2 Balanced Columns)
          ────────────────────────────────────────── */}
          <div
            className="kontak-detail-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "36px",
              alignItems: "start",
            }}
          >
            {/* ── LEFT COLUMN: Tentang Floriva + Ketentuan Layanan ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
              {/* Tentang Floriva Card */}
              <div
                id="tentang"
                style={{
                  background: "white",
                  borderRadius: "24px",
                  border: "1px solid rgba(139,38,74,0.1)",
                  overflow: "hidden",
                  boxShadow: "0 10px 30px rgba(61,53,48,0.05)",
                }}
              >
                {/* Header with gentle blush gradient */}
                <div
                  style={{
                    background: "radial-gradient(ellipse at 80% 20%, rgba(139,38,74,0.15) 0%, transparent 70%), var(--tertiary)",
                    padding: "30px 32px 24px",
                    borderBottom: "1px solid rgba(139,38,74,0.08)",
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "14px",
                      background: "var(--primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      marginBottom: "14px",
                      boxShadow: "0 4px 14px rgba(139,38,74,0.25)",
                    }}
                  >
                    <Flower2 size={26} />
                  </div>
                  <h2
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "1.65rem",
                      color: "var(--primary-dark)",
                      marginBottom: "6px",
                      fontWeight: "800",
                    }}
                  >
                    Tentang Floriva
                  </h2>
                  <p
                    style={{
                      color: "var(--primary)",
                      fontSize: "14px",
                      fontStyle: "italic",
                      fontFamily: "var(--font-playfair), serif",
                      fontWeight: "600",
                    }}
                  >
                    &ldquo;Flowers for Every Feeling.&rdquo;
                  </p>
                </div>

                <div style={{ padding: "32px" }}>
                  <p
                    style={{
                      fontSize: "14.5px",
                      color: "#4B5563",
                      lineHeight: "1.8",
                      marginBottom: "16px",
                    }}
                  >
                    Floriva adalah butik bunga online yang didirikan dengan dedikasi
                    untuk merangkai keindahan alam menjadi ungkapan rasa tulus. Kami
                    percaya setiap momen — baik bahagia, wisuda, syukur, maupun duka — berhak
                    ditemani oleh karangan bunga terbaik dengan kualitas segar.
                  </p>
                  <p
                    style={{
                      fontSize: "14.5px",
                      color: "#4B5563",
                      lineHeight: "1.8",
                      marginBottom: "26px",
                    }}
                  >
                    Melalui kemudahan pemesanan via WhatsApp dan layanan personal staf
                    kami, Anda bebas berkonsultasi mengenai tema warna, variasi bunga, hingga
                    pesan kartu ucapan yang menyentuh hati.
                  </p>

                  {/* 4 Feature Badges (2x2 Grid) */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "14px",
                    }}
                  >
                    {[
                      { icon: <Leaf size={18} />, label: "Bunga Segar", desc: "Dipilih teliti setiap hari" },
                      { icon: <Heart size={18} />, label: "Handmade Art", desc: "Karya florist terampil" },
                      { icon: <Truck size={18} />, label: "Packing Aman", desc: "Perlindungan hidrasi bunga" },
                      { icon: <MessageSquare size={18} />, label: "WhatsApp First", desc: "Responsif & bersahabat" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          padding: "14px",
                          borderRadius: "14px",
                          background: "var(--neutral)",
                          border: "1px solid rgba(0,0,0,0.05)",
                        }}
                      >
                        <span style={{ color: "var(--primary)", display: "flex", flexShrink: 0 }}>
                          {item.icon}
                        </span>
                        <div>
                          <div
                            style={{
                              fontSize: "13px",
                              fontWeight: "700",
                              color: "#3D3530",
                            }}
                          >
                            {item.label}
                          </div>
                          <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "2px" }}>
                            {item.desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Ketentuan Layanan Floriva (Alert Box) */}
              <div
                style={{
                  padding: "24px 26px",
                  borderRadius: "20px",
                  background: "rgba(139,38,74,0.05)",
                  border: "1.5px solid rgba(139,38,74,0.18)",
                  boxShadow: "0 6px 20px rgba(139,38,74,0.04)",
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: "800",
                    color: "var(--primary)",
                    marginBottom: "12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <ShieldAlert size={18} /> Ketentuan Layanan Floriva
                </div>
                <ul
                  style={{
                    fontSize: "13px",
                    color: "#4B5563",
                    lineHeight: "1.8",
                    paddingLeft: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    margin: 0,
                  }}
                >
                  <li>Floriva tidak menggunakan fitur registrasi akun pelanggan atau sistem cart checkout online.</li>
                  <li>Membuka link WhatsApp tidak otomatis membuat tagihan atau pesanan tersimpan di sistem.</li>
                  <li>Seluruh kesepakatan jadwal pengantaran dan konfirmasi harga final dilakukan via WhatsApp.</li>
                  <li>Semua transaksi pembayaran diverifikasi manual oleh Admin sebelum rangkaian bunga disiapkan.</li>
                </ul>
              </div>
            </div>

            {/* ── RIGHT COLUMN: Alur Pemesanan Bunga ── */}
            <div>
              <div
                style={{
                  background: "white",
                  borderRadius: "24px",
                  border: "1px solid rgba(0,0,0,0.06)",
                  padding: "32px",
                  boxShadow: "0 10px 30px rgba(61,53,48,0.05)",
                }}
              >
                <div style={{ marginBottom: "24px" }}>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "var(--primary)",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      marginBottom: "6px",
                    }}
                  >
                    ✦ Panduan Pemesanan
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "1.5rem",
                      fontWeight: "800",
                      color: "#3D3530",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <ClipboardList size={22} style={{ color: "var(--primary)" }} /> Alur Pemesanan Bunga
                  </h3>
                  <p style={{ fontSize: "13.5px", color: "#6B7280", marginTop: "4px" }}>
                    6 langkah praktis dan transparan dari pemilihan buket hingga sampai di alamat tujuan:
                  </p>
                </div>

                {/* Vertical Timeline Steps (1 - 6) */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
                  {[
                    {
                      step: 1,
                      title: "Pilih Produk di Katalog",
                      desc: "Jelajahi koleksi karangan bunga, buket, bloom box, atau standing flower di katalog Floriva.",
                    },
                    {
                      step: 2,
                      title: "Klik Pesan via WhatsApp",
                      desc: "Pesan template otomatis berisi nama produk, variasi ukuran, dan kode referensi akan disiapkan.",
                    },
                    {
                      step: 3,
                      title: "Konsultasi Bersama Admin",
                      desc: "Admin memverifikasi ketersediaan stok bunga segar hari ini, total harga, request ucapan, & ongkir.",
                    },
                    {
                      step: 4,
                      title: "Pembayaran & Verifikasi",
                      desc: "Lakukan transfer pembayaran sesuai nomor rekening resmi Floriva dan kirimkan bukti transfer Anda.",
                    },
                    {
                      step: 5,
                      title: "Bunga Dirangkai oleh Florist",
                      desc: "Florist mulai merangkai bunga segar dan mendokumentasikan foto hasil buket sebelum dikirimkan.",
                    },
                    {
                      step: 6,
                      title: "Pengantaran Aman ke Alamat",
                      desc: "Bunga diantar dengan kemasan aman khusus bunga hingga tiba di tangan penerima tepat waktu.",
                    },
                  ].map((item, i, arr) => (
                    <div
                      key={item.step}
                      style={{
                        display: "flex",
                        gap: "16px",
                        paddingBottom: i < arr.length - 1 ? "20px" : "0",
                        position: "relative",
                      }}
                    >
                      {/* Vertical Connector Line */}
                      {i < arr.length - 1 && (
                        <div
                          style={{
                            position: "absolute",
                            left: "17px",
                            top: "38px",
                            bottom: "0",
                            width: "2px",
                            background: "rgba(139,38,74,0.12)",
                          }}
                        />
                      )}
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          background:
                            i < 2
                              ? "var(--primary)"
                              : i < 4
                              ? "var(--secondary)"
                              : "linear-gradient(135deg, #3D3530, #5B755D)",
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "13px",
                          fontWeight: "800",
                          flexShrink: 0,
                          zIndex: 1,
                          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                        }}
                      >
                        {item.step}
                      </div>
                      <div style={{ paddingTop: "3px" }}>
                        <div
                          style={{
                            fontSize: "14px",
                            fontWeight: "700",
                            color: "#3D3530",
                            marginBottom: "3px",
                          }}
                        >
                          {item.title}
                        </div>
                        <div
                          style={{
                            fontSize: "12.5px",
                            color: "#6B7280",
                            lineHeight: "1.6",
                          }}
                        >
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Action Buttons */}
                <div style={{ marginTop: "28px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <Link
                    href="/katalog"
                    className="btn btn-primary"
                    style={{
                      flex: 1,
                      justifyContent: "center",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "13px",
                      fontSize: "14px",
                      borderRadius: "12px",
                    }}
                  >
                    <Flower2 size={16} /> Lihat Katalog Bunga
                  </Link>
                  <Link
                    href="/faq"
                    className="btn btn-ghost"
                    style={{
                      flex: 1,
                      justifyContent: "center",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "13px",
                      fontSize: "14px",
                      borderRadius: "12px",
                      border: "1px solid rgba(0,0,0,0.1)",
                    }}
                  >
                    <HelpCircle size={16} /> Baca FAQ Lengkap
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 1024px) {
          .kontak-hub-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
          .kontak-detail-grid {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
        }
        @media (max-width: 900px) {
          .kontak-hero-grid {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
          .kontak-hero-image-wrapper {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}

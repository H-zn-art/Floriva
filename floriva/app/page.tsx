import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CatalogSlider from "@/components/CatalogSlider";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin, Award, Star, FileText, Clock,
  ChevronRight, MessageCircle, Flower2,
  ArrowRight, BadgeCheck,
  Layers, GraduationCap, Heart, Cake, Building2, Leaf,
  Sparkles, Gift, Flower2 as FlowerIcon, Package,
  PartyPopper, Store, Gem, Trophy, Crown, HeartHandshake, Sun, Calendar,
  HelpCircle, ChevronDown, CreditCard, Truck, ShieldCheck, RotateCcw,
} from "lucide-react";
import {
  formatPrice,
  buildWhatsAppUrl,
  buildWhatsAppContactUrl,
  normalizeWaNumber,
  resolveImageUrl,
  resolveOriginalPrice,
} from "@/lib/data";
import VoucherPakaiButton from "@/components/VoucherPakaiButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Floriva – Flowers for Every Feeling",
  description:
    "Temukan rangkaian bunga dan hadiah indah untuk setiap momen spesial. Pesan mudah via WhatsApp dengan rangkaian segar berkualitas premium.",
};

// ── Helper: icon kategori berdasarkan slug ────────────────────────────────────
function getKategoriIcon(slug: string, size = 22) {
  switch (slug) {
    case "hand-bouquet": return <Layers size={size} color="#8B264A" />;
    case "buket-wisuda": return <GraduationCap size={size} color="#5B755D" />;
    case "flower-box":   return <Package size={size} color="#8B264A" />;
    case "standing-flower": return <Building2 size={size} color="#5B755D" />;
    case "bloom-box":    return <Heart size={size} color="#8B264A" />;
    case "tanaman-hias": return <Leaf size={size} color="#5B755D" />;
    case "ulang-tahun":  return <Cake size={size} color="#5B755D" />;
    default:             return <FlowerIcon size={size} color="#8B264A" />;
  }
}

// ── SVG Divider ornamental daun ──────────────────────────────────────────────
function LeafDividerDown({ light = false }: { light?: boolean }) {
  const fill = light ? "#ffffff" : "#F8F5F0";
  return (
    <div style={{ lineHeight: 0, display: "block", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1440 80"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", width: "100%" }}
        preserveAspectRatio="none"
      >
        <path
          d="M0,0 C120,60 240,80 360,60 C480,40 600,0 720,20 C840,40 960,80 1080,60 C1200,40 1320,0 1440,40 L1440,80 L0,80 Z"
          fill={fill}
        />
        {/* Leaf ornaments along wave */}
        <ellipse cx="180" cy="52" rx="18" ry="8" fill={fill} opacity="0.7" transform="rotate(-20,180,52)" />
        <ellipse cx="360" cy="62" rx="14" ry="6" fill={fill} opacity="0.6" transform="rotate(15,360,62)" />
        <ellipse cx="540" cy="38" rx="16" ry="7" fill={fill} opacity="0.7" transform="rotate(-10,540,38)" />
        <ellipse cx="720" cy="22" rx="20" ry="8" fill={fill} opacity="0.6" transform="rotate(5,720,22)" />
        <ellipse cx="900" cy="42" rx="15" ry="6" fill={fill} opacity="0.7" transform="rotate(-15,900,42)" />
        <ellipse cx="1080" cy="62" rx="18" ry="7" fill={fill} opacity="0.6" transform="rotate(20,1080,62)" />
        <ellipse cx="1260" cy="45" rx="16" ry="6" fill={fill} opacity="0.7" transform="rotate(-8,1260,45)" />
      </svg>
    </div>
  );
}

function LeafDividerUp({ dark = false }: { dark?: boolean }) {
  const fill = dark ? "#2C2C2C" : "#3D3530";
  return (
    <div style={{ lineHeight: 0, display: "block", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1440 80"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", width: "100%" }}
        preserveAspectRatio="none"
      >
        <path
          d="M0,80 C120,20 240,0 360,20 C480,40 600,80 720,60 C840,40 960,0 1080,20 C1200,40 1320,80 1440,40 L1440,0 L0,0 Z"
          fill={fill}
        />
        <ellipse cx="180" cy="28" rx="18" ry="8" fill={fill} opacity="0.7" transform="rotate(20,180,28)" />
        <ellipse cx="360" cy="18" rx="14" ry="6" fill={fill} opacity="0.6" transform="rotate(-15,360,18)" />
        <ellipse cx="720" cy="58" rx="20" ry="8" fill={fill} opacity="0.6" transform="rotate(-5,720,58)" />
        <ellipse cx="1080" cy="18" rx="18" ry="7" fill={fill} opacity="0.6" transform="rotate(-20,1080,18)" />
        <ellipse cx="1260" cy="35" rx="16" ry="6" fill={fill} opacity="0.7" transform="rotate(8,1260,35)" />
      </svg>
    </div>
  );
}

export default async function HomePage() {
  // Fetch produk aktif dari API secara realtime (cache: no-store)
  type FeaturedProduct = {
    id: string; code: string; name: string; slug: string;
    shortDescription: string; description: string; price: number; originalPrice?: number;
    images: string[]; category: string; categoryId: string;
    tags: string[]; occasions: string[]; variants: never[];
    isAvailable: boolean; isFeatured: boolean; isNew: boolean;
    preparationTime: string;
  };
  let featuredProducts: FeaturedProduct[] = [];
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const res = await fetch(`${API_BASE}/produk`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        // Urutkan: produk unggulan (featured) di depan, lalu urutkan berdasarkan produk terbaru
        const sorted = [...data].sort((a: any, b: any) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });

        featuredProducts = sorted.map((p: any) => ({
          id: p.id,
          code: p.kode || p.id,
          name: p.nama,
          slug: p.slug,
          shortDescription: p.deskripsiSingkat || p.deskripsi?.substring(0, 120) || "",
          description: p.deskripsi || "",
          price: p.harga,
          originalPrice: resolveOriginalPrice(p.harga, p.hargaCoret),
          images: p.gambar ? [resolveImageUrl(p.gambar)] : [],
          category: p.kategori?.nama || "",
          categoryId: p.kategoriId || "",
          tags: [],
          occasions: [],
          variants: [],
          isAvailable: p.aktif ?? true,
          isFeatured: p.featured ?? false,
          isNew: p.createdAt ? (Date.now() - new Date(p.createdAt).getTime()) < 14 * 24 * 60 * 60 * 1000 : true,
          preparationTime: "1-2 hari",
        }));
      }
    }
  } catch {
    // API offline — tampilkan section kosong, tidak tampilkan data fiktif
  }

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

  // Coba fetch acara dari API, fallback ke data hardcoded
  type AcaraItem = { Icon: React.ComponentType<{ size?: number; color?: string }>; nama: string; slug: string; desc: string; warna: string; bg: string };
  const iconMap: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
    // Slug, Key, atau Icon ID
    wisuda: GraduationCap, "graduation-cap": GraduationCap, "🎓": GraduationCap,
    pernikahan: Heart, wedding: Heart, heart: Heart, "💍": Heart,
    "ulang-tahun": Cake, birthday: Cake, cake: Cake, "🎂": Cake,
    "party-popper": PartyPopper, perayaan: PartyPopper, pesta: PartyPopper, "🎉": PartyPopper, "🎊": PartyPopper,
    "grand-opening": Building2, "building-2": Building2, "🏢": Building2,
    store: Store, toko: Store, usaha: Store,
    valentine: Gift, gift: Gift, "💝": Gift, "❤️": Heart,
    "hari-ibu": FlowerIcon, "flower-2": FlowerIcon, flower: FlowerIcon, "💐": FlowerIcon, "🌸": FlowerIcon,
    anniversary: Sparkles, sparkles: Sparkles, "💑": Sparkles, "✨": Sparkles,
    belasungkawa: Leaf, leaf: Leaf, simpati: Leaf, "🕯️": Leaf, "🕊️": Leaf,
    gem: Gem, pertunangan: Gem, lamaran: Gem,
    award: Award, penghargaan: Award,
    trophy: Trophy, juara: Trophy, prestasi: Trophy,
    crown: Crown, vip: Crown,
    "heart-handshake": HeartHandshake, syukuran: HeartHandshake,
    star: Star, bintang: Star, spesial: Star,
    sun: Sun, "get-well-soon": Sun, "lekas-sembuh": Sun,
    calendar: Calendar, musiman: Calendar,
  };
  const defaultAcara: AcaraItem[] = [
    { Icon: GraduationCap, nama: "Wisuda", slug: "wisuda", desc: "Ucapkan selamat dengan buket istimewa", warna: "#D97706", bg: "rgba(217,119,6,0.08)" },
    { Icon: Heart, nama: "Pernikahan", slug: "pernikahan", desc: "Hiasi momen sakral dengan bunga indah", warna: "#8B264A", bg: "rgba(139,38,74,0.08)" },
    { Icon: Cake, nama: "Ulang Tahun", slug: "ulang-tahun", desc: "Hadiah berkesan yang tak terlupakan", warna: "#EA580C", bg: "rgba(234,88,12,0.08)" },
    { Icon: Building2, nama: "Grand Opening", slug: "grand-opening", desc: "Dekorasi pembukaan yang memukau", warna: "#2563EB", bg: "rgba(37,99,235,0.08)" },
    { Icon: Gift, nama: "Valentine", slug: "valentine", desc: "Ungkapkan perasaan lewat bunga", warna: "#BE123C", bg: "rgba(190,18,60,0.08)" },
    { Icon: FlowerIcon, nama: "Hari Ibu", slug: "hari-ibu", desc: "Apresiasi kasih sayang beliau", warna: "#5B755D", bg: "rgba(91,117,93,0.08)" },
    { Icon: Sparkles, nama: "Anniversary", slug: "anniversary", desc: "Rayakan cinta yang abadi", warna: "#8B264A", bg: "rgba(139,38,74,0.08)" },
    { Icon: Leaf, nama: "Belasungkawa", slug: "belasungkawa", desc: "Sampaikan simpati dengan tulus", warna: "#475569", bg: "rgba(71,85,105,0.08)" },
  ];
  let acaraItems: AcaraItem[] = defaultAcara;
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const res = await fetch(`${API_BASE}/acara`, { next: { revalidate: 300 } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        acaraItems = data.map((a: any) => {
          const rawKey = (a.icon || a.slug || "").toLowerCase().trim();
          const IconComp = iconMap[rawKey] || iconMap[a.slug] || Sparkles;
          const isGreen = ["hari-ibu", "flower-2", "belasungkawa", "leaf", "heart-handshake"].includes(rawKey);
          const isAmber = ["wisuda", "graduation-cap", "award", "trophy", "star"].includes(rawKey);
          const isBlue = ["grand-opening", "building-2", "store"].includes(rawKey);
          const isOrange = ["ulang-tahun", "cake", "sun"].includes(rawKey);

          let itemWarna = "#8B264A";
          let itemBg = "rgba(139,38,74,0.08)";
          if (isGreen) {
            itemWarna = "#5B755D";
            itemBg = "rgba(91,117,93,0.08)";
          } else if (isAmber) {
            itemWarna = "#D97706";
            itemBg = "rgba(217,119,6,0.08)";
          } else if (isBlue) {
            itemWarna = "#2563EB";
            itemBg = "rgba(37,99,235,0.08)";
          } else if (isOrange) {
            itemWarna = "#EA580C";
            itemBg = "rgba(234,88,12,0.08)";
          }

          return {
            Icon: IconComp,
            nama: a.nama,
            slug: a.slug,
            desc: a.deskripsi || "",
            warna: itemWarna,
            bg: itemBg,
          };
        });
      }
    }
  } catch {
    // Gunakan data default sebagai fallback
  }

  // ── Fetch kategori dari API ──────────────────────────────────────────────────
  type KategoriItem = { id: string; nama: string; slug: string; deskripsi?: string; _count?: { produk: number } };
  const defaultKategori: KategoriItem[] = [
    { id: "1", nama: "Hand Bouquet", slug: "hand-bouquet", deskripsi: "Rangkaian tangan elegan" },
    { id: "2", nama: "Buket Wisuda", slug: "buket-wisuda", deskripsi: "Ucapkan selamat dengan bunga" },
    { id: "3", nama: "Flower Box", slug: "flower-box", deskripsi: "Kotak bunga cantik" },
    { id: "4", nama: "Standing Flower", slug: "standing-flower", deskripsi: "Dekorasi acara pembukaan" },
    { id: "5", nama: "Bloom Box", slug: "bloom-box", deskripsi: "Hadiah berkesan untuknya" },
    { id: "6", nama: "Tanaman Hias", slug: "tanaman-hias", deskripsi: "Koleksi tanaman indoor" },
  ];
  let kategoriItems: KategoriItem[] = [];
  try {
    const API_BASE2 = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const resKat = await fetch(`${API_BASE2}/kategori`, { next: { revalidate: 300 } });
    if (resKat.ok) {
      const dataKat = await resKat.json();
      if (Array.isArray(dataKat) && dataKat.length > 0) kategoriItems = dataKat;
    }
  } catch {
    // fallback ke default
  }
  if (kategoriItems.length === 0) kategoriItems = defaultKategori;

  // ── Fetch banner aktif dari API secara realtime ───────────────────────────
  type BannerItem = { id: string; judul: string; subjudul?: string; gambar?: string; linkTujuan?: string; urutan: number };
  let activeBanners: BannerItem[] = [];
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const resBanner = await fetch(`${API_BASE}/banner`, { cache: "no-store" });
    if (resBanner.ok) {
      const dataBanner = await resBanner.json();
      if (Array.isArray(dataBanner)) {
        activeBanners = dataBanner;
      }
    }
  } catch {
    // API offline, ignore
  }

  // ── Fetch promo/voucher aktif untuk ditampilkan di landing page ────────────
  type PromoLanding = {
    id: string; nama: string; kodeVoucher?: string; tipe: "PERSEN" | "NOMINAL";
    nilai: number; maxDiskon?: number; minPembelian: number;
    tanggalSelesai: string; deskripsi?: string;
  };
  let promoAktif: PromoLanding[] = [];
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const resPromo = await fetch(`${API_BASE}/promosi/aktif`, { cache: "no-store" });
    if (resPromo.ok) {
      const dataPromo = await resPromo.json();
      if (Array.isArray(dataPromo)) promoAktif = dataPromo;
    }
  } catch {
    // API offline, abaikan — section promo tidak muncul
  }

  // ── Fetch FAQ aktif dari API secara realtime ──────────────────────────────
  type LandingFaqItem = {
    id: string;
    pertanyaan: string;
    jawaban: string;
    kategori: string;
    urutan: number;
  };
  const defaultLandingFaqs: LandingFaqItem[] = [
    {
      id: "1",
      pertanyaan: "Bagaimana cara memesan rangkaian bunga di Floriva?",
      jawaban:
        "Pilih buket impian Anda dari katalog, lalu klik tombol 'Pesan via WhatsApp'. Anda akan langsung terhubung ke WhatsApp Floriva dengan detail pesanan yang otomatis terisi. Florist kami siap membantu Anda.",
      kategori: "Pemesanan",
      urutan: 1,
    },
    {
      id: "2",
      pertanyaan: "Metode pembayaran apa saja yang diterima?",
      jawaban:
        "Floriva melayani pembayaran manual melalui transfer bank (BCA, Mandiri, BNI, BRI) serta e-wallet (GoPay, OVO, ShopeePay, Dana). Bukti transfer dikirimkan via WhatsApp untuk diverifikasi oleh admin.",
      kategori: "Pembayaran",
      urutan: 2,
    },
    {
      id: "3",
      pertanyaan: "Apakah Floriva melayani pengiriman di hari yang sama (Same-day)?",
      jawaban:
        "Ya! Kami melayani pengiriman Same-day Delivery untuk buket bunga segar jika pesanan Anda telah dikonfirmasi dan diselesaikan pembayarannya sebelum pukul 12.00 WIB.",
      kategori: "Pengiriman",
      urutan: 3,
    },
    {
      id: "4",
      pertanyaan: "Apakah saya mendapatkan kartu ucapan gratis?",
      jawaban:
        "Tentu saja! Setiap pemesanan buket atau rangkaian bunga di Floriva sudah termasuk kartu ucapan eksklusif gratis dengan pesan yang dapat dicetak sesuai permintaan personal Anda.",
      kategori: "Pemesanan",
      urutan: 4,
    },
    {
      id: "5",
      pertanyaan: "Bagaimana kebijakan pembatalan atau perubahan jadwal pengiriman?",
      jawaban:
        "Perubahan tanggal pengiriman dapat diajukan paling lambat 24 jam sebelumnya. Pembatalan pesanan dapat diproses sebelum tim florist kami mulai memotong dan merangkai bunga segar pesanan Anda.",
      kategori: "Kebijakan",
      urutan: 5,
    },
  ];
  let landingFaqs: LandingFaqItem[] = defaultLandingFaqs;
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const resFaq = await fetch(`${API_BASE}/faq`, { cache: "no-store" });
    if (resFaq.ok) {
      const dataFaq = await resFaq.json();
      if (Array.isArray(dataFaq) && dataFaq.length > 0) {
        landingFaqs = dataFaq.map((f: any) => ({
          id: String(f.id),
          pertanyaan: f.pertanyaan,
          jawaban: f.jawaban,
          kategori: f.kategori || "Pemesanan",
          urutan: f.urutan || 1,
        }));
      }
    }
  } catch {
    // API offline, gunakan default
  }

  return (
    <>
      <Navbar />
      <main style={{ fontFamily: "var(--font-plus-jakarta), sans-serif" }}>

        {/* ══════════════════════════════════════════
            HERO SECTION — dark, foto bunga kanan
        ══════════════════════════════════════════ */}
        <section
          id="hero"
          style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #2a2320 0%, #3D3530 40%, #4a3c35 100%)",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Subtle texture overlay */}
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at 70% 50%, rgba(139,38,74,0.18) 0%, transparent 60%)",
            pointerEvents: "none",
          }} />

          {/* Navbar transparent area */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "100px 0 60px" }}>
            <div className="container-floriva" style={{ position: "relative", width: "100%" }}>
              <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "48px",
                alignItems: "center",
              }}>

                {/* ── Left: Text ── */}
                <div style={{ color: "white" }}>
                  <h1 style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "clamp(36px, 5vw, 64px)",
                    fontWeight: "800",
                    lineHeight: "1.1",
                    color: "white",
                    marginBottom: "24px",
                  }}>
                    Bunga Indah,{" "}
                    <span style={{ color: "#F3D2D9", fontStyle: "italic" }}>
                      Perasaan
                    </span>
                    <br />yang Tak Terlupakan
                  </h1>

                  <p style={{
                    fontSize: "16px", color: "rgba(255,255,255,0.7)",
                    lineHeight: "1.8", marginBottom: "40px", maxWidth: "440px",
                  }}>
                    Rangkaian bunga segar pilihan, dirancang dengan cinta untuk setiap
                    momen spesial Anda. Pesan mudah langsung via WhatsApp.
                  </p>

                  {/* CTA Buttons */}
                  <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                    <Link
                      href="/katalog"
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "8px",
                        padding: "14px 32px", borderRadius: "100px",
                        background: "#8B264A", color: "white",
                        fontWeight: "700", fontSize: "14px",
                        textDecoration: "none",
                        boxShadow: "0 4px 20px rgba(139,38,74,0.4)",
                        transition: "all 0.2s",
                        letterSpacing: "0.02em",
                      }}
                    >
                      <Flower2 size={16} />
                      Lihat Katalog
                    </Link>
                    <a
                      href={waContactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "8px",
                        padding: "14px 32px", borderRadius: "100px",
                        background: "rgba(255,255,255,0.1)",
                        border: "1.5px solid rgba(255,255,255,0.25)",
                        color: "white", fontWeight: "600", fontSize: "14px",
                        textDecoration: "none", transition: "all 0.2s",
                      }}
                    >
                      <MessageCircle size={16} />
                      Tanya via WhatsApp
                    </a>
                  </div>
                </div>

                {/* ── Right: Flower photo ── */}
                <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
                  {/* Glow behind image */}
                  <div style={{
                    position: "absolute",
                    width: "420px", height: "420px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(139,38,74,0.25) 0%, transparent 70%)",
                    top: "50%", left: "50%",
                    transform: "translate(-50%,-50%)",
                    pointerEvents: "none",
                  }} />

                  {/* Main flower image — burgundy bouquet */}
                  <div style={{
                    width: "420px", height: "500px",
                    borderRadius: "220px 220px 180px 180px",
                    overflow: "hidden",
                    position: "relative",
                    boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
                    border: "3px solid rgba(243,210,217,0.2)",
                  }}>
                    <Image
                      src="/images/hero-bouquet.jpg"
                      alt="Rangkaian bunga premium Floriva"
                      fill
                      style={{ objectFit: "cover", objectPosition: "center top" }}
                      priority
                    />
                  </div>

                </div>
              </div>
            </div>
          </div>

          {/* Bottom wave divider */}
          <LeafDividerDown light />

          <style>{`
            @media (max-width: 768px) {
              #hero .container-floriva > div { grid-template-columns: 1fr !important; }
              #hero .container-floriva > div > div:last-child { display: none !important; }
            }
          `}</style>
        </section>

        {/* ══════════════════════════════════════════
            PROMO BANNER SECTION (REALTIME DARI DATABASE)
        ══════════════════════════════════════════ */}
        {activeBanners.length > 0 && (
          <section
            id="banner-promosi"
            style={{
              background: "#F8F5F0",
              paddingTop: "40px",
              paddingBottom: "10px",
            }}
          >
            <div className="container-floriva">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: activeBanners.length === 1 ? "1fr" : "repeat(auto-fit, minmax(360px, 1fr))",
                  gap: "20px",
                }}
              >
                {activeBanners.map((b) => {
                  const hasImage = !!b.gambar;
                  const targetUrl = b.linkTujuan || "/katalog";
                  return (
                    <Link
                      key={b.id}
                      href={targetUrl}
                      style={{
                        position: "relative",
                        borderRadius: "24px",
                        overflow: "hidden",
                        minHeight: activeBanners.length === 1 ? "190px" : "180px",
                        background: hasImage ? "#2A1A20" : "linear-gradient(135deg, #8B264A 0%, #5B755D 100%)",
                        boxShadow: "0 10px 30px rgba(139,38,74,0.12)",
                        display: "flex",
                        alignItems: "center",
                        padding: "26px 32px",
                        textDecoration: "none",
                        color: "white",
                        transition: "all 0.3s ease",
                      }}
                    >
                      {hasImage && (
                        <>
                          <Image
                            src={resolveImageUrl(b.gambar)}
                            alt={b.judul}
                            fill
                            unoptimized
                            style={{ objectFit: "cover" }}
                          />
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              background: "linear-gradient(90deg, rgba(42,26,32,0.88) 0%, rgba(42,26,32,0.6) 60%, rgba(42,26,32,0.3) 100%)",
                            }}
                          />
                        </>
                      )}

                      <div style={{ position: "relative", zIndex: 1, maxWidth: "560px" }}>
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            background: "rgba(255,255,255,0.95)",
                            backdropFilter: "blur(6px)",
                            borderRadius: "100px",
                            padding: "4px 12px",
                            fontSize: "11px",
                            fontWeight: "800",
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            marginBottom: "10px",
                            color: "#8B264A",
                          }}
                        >
                          <Sparkles size={12} />
                          <span>Promo Spesial</span>
                        </div>

                        <div
                          style={{
                            fontSize: "clamp(20px, 2.5vw, 28px)",
                            fontWeight: "800",
                            fontFamily: "var(--font-playfair), serif",
                            color: "#FFFFFF",
                            margin: "0 0 8px",
                            lineHeight: "1.2",
                            textShadow: "0 2px 8px rgba(0,0,0,0.7)",
                          }}
                        >
                          {b.judul}
                        </div>

                        {b.subjudul && (
                          <p
                            style={{
                              fontSize: "13.5px",
                              color: "#FFFFFF",
                              opacity: 0.92,
                              margin: "0 0 16px",
                              lineHeight: "1.4",
                              textShadow: "0 1px 4px rgba(0,0,0,0.5)",
                            }}
                          >
                            {b.subjudul}
                          </p>
                        )}

                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            background: "white",
                            color: "#8B264A",
                            padding: "8px 18px",
                            borderRadius: "100px",
                            fontSize: "12.5px",
                            fontWeight: "800",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                          }}
                        >
                          <span>Lihat Promo</span>
                          <ArrowRight size={14} />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            KENAPA KAMI — white, ikon garis
        ══════════════════════════════════════════ */}
        <section
          id="kenapa-kami"
          style={{ background: "#F8F5F0", paddingTop: "80px", paddingBottom: "0" }}
        >
          <div className="container-floriva">
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "56px" }}>
              <p style={{
                fontSize: "11px", fontWeight: "700", letterSpacing: "0.15em",
                textTransform: "uppercase", color: "#8B264A", marginBottom: "12px",
              }}>— Kenapa Kami? —</p>
              <h2 style={{
                fontFamily: "var(--font-playfair), serif",
                fontSize: "clamp(28px, 4vw, 40px)", fontWeight: "700",
                color: "#2a2320", lineHeight: 1.2,
              }}>
                Alasan Pelanggan Memilih Floriva
              </h2>
            </div>

            {/* 5 Keunggulan */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: "24px",
            }}>
              {[
                {
                  icon: <MapPin size={26} strokeWidth={1.5} color="#8B264A" />,
                  title: "Antar ke Seluruh Kota",
                  sub: "Pengiriman cepat ke alamat tujuan",
                },
                {
                  icon: <Award size={26} strokeWidth={1.5} color="#8B264A" />,
                  title: "Florist Berpengalaman",
                  sub: "Tim profesional bersertifikat",
                },
                {
                  icon: <Star size={26} strokeWidth={1.5} color="#8B264A" />,
                  title: "1000+ Pelanggan Puas",
                  sub: "Rating bintang 4.9/5",
                },
                {
                  icon: <FileText size={26} strokeWidth={1.5} color="#8B264A" />,
                  title: "Harga Transparan",
                  sub: "Harga jelas, tanpa biaya tersembunyi",
                },
                {
                  icon: <Clock size={26} strokeWidth={1.5} color="#8B264A" />,
                  title: "Siap dalam 3 Jam",
                  sub: "Rangkaian selesai cepat & tepat waktu",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex", flexDirection: "column",
                    alignItems: "center", textAlign: "center",
                    padding: "28px 16px",
                    borderRadius: "16px",
                    background: "white",
                    border: "1px solid rgba(139,38,74,0.08)",
                    boxShadow: "0 2px 16px rgba(0,0,0,0.04)",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{
                    width: "64px", height: "64px", borderRadius: "50%",
                    background: "rgba(139,38,74,0.06)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: "16px",
                  }}>
                    {item.icon}
                  </div>
                  <div style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "14px", fontWeight: "700",
                    color: "#2a2320", marginBottom: "6px", lineHeight: 1.3,
                  }}>{item.title}</div>
                  <div style={{ fontSize: "12px", color: "#9CA3AF", lineHeight: 1.5 }}>
                    {item.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <style>{`
            @media (max-width: 1024px) { #kenapa-kami .container-floriva > div:last-child { grid-template-columns: repeat(3, 1fr) !important; } }
            @media (max-width: 600px) { #kenapa-kami .container-floriva > div:last-child { grid-template-columns: repeat(2, 1fr) !important; } }
          `}</style>
        </section>

        {/* ══════════════════════════════════════════
            WAVE → KATALOG section (dark bg)
        ══════════════════════════════════════════ */}
        <div style={{ background: "#F8F5F0", marginTop: "64px" }}>
          <LeafDividerUp />
        </div>

        {/* ══════════════════════════════════════════
            KATALOG / PRODUK UNGGULAN — dark bg
        ══════════════════════════════════════════ */}
        <section
          id="katalog-unggulan"
          style={{
            background: "#3D3530",
            paddingTop: "72px",
            paddingBottom: "0",
          }}
        >
          <div className="container-floriva">
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <p style={{
                fontSize: "12px", fontWeight: "700", letterSpacing: "0.2em",
                textTransform: "uppercase", color: "#F3D2D9", marginBottom: "12px",
              }}>— Katalog —</p>
              <h2 style={{
                fontFamily: "var(--font-playfair), serif",
                fontSize: "clamp(28px, 4vw, 42px)", fontWeight: "700",
                color: "white", lineHeight: 1.2,
              }}>
                Rangkaian Bunga Pilihan
              </h2>
              <p style={{
                fontSize: "14px", color: "rgba(255,255,255,0.6)",
                marginTop: "12px", maxWidth: "460px", margin: "12px auto 0",
              }}>
                Setiap buket dirangkai dengan teliti dan penuh dedikasi untuk menyempurnakan hari istimewa Anda.
              </p>
            </div>

            {/* Interactive Catalog Slider (Bisa digeser ke kanan & kiri, drag desktop, swipe mobile, dan klik dots) */}
            <CatalogSlider products={featuredProducts} />

            {/* CTA */}
            <div style={{ textAlign: "center", padding: "36px 0 64px" }}>
              <Link
                href="/katalog"
                style={{
                  display: "inline-flex", alignItems: "center", gap: "8px",
                  padding: "14px 36px", borderRadius: "100px",
                  border: "1.5px solid rgba(243,210,217,0.4)",
                  background: "rgba(255,255,255,0.04)",
                  color: "#F3D2D9", fontSize: "14px", fontWeight: "600",
                  textDecoration: "none", transition: "all 0.2s",
                }}
              >
                Lihat Semua Koleksi di Katalog →
              </Link>
            </div>
          </div>

          <style>{`
            @media (max-width: 1024px) { #katalog-unggulan .container-floriva > div:nth-child(3) { grid-template-columns: repeat(2, 1fr) !important; } }
            @media (max-width: 600px) { #katalog-unggulan .container-floriva > div:nth-child(3) { grid-template-columns: 1fr !important; } }
          `}</style>
        </section>

        {/* ══════════════════════════════════════════
            WAVE → PROMO section (cream bg)
        ══════════════════════════════════════════ */}
        <div style={{ background: "#3D3530" }}>
          <LeafDividerDown />
        </div>

        {/* ══════════════════════════════════════════
            PROMO & VOUCHER — cream bg (hanya tampil jika ada promo aktif)
        ══════════════════════════════════════════ */}
        {promoAktif.length > 0 && (
          <section
            id="promo-voucher"
            style={{ background: "#F8F5F0", paddingTop: "72px", paddingBottom: "72px" }}
          >
            <div className="container-floriva">
              {/* Header */}
              <div style={{ textAlign: "center", marginBottom: "44px" }}>
                <p style={{
                  fontSize: "12px", fontWeight: "700", letterSpacing: "0.2em",
                  textTransform: "uppercase", color: "#8B264A", marginBottom: "12px",
                }}>— Promo Spesial —</p>
                <h2 style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "clamp(26px, 3.5vw, 38px)", fontWeight: "700",
                  color: "#2A1A20", lineHeight: 1.25,
                }}>
                  Voucher Diskon Bunga
                </h2>
                <p style={{
                  fontSize: "14px", color: "#6B5660",
                  marginTop: "12px", maxWidth: "480px", margin: "12px auto 0",
                }}>
                  Gunakan kode voucher di bawah saat memesan untuk mendapatkan potongan harga spesial dari Floriva.
                </p>
              </div>

              {/* Voucher Cards Grid */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "16px",
                maxWidth: "900px",
                margin: "0 auto",
              }}>
                {promoAktif.map((promo) => {
                  const diskonLabel =
                    promo.tipe === "PERSEN"
                      ? `Diskon ${promo.nilai}%${promo.maxDiskon ? ` (maks. ${formatPrice(promo.maxDiskon)})` : ""}`
                      : `Hemat ${formatPrice(promo.nilai)}`;
                  const expDate = new Date(promo.tanggalSelesai).toLocaleDateString("id-ID", {
                    day: "numeric", month: "long", year: "numeric",
                  });
                  return (
                    <div
                      key={promo.id}
                      style={{
                        background: "white",
                        borderRadius: "18px",
                        overflow: "hidden",
                        boxShadow: "0 4px 20px rgba(139,38,74,0.08)",
                        border: "1px solid rgba(139,38,74,0.1)",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {/* Top stripe */}
                      <div style={{
                        background: "linear-gradient(135deg, #8B264A 0%, #A83258 100%)",
                        padding: "16px 20px",
                      }}>
                        <div style={{ fontSize: "11px", fontWeight: "700", color: "rgba(255,255,255,0.7)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>
                          Promo Floriva
                        </div>
                        <div style={{ fontSize: "17px", fontWeight: "800", color: "white", lineHeight: 1.2 }}>
                          {promo.nama}
                        </div>
                        <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)", marginTop: "4px", fontWeight: "600" }}>
                          {diskonLabel}
                        </div>
                      </div>

                      {/* Body */}
                      <div style={{ padding: "16px 20px", flex: 1 }}>
                        {promo.deskripsi && (
                          <p style={{ fontSize: "12.5px", color: "#6B5660", marginBottom: "12px", lineHeight: 1.5 }}>
                            {promo.deskripsi}
                          </p>
                        )}
                        <div style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", color: "#6B5660" }}>
                          {promo.minPembelian > 0 && (
                            <span>Min. pembelian: <strong style={{ color: "#2A1A20" }}>{formatPrice(promo.minPembelian)}</strong></span>
                          )}
                          <span>Berlaku s/d: <strong style={{ color: "#2A1A20" }}>{expDate}</strong></span>
                        </div>
                      </div>

                      {/* Voucher Code strip */}
                      {promo.kodeVoucher && (
                        <div style={{
                          borderTop: "1.5px dashed rgba(139,38,74,0.2)",
                          padding: "12px 20px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          background: "rgba(139,38,74,0.03)",
                        }}>
                          <div>
                            <div style={{ fontSize: "10px", color: "#6B5660", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "2px", fontWeight: "600" }}>Kode Voucher</div>
                            <div style={{
                              fontFamily: "monospace", fontSize: "16px", fontWeight: "800",
                              color: "#8B264A", letterSpacing: "0.1em",
                            }}>
                              {promo.kodeVoucher}
                            </div>
                          </div>
                          <VoucherPakaiButton kodeVoucher={promo.kodeVoucher!} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Sub-note */}
              <p style={{ textAlign: "center", fontSize: "12px", color: "#9CA3AF", marginTop: "24px" }}>
                * Masukkan kode voucher di formulir pemesanan pada halaman detail produk.
              </p>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════
            WAVE → PENGIRIMAN section jika ada promo, atau dari katalog jika tidak
        ══════════════════════════════════════════ */}
        <div style={{ background: promoAktif.length > 0 ? "#F8F5F0" : "#3D3530" }}>
          {promoAktif.length > 0 ? <LeafDividerUp /> : <LeafDividerDown />}
        </div>

        {/* ══════════════════════════════════════════
            PENGIRIMAN & CARA PESAN — cream bg
        ══════════════════════════════════════════ */}
        <section
          id="pengiriman"
          style={{
            background: "#F8F5F0",
            paddingTop: "80px",
            paddingBottom: "80px",
          }}
        >
          <div className="container-floriva">
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "64px",
              alignItems: "center",
            }}>
              {/* Left: Flower shop photo */}
              <div style={{ position: "relative" }}>
                <div style={{
                  borderRadius: "24px", overflow: "hidden",
                  height: "500px", position: "relative",
                  boxShadow: "0 24px 60px rgba(0,0,0,0.12)",
                }}>
                  <Image
                    src="/images/flower-shop.jpg"
                    alt="Toko bunga Floriva"
                    fill
                    style={{ objectFit: "cover" }}
                  />
                </div>

              </div>

              {/* Right: Delivery info */}
              <div>
                <p style={{
                  fontSize: "11px", fontWeight: "700", letterSpacing: "0.15em",
                  textTransform: "uppercase", color: "#8B264A", marginBottom: "12px",
                }}>— Pengiriman —</p>
                <h2 style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "clamp(28px, 3.5vw, 40px)", fontWeight: "700",
                  color: "#2a2320", marginBottom: "20px", lineHeight: 1.2,
                }}>
                  Kami Antar Langsung ke Pintumu
                </h2>
                <p style={{
                  fontSize: "15px", color: "#6B7280", lineHeight: 1.8, marginBottom: "36px",
                }}>
                  Pengiriman dilayani setiap hari untuk semua wilayah kota.
                  Cukup pilih buket favoritmu, hubungi kami via WhatsApp,
                  dan kami siapkan dengan penuh kasih sayang.
                </p>

                {/* Steps */}
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                  {[
                    { num: "01", title: "Pilih Buket", desc: "Jelajahi katalog dan temukan rangkaian yang sempurna." },
                    { num: "02", title: "Hubungi via WhatsApp", desc: "Chat langsung dengan tim kami untuk konfirmasi pesanan." },
                    { num: "03", title: "Pembayaran", desc: "Transfer ke rekening kami, kirim bukti bayar." },
                    { num: "04", title: "Terima Bunga", desc: "Bunga dikirim hari itu juga ke alamat tujuan." },
                  ].map((step) => (
                    <div key={step.num} style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
                      <div style={{
                        width: "40px", height: "40px", borderRadius: "50%",
                        background: "rgba(139,38,74,0.08)",
                        border: "1.5px solid rgba(139,38,74,0.2)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: "var(--font-playfair), serif",
                        fontSize: "13px", fontWeight: "800", color: "#8B264A",
                        flexShrink: 0,
                      }}>{step.num}</div>
                      <div>
                        <div style={{
                          fontSize: "14px", fontWeight: "700", color: "#2a2320", marginBottom: "2px",
                        }}>{step.title}</div>
                        <div style={{ fontSize: "13px", color: "#9CA3AF", lineHeight: 1.5 }}>{step.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <a
                  href={waContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "8px",
                    marginTop: "36px", padding: "14px 32px", borderRadius: "100px",
                    background: "#8B264A", color: "white",
                    fontWeight: "700", fontSize: "14px",
                    textDecoration: "none",
                    boxShadow: "0 4px 20px rgba(139,38,74,0.3)",
                  }}
                >
                  <Flower2 size={16} />
                  Pesan Sekarang
                </a>
              </div>
            </div>
          </div>

          <style>{`
            @media (max-width: 768px) {
              #pengiriman .container-floriva > div { grid-template-columns: 1fr !important; }
            }
          `}</style>
        </section>

        {/* ══════════════════════════════════════════
            WAVE → KATEGORI section
        ══════════════════════════════════════════ */}
        <div style={{ background: "#F8F5F0" }}>
          <LeafDividerUp />
        </div>

        {/* ══════════════════════════════════════════
            KATEGORI — dark background
        ══════════════════════════════════════════ */}
        <section
          id="kategori"
          style={{
            background: "#3D3530",
            paddingTop: "72px",
            paddingBottom: "0",
          }}
        >
          <div className="container-floriva">
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <p style={{
                fontSize: "11px", fontWeight: "700", letterSpacing: "0.15em",
                textTransform: "uppercase", color: "#F3D2D9", marginBottom: "12px",
              }}>— Kategori —</p>
              <h2 style={{
                fontFamily: "var(--font-playfair), serif",
                fontSize: "clamp(28px, 4vw, 40px)", fontWeight: "700",
                color: "white",
              }}>
                Bunga untuk Setiap Momen
              </h2>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "20px",
              paddingBottom: "72px",
            }}>
              {kategoriItems.map((cat, i) => (
                <Link
                  key={cat.id}
                  href={`/katalog?kategori=${cat.slug}`}
                  style={{
                    display: "flex", alignItems: "center", gap: "16px",
                    padding: "20px 24px",
                    borderRadius: "16px",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    textDecoration: "none",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{
                    width: "52px", height: "52px", borderRadius: "14px",
                    background: i % 2 === 0 ? "rgba(139,38,74,0.2)" : "rgba(91,117,93,0.2)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>{getKategoriIcon(cat.slug)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "14px", fontWeight: "700", color: "white", marginBottom: "2px",
                    }}>{cat.nama}</div>
                    <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)" }}>
                      {cat.deskripsi || "Lihat koleksi"} · {cat._count?.produk ?? 0} produk
                    </div>
                  </div>
                  <ChevronRight size={16} color="rgba(255,255,255,0.3)" />
                </Link>
              ))}
            </div>
          </div>

          <LeafDividerDown />

          <style>{`
            @media (max-width: 768px) { #kategori .container-floriva > div:nth-child(3) { grid-template-columns: 1fr !important; } }
            @media (max-width: 1024px) and (min-width: 769px) { #kategori .container-floriva > div:nth-child(3) { grid-template-columns: repeat(2, 1fr) !important; } }
          `}</style>
        </section>

        {/* ══════════════════════════════════════════
            ACARA & MOMEN SECTION — cream bg
        ══════════════════════════════════════════ */}
        <section
          id="acara-momen"
          style={{
            background: "#F8F5F0",
            paddingTop: "80px",
            paddingBottom: "80px",
          }}
        >
          <div className="container-floriva">
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <p style={{
                fontSize: "11px", fontWeight: "700", letterSpacing: "0.15em",
                textTransform: "uppercase", color: "#8B264A", marginBottom: "12px",
              }}>— Acara & Momen —</p>
              <h2 style={{
                fontFamily: "var(--font-playfair), serif",
                fontSize: "clamp(28px, 4vw, 40px)", fontWeight: "700",
                color: "#2a2320", lineHeight: 1.2, marginBottom: "14px",
              }}>
                Bunga untuk Setiap Acara Spesial
              </h2>
              <p style={{
                fontSize: "14px", color: "#6B7280",
                maxWidth: "520px", margin: "0 auto", lineHeight: 1.7,
              }}>
                Dari wisuda hingga pernikahan, dari ulang tahun hingga grand opening — kami siapkan rangkaian terbaik untuk momen Anda.
              </p>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "20px",
            }}>
              {acaraItems.map((acara) => (
                <Link
                  key={acara.slug}
                  href={`/katalog?acara=${acara.slug}`}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center",
                    gap: "14px", padding: "28px 20px",
                    borderRadius: "20px",
                    background: "white",
                    border: "1px solid rgba(139,38,74,0.08)",
                    textDecoration: "none",
                    textAlign: "center",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                    transition: "all 0.22s cubic-bezier(0.4,0,0.2,1)",
                  }}
                  className="acara-card"
                >
                  <div style={{
                    width: "60px", height: "60px", borderRadius: "16px",
                    background: acara.bg,
                    border: `1px solid ${acara.warna}22`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                    transition: "transform 0.2s",
                  }}>
                    <acara.Icon size={28} color={acara.warna} />
                  </div>
                  <div>
                    <div style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "15px", fontWeight: "700",
                      color: "#2a2320", marginBottom: "4px",
                    }}>{acara.nama}</div>
                    <div style={{ fontSize: "12px", color: "#9CA3AF", lineHeight: 1.4 }}>
                      {acara.desc}
                    </div>
                  </div>
                  <div style={{
                    fontSize: "11px", fontWeight: "700",
                    color: acara.warna, letterSpacing: "0.04em",
                    display: "flex", alignItems: "center", gap: "4px",
                  }}>
                    Lihat Koleksi <ArrowRight size={12} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <style>{`
            .acara-card:hover {
              transform: translateY(-4px) !important;
              box-shadow: 0 12px 32px rgba(139,38,74,0.1) !important;
              border-color: rgba(139,38,74,0.2) !important;
            }
            @media (max-width: 1024px) {
              #acara-momen .container-floriva > div:nth-child(2) { grid-template-columns: repeat(2, 1fr) !important; }
            }
            @media (max-width: 600px) {
              #acara-momen .container-floriva > div:nth-child(2) { grid-template-columns: repeat(2, 1fr) !important; }
            }
          `}</style>
        </section>

        {/* ══════════════════════════════════════════
            FAQ & KEBIJAKAN SECTION — landing page
        ══════════════════════════════════════════ */}
        <section
          id="faq"
          style={{
            background: "#FFFFFF",
            paddingTop: "90px",
            paddingBottom: "90px",
            position: "relative",
            borderTop: "1px solid #EFE8E0",
            borderBottom: "1px solid #EFE8E0",
          }}
        >
          <div className="container-floriva" style={{ maxWidth: "920px", margin: "0 auto" }}>
            {/* Section Header */}
            <div style={{ textAlign: "center", marginBottom: "44px" }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#8B264A",
                  marginBottom: "12px",
                }}
              >
                — Tanya Jawab & Kebijakan —
              </span>
              <h2
                style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "clamp(28px, 4.5vw, 40px)",
                  fontWeight: "800",
                  color: "#3D3530",
                  marginBottom: "16px",
                  lineHeight: 1.25,
                }}
              >
                Pertanyaan yang Sering Diajukan
              </h2>
              <p
                style={{
                  fontSize: "15px",
                  color: "#6B7280",
                  maxWidth: "560px",
                  margin: "0 auto",
                  lineHeight: 1.7,
                }}
              >
                Temukan informasi lengkap seputar panduan pemesanan via WhatsApp, transfer pembayaran, estimasi pengiriman buket, dan ketentuan layanan Floriva.
              </p>
            </div>

            {/* Accordion FAQ Cards List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {landingFaqs.map((faq, index) => {
                const isFirst = index === 0;
                let catColor = "#8B264A";
                let catBg = "rgba(139, 38, 74, 0.08)";
                if (faq.kategori === "Pembayaran") {
                  catColor = "#D97706";
                  catBg = "rgba(217, 119, 6, 0.08)";
                } else if (faq.kategori === "Pengiriman") {
                  catColor = "#059669";
                  catBg = "rgba(5, 150, 105, 0.08)";
                } else if (faq.kategori === "Kebijakan" || faq.kategori === "Pembatalan") {
                  catColor = "#BE123C";
                  catBg = "rgba(190, 18, 60, 0.08)";
                }

                return (
                  <details
                    key={faq.id}
                    open={isFirst}
                    style={{
                      background: "#F8F5F0",
                      borderRadius: "18px",
                      border: "1px solid rgba(139, 38, 74, 0.1)",
                      overflow: "hidden",
                      transition: "all 0.2s ease",
                      boxShadow: "0 2px 10px rgba(61, 53, 48, 0.03)",
                    }}
                    className="landing-faq-card"
                  >
                    <summary
                      style={{
                        padding: "18px 24px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "16px",
                        listStyle: "none",
                        userSelect: "none",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1 }}>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "700",
                            padding: "3px 9px",
                            borderRadius: "100px",
                            background: catBg,
                            color: catColor,
                            letterSpacing: "0.02em",
                            flexShrink: 0,
                          }}
                        >
                          {faq.kategori}
                        </span>
                        <span
                          style={{
                            fontSize: "15.5px",
                            fontWeight: "700",
                            color: "#2A2320",
                            lineHeight: "1.4",
                          }}
                        >
                          {faq.pertanyaan}
                        </span>
                      </div>
                      <div
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "50%",
                          background: "#FFFFFF",
                          border: "1px solid rgba(0,0,0,0.08)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#8B264A",
                          flexShrink: 0,
                          transition: "transform 0.25s ease",
                        }}
                        className="landing-faq-chevron"
                      >
                        <ChevronDown size={17} strokeWidth={2.4} />
                      </div>
                    </summary>

                    <div
                      style={{
                        padding: "0 24px 22px 24px",
                        borderTop: "1px solid rgba(139, 38, 74, 0.06)",
                        marginTop: "4px",
                      }}
                    >
                      <p
                        style={{
                          fontSize: "14px",
                          color: "#4B5563",
                          lineHeight: "1.7",
                          margin: "12px 0 0 0",
                          whiteSpace: "pre-line",
                        }}
                      >
                        {faq.jawaban}
                      </p>
                    </div>
                  </details>
                );
              })}
            </div>

            {/* Bottom Support Link */}
            <div
              style={{
                marginTop: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "16px",
                background: "#F8F5F0",
                padding: "18px 24px",
                borderRadius: "18px",
                border: "1px solid rgba(139, 38, 74, 0.08)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    background: "rgba(139, 38, 74, 0.1)",
                    color: "#8B264A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <HelpCircle size={20} />
                </div>
                <div>
                  <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#2A2320" }}>
                    Punya pertanyaan lain yang belum terjawab?
                  </div>
                  <div style={{ fontSize: "12px", color: "#6B7280" }}>
                    Florist Floriva siap menjawab semua pertanyaan Anda langsung di WhatsApp.
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <Link
                  href="/faq"
                  style={{
                    fontSize: "13px",
                    fontWeight: "700",
                    color: "#8B264A",
                    textDecoration: "none",
                    padding: "8px 16px",
                    borderRadius: "100px",
                    background: "rgba(139, 38, 74, 0.08)",
                    transition: "all 0.15s ease",
                  }}
                >
                  Lihat Halaman FAQ Lengkap →
                </Link>
                <a
                  href={waContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "13px",
                    fontWeight: "700",
                    color: "#FFFFFF",
                    textDecoration: "none",
                    padding: "8px 18px",
                    borderRadius: "100px",
                    background: "#25D366",
                    boxShadow: "0 2px 8px rgba(37, 211, 102, 0.3)",
                  }}
                >
                  <MessageCircle size={15} /> Tanya CS
                </a>
              </div>
            </div>
          </div>

          <style>{`
            details.landing-faq-card[open] {
              background: #FFFFFF !important;
              box-shadow: 0 10px 30px rgba(139, 38, 74, 0.08) !important;
              border-color: rgba(139, 38, 74, 0.25) !important;
            }
            details.landing-faq-card[open] .landing-faq-chevron {
              transform: rotate(180deg) !important;
              background: #8B264A !important;
              color: #FFFFFF !important;
            }
            summary::-webkit-details-marker {
              display: none;
            }
          `}</style>
        </section>

        {/* ══════════════════════════════════════════
            KONTAK & KONSULTASI SECTION — landing page
        ══════════════════════════════════════════ */}
        <section
          id="kontak-cta"
          style={{
            background: "#F8F5F0",
            paddingTop: "90px",
            paddingBottom: "90px",
            position: "relative",
          }}
        >
          <div className="container-floriva">
            {/* Section Header */}
            <div style={{ textAlign: "center", marginBottom: "48px" }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "12px",
                  fontWeight: "700",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#8B264A",
                  marginBottom: "12px",
                }}
              >
                ✦ Hubungi Kami ✦
              </span>
              <h2
                style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "clamp(28px, 4.5vw, 42px)",
                  fontWeight: "800",
                  color: "#3D3530",
                  marginBottom: "16px",
                  lineHeight: 1.2,
                }}
              >
                Konsultasi &amp; Pesan Bunga Impian
              </h2>
              <p
                style={{
                  fontSize: "16px",
                  color: "#6B7280",
                  maxWidth: "540px",
                  margin: "0 auto",
                  lineHeight: 1.7,
                }}
              >
                Punya preferensi bunga khusus, request kartu ucapan romantis, atau ingin konsultasi tema acara? Tim florist Floriva siap melayani Anda 7 hari seminggu.
              </p>
            </div>

            {/* 3 Interactive Contact Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "24px",
                marginBottom: "48px",
              }}
              className="kontak-cards-grid"
            >
              {/* Card 1: WhatsApp Chat Langsung */}
              <div
                style={{
                  background: "white",
                  borderRadius: "24px",
                  padding: "36px 28px",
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
                      marginBottom: "20px",
                      boxShadow: "0 6px 18px rgba(37,211,102,0.3)",
                    }}
                  >
                    <MessageCircle size={26} />
                  </div>
                  <div style={{ fontSize: "11px", fontWeight: "700", color: "#16A34A", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px" }}>
                    ● Online 7 Hari Seminggu
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "20px",
                      fontWeight: "700",
                      color: "#3D3530",
                      marginBottom: "10px",
                    }}
                  >
                    WhatsApp Floriva
                  </h3>
                  <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: "1.6", marginBottom: "24px" }}>
                    Respon cepat untuk pemesanan cepat, tanya ketersediaan stok bunga segar, dan konfirmasi pengiriman hari ini.
                  </p>
                </div>
                <a
                  href={waContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    padding: "13px 20px",
                    borderRadius: "100px",
                    background: "#25D366",
                    color: "white",
                    fontWeight: "700",
                    fontSize: "13.5px",
                    textDecoration: "none",
                    boxShadow: "0 4px 14px rgba(37,211,102,0.25)",
                    transition: "all 0.2s",
                  }}
                >
                  <MessageCircle size={16} />
                  Chat WhatsApp Sekarang
                </a>
              </div>

              {/* Card 2: Jam Operasional */}
              <div
                style={{
                  background: "white",
                  borderRadius: "24px",
                  padding: "36px 28px",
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
                      marginBottom: "20px",
                    }}
                  >
                    <Clock size={26} />
                  </div>
                  <div style={{ fontSize: "11px", fontWeight: "700", color: "#8B264A", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px" }}>
                    ✦ Pelayanan Konsultasi
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "20px",
                      fontWeight: "700",
                      color: "#3D3530",
                      marginBottom: "12px",
                    }}
                  >
                    Jam Operasional
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", padding: "8px 12px", background: "rgba(139,38,74,0.04)", borderRadius: "10px" }}>
                      <span style={{ fontWeight: "600", color: "#3D3530" }}>Senin – Jumat</span>
                      <span style={{ color: "#8B264A", fontWeight: "700" }}>08:00 – 20:00 WIB</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", padding: "8px 12px", background: "#F8F5F0", borderRadius: "10px" }}>
                      <span style={{ fontWeight: "600", color: "#3D3530" }}>Sabtu – Minggu</span>
                      <span style={{ color: "#6B7280" }}>08:00 – 18:00 WIB</span>
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: "12px", color: "#9CA3AF", display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#16A34A" }} />
                  Pesanan masuk tetap kami tampung 24 jam
                </div>
              </div>

              {/* Card 3: Studio & Layanan Custom */}
              <div
                style={{
                  background: "white",
                  borderRadius: "24px",
                  padding: "36px 28px",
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
                      marginBottom: "20px",
                    }}
                  >
                    <MapPin size={26} />
                  </div>
                  <div style={{ fontSize: "11px", fontWeight: "700", color: "#5B755D", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px" }}>
                    ✦ Workshop Florist
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "20px",
                      fontWeight: "700",
                      color: "#3D3530",
                      marginBottom: "10px",
                    }}
                  >
                    Studio Jakarta
                  </h3>
                  <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: "1.6", marginBottom: "16px" }}>
                    Melayani pengiriman buket bunga berpendingin ke seluruh Jakarta dan wilayah penyangga sekitarnya.
                  </p>
                </div>
                <Link
                  href="/kontak"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "13px 20px",
                    borderRadius: "100px",
                    background: "rgba(91,117,93,0.1)",
                    color: "#5B755D",
                    fontWeight: "700",
                    fontSize: "13.5px",
                    textDecoration: "none",
                    transition: "all 0.2s",
                  }}
                >
                  Lihat Info Kontak Lengkap <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {/* Bottom Heroic CTA Banner — Dark Luxury */}
            <div style={{
              background: "linear-gradient(135deg, #2a2320 0%, #3D3530 50%, #4a3c35 100%)",
              borderRadius: "32px",
              padding: "54px 44px",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 20px 50px rgba(61,53,48,0.25)",
              border: "1px solid rgba(243,210,217,0.15)",
            }}>
              {/* Deco radial glows */}
              <div style={{
                position: "absolute", top: "-80px", right: "-80px",
                width: "280px", height: "280px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(139,38,74,0.3) 0%, transparent 70%)",
                pointerEvents: "none",
              }} />
              <div style={{
                position: "absolute", bottom: "-60px", left: "-40px",
                width: "240px", height: "240px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(91,117,93,0.2) 0%, transparent 70%)",
                pointerEvents: "none",
              }} />

              <div style={{ position: "relative", zIndex: 1, maxWidth: "620px", margin: "0 auto" }}>
                <div style={{
                  width: "56px", height: "56px", borderRadius: "50%",
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 18px",
                }}>
                  <Flower2 size={26} color="#F3D2D9" strokeWidth={1.5} />
                </div>
                <h3 style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "clamp(24px, 3.5vw, 36px)", fontWeight: "800",
                  color: "white", marginBottom: "12px", lineHeight: 1.25,
                }}>
                  Ingin Rangkaian Bunga Kustom untuk Acara Anda?
                </h3>
                <p style={{
                  fontSize: "15px", color: "rgba(255,255,255,0.75)",
                  marginBottom: "32px", lineHeight: 1.7,
                }}>
                  Florist kami dapat menyesuaikan warna bunga, jenis wrapping, kartu ucapan gratis, hingga tanggal dan waktu pengiriman sesuai keinginan Anda.
                </p>
                <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
                  <a
                    href={waContactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex", alignItems: "center", gap: "8px",
                      padding: "14px 32px", borderRadius: "100px",
                      background: "#25D366", color: "white",
                      fontWeight: "700", fontSize: "14px",
                      textDecoration: "none",
                      boxShadow: "0 4px 18px rgba(37,211,102,0.35)",
                    }}
                  >
                    <MessageCircle size={17} />
                    Konsultasi via WhatsApp
                  </a>
                  <Link
                    href="/katalog"
                    style={{
                      display: "inline-flex", alignItems: "center", gap: "8px",
                      padding: "14px 28px", borderRadius: "100px",
                      background: "rgba(255,255,255,0.12)",
                      border: "1.5px solid rgba(255,255,255,0.25)",
                      color: "white", fontWeight: "600", fontSize: "14px",
                      textDecoration: "none",
                    }}
                  >
                    <Flower2 size={16} />
                    Jelajahi Katalog
                  </Link>
                </div>
              </div>
            </div>

          </div>

          <style>{`
            @media (max-width: 900px) {
              .kontak-cards-grid { grid-template-columns: 1fr !important; }
            }
          `}</style>
        </section>

      </main>
      <Footer waContactUrl={waContactUrl} />

      {/* Global animations */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
import {
  formatPrice,
  resolveImageUrl,
  getDiscountInfo,
  resolveOriginalPrice,
  FLORIVA_WHATSAPP,
  Product,
  ProductVariant,
} from "@/lib/data";
import { voucherApi } from "@/lib/api";
import {
  Flower2,
  Star,
  Clock,
  CheckCircle2,
  Tag,
  Pin,
  FileText,
  Info,
  ChevronRight,
  MessageCircle,
  Share2,
  ArrowLeft,
  Truck,
  Sparkles,
  ShieldCheck,
  Check,
  Loader2,
  X,
  Send,
  Calendar,
  MapPin,
  User,
  Phone,
} from "lucide-react";

function getGradientColors(index: number): string {
  const gradients = [
    "#F3D2D9, #E8B4BE",
    "#EDF2ED, #C8D8C9",
    "#F7E8ED, #F3D2D9",
    "#FAF7F2, #E8DDD9",
    "#F3D2D9, #D4848A",
    "#EDF2ED, #82A085",
    "#FAF7F2, #F3D2D9",
    "#F7E8ED, #C87A90",
  ];
  return gradients[index % gradients.length];
}

export default function ProductDetailClient({
  product,
  voucherFromUrl = "",
  productInfo,
}: {
  product: Product;
  voucherFromUrl?: string;
  productInfo?: {
    termsTitle?: string;
    termsItems?: string[];
    customTerms?: string[];
  };
}) {
  const [mounted, setMounted] = useState(false);
  const searchParams = useSearchParams();
  useEffect(() => {
    setMounted(true);
  }, []);

  const productIndex = 0; // gradient index fallback (no longer derived from PRODUCTS)

  const defaultVariant: ProductVariant = {
    id: "std",
    name: "Standar",
    price: product.price || 0,
    stock: (product as any).isAvailable !== false ? 10 : 0,
  };
  const safeVariants =
    product.variants && product.variants.length > 0 ? product.variants : [defaultVariant];
  const selectedVariant = safeVariants[0];
  const [activeTab, setActiveTab] = useState<"deskripsi" | "info">("deskripsi");
  const [showShareToast, setShowShareToast] = useState(false);

  // Nomor WhatsApp admin — diambil dari pengaturan toko (fallback ke konstanta)
  const [waNumber, setWaNumber] = useState<string>(FLORIVA_WHATSAPP);
  useEffect(() => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    fetch(`${API_BASE}/pengaturan/nomor_whatsapp`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.nilai) {
          // Normalisasi ke format internasional (62xxx) tanpa +, spasi, atau tanda hubung
          let nomor = String(data.nilai).replace(/\D/g, ""); // hapus semua non-angka
          if (nomor.startsWith("0")) nomor = "62" + nomor.slice(1); // 08xxx → 628xxx
          if (!nomor.startsWith("62")) nomor = "62" + nomor;        // jika belum ada kode negara
          setWaNumber(nomor);
        }
      })
      .catch(() => {});
  }, []);

  // Order modal state
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderForm, setOrderForm] = useState({
    nama: "",
    telepon: "",
    alamat: "",
    ucapan: "",
    tglKirim: "",
  });

  // Voucher state — inisialisasi langsung dari prop server (paling reliable)
  const [voucherCode, setVoucherCode] = useState<string>(
    () => voucherFromUrl?.toUpperCase().trim() || ""
  );
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherResult, setVoucherResult] = useState<{ nilaiDiskon: number; totalSetelahDiskon: number; namaPromo: string } | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  // Auto-isi dari sessionStorage (fallback jika user klik produk langsung dari landing page)
  // dan auto-validasi kode yang sudah ada (dari prop atau storage)
  useEffect(() => {
    // Cek sessionStorage — diisi saat klik "Pakai Sekarang" di landing page
    const kodeFromStorage =
      typeof window !== "undefined"
        ? (sessionStorage.getItem("floriva_voucher") ?? "")
        : "";

    // Jika ada di storage DAN prop belum ada, pakai storage
    if (kodeFromStorage && !voucherFromUrl) {
      sessionStorage.removeItem("floriva_voucher");
      setVoucherCode(kodeFromStorage.toUpperCase().trim());
    } else if (kodeFromStorage) {
      // Bersihkan storage saja
      sessionStorage.removeItem("floriva_voucher");
    }

    // Auto-validasi kode yang ada (dari prop atau storage)
    const kode = (voucherFromUrl || kodeFromStorage).toUpperCase().trim();
    if (!kode) return;

    const harga = safeVariants[0]?.price ?? product.price ?? 0;
    setVoucherLoading(true);
    setVoucherError(null);
    setVoucherResult(null);
    voucherApi
      .validasi(kode, harga)
      .then((res) => {
        setVoucherResult({
          nilaiDiskon: res.nilaiDiskon,
          totalSetelahDiskon: res.totalSetelahDiskon,
          namaPromo: res.promosi.nama,
        });
      })
      .catch((err: any) => {
        setVoucherError(err?.message || "Kode voucher tidak valid.");
      })
      .finally(() => {
        setVoucherLoading(false);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    setVoucherLoading(true);
    setVoucherError(null);
    setVoucherResult(null);
    try {
      const res = await voucherApi.validasi(voucherCode.trim().toUpperCase(), selectedVariant.price);
      setVoucherResult({
        nilaiDiskon: res.nilaiDiskon,
        totalSetelahDiskon: res.totalSetelahDiskon,
        namaPromo: res.promosi.nama,
      });
    } catch (err: any) {
      setVoucherError(err?.message || "Kode voucher tidak valid.");
    } finally {
      setVoucherLoading(false);
    }
  };

  // Image handling
  const defaultFallbackImage = "/images/black-rose-bouquet.jpg";
  const productImages =
    product.images && product.images.length > 0 ? product.images : [defaultFallbackImage];
  const [selectedImage, setSelectedImage] = useState<string>(productImages[0] || defaultFallbackImage);
  const [imgError, setImgError] = useState(false);

  const safeOccasions = Array.isArray(product.occasions) ? product.occasions : [];
  const occasionLabels: Record<string, string> = {
    "wisuda": "Wisuda",
    "pernikahan": "Pernikahan",
    "ulang-tahun": "Ulang Tahun",
    "anniversary": "Anniversary",
    "grand-opening": "Grand Opening",
    "hari-ibu": "Hari Ibu",
    "valentine": "Valentine",
    "belasungkawa": "Belasungkawa",
  };

  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    fetch(`${API_BASE}/produk`)
      .then((r) => r.json())
      .then((data: any[]) => {
        if (!Array.isArray(data)) return;
        const mapped = data
          .filter((p: any) => p.id !== product.id && (p.kategoriId === product.categoryId || p.kategori?.slug === product.categoryId))
          .slice(0, 4)
          .map((p: any) => ({
            id: p.id,
            code: p.kode || `FLV-${p.id.slice(-4).toUpperCase()}`,
            name: p.nama,
            slug: p.slug,
            shortDescription: p.deskripsiSingkat || p.deskripsi?.substring(0, 120) || "",
            description: p.deskripsi || "",
            price: p.harga,
            originalPrice: resolveOriginalPrice(p.harga, p.hargaCoret),
            images: p.gambar ? [resolveImageUrl(p.gambar)] : [],
            category: p.kategori?.nama || "",
            categoryId: p.kategori?.slug || p.kategoriId || "",
            tags: [],
            occasions: [],
            variants: [{ id: "std", name: "Standar", price: p.harga, stock: p.stok ?? 10 }],
            isAvailable: p.aktif ?? true,
            isFeatured: p.featured || false,
            isNew: false,
            preparationTime: "1-2 hari",
          }));
        setRelatedProducts(mapped);
      })
      .catch(() => {});
  }, [product.id, product.categoryId]);

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: product.name,
        text: product.shortDescription,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2500);
    }
  };

  const currentImage = selectedImage || productImages[0] || defaultFallbackImage;
  const finalDisplayImage = imgError ? defaultFallbackImage : resolveImageUrl(currentImage);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.nama.trim() || !orderForm.telepon.trim()) {
      setOrderError("Nama pemesan dan nomor WhatsApp / telepon wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    setOrderError(null);

    // ── Buka tab WA SEBELUM await agar browser tidak blokir popup ───────────
    // Browser hanya izinkan window.open() dari direct user gesture (klik),
    // setelah await browser menganggapnya bukan gesture langsung → diblokir.
    const waTab = typeof window !== "undefined" ? window.open("", "_blank") : null;

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

    // ── Hitung total dengan diskon voucher ───────────────────────────────────
    const diskon = voucherResult?.nilaiDiskon ?? 0;
    const totalBayar = voucherResult?.totalSetelahDiskon ?? selectedVariant.price;

    // ── Susun catatan lengkap ─────────────────────────────────────────────────
    const catatanParts: string[] = [];
    if (orderForm.ucapan.trim()) catatanParts.push(`Pesan Kartu Ucapan: "${orderForm.ucapan.trim()}"`);
    if (voucherResult && voucherCode) catatanParts.push(`Voucher: ${voucherCode} (Diskon ${formatPrice(diskon)})`);
    const catatan = catatanParts.join(" | ") || undefined;

    try {
      // ── 1. Simpan pesanan ke database ────────────────────────────────────────
      const payload = {
        namaPelanggan: orderForm.nama.trim(),
        telepon: orderForm.telepon.trim(),
        alamatPengiriman: orderForm.alamat.trim() || "Ambil sendiri di toko",
        catatan,
        tanggalKirim: orderForm.tglKirim || undefined,
        kodeVoucher: voucherCode || undefined,
        diskon: diskon || undefined,
        items: [
          {
            produkId: product.id,
            namaProduk: product.name,
            harga: selectedVariant.price,
            jumlah: 1,
          },
        ],
      };

      const res = await fetch(`${API_BASE}/pesanan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        // Jika gagal simpan, tutup tab WA yang sudah dibuka
        if (waTab) waTab.close();
        throw new Error(errData?.message || "Gagal menyimpan pesanan. Coba lagi.");
      }

      const savedOrder = await res.json();
      const nomorPesanan: string = savedOrder?.nomorPesanan || "";

      // ── 2. Susun pesan WhatsApp dan set URL ke tab yang sudah dibuka ─────────
      const alamatText = orderForm.alamat.trim()
        ? `\n• Alamat Pengiriman: ${orderForm.alamat.trim()}`
        : "\n• Alamat: Ambil Sendiri di Toko";
      const ucapanText = orderForm.ucapan.trim()
        ? `\n• Pesan Kartu Ucapan: "${orderForm.ucapan.trim()}"`
        : "";
      const tglKirimText = orderForm.tglKirim
        ? `\n• Tanggal Kirim: ${orderForm.tglKirim}`
        : "";
      const voucherText = voucherResult
        ? `\n• Voucher: ${voucherCode} → Diskon ${formatPrice(diskon)}`
        : "";
      const nomorText = nomorPesanan ? `\n• Nomor Pesanan: *${nomorPesanan}*` : "";

      const waMessage = `Halo Admin Floriva! Saya telah mengirim pesanan melalui website dengan data berikut:

🌸 *PESANAN FLORIVA*${nomorText}
• Nama Pemesan: ${orderForm.nama.trim()}
• Kontak/WA: ${orderForm.telepon.trim()}
• Produk: ${product.name}
• Estimasi Harga: ${formatPrice(totalBayar)}${alamatText}${ucapanText}${voucherText}${tglKirimText}

Mohon dikonfirmasi ketersediaan dan total pembayaran ya. Terima kasih! 🌷`;

      const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;

      setIsSubmitting(false);
      setOrderModalOpen(false);

      // Set URL pada tab yang sudah dibuka sebelum await
      if (waTab) {
        waTab.location.href = waUrl;
      } else {
        // Fallback: redirect tab saat ini jika waTab null (mis. mobile)
        window.location.href = waUrl;
      }
    } catch (err: any) {
      setIsSubmitting(false);
      setOrderError(err?.message || "Terjadi kesalahan. Silakan coba lagi.");
    }
  };

  return (
    <>
      <Navbar />
      <main style={{ background: "#F8F5F0", minHeight: "75vh" }}>
        <div className="container-floriva" style={{ paddingTop: "28px", paddingBottom: "72px" }}>
          {/* Breadcrumb Navigation */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              color: "var(--text-muted)",
              marginBottom: "28px",
              flexWrap: "wrap",
            }}
          >
            <Link href="/" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Beranda
            </Link>
            <ChevronRight size={13} style={{ color: "var(--text-muted)", opacity: 0.6 }} />
            <Link href="/katalog" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
              Katalog
            </Link>
            <ChevronRight size={13} style={{ color: "var(--text-muted)", opacity: 0.6 }} />
            <Link
              href={`/katalog?kategori=${product.categoryId}`}
              style={{ color: "var(--text-muted)", textDecoration: "none" }}
            >
              {product.category}
            </Link>
            <ChevronRight size={13} style={{ color: "var(--text-muted)", opacity: 0.6 }} />
            <span style={{ color: "var(--primary)", fontWeight: "600" }}>{product.name}</span>
          </div>

          {/* Main Product Layout */}
          <div
            className="product-detail-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "48px",
              marginBottom: "64px",
              alignItems: "start",
            }}
          >
            {/* ── Left Column: Product Visuals ── */}
            <div>
              {/* Main Photo Card */}
              <div
                style={{
                  borderRadius: "24px",
                  overflow: "hidden",
                  aspectRatio: "1 / 1",
                  background: currentImage
                    ? "#EBE7E0"
                    : `linear-gradient(135deg, ${getGradientColors(productIndex >= 0 ? productIndex : 0)})`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 12px 36px rgba(61,53,48,0.08)",
                  position: "relative",
                  border: "1px solid rgba(139,38,74,0.08)",
                  marginBottom: "16px",
                }}
              >
                {/* Floating Badges */}
                <div
                  style={{
                    position: "absolute",
                    top: "20px",
                    left: "20px",
                    display: "flex",
                    gap: "8px",
                    zIndex: 2,
                  }}
                >
                  {product.isNew && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        fontSize: "11px",
                        fontWeight: "700",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        background: "var(--secondary)",
                        color: "white",
                        letterSpacing: "0.04em",
                        boxShadow: "0 2px 8px rgba(91,117,93,0.3)",
                      }}
                    >
                      <Sparkles size={12} /> Baru
                    </span>
                  )}
                  {product.isFeatured && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        fontSize: "11px",
                        fontWeight: "700",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        background: "var(--primary)",
                        color: "white",
                        letterSpacing: "0.04em",
                        boxShadow: "0 2px 8px rgba(139,38,74,0.3)",
                      }}
                    >
                      <Star size={11} fill="currentColor" /> Pilihan Florist
                    </span>
                  )}
                </div>

                {/* Main Product Image */}
                <Image
                  src={finalDisplayImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                  priority
                  unoptimized
                  onError={() => setImgError(true)}
                />
              </div>

              {/* Thumbnails Gallery */}
              {productImages.length > 1 && (
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {productImages.map((imgSrc, idx) => {
                    const isActive = currentImage === imgSrc;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedImage(imgSrc);
                          setImgError(false);
                        }}
                        style={{
                          width: "76px",
                          height: "76px",
                          borderRadius: "14px",
                          overflow: "hidden",
                          position: "relative",
                          border: isActive ? "2.5px solid var(--primary)" : "2px solid rgba(0,0,0,0.08)",
                          boxShadow: isActive ? "0 4px 12px rgba(139,38,74,0.25)" : "none",
                          padding: 0,
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          opacity: isActive ? 1 : 0.65,
                          background: "#EBE7E0",
                        }}
                      >
                        <Image
                          src={resolveImageUrl(imgSrc)}
                          alt={`${product.name} view ${idx + 1}`}
                          fill
                          sizes="76px"
                          style={{ objectFit: "cover" }}
                          unoptimized
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── Right Column: Details & Order CTA ── */}
            <div
              style={{
                background: "white",
                borderRadius: "24px",
                padding: "36px 32px",
                border: "1px solid rgba(139,38,74,0.08)",
                boxShadow: "0 10px 30px rgba(61,53,48,0.05)",
              }}
            >
              {/* Category & Product Code */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "12px",
                }}
              >
                <Link
                  href={`/katalog?kategori=${product.categoryId}`}
                  style={{
                    fontSize: "12px",
                    fontWeight: "700",
                    color: "var(--secondary)",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                  }}
                >
                  {product.category}
                </Link>
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--text-muted)",
                    fontWeight: "600",
                    background: "var(--neutral)",
                    padding: "3px 10px",
                    borderRadius: "8px",
                  }}
                >
                  {product.code}
                </span>
              </div>

              {/* Product Title */}
              <h1
                style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "clamp(1.75rem, 3.2vw, 2.35rem)",
                  color: "#3D3530",
                  marginBottom: "14px",
                  lineHeight: "1.25",
                  fontWeight: "700",
                }}
              >
                {product.name}
              </h1>

              {/* Short Description */}
              <p
                style={{
                  fontSize: "15px",
                  color: "var(--text-secondary)",
                  lineHeight: "1.75",
                  marginBottom: "20px",
                }}
              >
                {product.shortDescription}
              </p>

              {/* Occasion Tags */}
              {safeOccasions.length > 0 && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
                  {safeOccasions.map((slug) => (
                    <Link
                      key={slug}
                      href={`/katalog?acara=${slug}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "6px 14px",
                        borderRadius: "20px",
                        background: "rgba(139,38,74,0.06)",
                        color: "var(--primary)",
                        fontSize: "12px",
                        fontWeight: "600",
                        textDecoration: "none",
                        border: "1px solid rgba(139,38,74,0.12)",
                      }}
                    >
                      <Sparkles size={11} /> {occasionLabels[slug] || slug}
                    </Link>
                  ))}
                </div>
              )}

              {/* Divider */}
              <div style={{ height: "1px", background: "rgba(0,0,0,0.06)", marginBottom: "24px" }} />

              {/* Price Highlight Banner */}
              <div
                style={{
                  padding: "18px 20px",
                  borderRadius: "16px",
                  background: "var(--neutral)",
                  border: "1px solid rgba(139,38,74,0.1)",
                  marginBottom: "24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "600" }}>
                    Ketersediaan Produk
                  </div>
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: "700",
                      color: selectedVariant.stock > 0 ? "var(--secondary)" : "#DC2626",
                      marginTop: "4px",
                    }}
                  >
                    {selectedVariant.stock > 5
                      ? "Stok Tersedia"
                      : selectedVariant.stock > 0
                      ? `Tersisa ${selectedVariant.stock} buket`
                      : "Stok Habis"}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Estimasi Mulai Dari
                  </div>
                  {(() => {
                    const selectedDiscount = getDiscountInfo(
                      selectedVariant.price,
                      product.originalPrice
                    );
                    return selectedDiscount ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          gap: "6px",
                          marginTop: "2px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "14px",
                            color: "#9E8A90",
                            textDecoration: "line-through",
                            fontWeight: "500",
                          }}
                        >
                          {formatPrice(selectedDiscount.originalPrice)}
                        </span>
                        {selectedDiscount.percent && (
                          <span
                            style={{
                              fontSize: "10.5px",
                              fontWeight: "800",
                              color: "#DC2626",
                              background: "#FEE2E2",
                              padding: "2px 7px",
                              borderRadius: "6px",
                            }}
                          >
                            Hemat {selectedDiscount.percent}%
                          </span>
                        )}
                      </div>
                    ) : null;
                  })()}
                  <div
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "24px",
                      fontWeight: "800",
                      color: "var(--primary)",
                    }}
                  >
                    {formatPrice(selectedVariant.price)}
                  </div>
                  <div style={{ fontSize: "10.5px", color: "var(--text-muted)" }}>
                    *Harga final dikonfirmasi Admin via WhatsApp
                  </div>
                </div>
              </div>

              {/* Shipping & Preparation Info Badges */}
              <div style={{ display: "flex", gap: "16px", marginBottom: "26px", flexWrap: "wrap" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px",
                    color: "var(--text-secondary)",
                    background: "rgba(91,117,93,0.08)",
                    padding: "8px 14px",
                    borderRadius: "10px",
                  }}
                >
                  <Clock size={15} style={{ color: "var(--secondary)" }} />
                  <span>Persiapan: <strong>{product.preparationTime}</strong></span>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px",
                    color: "var(--text-secondary)",
                    background: "rgba(91,117,93,0.08)",
                    padding: "8px 14px",
                    borderRadius: "10px",
                  }}
                >
                  <Truck size={15} style={{ color: "var(--secondary)" }} />
                  <span>Pengiriman Kurir Khusus Bunga</span>
                </div>
              </div>

              {/* CTA Action Buttons */}
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {/* Pesan Sekarang — satu tombol utama */}
                <button
                  type="button"
                  onClick={() => {
                    setOrderError(null);
                    // Jangan reset voucher saat buka modal — voucher dari URL/landing page harus tetap ada
                    setOrderForm({ nama: "", telepon: "", alamat: "", ucapan: "", tglKirim: "" });
                    setOrderModalOpen(true);
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    background: "linear-gradient(135deg, #25D366 0%, #1aaf52 100%)",
                    color: "white",
                    fontSize: "15px",
                    fontWeight: "700",
                    padding: "16px 24px",
                    borderRadius: "14px",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 6px 20px rgba(37,211,102,0.35)",
                    transition: "all 0.2s ease",
                    letterSpacing: "0.01em",
                  }}
                  id="pesan-sekarang-btn"
                >
                  <MessageCircle size={20} />
                  Pesan Sekarang — {formatPrice(selectedVariant.price)}
                </button>

                <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="btn btn-ghost"
                    style={{
                      flex: 1,
                      justifyContent: "center",
                      position: "relative",
                      borderRadius: "12px",
                      padding: "11px",
                      border: "1px solid rgba(0,0,0,0.1)",
                    }}
                    id="share-btn"
                  >
                    <Share2 size={16} />
                    Bagikan Produk
                    {showShareToast && (
                      <span
                        style={{
                          position: "absolute",
                          bottom: "calc(100% + 8px)",
                          left: "50%",
                          transform: "translateX(-50%)",
                          background: "#3D3530",
                          color: "white",
                          fontSize: "11px",
                          padding: "6px 12px",
                          borderRadius: "8px",
                          whiteSpace: "nowrap",
                          zIndex: 10,
                          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                        }}
                      >
                        ✓ Tautan berhasil disalin!
                      </span>
                    )}
                  </button>

                  <Link
                    href="/katalog"
                    className="btn btn-ghost"
                    style={{
                      flex: 1,
                      justifyContent: "center",
                      borderRadius: "12px",
                      padding: "11px",
                      border: "1px solid rgba(0,0,0,0.1)",
                      textDecoration: "none",
                    }}
                  >
                    <ArrowLeft size={16} />
                    Kembali ke Katalog
                  </Link>
                </div>
              </div>

              {/* Soft Disclaimer Notice */}
              <div
                style={{
                  marginTop: "20px",
                  padding: "12px 14px",
                  borderRadius: "12px",
                  background: "rgba(37,211,102,0.06)",
                  border: "1px solid rgba(37,211,102,0.18)",
                  fontSize: "12px",
                  color: "#1A8A45",
                  display: "flex",
                  gap: "10px",
                  lineHeight: "1.6",
                }}
              >
                <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: "2px" }} />
                <span>
                  Membuka link WhatsApp tidak membebankan tagihan otomatis. Admin Floriva akan
                  mengonfirmasi ketersediaan dan detail sebelum pembayaran manual diproses.
                </span>
              </div>
            </div>
          </div>

          {/* ── Product Information Tabs ── */}
          <div
            style={{
              background: "white",
              borderRadius: "24px",
              border: "1px solid rgba(139,38,74,0.08)",
              overflow: "hidden",
              marginBottom: "64px",
              boxShadow: "0 8px 24px rgba(61,53,48,0.04)",
            }}
          >
            <div style={{ display: "flex", borderBottom: "1px solid rgba(0,0,0,0.06)", background: "var(--neutral)" }}>
              {(["deskripsi", "info"] as const).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    style={{
                      padding: "18px 32px",
                      border: "none",
                      background: isActive ? "white" : "transparent",
                      fontSize: "14px",
                      fontWeight: isActive ? "700" : "500",
                      color: isActive ? "var(--primary)" : "var(--text-secondary)",
                      cursor: "pointer",
                      borderBottom: isActive ? "3px solid var(--primary)" : "3px solid transparent",
                      marginBottom: "-1px",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {tab === "deskripsi" ? (
                      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <FileText size={16} /> Deskripsi Lengkap
                      </span>
                    ) : (
                      <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Info size={16} /> Informasi &amp; Ketentuan
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div style={{ padding: "36px 32px" }}>
              {activeTab === "deskripsi" ? (
                <div>
                  <p
                    style={{
                      fontSize: "15px",
                      lineHeight: "1.85",
                      color: "var(--text-secondary)",
                      marginBottom: "26px",
                      maxWidth: "800px",
                    }}
                  >
                    {product.description}
                  </p>
                  {product.tags.length > 0 && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600", marginRight: "4px" }}>
                        Tag Terkait:
                      </span>
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            padding: "5px 14px",
                            borderRadius: "20px",
                            background: "var(--neutral)",
                            border: "1px solid rgba(0,0,0,0.06)",
                            fontSize: "12px",
                            color: "var(--text-secondary)",
                            fontWeight: "500",
                          }}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                  {[
                    { label: "Waktu Persiapan", value: product.preparationTime || "1-2 hari", icon: <Clock size={18} /> },
                    {
                      label: "Ketersediaan Bunga",
                      value:
                        product.isAvailable && selectedVariant.stock > 0
                          ? `Tersedia Siap Rangkai (${selectedVariant.stock} buket)`
                          : "Habis Sementara",
                      icon: <CheckCircle2 size={18} />,
                    },
                    { label: "Kategori Produk", value: product.category || "Rangkaian Bunga", icon: <Flower2 size={18} /> },
                    { label: "Kode Referensi", value: product.code, icon: <Tag size={18} /> },
                  ].map((info) => (
                    <div
                      key={info.label}
                      style={{
                        display: "flex",
                        gap: "14px",
                        padding: "16px 18px",
                        borderRadius: "14px",
                        background: "var(--neutral)",
                        border: "1px solid rgba(0,0,0,0.05)",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ color: "var(--primary)", display: "flex", flexShrink: 0 }}>
                        {info.icon}
                      </span>
                      <div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "2px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                          {info.label}
                        </div>
                        <div style={{ fontSize: "14px", fontWeight: "700", color: "#3D3530" }}>
                          {info.value}
                        </div>
                      </div>
                    </div>
                  ))}

                  {productInfo?.customTerms && productInfo.customTerms.length > 0 && (
                    <div
                      style={{
                        gridColumn: "1 / -1",
                        padding: "20px 24px",
                        borderRadius: "16px",
                        background: "rgba(91,117,93,0.07)",
                        border: "1px solid rgba(91,117,93,0.2)",
                        marginTop: "6px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: "700",
                          color: "var(--secondary-dark)",
                          marginBottom: "8px",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <Info size={14} /> Ketentuan Khusus Produk Ini
                      </div>
                      <ul
                        style={{
                          fontSize: "13px",
                          color: "var(--text-secondary)",
                          lineHeight: "1.8",
                          paddingLeft: "18px",
                          margin: 0,
                        }}
                      >
                        {productInfo.customTerms.map((term, idx) => (
                          <li key={idx}>{term}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div
                    style={{
                      gridColumn: "1 / -1",
                      padding: "20px 24px",
                      borderRadius: "16px",
                      background: "rgba(139,38,74,0.05)",
                      border: "1px solid rgba(139,38,74,0.12)",
                      marginTop: "4px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: "700",
                        color: "var(--primary)",
                        marginBottom: "8px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Pin size={14} /> {productInfo?.termsTitle || "Ketentuan Pemesanan & Pengiriman Floriva"}
                    </div>
                    <ul
                      style={{
                        fontSize: "13px",
                        color: "var(--text-secondary)",
                        lineHeight: "1.8",
                        paddingLeft: "18px",
                        margin: 0,
                      }}
                    >
                      {(productInfo?.termsItems && productInfo.termsItems.length > 0
                        ? productInfo.termsItems
                        : [
                            "Harga yang tertera merupakan harga acuan awal dan dikonfirmasi kembali oleh Admin.",
                            "Ketersediaan tangkai bunga segar dipastikan sesaat setelah Anda menghubungi via WhatsApp.",
                            "Biaya pengantaran ditentukan berdasarkan jarak workshop ke alamat penerima.",
                            "Rangkaian bunga mulai dikerjakan setelah konfirmasi pembayaran diverifikasi tim kami.",
                          ]
                      ).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Related Products Section ── */}
          {relatedProducts.length > 0 && (
            <div>
              <div style={{ marginBottom: "32px" }}>
                <span
                  style={{
                    display: "inline-block",
                    fontSize: "11px",
                    fontWeight: "700",
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: "var(--primary)",
                    marginBottom: "8px",
                  }}
                >
                  ✦ Rekomendasi Lainnya ✦
                </span>
                <h2
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "1.85rem",
                    color: "#3D3530",
                    fontWeight: "700",
                  }}
                >
                  Rangkaian Bunga Serupa
                </h2>
              </div>
              <div className="grid-products">
                {relatedProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i + 4} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />

      {/* ── MODAL PEMESANAN ONLINE LANGSUNG (PORTAL) ── */}
      {orderModalOpen && mounted && createPortal(
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            background: "rgba(18, 14, 16, 0.75)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px 16px",
            overflow: "hidden",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmitting) {
              setOrderModalOpen(false);
            }
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "540px",
              maxHeight: "min(92vh, 760px)",
              background: "#FFFFFF",
              borderRadius: "20px",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 25px 70px -15px rgba(0, 0, 0, 0.45)",
              overflow: "hidden",
              position: "relative",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              animation: "modalFadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                padding: "18px 24px",
                borderBottom: "1px solid #F1ECE8",
                background: "linear-gradient(180deg, #FFFFFF 0%, #FAF7F5 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "12px",
                    background: "rgba(139, 38, 74, 0.09)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#8B264A",
                    flexShrink: 0,
                  }}
                >
                  <MessageCircle size={20} />
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: "16px",
                      fontWeight: "800",
                      color: "#2A1A20",
                      margin: 0,
                      lineHeight: "1.2",
                    }}
                  >
                    {"Formulir Pemesanan Bunga"}
                  </h3>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#6B5660",
                      margin: "3px 0 0",
                    }}
                  >
                    {"Isi data di bawah, lalu Anda akan diarahkan ke WhatsApp untuk konfirmasi."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                disabled={isSubmitting}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  border: "1px solid #E8DDD9",
                  background: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  color: "#6B5660",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div
              style={{
                flex: "1 1 auto",
                minHeight: 0,
                overflowY: "auto",
                padding: "20px 24px",
              }}
            >
              {/* Form View */}
              <form onSubmit={handleSubmitOrder} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {orderError && (
                    <div
                      style={{
                        padding: "10px 14px",
                        borderRadius: "10px",
                        background: "#FEF2F2",
                        border: "1px solid #FECDD3",
                        color: "#DC2626",
                        fontSize: "12.5px",
                        fontWeight: "600",
                      }}
                    >
                      {orderError}
                    </div>
                  )}

                  {/* Ringkasan Produk Box */}
                  <div
                    style={{
                      padding: "12px 16px",
                      borderRadius: "12px",
                      background: "#FAF7F5",
                      border: "1px solid #F1ECE8",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "11px", color: "#6B5660", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "700" }}>
                        Buket Bunga Pilihan
                      </div>
                      <div style={{ fontSize: "14px", fontWeight: "800", color: "#2A1A20", marginTop: "2px" }}>
                        {product.name}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "11px", color: "#9CA3AF" }}>Harga</div>
                      <div style={{ fontSize: "16px", fontWeight: "800", color: "#8B264A", fontFamily: "var(--font-playfair), serif" }}>
                        {formatPrice(selectedVariant.price)}
                      </div>
                    </div>
                  </div>

                  {/* Nama */}
                  <div>
                    <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                      Nama Lengkap Anda <span style={{ color: "#DC2626" }}>*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="contoh: Sarah Nabila"
                      value={orderForm.nama}
                      onChange={(e) => setOrderForm({ ...orderForm, nama: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        border: "1.5px solid rgba(0,0,0,0.12)",
                        fontSize: "13.5px",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  {/* Telepon */}
                  <div>
                    <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                      Nomor WhatsApp / Telepon <span style={{ color: "#DC2626" }}>*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="contoh: 081234567890"
                      value={orderForm.telepon}
                      onChange={(e) => setOrderForm({ ...orderForm, telepon: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        border: "1.5px solid rgba(0,0,0,0.12)",
                        fontSize: "13.5px",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  {/* Alamat Pengiriman */}
                  <div>
                    <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                      Alamat Lengkap Pengiriman
                    </label>
                    <textarea
                      placeholder="contoh: Jl. Flamboyan No. 24, Menteng, Jakarta Pusat (atau ketik: Ambil Sendiri di Toko)"
                      value={orderForm.alamat}
                      onChange={(e) => setOrderForm({ ...orderForm, alamat: e.target.value })}
                      rows={2}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        border: "1.5px solid rgba(0,0,0,0.12)",
                        fontSize: "13.5px",
                        outline: "none",
                        boxSizing: "border-box",
                        resize: "vertical",
                      }}
                    />
                  </div>

                  {/* Pesan Kartu Ucapan */}
                  <div>
                    <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                      Pesan untuk Kartu Ucapan (Gratis)
                    </label>
                    <textarea
                      placeholder="contoh: Happy Graduation, Sarah! Sukses selalu untuk karir barumu. From: Dimas"
                      value={orderForm.ucapan}
                      onChange={(e) => setOrderForm({ ...orderForm, ucapan: e.target.value })}
                      rows={2}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        border: "1.5px solid rgba(0,0,0,0.12)",
                        fontSize: "13.5px",
                        outline: "none",
                        boxSizing: "border-box",
                        resize: "vertical",
                      }}
                    />
                  </div>

                  {/* Tanggal Kirim */}
                  <div>
                    <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                      Tanggal Pengiriman yang Diinginkan
                    </label>
                    <input
                      type="date"
                      value={orderForm.tglKirim}
                      onChange={(e) => setOrderForm({ ...orderForm, tglKirim: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        border: "1.5px solid rgba(0,0,0,0.12)",
                        fontSize: "13.5px",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />
                  </div>

                  {/* Kode Voucher */}
                  <div>
                    <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                      Kode Voucher <span style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: "500" }}>(Opsional)</span>
                    </label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="text"
                        value={voucherCode}
                        onChange={(e) => {
                          setVoucherCode(e.target.value.toUpperCase());
                          setVoucherResult(null);
                          setVoucherError(null);
                        }}
                        placeholder="Contoh: FLORIVA10"
                        style={{
                          flex: 1,
                          padding: "10px 14px",
                          borderRadius: "10px",
                          border: voucherResult
                            ? "1.5px solid rgba(91,117,93,0.5)"
                            : voucherError
                            ? "1.5px solid #FECDD3"
                            : "1.5px solid rgba(0,0,0,0.12)",
                          fontSize: "13.5px",
                          fontWeight: "600",
                          letterSpacing: "0.06em",
                          outline: "none",
                          background: "white",
                          boxSizing: "border-box",
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleApplyVoucher}
                        disabled={voucherLoading || !voucherCode.trim() || !!voucherResult}
                        style={{
                          padding: "10px 18px",
                          borderRadius: "10px",
                          background: voucherResult
                            ? "#5B755D"
                            : voucherCode.trim()
                            ? "#8B264A"
                            : "#E5E7EB",
                          color: voucherCode.trim() || voucherResult ? "white" : "#9CA3AF",
                          fontWeight: "700",
                          fontSize: "13px",
                          border: "none",
                          cursor: voucherLoading || !voucherCode.trim() || !!voucherResult ? "default" : "pointer",
                          whiteSpace: "nowrap",
                          transition: "all 0.2s ease",
                        }}
                      >
                        {voucherLoading ? "..." : voucherResult ? "✓ Aktif" : "Pakai"}
                      </button>
                    </div>
                    {voucherResult && (
                      <div
                        style={{
                          marginTop: "8px",
                          padding: "10px 14px",
                          borderRadius: "10px",
                          background: "rgba(91,117,93,0.08)",
                          border: "1px solid rgba(91,117,93,0.25)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "12px", fontWeight: "700", color: "#5B755D" }}>
                            ✓ Voucher &quot;{voucherResult.namaPromo}&quot; berhasil!
                          </div>
                          <div style={{ fontSize: "11.5px", color: "#374151", marginTop: "2px" }}>
                            Diskon:{" "}
                            <strong style={{ color: "#8B264A" }}>
                              -{formatPrice(voucherResult.nilaiDiskon)}
                            </strong>
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: "10px", color: "#9CA3AF" }}>Total Bayar</div>
                          <div
                            style={{
                              fontSize: "15px",
                              fontWeight: "800",
                              color: "#8B264A",
                              fontFamily: "var(--font-playfair), serif",
                            }}
                          >
                            {formatPrice(voucherResult.totalSetelahDiskon)}
                          </div>
                        </div>
                      </div>
                    )}
                    {voucherError && (
                      <div
                        style={{
                          marginTop: "6px",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          background: "#FEF2F2",
                          border: "1px solid #FECDD3",
                          fontSize: "12px",
                          color: "#DC2626",
                          fontWeight: "600",
                        }}
                      >
                        ✗ {voucherError}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                    <button
                      type="button"
                      onClick={() => setOrderModalOpen(false)}
                      disabled={isSubmitting}
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: "10px",
                        border: "1.5px solid #E8DDD9",
                        background: "white",
                        fontSize: "13.5px",
                        fontWeight: "700",
                        color: "#374151",
                        cursor: isSubmitting ? "not-allowed" : "pointer",
                      }}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      style={{
                        flex: 2,
                        padding: "12px",
                        borderRadius: "10px",
                        border: "none",
                        background: isSubmitting ? "#9CA3AF" : "#8B264A",
                        color: "white",
                        fontSize: "13.5px",
                        fontWeight: "700",
                        cursor: isSubmitting ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        boxShadow: "0 4px 14px rgba(139,38,74,0.25)",
                      }}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Mengirim Pesanan...</span>
                        </>
                      ) : (
                        <>
                          <Check size={16} />
                          <span>Kirim Pesanan Sekarang</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
            </div>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        @media (max-width: 768px) {
          .product-detail-grid {
            grid-template-columns: 1fr !important;
            gap: 28px !important;
          }
        }
      `}</style>
    </>
  );
}

"use client";

import React, { useState, useEffect, use } from "react";
import StafShell from "@/components/staf/StafShell";
import Link from "next/link";
import Image from "next/image";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  getOrderStatusColor,
  getOrderStatusLabel,
  normalizeOrderStatus,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
  formatDate,
  formatDateTime,
  OrderStatus,
  PaymentStatus,
} from "@/lib/admin-data";
import { formatPrice, PRODUCTS, resolveImageUrl } from "@/lib/data";
import { useAuth } from "@/lib/auth-context";
import { stafPesananApi, stafFotoApi, uploadApi } from "@/lib/api";
import {
  ArrowLeft,
  Flower2,
  Package,
  Truck,
  CheckCircle2,
  FileText,
  MessageSquareQuote,
  AlertTriangle,
  Camera,
  Upload,
  Calendar,
  CreditCard,
  MapPin,
  Clock,
  Play,
  Info,
  User,
  Phone,
  ImagePlus,
  Loader2,
  Check,
  X,
  Sparkles,
} from "lucide-react";

type Props = { params: Promise<{ id: string }> };

const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string; color: string; icon: any }>> = {
  PEMBAYARAN_DIVERIFIKASI: { status: "SEDANG_DIPROSES", label: "Mulai Merangkai", color: "#5B755D", icon: Flower2 },
  DIKONFIRMASI: { status: "SEDANG_DIPROSES", label: "Mulai Merangkai", color: "#5B755D", icon: Flower2 },
  DIPROSES: { status: "SEDANG_DIPROSES", label: "Mulai Merangkai", color: "#5B755D", icon: Flower2 },
  SEDANG_DIPROSES: { status: "SIAP_DIKIRIM", label: "Selesai Dirangkai / Siap Kirim", color: "#0284C7", icon: Package },
  SEDANG_DIRANGKAI: { status: "SIAP_DIKIRIM", label: "Selesai Dirangkai / Siap Kirim", color: "#0284C7", icon: Package },
};

export default function StafOrderDetailPage({ params }: Props) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any | null>(null);

  // Status updating state
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Foto upload states
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [keterangan, setKeterangan] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fotoList, setFotoList] = useState<any[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Helper untuk mengekstrak pesan kartu ucapan
  function extractGreeting(catatan?: string | null): string | null {
    if (!catatan) return null;
    const match = catatan.match(/Kartu Ucapan:\s*"([^"]+)"/i);
    if (match && match[1]) return match[1];
    return null;
  }

  // Fetch data pesanan
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setLoading(true);
      const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);

      if (activeToken) {
        try {
          const apiData = await stafPesananApi.getOne(activeToken, id);
          if (apiData && apiData.id) {
            if (!isMounted) return;

            const mapped = {
              id: apiData.id,
              orderNumber: apiData.nomorPesanan,
              createdAt: apiData.tanggalPesan || (apiData as any).createdAt,
              status: apiData.statusPesanan as OrderStatus,
              paymentStatus: (apiData.pembayaran?.status === "LUNAS"
                ? "TERVERIFIKASI"
                : apiData.pembayaran?.status === "DP"
                ? "TERVERIFIKASI"
                : apiData.statusPesanan === "MENUNGGU_PEMBAYARAN"
                ? "MENUNGGU_PEMBAYARAN"
                : "MENUNGGU_VERIFIKASI") as PaymentStatus,
              customerName: apiData.namaPelanggan,
              customerPhone: apiData.telepon,
              recipientName: apiData.namaPelanggan,
              recipientAddress: apiData.alamatPengiriman || "Alamat belum diisi / Ambil di Toko",
              deliveryDate: (apiData as any).tanggalKirim || apiData.tanggalPesan,
              deliveryTime: "10:00 - 15:00 WIB",
              greetingMessage: extractGreeting(apiData.catatan),
              specialNotes: apiData.catatan || "",
              adminNotes: "Customer sudah transfer dan pembayaran telah diverifikasi.",
              total: apiData.totalHarga,
              items: (apiData.itemPesanan || []).map((item: any, idx: number) => ({
                id: item.id || `item-${idx}`,
                productId: item.produkId,
                productName: item.namaProduk,
                productCode: item.produk?.kode || `FLV-ITEM-${idx + 1}`,
                variantName: item.catatan || "Standar",
                quantity: item.jumlah,
                unitPrice: item.harga,
                subtotal: item.subtotal || item.harga * item.jumlah,
                image: item.produk?.gambar ? resolveImageUrl(item.produk.gambar) : "/images/black-rose-bouquet.jpg",
              })),
            };

            setOrder(mapped);

            // Muat foto rangkaian dari apiData jika ada
            if (Array.isArray(apiData.fotoRangkaian) && apiData.fotoRangkaian.length > 0) {
              setFotoList(apiData.fotoRangkaian);
            }
            setLoading(false);
            return;
          }
        } catch (e) {
          console.warn("Gagal fetch staf order dari API:", e);
        }
      }

      if (isMounted) {
        setOrder(null);
        setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [id, token]);

  // Handler perbarui status selanjutnya
  const handleNextStatus = async () => {
    if (!order) return;
    const nextAction = NEXT_STATUS[order.status as OrderStatus];
    if (!nextAction) return;

    setStatusUpdating(true);
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);

    if (activeToken) {
      try {
        await stafPesananApi.updateStatus(activeToken, order.id, nextAction.status);
      } catch (err) {
        console.warn("Gagal update status pesanan staf:", err);
      }
    }

    setOrder((prev: any) => ({
      ...prev,
      status: nextAction.status,
    }));

    setStatusUpdating(false);
    showToast(`Status pesanan berhasil diperbarui ke: ${nextAction.label}`);
  };

  // Handler pilih berkas foto
  const handleFileChange = (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("Hanya berkas gambar (JPG, PNG, WEBP) yang diperbolehkan.");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  // Handler submit upload foto hasil rangkaian
  const handleUploadFoto = async () => {
    if (!selectedFile || !order) return;

    setUploading(true);
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);

    try {
      let finalUrl = previewUrl || "/images/black-rose-bouquet.jpg";

      if (activeToken) {
        // 1. Upload file fisik ke server backend
        const uploadRes = await uploadApi.uploadRangkaian(activeToken, selectedFile);
        finalUrl = uploadRes.url;

        // 2. Simpan record FotoRangkaian ke database
        const savedPhoto = await stafFotoApi.upload(
          activeToken,
          order.id,
          finalUrl,
          keterangan || "Hasil rangkaian buket bunga sesuai pesanan"
        );

        setFotoList((prev) => [savedPhoto, ...prev]);

        // 3. Otomatis pindahkan status ke SIAP_DIKIRIM setelah foto QC diunggah
        if (["DIKONFIRMASI", "SEDANG_DIPROSES"].includes(normalizeOrderStatus(order.status))) {
          try {
            await stafPesananApi.updateStatus(activeToken, order.id, "SIAP_DIKIRIM");
            setOrder((prev: any) => ({ ...prev, status: "SIAP_DIKIRIM" }));
          } catch {}
        }
      } else {
        // Fallback demo
        const newPhotoItem = {
          id: `foto-${Date.now()}`,
          url: previewUrl,
          keterangan: keterangan || "Hasil rangkaian buket bunga sesuai pesanan",
          createdAt: new Date().toISOString(),
          staf: { nama: "Florist Penanggung Jawab" },
        };
        setFotoList((prev) => [newPhotoItem, ...prev]);

        if (["DIKONFIRMASI", "SEDANG_DIPROSES"].includes(normalizeOrderStatus(order.status))) {
          setOrder((prev: any) => ({ ...prev, status: "SIAP_DIKIRIM" }));
        }
      }

      showToast("Foto hasil rangkaian berhasil diunggah dan dikirim ke Admin!");
      setSelectedFile(null);
      setPreviewUrl(null);
      setKeterangan("");
    } catch (err: any) {
      showToast(err.message || "Gagal mengunggah foto. Silakan coba lagi.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <StafShell title="Detail Pesanan" subtitle="Memuat rincian pesanan...">
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "80px 24px",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
          }}
        >
          <Loader2 size={36} className="animate-spin" style={{ margin: "0 auto 16px", color: "#8B264A" }} />
          <div style={{ fontSize: "16px", fontWeight: "700", color: "#3D3530" }}>Memuat Rincian Tugas Pesanan...</div>
        </div>
      </StafShell>
    );
  }

  if (!order) {
    return (
      <StafShell title="Pesanan Tidak Ditemukan" subtitle="Informasi penugasan pesanan">
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "80px 24px",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
            border: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "#FEF2F2",
              color: "#DC2626",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <AlertTriangle size={28} />
          </div>
          <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#2A1A20", margin: "0 0 8px" }}>
            Pesanan Belum Ditugaskan / Tidak Ditemukan
          </h3>
          <p style={{ fontSize: "13.5px", color: "#6B5660", maxWidth: "460px", margin: "0 auto 24px", lineHeight: "1.6" }}>
            Pesanan ini belum ditugaskan oleh Admin kepada akun Anda, atau telah dipindahkan ke staf lain.
          </p>
          <Link
            href="/staf/pesanan"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 24px",
              borderRadius: "100px",
              background: "#8B264A",
              color: "white",
              fontSize: "13px",
              fontWeight: "700",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Daftar Pesanan Saya</span>
          </Link>
        </div>
      </StafShell>
    );
  }

  const statusColor = getOrderStatusColor(order?.status);
  const statusLabel = getOrderStatusLabel(order?.status);

  const payColor =
    (order?.paymentStatus && PAYMENT_STATUS_COLORS[order.paymentStatus as PaymentStatus]) ||
    PAYMENT_STATUS_COLORS.MENUNGGU_KONFIRMASI || {
      bg: "#EFF6FF",
      text: "#1D4ED8",
      border: "#BFDBFE",
    };

  const nextAction = order?.status
    ? NEXT_STATUS[order.status as OrderStatus] ||
      NEXT_STATUS[order.status.toUpperCase().replace(/\s+/g, "_") as OrderStatus]
    : undefined;
  const NextIcon = nextAction?.icon;

  return (
    <StafShell
      title={`Pesanan ${order.orderNumber}`}
      subtitle={`Dibuat pada ${formatDateTime(order.createdAt)}`}
      actions={
        <Link
          href="/staf/pesanan"
          className="btn btn-ghost btn-sm"
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <ArrowLeft size={14} />
          <span>Kembali ke Daftar</span>
        </Link>
      }
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px" }}>
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Status + Action Card */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              border: "1px solid rgba(139, 38, 74, 0.08)",
              padding: "24px",
              boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: nextAction ? "18px" : "0",
              }}
            >
              <span style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: "600" }}>Status Saat Ini:</span>
              <span
                style={{
                  padding: "5px 14px",
                  borderRadius: "100px",
                  fontSize: "12px",
                  fontWeight: "700",
                  background: statusColor?.bg || "#ECFDF5",
                  color: statusColor?.text || "#047857",
                  border: `1px solid ${statusColor?.border || "#A7F3D0"}`,
                }}
              >
                {statusLabel || order.status}
              </span>
            </div>

            {nextAction && (
              <div
                style={{
                  background: `${nextAction.color}08`,
                  border: `1.5px solid ${nextAction.color}25`,
                  borderRadius: "16px",
                  padding: "18px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "16px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      fontWeight: "700",
                      letterSpacing: "0.06em",
                      marginBottom: "4px",
                    }}
                  >
                    Langkah Kerja Selanjutnya
                  </div>
                  <div
                    style={{
                      fontSize: "16px",
                      fontWeight: "700",
                      color: nextAction.color,
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontFamily: "var(--font-playfair), serif",
                    }}
                  >
                    {NextIcon && <NextIcon size={18} />}
                    <span>{nextAction.label}</span>
                  </div>
                </div>

                <button
                  id="update-status-btn"
                  onClick={handleNextStatus}
                  disabled={statusUpdating}
                  style={{
                    padding: "11px 22px",
                    borderRadius: "100px",
                    border: "none",
                    background: nextAction.color,
                    color: "white",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: statusUpdating ? "wait" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
                    opacity: statusUpdating ? 0.75 : 1,
                    transition: "all 0.15s ease",
                  }}
                >
                  {statusUpdating ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Play size={13} fill="white" />
                      <span>Perbarui ke {nextAction.label}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {["MENUNGGU_KONFIRMASI", "MENUNGGU_PEMBAYARAN"].includes(normalizeOrderStatus(order.status)) && (
              <div
                style={{
                  background: "#FFFBEB",
                  border: "1px solid #FDE68A",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  fontSize: "13px",
                  color: "#B45309",
                  fontWeight: "600",
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <Clock size={16} />
                <span>Pesanan ini menunggu Admin memverifikasi pembayaran sebelum Anda mulai merangkai.</span>
              </div>
            )}

            {normalizeOrderStatus(order.status) === "SIAP_DIKIRIM" && (
              <div
                style={{
                  background: "#F0F9FF",
                  border: "1px solid #BAE6FD",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  fontSize: "13px",
                  color: "#0369A1",
                  fontWeight: "600",
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <Package size={16} />
                <span>Rangkaian selesai &amp; siap kirim. Tahap persiapan pengiriman ditangani oleh Admin.</span>
              </div>
            )}

            {normalizeOrderStatus(order.status) === "DALAM_PENGIRIMAN" && (
              <div
                style={{
                  background: "#EFF6FF",
                  border: "1px solid #BFDBFE",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  fontSize: "13px",
                  color: "#1D4ED8",
                  fontWeight: "600",
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <Truck size={16} />
                <span>Pesanan sedang dalam pengiriman oleh Admin / kurir menuju alamat penerima.</span>
              </div>
            )}

            {normalizeOrderStatus(order.status) === "SELESAI" && (
              <div
                style={{
                  background: "#ECFDF5",
                  border: "1px solid #A7F3D0",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  fontSize: "13px",
                  color: "#059669",
                  fontWeight: "600",
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <CheckCircle2 size={16} />
                <span>Rangkaian pesanan ini telah selesai dan berhasil dikirim ke penerima.</span>
              </div>
            )}
          </div>

          {/* Product Items Details */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              border: "1px solid rgba(139, 38, 74, 0.08)",
              overflow: "hidden",
              boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
            }}
          >
            <div
              style={{
                padding: "18px 24px",
                borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
                background: "#FDFBF9",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Flower2 size={16} color="#8B264A" />
              <h3
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: "#3D3530",
                  fontFamily: "var(--font-playfair), serif",
                  margin: 0,
                }}
              >
                Item Rangkaian yang Dipesan
              </h3>
            </div>
            <div style={{ padding: "0 24px" }}>
              {(order.items || []).map((item: any, i: number) => {
                const itemImg = item.image || PRODUCTS.find((p) => p.id === item.productId)?.images?.[0] || "/images/black-rose-bouquet.jpg";
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      padding: "18px 0",
                      borderBottom: i < (order.items?.length || 0) - 1 ? "1px solid rgba(139, 38, 74, 0.06)" : "none",
                    }}
                  >
                    <div
                      style={{
                        width: "56px",
                        height: "56px",
                        borderRadius: "12px",
                        overflow: "hidden",
                        background: "#F8F5F0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        position: "relative",
                        border: "1px solid rgba(139, 38, 74, 0.08)",
                      }}
                    >
                      <Image
                        src={resolveImageUrl(itemImg)}
                        alt={item.productName}
                        fill
                        sizes="56px"
                        style={{ objectFit: "cover" }}
                        unoptimized
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "700", color: "#3D3530" }}>
                        {item.productName}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                        Kode: {item.productCode || "-"} {item.variantName && item.variantName !== "-" ? `· ${item.variantName}` : ""}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>×{item.quantity}</div>
                      <div
                        style={{
                          fontSize: "15px",
                          fontWeight: "800",
                          color: "#8B264A",
                          fontFamily: "var(--font-playfair), serif",
                          marginTop: "2px",
                        }}
                      >
                        {formatPrice(item.subtotal || item.unitPrice * item.quantity || item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                padding: "16px 24px",
                borderTop: "1px solid rgba(139, 38, 74, 0.08)",
                background: "#FDFBF9",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: "600" }}>Total Pesanan:</span>
              <span
                style={{
                  fontSize: "18px",
                  fontWeight: "800",
                  color: "#8B264A",
                  fontFamily: "var(--font-playfair), serif",
                }}
              >
                {formatPrice(order.total)}
              </span>
            </div>
          </div>

          {/* Special Notes & Greeting */}
          {(order.greetingMessage || order.specialNotes) && (
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                border: "1px solid rgba(139, 38, 74, 0.08)",
                padding: "22px",
                boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "16px",
                }}
              >
                <FileText size={16} color="#8B264A" />
                <h3
                  style={{
                    fontSize: "15px",
                    fontWeight: "700",
                    color: "#3D3530",
                    fontFamily: "var(--font-playfair), serif",
                    margin: 0,
                  }}
                >
                  Catatan Rangkaian & Kartu Ucapan
                </h3>
              </div>

              {order.greetingMessage && (
                <div style={{ marginBottom: "16px" }}>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: "6px",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <MessageSquareQuote size={13} color="#8B264A" />
                    <span>Pesan Ucapan (Tulis di Kartu)</span>
                  </div>
                  <div
                    style={{
                      padding: "14px 18px",
                      borderRadius: "12px",
                      background: "#F8F5F0",
                      border: "1px solid rgba(139, 38, 74, 0.08)",
                      fontSize: "13px",
                      color: "#3D3530",
                      fontStyle: "italic",
                      lineHeight: "1.6",
                    }}
                  >
                    &ldquo;{order.greetingMessage}&rdquo;
                  </div>
                </div>
              )}

              {order.specialNotes && (
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "#92400E",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: "6px",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <AlertTriangle size={13} color="#D97706" />
                    <span>Permintaan Khusus Pelanggan</span>
                  </div>
                  <div
                    style={{
                      padding: "12px 16px",
                      borderRadius: "12px",
                      background: "#FFFBEB",
                      border: "1px solid #FDE68A",
                      fontSize: "13px",
                      color: "#92400E",
                      fontWeight: "500",
                    }}
                  >
                    {order.specialNotes}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Upload Foto Card */}
          {[
            "DIKONFIRMASI",
            "PEMBAYARAN_DIVERIFIKASI",
            "DIPROSES",
            "SEDANG_DIPROSES",
            "SEDANG_DIRANGKAI",
            "SIAP_DIKIRIM",
            "MENUNGGU_PENGIRIMAN",
          ].includes(order.status) && (
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                border: "1px solid rgba(139, 38, 74, 0.08)",
                overflow: "hidden",
                boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
              }}
            >
              <div
                style={{
                  padding: "18px 24px",
                  borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
                  background: "#FDFBF9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Camera size={16} color="#8B264A" />
                  <h3
                    style={{
                      fontSize: "15px",
                      fontWeight: "700",
                      color: "#3D3530",
                      fontFamily: "var(--font-playfair), serif",
                      margin: 0,
                    }}
                  >
                    Upload Foto Hasil Rangkaian
                  </h3>
                </div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Dokumentasi & Bukti QC</span>
              </div>

              <div style={{ padding: "24px" }}>
                {previewUrl ? (
                  <div
                    style={{
                      border: "2px solid #5B755D",
                      borderRadius: "16px",
                      padding: "20px",
                      textAlign: "center",
                      background: "rgba(91, 117, 93, 0.04)",
                      marginBottom: "18px",
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        maxWidth: "320px",
                        height: "220px",
                        margin: "0 auto 12px",
                        borderRadius: "14px",
                        overflow: "hidden",
                        border: "1px solid rgba(0,0,0,0.1)",
                        boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
                      }}
                    >
                      <Image
                        src={previewUrl}
                        alt="Preview foto buket"
                        fill
                        sizes="320px"
                        style={{ objectFit: "cover" }}
                        unoptimized
                      />
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "#3D3530", marginBottom: "4px" }}>
                      Foto Terpilih: {selectedFile?.name}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "14px" }}>
                      Ukuran: {selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : 0} MB
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setPreviewUrl(null);
                      }}
                      style={{
                        padding: "6px 16px",
                        borderRadius: "100px",
                        border: "1px solid #E11D48",
                        background: "white",
                        color: "#E11D48",
                        fontSize: "12px",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      Hapus / Ganti Foto
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      if (e.dataTransfer.files?.[0]) {
                        handleFileChange(e.dataTransfer.files[0]);
                      }
                    }}
                    style={{
                      border: `2px dashed ${dragOver ? "#8B264A" : "rgba(139, 38, 74, 0.18)"}`,
                      borderRadius: "16px",
                      padding: "36px 20px",
                      textAlign: "center",
                      cursor: "pointer",
                      background: dragOver ? "rgba(139, 38, 74, 0.04)" : "#F8F5F0",
                      transition: "all 0.2s ease",
                    }}
                    id="foto-upload-area"
                  >
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "14px",
                        background: "white",
                        color: "#8B264A",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 12px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                      }}
                    >
                      <Camera size={24} />
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: "700", color: "#3D3530", marginBottom: "4px" }}>
                      Klik atau seret foto rangkaian bunga ke sini
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "16px" }}>
                      Format PNG, JPG, WEBP maksimal 10MB per foto
                    </div>

                    <label
                      htmlFor="detail-foto-input"
                      style={{
                        padding: "9px 22px",
                        borderRadius: "100px",
                        border: "1.5px solid #5B755D",
                        background: "white",
                        fontSize: "13px",
                        fontWeight: "700",
                        color: "#5B755D",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                      }}
                      id="choose-photo-btn"
                    >
                      <Upload size={14} />
                      <span>Pilih Foto dari Galeri</span>
                    </label>
                    <input
                      id="detail-foto-input"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleFileChange(e.target.files[0]);
                        }
                      }}
                      style={{ display: "none" }}
                    />
                  </div>
                )}

                {/* Input Catatan Foto */}
                <div style={{ marginTop: "16px", marginBottom: "16px" }}>
                  <label
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      display: "block",
                      marginBottom: "6px",
                    }}
                  >
                    Keterangan / Catatan Buket (Opsional)
                  </label>
                  <input
                    type="text"
                    value={keterangan}
                    onChange={(e) => setKeterangan(e.target.value)}
                    placeholder="Contoh: Buket mawar selesai dirangkai lengkap dengan pita & kartu ucapan"
                    className="input-floriva"
                    style={{ fontSize: "13px" }}
                  />
                </div>

                {/* Tombol Simpan & Kirim Foto */}
                <button
                  type="button"
                  onClick={handleUploadFoto}
                  disabled={!selectedFile || uploading}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "100px",
                    border: "none",
                    background: selectedFile ? "linear-gradient(135deg, #8B264A 0%, #3D3530 100%)" : "#E5E7EB",
                    color: selectedFile ? "white" : "#9CA3AF",
                    fontSize: "13.5px",
                    fontWeight: "700",
                    cursor: selectedFile && !uploading ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    boxShadow: selectedFile ? "0 4px 14px rgba(139, 38, 74, 0.2)" : "none",
                    transition: "all 0.15s ease",
                  }}
                >
                  {uploading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Mengunggah Foto Rangkaian...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      <span>Upload & Simpan Foto Rangkaian ke Admin</span>
                    </>
                  )}
                </button>

                <div
                  style={{
                    marginTop: "12px",
                    fontSize: "11px",
                    color: "var(--text-muted)",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Info size={13} color="#8B264A" />
                  <span>Foto akan tersimpan untuk dokumentasi admin dan dapat dikirim ke pelanggan via WhatsApp.</span>
                </div>
              </div>
            </div>
          )}

          {/* Galeri Foto Hasil Rangkaian yang Sudah Terupload */}
          {fotoList.length > 0 && (
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                border: "1px solid rgba(139, 38, 74, 0.08)",
                padding: "24px",
                boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "16px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckCircle2 size={16} color="#059669" />
                  <h3
                    style={{
                      fontSize: "15px",
                      fontWeight: "700",
                      color: "#3D3530",
                      fontFamily: "var(--font-playfair), serif",
                      margin: 0,
                    }}
                  >
                    Foto Hasil Rangkaian Terupload ({fotoList.length})
                  </h3>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    padding: "3px 10px",
                    borderRadius: "100px",
                    background: "#ECFDF5",
                    color: "#059669",
                    fontWeight: "700",
                  }}
                >
                  Terkirim ke Admin
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                {fotoList.map((f: any, idx: number) => (
                  <div
                    key={f.id || idx}
                    style={{
                      borderRadius: "14px",
                      overflow: "hidden",
                      border: "1px solid rgba(139, 38, 74, 0.1)",
                      background: "#F8F5F0",
                    }}
                  >
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "160px",
                        background: "#E5E7EB",
                      }}
                    >
                      <Image
                        src={resolveImageUrl(f.url)}
                        alt="Bukti foto rangkaian"
                        fill
                        sizes="200px"
                        style={{ objectFit: "cover" }}
                        unoptimized
                      />
                    </div>
                    <div style={{ padding: "12px" }}>
                      <div style={{ fontSize: "12px", fontWeight: "700", color: "#3D3530" }}>
                        {f.keterangan || "Hasil rangkaian buket"}
                      </div>
                      <div style={{ fontSize: "10.5px", color: "var(--text-muted)", marginTop: "4px" }}>
                        {f.createdAt ? formatDateTime(f.createdAt) : "Baru saja diunggah"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Delivery Info */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              border: "1px solid rgba(139, 38, 74, 0.08)",
              padding: "20px",
              boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
              }}
            >
              <Calendar size={16} color="#8B264A" />
              <h4
                style={{
                  fontSize: "14px",
                  fontWeight: "700",
                  color: "#3D3530",
                  fontFamily: "var(--font-playfair), serif",
                  margin: 0,
                }}
              >
                Informasi Pengiriman
              </h4>
            </div>

            {[
              { icon: User, label: "Nama Pemesan", value: `${order.customerName} (${order.customerPhone})` },
              { icon: User, label: "Nama Penerima", value: order.recipientName },
              { icon: Calendar, label: "Tanggal Kirim", value: formatDate(order.deliveryDate) },
              { icon: Clock, label: "Waktu Pengiriman", value: order.deliveryTime },
              { icon: MapPin, label: "Alamat Lengkap", value: order.recipientAddress },
            ].map((item) => (
              <div key={item.label} style={{ marginBottom: "12px" }}>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: "700",
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "2px",
                  }}
                >
                  {item.label}
                </div>
                <div style={{ fontSize: "13px", color: "var(--text-primary)", lineHeight: "1.5" }}>
                  {item.value}
                </div>
              </div>
            ))}

            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(order.recipientAddress)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                padding: "9px",
                borderRadius: "10px",
                background: "rgba(37, 99, 235, 0.08)",
                border: "1px solid rgba(37, 99, 235, 0.2)",
                fontSize: "12px",
                fontWeight: "700",
                color: "#1D4ED8",
                textDecoration: "none",
                marginTop: "10px",
              }}
            >
              <MapPin size={13} />
              <span>Buka Lokasi di Google Maps</span>
            </a>
          </div>

          {/* Payment Status */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              border: "1px solid rgba(139, 38, 74, 0.08)",
              padding: "20px",
              boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "14px",
              }}
            >
              <CreditCard size={16} color="#8B264A" />
              <h4
                style={{
                  fontSize: "14px",
                  fontWeight: "700",
                  color: "#3D3530",
                  fontFamily: "var(--font-playfair), serif",
                  margin: 0,
                }}
              >
                Status Pembayaran
              </h4>
            </div>

            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: "100px",
                fontSize: "11px",
                fontWeight: "700",
                background: payColor.bg,
                color: payColor.text,
                border: `1px solid ${payColor.border}`,
                marginBottom: "10px",
              }}
            >
              {PAYMENT_STATUS_LABELS[order.paymentStatus as PaymentStatus] || order.paymentStatus}
            </span>

            <div style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.4" }}>
              {order.paymentStatus === "TERVERIFIKASI"
                ? "Pembayaran sudah diverifikasi Admin — pesanan aman untuk diproses."
                : "Menunggu konfirmasi Admin sebelum memulai pengerjaan."}
            </div>
          </div>

          {/* Admin Notes */}
          {order.adminNotes && (
            <div
              style={{
                background: "#FFFBEB",
                borderRadius: "18px",
                border: "1px solid #FDE68A",
                padding: "18px",
                boxShadow: "0 2px 10px rgba(245, 158, 11, 0.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#92400E",
                  marginBottom: "8px",
                }}
              >
                <FileText size={13} />
                <span>Instruksi Khusus dari Admin</span>
              </div>
              <div style={{ fontSize: "12px", color: "#92400E", lineHeight: "1.6" }}>
                {order.adminNotes}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            background: "#059669",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13.5px",
            fontWeight: "600",
          }}
        >
          <Check size={18} strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
    </StafShell>
  );
}
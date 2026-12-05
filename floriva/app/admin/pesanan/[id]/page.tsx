"use client";

import React, { useState, useEffect, useRef, use } from "react";
import AdminShell from "@/components/admin/AdminShell";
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
import { formatPrice, resolveImageUrl, normalizeWaNumber, buildNotaShareWaUrl } from "@/lib/data";
import { adminPesananApi, adminStafApi, Pesanan, RiwayatStatusPesanan } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  RefreshCw,
  Check,
  Flower2,
  User,
  CreditCard,
  Users,
  MessageSquareQuote,
  FileText,
  AlertCircle,
  Truck,
  MapPin,
  Phone,
  Calendar,
  Clock,
  Printer,
  MessageCircle,
  Loader2,
  X,
  Sparkles,
  UserPlus,
  UserCheck,
  Camera,
  CheckCircle2,
  ExternalLink,
  AlertTriangle,
  XCircle,
  Send,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Download,
  Copy,
} from "lucide-react";

type Props = { params: Promise<{ id: string }> };

const PROGRESS_FLOW: OrderStatus[] = [
  "MENUNGGU_KONFIRMASI",
  "MENUNGGU_PEMBAYARAN",
  "DIKONFIRMASI",
  "SEDANG_DIPROSES",
  "SIAP_DIKIRIM",
  "DALAM_PENGIRIMAN",
  "SELESAI",
];

const ORDER_FLOW: OrderStatus[] = [
  ...PROGRESS_FLOW,
  "DIBATALKAN",
];

function toSameOriginImageUrl(rawUrl: string): string {
  const resolved = resolveImageUrl(rawUrl);
  if (!resolved || typeof window === "undefined") return resolved;
  try {
    const parsed = new URL(resolved, window.location.origin);
    if (
      (parsed.origin === window.location.origin ||
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1") &&
      (parsed.pathname.startsWith("/api/upload/") || parsed.pathname.startsWith("/uploads/"))
    ) {
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // Abaikan jika bukan URL valid
  }
  return resolved;
}

function getImageExtension(url: string, mimeType?: string): string {
  if (mimeType) {
    if (mimeType.includes("png")) return "png";
    if (mimeType.includes("webp")) return "webp";
    if (mimeType.includes("jpeg") || mimeType.includes("jpg")) return "jpg";
  }
  const cleanUrl = url.split("?")[0].toLowerCase();
  if (cleanUrl.endsWith(".png")) return "png";
  if (cleanUrl.endsWith(".webp")) return "webp";
  return "jpg";
}

async function fetchImageBlob(rawUrl: string): Promise<Blob> {
  const sameOriginUrl = toSameOriginImageUrl(rawUrl);
  const fullUrl = resolveImageUrl(rawUrl);
  const candidates = sameOriginUrl && sameOriginUrl !== fullUrl ? [sameOriginUrl, fullUrl] : [fullUrl];

  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.blob();
    } catch {
      // Coba kandidat berikutnya
    }
  }
  throw new Error("Gagal mengambil file foto dari server.");
}

async function convertBlobToPng(blob: Blob): Promise<Blob> {
  if (blob.type === "image/png") return blob;
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal memuat gambar untuk disalin."));
      el.src = objectUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width || 800;
    canvas.height = img.naturalHeight || img.height || 800;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context tidak tersedia.");
    ctx.drawImage(img, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (png) => (png ? resolve(png) : reject(new Error("Gagal mengonversi gambar ke PNG."))),
        "image/png"
      );
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function AdminOrderDetailPage({ params }: Props) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any | null>(null);
  const [notFoundState, setNotFoundState] = useState(false);

  // Modal Update Status
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>("MENUNGGU_KONFIRMASI");
  const [catatanStatus, setCatatanStatus] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal Penugasan Staf Florist
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [loadingStaff, setLoadingStaff] = useState(false);

  // Modal Detail Foto Bukti Rangkaian & Kirim WA
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [selectedWaPhotoIdx, setSelectedWaPhotoIdx] = useState<number>(0);
  const [downloadingPhotoIdx, setDownloadingPhotoIdx] = useState<number | null>(null);
  const [sendingWaPhoto, setSendingWaPhoto] = useState<boolean>(false);
  const [waManualUrl, setWaManualUrl] = useState<string | null>(null);
  const pngCacheRef = useRef<Map<string, Blob>>(new Map());
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (selectedPhotoIndex === null || !order?.fotoRangkaian?.length) return;
    const total = order.fotoRangkaian.length;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedPhotoIndex(null);
      } else if (e.key === "ArrowLeft" && total > 1) {
        setSelectedPhotoIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
      } else if (e.key === "ArrowRight" && total > 1) {
        setSelectedPhotoIndex((prev) => (prev === null ? null : (prev + 1) % total));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhotoIndex, order]);

  // Pre-cache PNG blob foto rangkaian agar salin clipboard saat klik Kirim WA berlangsung instan
  useEffect(() => {
    const fotos: Array<{ url?: string }> = order?.fotoRangkaian || [];
    if (fotos.length === 0) return;

    let cancelled = false;
    fotos.forEach((f) => {
      if (!f.url || pngCacheRef.current.has(f.url)) return;
      fetchImageBlob(f.url)
        .then((blob) => convertBlobToPng(blob))
        .then((pngBlob) => {
          if (!cancelled && f.url) {
            pngCacheRef.current.set(f.url, pngBlob);
          }
        })
        .catch(() => {
          // Silent: akan fallback saat diklik jika gagal
        });
    });

    return () => {
      cancelled = true;
    };
  }, [order?.fotoRangkaian]);

  // Helper show toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 4500);
  };

  const handleDownloadFoto = async (rawUrl: string, index: number): Promise<boolean> => {
    if (!order || !rawUrl) return false;
    setDownloadingPhotoIdx(index);
    try {
      const blob = await fetchImageBlob(rawUrl);
      const ext = getImageExtension(rawUrl, blob.type);
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = `rangkaian-${order.orderNumber}-${index + 1}.${ext}`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      showToast("Foto bukti rangkaian berhasil diunduh.");
      return true;
    } catch {
      showToast("Gagal mengunduh foto. Coba buka gambar di tab baru lalu simpan.");
      return false;
    } finally {
      setDownloadingPhotoIdx(null);
    }
  };

  const tryCopyFotoToClipboard = async (rawUrl: string): Promise<boolean> => {
    if (typeof window === "undefined" || typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
      return false;
    }
    try {
      let pngBlob = pngCacheRef.current.get(rawUrl);
      if (!pngBlob) {
        const blob = await fetchImageBlob(rawUrl);
        pngBlob = await convertBlobToPng(blob);
        pngCacheRef.current.set(rawUrl, pngBlob);
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyFoto = async (rawUrl: string, index: number) => {
    const copied = await tryCopyFotoToClipboard(rawUrl);
    if (copied) {
      showToast("Foto disalin ke clipboard! Tempel (Ctrl+V) langsung di chat WhatsApp.");
    } else {
      await handleDownloadFoto(rawUrl, index);
    }
  };

  const buildKonfirmasiFotoWaUrl = (foto?: { url?: string; keterangan?: string }) => {
    if (!order?.customerPhone) return "#";
    const waNumber = normalizeWaNumber(order.customerPhone);
    if (!waNumber) return "#";

    const resolvedFoto = foto?.url ? resolveImageUrl(foto.url) : "";
    const isPublicFotoUrl =
      !!resolvedFoto &&
      /^https?:\/\//i.test(resolvedFoto) &&
      !resolvedFoto.includes("localhost") &&
      !resolvedFoto.includes("127.0.0.1");

    const ketText = foto?.keterangan ? `\n📝 *Catatan Rangkaian:* ${foto.keterangan}` : "";
    const directFotoText = isPublicFotoUrl ? `\n\n📸 *Foto Hasil Rangkaian:*\n${resolvedFoto}` : "";

    const text = `Halo Kak ${order.customerName} 🌸\n\nBerikut kami kirimkan *Foto Bukti Hasil Rangkaian* untuk pesanan bunga *#${order.orderNumber}* yang baru saja selesai dirangkai oleh florist Floriva! ✨${ketText}\n\nBuket bunga Anda sudah siap dikirim ke alamat tujuan.${directFotoText}\n\nTerima kasih telah mempercayakan momen spesial Anda bersama Floriva! 🌷`;

    return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  };

  const handleKirimFotoWa = async (fotoIndex = 0) => {
    if (!order?.customerPhone?.trim()) {
      showToast("Nomor WhatsApp pelanggan tidak tersedia.");
      return;
    }
    const fotos: Array<{ url: string; keterangan?: string }> = order.fotoRangkaian || [];
    const targetFoto = fotos[fotoIndex] || fotos[0];
    const waUrl = buildKonfirmasiFotoWaUrl(targetFoto);

    setSendingWaPhoto(true);
    setWaManualUrl(null);
    try {
      let copied = false;
      let downloaded = false;

      if (targetFoto?.url) {
        copied = await tryCopyFotoToClipboard(targetFoto.url);
        if (!copied) {
          downloaded = await handleDownloadFoto(targetFoto.url, fotoIndex);
        }
      }

      const waWin = window.open(waUrl, "_blank", "noopener,noreferrer");
      if (!waWin) {
        setWaManualUrl(waUrl);
      }

      if (copied) {
        showToast("WhatsApp dibuka & foto disalin! Tekan Ctrl+V di chat WA untuk mengirim gambar.");
      } else if (downloaded) {
        showToast("WhatsApp dibuka & foto diunduh! Lampirkan berkas foto di chat WA.");
      } else {
        showToast("Membuka WhatsApp dengan caption konfirmasi foto rangkaian.");
      }
    } finally {
      setSendingWaPhoto(false);
    }
  };

  const openAssignModal = async () => {
    setSelectedStaffId(order?.assignedStaffId || "");
    setAssignModalOpen(true);
    setLoadingStaff(true);

    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (activeToken) {
      try {
        const data = await adminStafApi.getAll(activeToken);
        if (Array.isArray(data) && data.length > 0) {
          setStaffList(data);
          setLoadingStaff(false);
          return;
        }
      } catch (e) {
        console.warn("Gagal load staf dari API:", e);
      }
    }

    setStaffList([]);
    setLoadingStaff(false);
  };

  const handleAssignStaff = async () => {
    if (!order) return;
    setIsAssigning(true);

    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (activeToken) {
      try {
        await adminPesananApi.updateStatus(activeToken, order.id, order.status, selectedStaffId ? selectedStaffId : null);
      } catch (err) {
        console.warn("Gagal simpan penugasan staf ke API:", err);
      }
    }

    const assignedObj = staffList.find((s) => s.id === selectedStaffId);

    setOrder((prev: any) => ({
      ...prev,
      assignedStaffId: selectedStaffId || null,
      staff: assignedObj
        ? {
            id: assignedObj.id,
            name: assignedObj.name || assignedObj.nama,
            phone: assignedObj.phone || assignedObj.telepon,
            email: assignedObj.email,
          }
        : null,
    }));

    setIsAssigning(false);
    setAssignModalOpen(false);
    showToast(
      selectedStaffId
        ? `Pesanan berhasil ditugaskan ke florist: ${assignedObj?.name || assignedObj?.nama || "Staf"}`
        : "Penugasan florist telah dibatalkan."
    );
  };

  // Fetch Order data
  useEffect(() => {
    let isMounted = true;

    async function fetchOrderDetail() {
      setLoading(true);
      setNotFoundState(false);

      const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);

      // 1. Coba fetch dari API jika ada token
      if (activeToken) {
        try {
          const apiData = await adminPesananApi.getOne(activeToken, id);
          if (apiData && apiData.id) {
            if (!isMounted) return;

            // Map data dari API ke format tampilan UI
            const mappedOrder = {
              id: apiData.id,
              orderNumber: apiData.nomorPesanan,
              createdAt: apiData.tanggalPesan || (apiData as any).createdAt,
              status: normalizeOrderStatus(apiData.statusPesanan),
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
              recipientAddress: apiData.alamatPengiriman || "Ambil di Toko / Alamat belum diisi",
              deliveryDate: (apiData as any).tanggalKirim || apiData.tanggalPesan,
              deliveryTime: "10:00 - 15:00 WIB",
              greetingMessage: extractGreeting(apiData.catatan),
              specialNotes: apiData.catatan || "",
              adminNotes: "",
              cancelReason: "",
              subtotal: apiData.totalHarga,
              discount: (apiData as any).diskon || 0,
              shippingCost: (apiData as any).ongkosKirim || 0,
              total: apiData.totalHarga,
              paymentMethod: apiData.pembayaran?.metodePembayaran || (apiData.pembayaran as any)?.metode || "Transfer Bank BCA / Mandiri",
              paymentDate: apiData.pembayaran?.tanggalBayar,
              assignedStaffId: apiData.assignedStafId,
              staff: apiData.staf,
              kendala: apiData.kendala || [],
              riwayatStatus: (apiData as any).riwayatStatus || [],
              fotoRangkaian: (apiData.fotoRangkaian || []).map((f: any) => ({
                id: f.id,
                url: f.url ? resolveImageUrl(f.url) : "/images/black-rose-bouquet.jpg",
                keterangan: f.keterangan || "Hasil rangkaian buket bunga sesuai pesanan",
                createdAt: f.createdAt,
                staffName: f.staf?.nama || (apiData.staf?.nama || "Florist Floriva"),
              })),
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

            setOrder(mappedOrder);
            setSelectedStatus(mappedOrder.status);
            setLoading(false);
            return;
          }
        } catch {
          // Gagal dari API, coba fallback ke dummy ORDERS di bawah
        }
      }

      // 2. Tidak ditemukan di API
      if (isMounted) {
        setNotFoundState(true);
        setLoading(false);
      }
    }

    fetchOrderDetail();

    return () => {
      isMounted = false;
    };
  }, [id, token]);

  // Helper untuk mengekstrak teks ucapan dari catatan
  function extractGreeting(catatan?: string | null): string | null {
    if (!catatan) return null;
    const match = catatan.match(/Kartu Ucapan:\s*"([^"]+)"/i);
    if (match && match[1]) return match[1];
    return null;
  }

  // Helper bersama untuk memperbarui status pesanan via API dan state lokal
  const applyStatusChange = async (targetStatus: OrderStatus, catatan?: string) => {
    if (!order) return false;

    if (targetStatus === "DIBATALKAN" && !catatan?.trim()) {
      showToast("⚠️ Alasan pembatalan wajib diisi.");
      return false;
    }

    setIsUpdating(true);

    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);

    if (activeToken) {
      try {
        await adminPesananApi.updateStatus(
          activeToken,
          order.id,
          targetStatus,
          undefined,
          catatan?.trim() || undefined,
        );
      } catch (err) {
        console.warn("Gagal update status via API:", err);
        setIsUpdating(false);
        showToast("Gagal memperbarui status. Coba lagi.");
        return false;
      }
    }

    const newRiwayat = {
      id: `local-${Date.now()}`,
      pesananId: order.id,
      statusLama: order.status,
      statusBaru: targetStatus,
      catatan: catatan?.trim() || null,
      diubahOleh: null,
      createdAt: new Date().toISOString(),
    };

    setOrder((prev: any) => ({
      ...prev,
      status: targetStatus,
      riwayatStatus: [...(prev.riwayatStatus || []), newRiwayat],
    }));
    setSelectedStatus(targetStatus);
    setIsUpdating(false);
    showToast(`Status pesanan berhasil diubah menjadi: ${getOrderStatusLabel(targetStatus)}`);
    return true;
  };

  // Handle Update Status Pesanan (dari Modal)
  const handleUpdateStatus = async () => {
    const ok = await applyStatusChange(selectedStatus, catatanStatus);
    if (!ok) return;
    setStatusModalOpen(false);
    setCatatanStatus("");
  };

  // Loading Screen
  if (loading) {
    return (
      <AdminShell title="Detail Pesanan" subtitle="Memuat rincian pesanan...">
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
          <div style={{ fontSize: "16px", fontWeight: "700", color: "#3D3530" }}>Memuat Rincian Pesanan</div>
          <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
            Menghubungkan ke database Floriva...
          </div>
        </div>
      </AdminShell>
    );
  }

  // Not Found Screen
  if (notFoundState || !order) {
    return (
      <AdminShell title="Detail Pesanan" subtitle="Pesanan tidak ditemukan">
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "60px 24px",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
            maxWidth: "600px",
            margin: "0 auto",
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              background: "#FFF1F2",
              color: "#E11D48",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <AlertCircle size={32} />
          </div>
          <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#3D3530", marginBottom: "8px" }}>
            Pesanan Tidak Ditemukan
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "24px", lineHeight: "1.6" }}>
            Pesanan dengan kode/ID <strong>&ldquo;{id}&rdquo;</strong> tidak ditemukan atau telah dihapus dari sistem.
          </p>
          <Link
            href="/admin/pesanan"
            className="btn btn-primary"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 24px",
              borderRadius: "12px",
              fontWeight: "700",
            }}
          >
            <ArrowLeft size={16} /> Kembali ke Daftar Pesanan
          </Link>
        </div>
      </AdminShell>
    );
  }

  const normalizedStatus = normalizeOrderStatus(order.status);
  const statusColor = getOrderStatusColor(normalizedStatus);
  const statusLabel = getOrderStatusLabel(normalizedStatus);
  const payColor = PAYMENT_STATUS_COLORS[order.paymentStatus as PaymentStatus] || PAYMENT_STATUS_COLORS.MENUNGGU_KONFIRMASI;
  const staff = order.staff || null;
  const currentStepIndex = PROGRESS_FLOW.indexOf(normalizedStatus);

  // Buat URL WhatsApp Customer
  const waCustomerUrl = order.customerPhone
    ? `https://wa.me/${normalizeWaNumber(order.customerPhone)}?text=${encodeURIComponent(
        `Halo Kak ${order.customerName}, kami dari Floriva ingin mengonfirmasi terkait pesanan #${order.orderNumber}. Apakah ada yang bisa kami bantu? Terima kasih.`
      )}`
    : "#";

  // Buat URL WhatsApp Nota PDF (tautan halaman nota untuk lihat & unduh PDF)
  const waNotaUrl = buildNotaShareWaUrl({
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    orderNumber: order.orderNumber,
    total: order.total,
    items: (order.items || []).map((it: { productName: string; quantity: number }) => ({
      productName: it.productName,
      quantity: it.quantity,
    })),
  });

  return (
    <AdminShell
      title={`Pesanan #${order.orderNumber}`}
      subtitle={`Dibuat pada ${formatDateTime(order.createdAt)}`}
      actions={
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <Link
            href="/admin/pesanan"
            className="btn btn-ghost btn-sm"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              borderRadius: "10px",
              border: "1px solid rgba(0,0,0,0.1)",
            }}
          >
            <ArrowLeft size={14} />
            <span>Kembali</span>
          </Link>

          {order.customerPhone && (
            <a
              href={waNotaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                borderRadius: "10px",
                background: "#25D366",
                color: "white",
                fontWeight: "700",
                fontSize: "12.5px",
                textDecoration: "none",
                padding: "8px 14px",
                boxShadow: "0 4px 12px rgba(37,211,102,0.25)",
              }}
              title="Kirim link nota PDF ke pelanggan via WhatsApp"
            >
              <MessageCircle size={15} />
              <span>Kirim Nota via WA</span>
            </a>
          )}

          {order.status !== "SELESAI" && order.status !== "DIBATALKAN" && (
            <button
              type="button"
              onClick={() => {
                setSelectedStatus(order.status);
                setCatatanStatus("");
                setStatusModalOpen(true);
              }}
              className="btn btn-primary btn-sm"
              id="update-status-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                borderRadius: "10px",
                boxShadow: "0 4px 12px rgba(139,38,74,0.25)",
              }}
            >
              <RefreshCw size={14} />
              <span>Perbarui Status</span>
            </button>
          )}
        </div>
      }
    >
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

      {/* Main Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "24px" }} className="admin-order-detail-grid">
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Kendala Alert Banner */}
          {order.kendala && order.kendala.length > 0 && (
            <div
              style={{
                background: order.kendala.some((k: any) => !k.statusSelesai) ? "#FEF2F2" : "#F0FDF4",
                borderRadius: "16px",
                border: `1.5px solid ${order.kendala.some((k: any) => !k.statusSelesai) ? "#FCA5A5" : "#86EFAC"}`,
                padding: "18px 22px",
                display: "flex",
                alignItems: "flex-start",
                gap: "14px",
              }}
            >
              <div style={{ color: order.kendala.some((k: any) => !k.statusSelesai) ? "#DC2626" : "#059669", flexShrink: 0, marginTop: "2px" }}>
                {order.kendala.some((k: any) => !k.statusSelesai) ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                  <div style={{ fontSize: "14px", fontWeight: "800", color: order.kendala.some((k: any) => !k.statusSelesai) ? "#991B1B" : "#065F46" }}>
                    {order.kendala.some((k: any) => !k.statusSelesai) ? "Ada Laporan Kendala pada Pesanan Ini" : "Laporan Kendala Telah Terselesaikan"}
                  </div>
                  <Link
                    href="/admin/laporan?tab=kendala"
                    style={{
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#8B264A",
                      textDecoration: "underline",
                    }}
                  >
                    Buka Pusat Kendala →
                  </Link>
                </div>
                <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {order.kendala.map((k: any) => (
                    <div key={k.id} style={{ fontSize: "13px", color: "#374151" }}>
                      • <strong>&quot;{k.deskripsi}&quot;</strong>{" "}
                      <span style={{ fontSize: "11.5px", color: k.statusSelesai ? "#059669" : "#DC2626", fontWeight: "700" }}>
                        ({k.statusSelesai ? "Selesai" : "Butuh Tindakan"})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Order Progress Stepper */}
          {order.status !== "DIBATALKAN" && (
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                border: "1px solid rgba(139, 38, 74, 0.08)",
                padding: "24px 26px",
                boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "22px" }}>
                <h3
                  style={{
                    fontSize: "15px",
                    fontWeight: "700",
                    color: "#3D3530",
                    fontFamily: "var(--font-playfair), serif",
                    margin: 0,
                  }}
                >
                  Alur Proses Pesanan
                </h3>
                <span style={{ fontSize: "12px", fontWeight: "600", color: "#8B264A" }}>
                  Tahap {currentStepIndex >= 0 ? currentStepIndex + 1 : 1} dari {PROGRESS_FLOW.length}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  overflowX: "auto",
                  paddingBottom: "8px",
                }}
              >
                {PROGRESS_FLOW.map((step, i) => {
                  const isCompleted = i < currentStepIndex;
                  const isCurrent = i === currentStepIndex;
                  return (
                    <div
                      key={step}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        flex: i < PROGRESS_FLOW.length - 1 ? 1 : 0,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "8px",
                          minWidth: "70px",
                        }}
                      >
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            background: isCompleted
                              ? "#059669"
                              : isCurrent
                              ? "linear-gradient(135deg, #8B264A 0%, #3D3530 100%)"
                              : "#F8F5F0",
                            border: isCurrent
                              ? "2px solid #F3D2D9"
                              : isCompleted
                              ? "2px solid #A7F3D0"
                              : "1.5px solid rgba(139, 38, 74, 0.1)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "11px",
                            fontWeight: "800",
                            color: isCompleted || isCurrent ? "white" : "var(--text-muted)",
                            flexShrink: 0,
                            boxShadow: isCurrent ? "0 4px 12px rgba(139, 38, 74, 0.25)" : "none",
                          }}
                        >
                          {isCompleted ? <Check size={14} strokeWidth={3} /> : i + 1}
                        </div>
                        <div
                          style={{
                            fontSize: "10px",
                            textAlign: "center",
                            color: isCurrent ? "#8B264A" : isCompleted ? "#059669" : "var(--text-muted)",
                            fontWeight: isCurrent ? "800" : isCompleted ? "600" : "400",
                            lineHeight: "1.3",
                          }}
                        >
                          {(ORDER_STATUS_LABELS[step] || step).split(" ").map((word, wi) => (
                            <span key={wi} style={{ display: "block" }}>
                              {word}
                            </span>
                          ))}
                        </div>
                      </div>
                      {i < PROGRESS_FLOW.length - 1 && (
                        <div
                          style={{
                            flex: 1,
                            height: "2px",
                            background: isCompleted ? "#059669" : "rgba(139, 38, 74, 0.08)",
                            margin: "0 4px",
                            marginBottom: "26px",
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Riwayat Perubahan Status */}
          {order.riwayatStatus && order.riwayatStatus.length > 0 && (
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
                  padding: "20px 24px",
                  borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
                  background: "#FDFBF9",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <Clock size={16} color="#8B264A" />
                <h3
                  style={{
                    fontSize: "15px",
                    fontWeight: "700",
                    color: "#3D3530",
                    fontFamily: "var(--font-playfair), serif",
                    margin: 0,
                  }}
                >
                  Riwayat Perubahan Status
                </h3>
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "var(--text-muted)",
                    background: "rgba(139,38,74,0.06)",
                    padding: "3px 10px",
                    borderRadius: "100px",
                  }}
                >
                  {order.riwayatStatus.length} perubahan
                </span>
              </div>
              <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "0" }}>
                {(order.riwayatStatus as RiwayatStatusPesanan[]).map((r, i) => {
                  const isLast = i === order.riwayatStatus.length - 1;
                  const statusLabel = ORDER_STATUS_LABELS[r.statusBaru as OrderStatus] ?? r.statusBaru.replace(/_/g, " ");
                  const statusLamaLabel = r.statusLama
                    ? (ORDER_STATUS_LABELS[r.statusLama as OrderStatus] ?? r.statusLama.replace(/_/g, " "))
                    : "—";
                  const isBatal = r.statusBaru === "DIBATALKAN";
                  const isSelesai = r.statusBaru === "SELESAI";
                  const dotColor = isBatal ? "#DC2626" : isSelesai ? "#059669" : "#8B264A";
                  return (
                    <div
                      key={r.id}
                      style={{ display: "flex", gap: "14px", position: "relative" }}
                    >
                      {/* Timeline line */}
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                        <div
                          style={{
                            width: "12px",
                            height: "12px",
                            borderRadius: "50%",
                            background: dotColor,
                            border: `2px solid ${dotColor}30`,
                            marginTop: "3px",
                            flexShrink: 0,
                          }}
                        />
                        {!isLast && (
                          <div
                            style={{
                              width: "2px",
                              flex: 1,
                              minHeight: "32px",
                              background: "rgba(139,38,74,0.1)",
                              margin: "4px 0",
                            }}
                          />
                        )}
                      </div>
                      {/* Content */}
                      <div style={{ flex: 1, paddingBottom: isLast ? "0" : "16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span
                            style={{
                              fontSize: "13px",
                              fontWeight: "700",
                              color: dotColor,
                            }}
                          >
                            {statusLabel}
                          </span>
                          {r.statusLama && (
                            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                              dari <em>{statusLamaLabel}</em>
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "var(--text-muted)",
                            marginTop: "2px",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <Clock size={10} />
                          <span>
                            {new Date(r.createdAt).toLocaleString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        {r.catatan && (
                          <div
                            style={{
                              marginTop: "6px",
                              padding: "8px 12px",
                              background: isBatal ? "rgba(220,38,38,0.05)" : "rgba(139,38,74,0.04)",
                              borderRadius: "8px",
                              fontSize: "12px",
                              color: "#374151",
                              borderLeft: `3px solid ${dotColor}`,
                            }}
                          >
                            {isBatal && (
                              <span style={{ fontWeight: "700", color: "#DC2626", marginRight: "6px" }}>
                                Alasan:
                              </span>
                            )}
                            {r.catatan}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Items */}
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
                padding: "20px 24px",
                borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
                background: "#FDFBF9",
              }}
            >
              <h3
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: "#3D3530",
                  fontFamily: "var(--font-playfair), serif",
                  margin: 0,
                }}
              >
                Rincian Item Rangkaian Bunga
              </h3>
            </div>

            <div style={{ padding: "0 24px" }}>
              {(order.items || []).map((item: any, i: number) => {
                const itemImg = item.image || "/images/black-rose-bouquet.jpg";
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
                        width: "60px",
                        height: "60px",
                        borderRadius: "14px",
                        overflow: "hidden",
                        background: "#F8F5F0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        border: "1px solid rgba(139, 38, 74, 0.08)",
                        position: "relative",
                      }}
                    >
                      <Image
                        src={resolveImageUrl(itemImg)}
                        alt={item.productName}
                        fill
                        sizes="60px"
                        style={{ objectFit: "cover" }}
                        unoptimized
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "14px", fontWeight: "700", color: "#3D3530" }}>
                        {item.productName}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "3px" }}>
                        Kode: {item.productCode || "-"} {item.variantName && item.variantName !== "-" ? `· Varian: ${item.variantName}` : ""}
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
                        {formatPrice(item.subtotal || item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals Breakdown */}
            <div
              style={{
                padding: "20px 24px",
                borderTop: "1px solid rgba(139, 38, 74, 0.08)",
                background: "#F8F5F0",
              }}
            >
              {[
                { label: "Subtotal Produk", value: formatPrice(order.subtotal || order.total) },
                ...(order.discount > 0 ? [{ label: "Diskon Promo", value: `–${formatPrice(order.discount)}`, color: "#059669" }] : []),
                { label: "Biaya Pengiriman", value: order.shippingCost > 0 ? formatPrice(order.shippingCost) : "Gratis Ongkir" },
              ].map((row) => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>{row.label}</span>
                  <span style={{ fontSize: "13px", fontWeight: "600", color: (row as any).color || "var(--text-primary)" }}>
                    {row.value}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: "14px",
                  marginTop: "8px",
                  borderTop: "1.5px solid rgba(139, 38, 74, 0.12)",
                }}
              >
                <span style={{ fontSize: "15px", fontWeight: "700", color: "#3D3530" }}>Total Pembayaran</span>
                <span
                  style={{
                    fontSize: "19px",
                    fontWeight: "800",
                    color: "#8B264A",
                    fontFamily: "var(--font-playfair), serif",
                  }}
                >
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes & Greetings */}
          {(order.greetingMessage || order.specialNotes) && (
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                border: "1px solid rgba(139, 38, 74, 0.08)",
                padding: "24px",
                boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
              }}
            >
              <h3
                style={{
                  fontSize: "15px",
                  fontWeight: "700",
                  color: "#3D3530",
                  marginBottom: "16px",
                  fontFamily: "var(--font-playfair), serif",
                  margin: "0 0 16px 0",
                }}
              >
                Catatan & Pesan Kartu Ucapan
              </h3>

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
                    <MessageSquareQuote size={14} color="#8B264A" />
                    <span>Pesan Kartu Ucapan Pelanggan</span>
                  </div>
                  <div
                    style={{
                      fontSize: "13.5px",
                      color: "#3D3530",
                      background: "#F8F5F0",
                      padding: "14px 18px",
                      borderRadius: "14px",
                      fontStyle: "italic",
                      border: "1px solid rgba(139, 38, 74, 0.08)",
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
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: "4px",
                    }}
                  >
                    Catatan Pengiriman / Tambahan
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                    {order.specialNotes}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Foto Bukti Hasil Rangkaian Florist */}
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
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "10px",
                    background: "rgba(139, 38, 74, 0.08)",
                    color: "#8B264A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Camera size={18} />
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: "15px",
                      fontWeight: "700",
                      color: "#3D3530",
                      fontFamily: "var(--font-playfair), serif",
                      margin: 0,
                    }}
                  >
                    Foto Bukti Hasil Rangkaian Florist
                  </h3>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", marginTop: "2px" }}>
                    Dokumentasi fisik & kontrol kualitas (QC) sebelum diserahkan ke kurir
                  </div>
                </div>
              </div>

              {order.fotoRangkaian && order.fotoRangkaian.length > 0 && (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "4px 12px",
                    borderRadius: "100px",
                    background: "#ECFDF5",
                    color: "#059669",
                    fontSize: "11px",
                    fontWeight: "700",
                    border: "1px solid #A7F3D0",
                  }}
                >
                  <CheckCircle2 size={13} />
                  <span>{order.fotoRangkaian.length} Foto Terupload</span>
                </span>
              )}
            </div>

            {order.fotoRangkaian && order.fotoRangkaian.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "16px",
                  }}
                >
                  {order.fotoRangkaian.map(
                    (
                      foto: {
                        id?: string;
                        url: string;
                        keterangan?: string;
                        createdAt?: string;
                        staffName?: string;
                      },
                      fIdx: number
                    ) => (
                    <div
                      key={foto.id || fIdx}
                      onClick={() => setSelectedPhotoIndex(fIdx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedPhotoIndex(fIdx);
                        }
                      }}
                      title="Klik untuk melihat foto secara detail"
                      style={{
                        borderRadius: "14px",
                        overflow: "hidden",
                        border: "1px solid rgba(139, 38, 74, 0.12)",
                        background: "#F8F5F0",
                        cursor: "pointer",
                        transition: "transform 0.15s ease, box-shadow 0.15s ease",
                      }}
                      className="admin-foto-card"
                    >
                      <div
                        style={{
                          position: "relative",
                          width: "100%",
                          height: "180px",
                          background: "#E5E7EB",
                        }}
                      >
                        <Image
                          src={resolveImageUrl(foto.url)}
                          alt={`Hasil Rangkaian ${order.orderNumber}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 300px"
                          style={{ objectFit: "cover" }}
                          unoptimized
                        />
                        <span
                          style={{
                            position: "absolute",
                            right: "10px",
                            bottom: "10px",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            padding: "5px 10px",
                            borderRadius: "100px",
                            background: "rgba(42, 26, 32, 0.78)",
                            color: "#FFFFFF",
                            fontSize: "11px",
                            fontWeight: "700",
                            backdropFilter: "blur(4px)",
                          }}
                        >
                          <ZoomIn size={12} />
                          <span>Lihat Detail</span>
                        </span>
                      </div>
                      <div style={{ padding: "12px 14px" }}>
                        <div style={{ fontSize: "12px", fontWeight: "700", color: "#3D3530" }}>
                          {foto.keterangan || "Hasil Rangkaian Buket Selesai"}
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "var(--text-muted)",
                            marginTop: "4px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <span>Dirangkai: {foto.staffName || "Florist"}</span>
                          {foto.createdAt && <span>{formatDateTime(foto.createdAt)}</span>}
                        </div>
                        <div
                          style={{
                            marginTop: "10px",
                            paddingTop: "8px",
                            borderTop: "1px solid rgba(139, 38, 74, 0.08)",
                            display: "flex",
                            gap: "6px",
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadFoto(foto.url, fIdx);
                            }}
                            disabled={downloadingPhotoIdx === fIdx}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "5px 10px",
                              borderRadius: "8px",
                              border: "1px solid rgba(139, 38, 74, 0.25)",
                              background: "#FFFFFF",
                              color: "#8B264A",
                              fontSize: "11px",
                              fontWeight: "700",
                              cursor: downloadingPhotoIdx === fIdx ? "wait" : "pointer",
                            }}
                          >
                            {downloadingPhotoIdx === fIdx ? (
                              <Loader2 size={11} className="animate-spin" />
                            ) : (
                              <Download size={11} />
                            )}
                            <span>{downloadingPhotoIdx === fIdx ? "Mengunduh..." : "Unduh"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyFoto(foto.url, fIdx);
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "5px 10px",
                              borderRadius: "8px",
                              border: "1px solid rgba(91, 117, 93, 0.25)",
                              background: "#FFFFFF",
                              color: "#5B755D",
                              fontSize: "11px",
                              fontWeight: "700",
                              cursor: "pointer",
                            }}
                          >
                            <Copy size={11} />
                            <span>Salin</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tombol Kirim Foto Bukti ke WA Pelanggan */}
                {order.customerPhone && (() => {
                  const safeWaPhotoIdx =
                    selectedWaPhotoIdx < order.fotoRangkaian.length ? selectedWaPhotoIdx : 0;
                  const chosenFoto = order.fotoRangkaian[safeWaPhotoIdx];

                  return (
                    <div
                      style={{
                        background: "#F0FDF4",
                        borderRadius: "14px",
                        padding: "14px 18px",
                        border: "1px solid #BBF7D0",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "12px",
                        }}
                      >
                        <div style={{ flex: 1, minWidth: "220px" }}>
                          <div style={{ fontSize: "12.5px", fontWeight: "700", color: "#166534" }}>
                            Kirim Konfirmasi Hasil Bunga ke Pelanggan
                          </div>
                          <div style={{ fontSize: "11px", color: "#15803D", marginTop: "2px", lineHeight: "1.45" }}>
                            Foto otomatis disalin ke clipboard (tinggal tekan <strong>Ctrl+V</strong> di chat WhatsApp) beserta caption pesan konfirmasi.
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            onClick={() => chosenFoto?.url && handleCopyFoto(chosenFoto.url, safeWaPhotoIdx)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              background: "#FFFFFF",
                              color: "#166534",
                              border: "1px solid #86EFAC",
                              padding: "8px 14px",
                              borderRadius: "100px",
                              fontSize: "12px",
                              fontWeight: "700",
                              cursor: "pointer",
                            }}
                          >
                            <Copy size={13} />
                            <span>Salin Foto</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleKirimFotoWa(safeWaPhotoIdx)}
                            disabled={sendingWaPhoto}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              background: "#25D366",
                              color: "white",
                              border: "none",
                              padding: "8px 18px",
                              borderRadius: "100px",
                              fontSize: "12px",
                              fontWeight: "700",
                              cursor: sendingWaPhoto ? "wait" : "pointer",
                              opacity: sendingWaPhoto ? 0.8 : 1,
                              boxShadow: "0 2px 8px rgba(37, 211, 102, 0.3)",
                            }}
                          >
                            {sendingWaPhoto ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <MessageCircle size={14} />
                            )}
                            <span>{sendingWaPhoto ? "Menyiapkan Foto..." : "Kirim Foto via WhatsApp"}</span>
                          </button>
                        </div>
                      </div>

                      {order.fotoRangkaian.length > 1 && (
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "11px", fontWeight: "700", color: "#166534" }}>
                            Pilih foto yang disalin:
                          </span>
                          {order.fotoRangkaian.map((_: unknown, idx: number) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedWaPhotoIdx(idx)}
                              style={{
                                padding: "3px 10px",
                                borderRadius: "100px",
                                border:
                                  safeWaPhotoIdx === idx
                                    ? "1px solid #16A34A"
                                    : "1px solid rgba(22, 163, 74, 0.25)",
                                background: safeWaPhotoIdx === idx ? "#16A34A" : "#FFFFFF",
                                color: safeWaPhotoIdx === idx ? "#FFFFFF" : "#166534",
                                fontSize: "11px",
                                fontWeight: "700",
                                cursor: "pointer",
                              }}
                            >
                              Foto {idx + 1}
                            </button>
                          ))}
                        </div>
                      )}

                      {waManualUrl && (
                        <div style={{ fontSize: "11.5px", color: "#166534" }}>
                          Browser memblokir tab otomatis?{" "}
                          <a
                            href={waManualUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: "800", color: "#15803D", textDecoration: "underline" }}
                          >
                            Klik di sini untuk buka WhatsApp sekarang →
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div
                style={{
                  background: "#F8F5F0",
                  borderRadius: "14px",
                  padding: "24px",
                  textAlign: "center",
                  border: "1px dashed rgba(139, 38, 74, 0.15)",
                }}
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    background: "white",
                    color: "var(--text-muted)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 10px",
                  }}
                >
                  <Camera size={20} />
                </div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: "#3D3530" }}>
                  Belum Ada Foto Bukti Rangkaian
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--text-muted)",
                    marginTop: "4px",
                    maxWidth: "420px",
                    margin: "4px auto 0",
                    lineHeight: "1.5",
                  }}
                >
                  Staf florist yang ditugaskan akan mengunggah foto buket fisik melalui menu Staf setelah bunga selesai
                  dirangkai untuk verifikasi kualitas (QC) sebelum dikirimkan ke pelanggan.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Status Indicators */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              border: "1px solid rgba(139, 38, 74, 0.08)",
              padding: "20px",
              boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
            }}
          >
            <div style={{ marginBottom: "16px" }}>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  color: "var(--text-muted)",
                  marginBottom: "8px",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Status Pesanan
              </div>
              <span
                style={{
                  display: "inline-block",
                  padding: "6px 14px",
                  borderRadius: "100px",
                  fontSize: "12px",
                  fontWeight: "700",
                  background: statusColor.bg,
                  color: statusColor.text,
                  border: `1px solid ${statusColor.border}`,
                }}
              >
                {statusLabel}
              </span>
            </div>

            <div>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  color: "var(--text-muted)",
                  marginBottom: "8px",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Status Pembayaran
              </div>
              <span
                style={{
                  display: "inline-block",
                  padding: "6px 14px",
                  borderRadius: "100px",
                  fontSize: "12px",
                  fontWeight: "700",
                  background: payColor.bg,
                  color: payColor.text,
                  border: `1px solid ${payColor.border}`,
                }}
              >
                {PAYMENT_STATUS_LABELS[order.paymentStatus as PaymentStatus] || order.paymentStatus}
              </span>
            </div>

            {normalizedStatus === "DIKONFIRMASI" && !staff && (
              <div
                style={{
                  marginTop: "14px",
                  padding: "11px 13px",
                  borderRadius: "12px",
                  background: "#FFFBEB",
                  border: "1px solid #FDE68A",
                  fontSize: "12px",
                  color: "#92400E",
                  lineHeight: 1.5,
                }}
              >
                Pembayaran telah terverifikasi. Tugaskan <strong>Staf Florist</strong> di bawah agar pesanan segera dirangkai.
              </div>
            )}

            {normalizedStatus === "SEDANG_DIPROSES" && (
              <div
                style={{
                  marginTop: "14px",
                  padding: "11px 13px",
                  borderRadius: "12px",
                  background: "rgba(91, 117, 93, 0.08)",
                  border: "1px solid rgba(91, 117, 93, 0.2)",
                  fontSize: "12px",
                  color: "#435A45",
                  lineHeight: 1.5,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "8px",
                }}
              >
                <Flower2 size={15} style={{ flexShrink: 0, marginTop: "2px" }} />
                <span>
                  Staf florist sedang merangkai pesanan ini. Pengiriman dapat disiapkan setelah Staf mengonfirmasi <strong>Siap Dikirim</strong>.
                </span>
              </div>
            )}

            {normalizedStatus === "SIAP_DIKIRIM" && (
              <div
                style={{
                  marginTop: "14px",
                  padding: "13px",
                  borderRadius: "14px",
                  background: "#F0F9FF",
                  border: "1px solid #BAE6FD",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div style={{ fontSize: "12px", color: "#0369A1", lineHeight: 1.5, fontWeight: "600" }}>
                  Staf sudah selesai merangkai &amp; mengunggah bukti QC. Pesanan siap dipersiapkan untuk pengiriman oleh Admin.
                </div>
                <button
                  type="button"
                  onClick={() => applyStatusChange("DALAM_PENGIRIMAN", "Pesanan dipersiapkan dan mulai dikirim oleh Admin")}
                  disabled={isUpdating}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "7px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "none",
                    background: "#0284C7",
                    color: "#FFFFFF",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    cursor: isUpdating ? "wait" : "pointer",
                    opacity: isUpdating ? 0.7 : 1,
                    boxShadow: "0 4px 12px rgba(2, 132, 199, 0.25)",
                  }}
                >
                  {isUpdating ? <Loader2 size={14} className="animate-spin" /> : <Truck size={14} />}
                  <span>Persiapkan &amp; Mulai Pengiriman</span>
                </button>
              </div>
            )}

            {normalizedStatus === "DALAM_PENGIRIMAN" && (
              <div
                style={{
                  marginTop: "14px",
                  padding: "13px",
                  borderRadius: "14px",
                  background: "#ECFDF5",
                  border: "1px solid #A7F3D0",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div style={{ fontSize: "12px", color: "#047857", lineHeight: 1.5, fontWeight: "600" }}>
                  Pesanan sedang dalam pengiriman. Tandai selesai setelah rangkaian diterima pelanggan.
                </div>
                <button
                  type="button"
                  onClick={() => applyStatusChange("SELESAI", "Pesanan telah dikirim dan diterima pelanggan")}
                  disabled={isUpdating}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "7px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "none",
                    background: "#059669",
                    color: "#FFFFFF",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    cursor: isUpdating ? "wait" : "pointer",
                    opacity: isUpdating ? 0.7 : 1,
                    boxShadow: "0 4px 12px rgba(5, 150, 105, 0.25)",
                  }}
                >
                  {isUpdating ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                  <span>Konfirmasi Pesanan Selesai</span>
                </button>
              </div>
            )}
          </div>

          {/* Customer & Delivery Data */}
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
                justifyContent: "space-between",
                marginBottom: "16px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <User size={16} color="#8B264A" />
                <h4
                  style={{
                    fontSize: "14px",
                    fontWeight: "700",
                    color: "#3D3530",
                    margin: 0,
                    fontFamily: "var(--font-playfair), serif",
                  }}
                >
                  Data Pemesan & Pengiriman
                </h4>
              </div>
            </div>

            {[
              { label: "Nama Pelanggan", value: order.customerName },
              { label: "Kontak / WhatsApp", value: order.customerPhone, isPhone: true },
              { label: "Alamat Pengiriman", value: order.recipientAddress },
              {
                label: "Waktu Pengiriman",
                value: `${order.deliveryDate ? formatDate(order.deliveryDate) : "-"} (${order.deliveryTime || "Reguler"})`,
              },
            ].map((item) => (
              <div key={item.label} style={{ marginBottom: "14px" }}>
                <div
                  style={{
                    fontSize: "10.5px",
                    fontWeight: "700",
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "3px",
                  }}
                >
                  {item.label}
                </div>
                <div style={{ fontSize: "13px", color: "var(--text-primary)", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>{item.value}</span>
                  {item.isPhone && order.customerPhone && (
                    <a
                      href={waCustomerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        background: "#25D366",
                        color: "white",
                        padding: "2px 8px",
                        borderRadius: "100px",
                        fontSize: "10.5px",
                        fontWeight: "700",
                        textDecoration: "none",
                      }}
                      title="Chat WhatsApp Pelanggan"
                    >
                      <MessageCircle size={11} /> WA
                    </a>
                  )}
                </div>
              </div>
            ))}

            {order.customerPhone && (
              <a
                href={waNotaUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  background: "#25D366",
                  color: "white",
                  fontSize: "12.5px",
                  fontWeight: "700",
                  textDecoration: "none",
                  marginTop: "16px",
                  boxShadow: "0 4px 12px rgba(37, 211, 102, 0.2)",
                  transition: "opacity 0.2s ease",
                }}
                className="hover:opacity-95"
              >
                <MessageCircle size={15} />
                <span>Kirim Nota via WhatsApp</span>
              </a>
            )}
          </div>

          {/* Payment Card */}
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
                  margin: 0,
                  fontFamily: "var(--font-playfair), serif",
                }}
              >
                Informasi Pembayaran
              </h4>
            </div>

            {[
              { label: "Metode Bayar", value: order.paymentMethod || "Transfer Manual BCA/Mandiri" },
              { label: "Waktu Bayar", value: order.paymentDate ? formatDate(order.paymentDate) : "Menunggu Konfirmasi" },
              { label: "Total Nominal", value: formatPrice(order.total) },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                  paddingBottom: "8px",
                  borderBottom: "1px solid rgba(139, 38, 74, 0.04)",
                }}
              >
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{item.label}</span>
                <span style={{ fontSize: "12.5px", fontWeight: "700", color: "var(--text-primary)" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Assigned Staff */}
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
              <Users size={16} color="#8B264A" />
              <h4
                style={{
                  fontSize: "14px",
                  fontWeight: "700",
                  color: "#3D3530",
                  margin: 0,
                  fontFamily: "var(--font-playfair), serif",
                }}
              >
                Florist / Staf Penanggung Jawab
              </h4>
            </div>

            {staff ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  background: "#F8F5F0",
                  padding: "12px 14px",
                  borderRadius: "14px",
                  border: "1px solid rgba(139, 38, 74, 0.08)",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #8B264A 0%, #3D3530 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "13px",
                    fontWeight: "800",
                    color: "white",
                    flexShrink: 0,
                  }}
                >
                  {(staff.name || staff.nama || "FL")[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#3D3530" }}>
                    {staff.name || staff.nama}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", marginTop: "2px" }}>
                    {staff.phone || staff.telepon || "Florist Aktif Floriva"}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: "700",
                    padding: "3px 8px",
                    borderRadius: "100px",
                    background: "rgba(91,117,93,0.15)",
                    color: "#5B755D",
                  }}
                >
                  Ditugaskan
                </span>
              </div>
            ) : (
              <div
                style={{
                  fontSize: "12.5px",
                  color: "var(--text-muted)",
                  padding: "14px",
                  borderRadius: "12px",
                  background: "#F8F5F0",
                  textAlign: "center",
                  marginBottom: "12px",
                  border: "1px dashed rgba(139, 38, 74, 0.15)",
                }}
              >
                Belum ditugaskan ke florist khusus
              </div>
            )}

            <button
              type="button"
              onClick={openAssignModal}
              style={{
                width: "100%",
                justifyContent: "center",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                border: "1.5px solid rgba(139,38,74,0.25)",
                color: "#8B264A",
                background: "rgba(139,38,74,0.04)",
                fontWeight: "700",
                fontSize: "13px",
                borderRadius: "12px",
                padding: "10px 14px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              className="hover:bg-[#8B264A] hover:text-white"
            >
              <UserPlus size={15} />
              <span>{staff ? "Ubah Florist Penanggung Jawab" : "+ Tugaskan Florist Sekarang"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal Update Status */}
      {statusModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(18, 14, 16, 0.72)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            zIndex: 99999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px 16px",
          }}
          onClick={() => setStatusModalOpen(false)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "24px",
              maxWidth: "580px",
              width: "100%",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 25px 70px -15px rgba(0, 0, 0, 0.4)",
              overflow: "hidden",
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Modal Header (Pinned) ── */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "18px 24px",
                borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
                background: "#FAF7F2",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    background: "#FDF2F4",
                    border: "1px solid rgba(139, 38, 74, 0.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#8B264A",
                  }}
                >
                  <RefreshCw size={17} />
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: "16px",
                      fontWeight: "700",
                      color: "#3D3530",
                      margin: 0,
                      fontFamily: "var(--font-playfair), serif",
                    }}
                  >
                    Perbarui Status Pesanan
                  </h3>
                  <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--text-muted)" }}>
                    Pesanan <strong>#{order.orderNumber}</strong> • Status saat ini:{" "}
                    <span style={{ color: "#8B264A", fontWeight: "600" }}>
                      {ORDER_STATUS_LABELS[order.status as OrderStatus] || order.status}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "8px",
                  background: "transparent",
                  border: "1px solid rgba(0,0,0,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "var(--text-muted)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* ── Modal Body (Scrollable) ── */}
            <div
              style={{
                padding: "20px 24px",
                overflowY: "auto",
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: "18px",
              }}
            >
              {/* Alur Tahapan Pesanan (Grid 2 Kolom) */}
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "11px",
                    fontWeight: "800",
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: "10px",
                  }}
                >
                  Pilih Tahapan Alur Pesanan
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px",
                  }}
                >
                  {PROGRESS_FLOW.map((st, i) => {
                    const isSelected = normalizeOrderStatus(selectedStatus) === st;
                    const isCurrent = normalizedStatus === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSelectedStatus(st)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "10px 12px",
                          borderRadius: "12px",
                          border: isSelected ? "2px solid #8B264A" : "1.5px solid rgba(0,0,0,0.08)",
                          background: isSelected ? "#FDF2F4" : "#FFFFFF",
                          cursor: "pointer",
                          textAlign: "left",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <div
                          style={{
                            width: "22px",
                            height: "22px",
                            borderRadius: "50%",
                            background: isSelected ? "#8B264A" : "rgba(0,0,0,0.05)",
                            color: isSelected ? "white" : "var(--text-muted)",
                            fontSize: "11px",
                            fontWeight: "700",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {isSelected ? <Check size={13} strokeWidth={3} /> : i + 1}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: isSelected ? "700" : "600",
                              color: isSelected ? "#8B264A" : "#3D3530",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {ORDER_STATUS_LABELS[st] || st}
                          </div>
                          {isCurrent && (
                            <span style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: "500" }}>
                              (Saat ini)
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Opsi Pembatalan */}
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "11px",
                    fontWeight: "800",
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: "8px",
                  }}
                >
                  Opsi Pembatalan
                </label>
                <button
                  type="button"
                  onClick={() => setSelectedStatus("DIBATALKAN")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "12px",
                    border: selectedStatus === "DIBATALKAN" ? "2px solid #DC2626" : "1.5px solid rgba(220,38,38,0.2)",
                    background: selectedStatus === "DIBATALKAN" ? "#FEF2F2" : "#FFFBFB",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div
                      style={{
                        width: "26px",
                        height: "26px",
                        borderRadius: "8px",
                        background: selectedStatus === "DIBATALKAN" ? "#DC2626" : "rgba(220,38,38,0.1)",
                        color: selectedStatus === "DIBATALKAN" ? "white" : "#DC2626",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <XCircle size={15} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: "12.5px",
                          fontWeight: "700",
                          color: "#DC2626",
                        }}
                      >
                        Batalkan Pesanan (DIBATALKAN)
                      </div>
                      <div style={{ fontSize: "11px", color: "#991B1B" }}>
                        Pesanan dinyatakan batal dan wajib menyertakan alasan pembatalan
                      </div>
                    </div>
                  </div>
                  {selectedStatus === "DIBATALKAN" && <Check size={16} color="#DC2626" strokeWidth={2.5} />}
                </button>
              </div>

              {/* Form Input Catatan / Alasan */}
              <div
                style={{
                  background: selectedStatus === "DIBATALKAN" ? "#FEF2F2" : "#FDFBF9",
                  border: selectedStatus === "DIBATALKAN" ? "1.5px solid #FCA5A5" : "1px solid rgba(139,38,74,0.12)",
                  borderRadius: "14px",
                  padding: "14px 16px",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "11.5px",
                    fontWeight: "700",
                    color: selectedStatus === "DIBATALKAN" ? "#DC2626" : "#3D3530",
                    marginBottom: "6px",
                  }}
                >
                  <span>
                    {selectedStatus === "DIBATALKAN" ? "Alasan Pembatalan *" : "Catatan Perubahan Status"}
                  </span>
                  <span style={{ fontSize: "11px", fontWeight: "500", color: selectedStatus === "DIBATALKAN" ? "#DC2626" : "var(--text-muted)" }}>
                    {selectedStatus === "DIBATALKAN" ? "Wajib diisi sesuai PRD" : "Opsional"}
                  </span>
                </label>
                <textarea
                  value={catatanStatus}
                  onChange={(e) => setCatatanStatus(e.target.value)}
                  placeholder={
                    selectedStatus === "DIBATALKAN"
                      ? "Contoh: Pelanggan membatalkan pesanan, stok bunga mawar merah habis..."
                      : "Tambahkan catatan jika diperlukan..."
                  }
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: selectedStatus === "DIBATALKAN" && !catatanStatus.trim()
                      ? "1.5px solid #DC2626"
                      : "1px solid rgba(0,0,0,0.12)",
                    fontSize: "13px",
                    color: "#3D3530",
                    resize: "vertical",
                    fontFamily: "inherit",
                    outline: "none",
                    background: "#FFFFFF",
                    boxSizing: "border-box",
                  }}
                />
                {selectedStatus === "DIBATALKAN" && !catatanStatus.trim() && (
                  <p style={{ fontSize: "11px", color: "#DC2626", margin: "4px 0 0", fontWeight: "600" }}>
                    ⚠️ Alasan pembatalan wajib diisi sebelum menyimpan.
                  </p>
                )}
              </div>
            </div>

            {/* ── Modal Footer (Pinned) ── */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 24px",
                borderTop: "1px solid rgba(0,0,0,0.08)",
                background: "#FAF7F2",
              }}
            >
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Status:{" "}
                <strong style={{ color: selectedStatus === "DIBATALKAN" ? "#DC2626" : "#8B264A" }}>
                  {ORDER_STATUS_LABELS[selectedStatus as OrderStatus] || selectedStatus}
                </strong>
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  className="btn btn-ghost"
                  style={{ borderRadius: "10px", padding: "8px 16px", fontSize: "13px" }}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleUpdateStatus}
                  disabled={isUpdating}
                  className="btn btn-primary"
                  style={{
                    borderRadius: "10px",
                    padding: "8px 20px",
                    fontSize: "13px",
                    fontWeight: "700",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    background: selectedStatus === "DIBATALKAN" ? "#DC2626" : "#8B264A",
                  }}
                >
                  {isUpdating ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Check size={15} strokeWidth={2.5} />
                      <span>Simpan Perubahan</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Penugasan Staf Florist */}
      {assignModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "28px",
              maxWidth: "460px",
              width: "100%",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#3D3530", margin: 0, fontFamily: "var(--font-playfair), serif" }}>
                Tugaskan Florist / Staf
              </h3>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "18px" }}>
              Pilih staf florist yang bertanggung jawab untuk merangkai pesanan <strong>#{order.orderNumber}</strong>:
            </p>

            {loadingStaff ? (
              <div style={{ textAlign: "center", padding: "30px 0" }}>
                <Loader2 size={24} className="animate-spin" style={{ margin: "0 auto 8px", color: "#8B264A" }} />
                <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Memuat daftar florist...</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "320px", overflowY: "auto", marginBottom: "24px" }}>
                {/* Opsi Kosongkan */}
                <button
                  type="button"
                  onClick={() => setSelectedStaffId("")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    borderRadius: "12px",
                    border: selectedStaffId === "" ? "2px solid #8B264A" : "1px solid rgba(0,0,0,0.1)",
                    background: selectedStaffId === "" ? "#FDF2F4" : "white",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ fontSize: "13px", fontWeight: selectedStaffId === "" ? "700" : "500", color: selectedStaffId === "" ? "#8B264A" : "#6B7280" }}>
                    — Jangan Tugaskan (Kosongkan) —
                  </span>
                  {selectedStaffId === "" && <Check size={16} color="#8B264A" strokeWidth={2.5} />}
                </button>

                {staffList.map((st) => {
                  const sId = st.id;
                  const sName = st.nama || st.name;
                  const sPhone = st.telepon || st.phone || "-";
                  const isSelected = selectedStaffId === sId;

                  return (
                    <button
                      key={sId}
                      type="button"
                      onClick={() => setSelectedStaffId(sId)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: isSelected ? "2px solid #8B264A" : "1px solid rgba(0,0,0,0.1)",
                        background: isSelected ? "#FDF2F4" : "white",
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "all 0.15s",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div
                          style={{
                            width: "34px",
                            height: "34px",
                            borderRadius: "50%",
                            background: isSelected ? "#8B264A" : "rgba(139,38,74,0.1)",
                            color: isSelected ? "white" : "#8B264A",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "12px",
                            fontWeight: "800",
                          }}
                        >
                          {sName[0]}
                        </div>
                        <div>
                          <div style={{ fontSize: "13.5px", fontWeight: isSelected ? "700" : "600", color: isSelected ? "#8B264A" : "#3D3530" }}>
                            {sName}
                          </div>
                          <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                            {sPhone} {st.role ? `· ${st.role}` : ""}
                          </div>
                        </div>
                      </div>
                      {isSelected && <Check size={18} color="#8B264A" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="btn btn-ghost"
                style={{ borderRadius: "10px", padding: "8px 18px", fontSize: "13px" }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAssignStaff}
                disabled={isAssigning}
                className="btn btn-primary"
                style={{ borderRadius: "10px", padding: "8px 20px", fontSize: "13px", fontWeight: "700" }}
              >
                {isAssigning ? "Menyimpan..." : "Simpan Penugasan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Foto Bukti Hasil Rangkaian */}
      {selectedPhotoIndex !== null && order?.fotoRangkaian?.[selectedPhotoIndex] && (() => {
        const activeFoto = order.fotoRangkaian[selectedPhotoIndex];
        const totalFotos = order.fotoRangkaian.length;
        const activeFotoUrl = resolveImageUrl(activeFoto.url);

        return (
          <div
            onClick={() => setSelectedPhotoIndex(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15, 10, 12, 0.78)",
              backdropFilter: "blur(6px)",
              zIndex: 10000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#FFFFFF",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "720px",
                overflow: "hidden",
                boxShadow: "0 24px 64px rgba(0, 0, 0, 0.35)",
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: "14px 20px",
                  borderBottom: "1px solid #F2EDED",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "10px",
                      background: "rgba(139, 38, 74, 0.08)",
                      color: "#8B264A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Camera size={17} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", color: "#2A1A20" }}>
                      Detail Foto Bukti Rangkaian {totalFotos > 1 ? `(${selectedPhotoIndex + 1}/${totalFotos})` : ""}
                    </div>
                    <div style={{ fontSize: "11.5px", color: "#9E8A90" }}>
                      Pesanan #{order.orderNumber} · Dirangkai oleh {activeFoto.staffName || "Florist"}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPhotoIndex(null)}
                  aria-label="Tutup preview foto"
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "10px",
                    border: "1px solid #E8DDD9",
                    background: "#FAF7F2",
                    color: "#3D3530",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  <X size={17} />
                </button>
              </div>

              {/* Image Canvas */}
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "min(62vh, 480px)",
                  background: "#1A1615",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Image
                  src={activeFotoUrl}
                  alt={`Detail Hasil Rangkaian ${order.orderNumber}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 720px"
                  style={{ objectFit: "contain" }}
                  unoptimized
                />

                {totalFotos > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoIndex((selectedPhotoIndex - 1 + totalFotos) % totalFotos)}
                      aria-label="Foto sebelumnya"
                      style={{
                        position: "absolute",
                        left: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "38px",
                        height: "38px",
                        borderRadius: "50%",
                        border: "1px solid rgba(255,255,255,0.2)",
                        background: "rgba(0, 0, 0, 0.55)",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoIndex((selectedPhotoIndex + 1) % totalFotos)}
                      aria-label="Foto berikutnya"
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "38px",
                        height: "38px",
                        borderRadius: "50%",
                        border: "1px solid rgba(255,255,255,0.2)",
                        background: "rgba(0, 0, 0, 0.55)",
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {/* Footer Info & Actions */}
              <div
                style={{
                  padding: "16px 20px",
                  background: "#FAF7F2",
                  borderTop: "1px solid #E8DDD9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "16px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: 1, minWidth: "200px" }}>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#2A1A20" }}>
                    {activeFoto.keterangan || "Hasil Rangkaian Buket Selesai"}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#6B5660", marginTop: "3px" }}>
                    {activeFoto.createdAt ? `Diunggah pada ${formatDateTime(activeFoto.createdAt)}` : "Dokumentasi rangkaian florist"}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <a
                    href={toSameOriginImageUrl(activeFoto.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 12px",
                      borderRadius: "10px",
                      border: "1px solid rgba(139, 38, 74, 0.25)",
                      background: "#FFFFFF",
                      color: "#8B264A",
                      fontSize: "12px",
                      fontWeight: "700",
                      textDecoration: "none",
                    }}
                  >
                    <ExternalLink size={13} />
                    <span>Tab Baru</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyFoto(activeFoto.url, selectedPhotoIndex)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 12px",
                      borderRadius: "10px",
                      border: "1px solid rgba(91, 117, 93, 0.3)",
                      background: "#FFFFFF",
                      color: "#5B755D",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    <Copy size={13} />
                    <span>Salin Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadFoto(activeFoto.url, selectedPhotoIndex)}
                    disabled={downloadingPhotoIdx === selectedPhotoIndex}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 14px",
                      borderRadius: "10px",
                      border: "none",
                      background: "#8B264A",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: downloadingPhotoIdx === selectedPhotoIndex ? "wait" : "pointer",
                    }}
                  >
                    {downloadingPhotoIdx === selectedPhotoIndex ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Download size={13} />
                    )}
                    <span>{downloadingPhotoIdx === selectedPhotoIndex ? "Mengunduh..." : "Unduh"}</span>
                  </button>
                  {order.customerPhone && (
                    <button
                      type="button"
                      onClick={() => handleKirimFotoWa(selectedPhotoIndex)}
                      disabled={sendingWaPhoto}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "8px 14px",
                        borderRadius: "10px",
                        border: "none",
                        background: "#25D366",
                        color: "#FFFFFF",
                        fontSize: "12px",
                        fontWeight: "700",
                        cursor: sendingWaPhoto ? "wait" : "pointer",
                      }}
                    >
                      {sendingWaPhoto ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <MessageCircle size={13} />
                      )}
                      <span>Kirim ke WA</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Print Stylesheet khusus Cetak Nota / Invoice */}
      <style>{`
        .admin-foto-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(139, 38, 74, 0.12);
        }
        @media print {
          /* Sembunyikan elemen non-cetak */
          aside, nav, .admin-sidebar, header,
          #kirim-nota-wa-btn, #update-status-btn,
          button, .btn, a[href^="/admin"],
          .admin-shell-sidebar, .toast {
            display: none !important;
          }
          body, main, .admin-shell-main {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .admin-order-detail-grid {
            display: block !important;
          }
          div {
            box-shadow: none !important;
          }
        }
      `}</style>
    </AdminShell>
  );
}

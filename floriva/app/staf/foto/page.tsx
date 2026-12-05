"use client";

import StafShell from "@/components/staf/StafShell";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { formatDate } from "@/lib/admin-data";
import { useAuth } from "@/lib/auth-context";
import { stafPesananApi, stafFotoApi, uploadApi, Pesanan } from "@/lib/api";
import { resolveImageUrl } from "@/lib/data";
import {
  Camera,
  UploadCloud,
  ImagePlus,
  FolderOpen,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Layers,
  HardDrive,
  ImageIcon,
  CameraOff,
  RefreshCw,
  Loader2,
  X,
  ZoomIn,
} from "lucide-react";

type ApiFotoRangkaian = {
  id: string;
  pesananId?: string;
  url?: string | null;
  keterangan?: string | null;
  createdAt?: string;
  pesanan?: {
    nomorPesanan?: string;
    namaPelanggan?: string;
  };
};

type UploadedPhotoItem = {
  id: string;
  orderId?: string;
  orderNumber: string;
  time: string;
  image: string;
  keterangan?: string;
};

function StafFotoContent() {
  const searchParams = useSearchParams();
  const [selectedOrder, setSelectedOrder] = useState(() => searchParams.get("pesanan") || "");
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [keterangan, setKeterangan] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<UploadedPhotoItem | null>(null);

  const { token: contextToken, isLoading: authLoading } = useAuth();
  const [apiOrders, setApiOrders] = useState<Pesanan[]>([]);
  const [apiPhotos, setApiPhotos] = useState<ApiFotoRangkaian[]>([]);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getToken = useCallback((): string | null => {
    if (contextToken) return contextToken;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  }, [contextToken]);

  const loadData = useCallback(async (activeToken: string) => {
    const [ordersRes, fotosRes] = await Promise.allSettled([
      stafPesananApi.getMyOrders(activeToken),
      stafFotoApi.getMyFotos(activeToken),
    ]);

    if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)) {
      setApiOrders(ordersRes.value);
    }
    if (fotosRes.status === "fulfilled" && Array.isArray(fotosRes.value)) {
      setApiPhotos(fotosRes.value as ApiFotoRangkaian[]);
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    const activeToken = getToken();
    if (!activeToken) return;
    setLoading(true);
    try {
      await loadData(activeToken);
    } finally {
      setLoading(false);
    }
  }, [getToken, loadData]);

  useEffect(() => {
    if (authLoading) return;
    const activeToken = getToken();
    if (!activeToken) return;

    let cancelled = false;
    Promise.allSettled([
      stafPesananApi.getMyOrders(activeToken),
      stafFotoApi.getMyFotos(activeToken),
    ]).then(([ordersRes, fotosRes]) => {
      if (cancelled) return;
      if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)) {
        setApiOrders(ordersRes.value);
      }
      if (fotosRes.status === "fulfilled" && Array.isArray(fotosRes.value)) {
        setApiPhotos(fotosRes.value as ApiFotoRangkaian[]);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authLoading, getToken]);

  const handleFileChange = (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("Hanya berkas gambar (JPG, PNG, WEBP) yang diperbolehkan.", "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 10 MB per berkas.", "error");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const eligibleOrders = apiOrders
    .filter(
      (o) =>
        ![
          "SELESAI",
          "DIBATALKAN",
          "MENUNGGU_KONFIRMASI",
          "MENUNGGU_PEMBAYARAN",
          "DALAM_PENGIRIMAN",
        ].includes(o.statusPesanan)
    )
    .map((o) => ({
      id: o.id,
      orderNumber: o.nomorPesanan,
      customerName: o.namaPelanggan,
      status: o.statusPesanan,
      items: (o.itemPesanan || []).map((item) => ({
        productName: item.namaProduk,
        quantity: item.jumlah,
        price: item.harga,
      })),
      deliveryDate: o.tanggalPesan,
      catatan: o.catatan || "",
      alamatPengiriman: o.alamatPengiriman || "",
    }));

  const handleSubmitFoto = async () => {
    if (!selectedOrder) {
      showToast("Pilih pesanan yang difoto terlebih dahulu.", "error");
      return;
    }
    if (!selectedFile) {
      showToast("Pilih berkas foto hasil rangkaian dari perangkat Anda.", "error");
      return;
    }

    setUploading(true);
    const activeToken = getToken();

    try {
      if (activeToken) {
        // 1. Upload fisik berkas ke server
        const uploadRes = await uploadApi.uploadRangkaian(activeToken, selectedFile);
        const uploadedUrl = uploadRes.url;

        // 2. Simpan record FotoRangkaian ke database
        const savedPhoto = await stafFotoApi.upload(
          activeToken,
          selectedOrder,
          uploadedUrl,
          keterangan.trim() || "Hasil rangkaian buket bunga sesuai pesanan"
        );

        // 3. Update status pesanan jadi SIAP_DIKIRIM
        try {
          await stafPesananApi.updateStatus(activeToken, selectedOrder, "SIAP_DIKIRIM");
          setApiOrders((prev) =>
            prev.map((o) => (o.id === selectedOrder ? { ...o, statusPesanan: "SIAP_DIKIRIM" } : o))
          );
        } catch {
          // Silent jika gagal
        }

        setApiPhotos((prev) => [savedPhoto as ApiFotoRangkaian, ...prev]);
      } else {
        // Fallback state jika demo offline
        const targetOrder = eligibleOrders.find((o) => o.id === selectedOrder);
        setApiPhotos((prev) => [
          {
            id: `p-${Date.now()}`,
            url: previewUrl,
            keterangan: keterangan.trim() || "Hasil rangkaian buket bunga sesuai pesanan",
            createdAt: new Date().toISOString(),
            pesanan: {
              nomorPesanan: targetOrder?.orderNumber || "FLV-ORDER",
              namaPelanggan: targetOrder?.customerName || "Pelanggan",
            },
          },
          ...prev,
        ]);
      }

      showToast("Foto berhasil diunggah! Bukti rangkaian dikirim ke admin.", "success");
      setSelectedFile(null);
      setPreviewUrl(null);
      setKeterangan("");
      setSelectedOrder("");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Gagal mengunggah foto. Silakan coba lagi.", "error");
    } finally {
      setUploading(false);
    }
  };

  // Uploaded photos history
  const displayPhotos: UploadedPhotoItem[] = apiPhotos.map((p) => ({
    id: p.id,
    orderId: p.pesananId,
    orderNumber: p.pesanan?.nomorPesanan || "FLV-ORDER",
    time: p.createdAt
      ? new Date(p.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
      : "Baru saja",
    image: p.url ? resolveImageUrl(p.url) : "/images/black-rose-bouquet.jpg",
    keterangan: p.keterangan || undefined,
  }));

  const selectedOrderDetail = eligibleOrders.find((o) => o.id === selectedOrder);

  return (
    <StafShell
      title="Foto Rangkaian"
      subtitle="Unggah dokumentasi hasil rangkaian bunga sebelum dikirim"
      actions={
        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            background: "transparent",
            color: "#5B755D",
            borderRadius: "10px",
            padding: "8px 14px",
            fontWeight: "700",
            fontSize: "13px",
            border: "1.5px solid rgba(91, 117, 93, 0.3)",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <RefreshCw size={14} style={loading ? { animation: "spin 1s linear infinite" } : {}} />
          <span>Refresh</span>
        </button>
      }
    >
      <div className="staf-foto-layout">
        {/* Main Upload Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: 0 }}>
          {/* Step 1: Select Order */}
          <div
            className="staf-foto-card"
            style={{
              background: "#FFFFFF",
              borderRadius: "16px",
              border: "1px solid rgba(91, 117, 93, 0.14)",
              padding: "20px",
              boxShadow: "0 2px 12px rgba(61, 53, 48, 0.04)",
              minWidth: 0,
            }}
          >
            <h2
              style={{
                fontSize: "14px",
                fontWeight: "700",
                color: "#2A1A20",
                fontFamily: "inherit",
                margin: "0 0 12px 0",
              }}
            >
              1. Pilih Pesanan yang Selesai Dirangkai
            </h2>

            <select
              value={selectedOrder}
              onChange={(e) => setSelectedOrder(e.target.value)}
              className="staf-foto-select"
              id="select-pesanan-foto"
            >
              <option value="">— Pilih pesanan bunga yang difoto —</option>
              {eligibleOrders.map((o) => {
                const productSummary = o.items.map((i) => i.productName).join(", ");
                const truncatedSummary =
                  productSummary.length > 42 ? `${productSummary.slice(0, 42)}...` : productSummary;
                return (
                  <option key={o.id} value={o.id}>
                    {o.orderNumber} · {truncatedSummary || "Pesanan"} · {formatDate(o.deliveryDate)}
                  </option>
                );
              })}
            </select>

            {selectedOrderDetail && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "12px 14px",
                  borderRadius: "12px",
                  background: "#F8F5F0",
                  border: "1px solid rgba(91, 117, 93, 0.16)",
                }}
              >
                <div style={{ fontSize: "13px", color: "#2A1A20" }}>
                  <div
                    style={{
                      fontWeight: "800",
                      color: "#5B755D",
                      fontFamily: "monospace",
                      fontSize: "13px",
                    }}
                  >
                    {selectedOrderDetail.orderNumber}
                  </div>
                  <div style={{ marginTop: "3px", fontWeight: "600", fontSize: "13px" }}>
                    {selectedOrderDetail.items.map((i) => `${i.productName} ×${i.quantity}`).join(" + ")}
                  </div>
                  <div style={{ marginTop: "4px", fontSize: "12px", color: "#6B5660" }}>
                    Penerima: {selectedOrderDetail.customerName} · Jadwal: {formatDate(selectedOrderDetail.deliveryDate)}
                  </div>
                  {selectedOrderDetail.catatan && (
                    <div
                      style={{
                        marginTop: "8px",
                        padding: "6px 10px",
                        borderRadius: "8px",
                        background: "#FFFBEB",
                        color: "#92400E",
                        fontSize: "12px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        border: "1px solid #FDE68A",
                        maxWidth: "100%",
                      }}
                    >
                      <AlertTriangle size={13} color="#D97706" style={{ flexShrink: 0 }} />
                      <span>Catatan: {selectedOrderDetail.catatan}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Upload Zone */}
          <div
            className="staf-foto-card"
            style={{
              background: "#FFFFFF",
              borderRadius: "16px",
              border: "1px solid rgba(91, 117, 93, 0.14)",
              padding: "20px",
              boxShadow: "0 2px 12px rgba(61, 53, 48, 0.04)",
              minWidth: 0,
            }}
          >
            <h2
              style={{
                fontSize: "14px",
                fontWeight: "700",
                color: "#2A1A20",
                fontFamily: "inherit",
                margin: "0 0 12px 0",
              }}
            >
              2. Upload Dokumentasi Foto Rangkaian
            </h2>

            {/* Drop zone / Image Preview */}
            {previewUrl ? (
              <div
                className="staf-foto-preview-box"
                style={{
                  border: "1.5px solid #5B755D",
                  borderRadius: "14px",
                  padding: "14px",
                  background: "rgba(91, 117, 93, 0.05)",
                  marginBottom: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "140px",
                    height: "105px",
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: "1px solid rgba(0, 0, 0, 0.08)",
                    flexShrink: 0,
                    background: "#F8F5F0",
                  }}
                >
                  <Image
                    src={previewUrl}
                    alt="Preview foto buket"
                    fill
                    sizes="140px"
                    style={{ objectFit: "cover" }}
                    unoptimized
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: "700",
                      color: "#2A1A20",
                      marginBottom: "3px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {selectedFile?.name || "Foto terpilih"}
                  </div>
                  <div style={{ fontSize: "12px", color: "#6B5660", marginBottom: "10px" }}>
                    Ukuran: {selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : 0} MB · Siap dikirim
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    style={{
                      padding: "6px 14px",
                      borderRadius: "8px",
                      border: "1px solid rgba(220, 38, 38, 0.35)",
                      background: "#FFFFFF",
                      color: "#DC2626",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    Hapus / Ganti Foto
                  </button>
                </div>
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
                  border: `2px dashed ${dragOver ? "#5B755D" : "rgba(91, 117, 93, 0.28)"}`,
                  borderRadius: "14px",
                  padding: "24px 18px",
                  textAlign: "center",
                  background: dragOver ? "rgba(91, 117, 93, 0.06)" : "#F8F5F0",
                  transition: "all 0.2s ease",
                  cursor: "pointer",
                  marginBottom: "14px",
                }}
                id="foto-dropzone"
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "12px",
                    background: "#FFFFFF",
                    color: "#5B755D",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 10px",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
                  }}
                >
                  <Camera size={22} />
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: "700",
                    color: "#2A1A20",
                    marginBottom: "3px",
                  }}
                >
                  Seret &amp; Lepas Foto di Area Ini
                </div>
                <div style={{ fontSize: "12px", color: "#6B5660", marginBottom: "14px" }}>
                  Atau pilih berkas gambar langsung dari galeri perangkat Anda
                </div>
                <label
                  htmlFor="foto-input"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "8px 18px",
                    borderRadius: "10px",
                    border: "1.5px solid #5B755D",
                    background: "#FFFFFF",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    color: "#5B755D",
                    cursor: "pointer",
                    boxShadow: "0 2px 6px rgba(91, 117, 93, 0.12)",
                  }}
                >
                  <ImagePlus size={15} />
                  <span>Pilih Foto dari Galeri</span>
                </label>
                <input
                  id="foto-input"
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

            {/* Compact Spec Chips */}
            <div className="staf-foto-specs">
              {[
                { icon: ImageIcon, label: "Format: JPG, PNG, WEBP" },
                { icon: HardDrive, label: "Maks: 10 MB / foto" },
                { icon: Layers, label: "Batas: 5 foto / pesanan" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      background: "#F8F5F0",
                      borderRadius: "8px",
                      padding: "6px 10px",
                      border: "1px solid rgba(91, 117, 93, 0.1)",
                      fontSize: "11.5px",
                      fontWeight: "600",
                      color: "#6B5660",
                    }}
                  >
                    <Icon size={13} color="#5B755D" style={{ flexShrink: 0 }} />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Input Keterangan Foto */}
            <div style={{ marginBottom: "14px" }}>
              <label
                htmlFor="keterangan-foto"
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#6B5660",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Catatan / Keterangan Rangkaian (Opsional)
              </label>
              <input
                id="keterangan-foto"
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Contoh: Buket mawar merah pita satin hitam & kartu ucapan siap kirim"
                className="staf-foto-input"
              />
            </div>

            <button
              id="submit-foto-btn"
              type="button"
              onClick={handleSubmitFoto}
              disabled={!selectedOrder || !selectedFile || uploading}
              style={{
                width: "100%",
                padding: "11px 18px",
                borderRadius: "10px",
                border: "none",
                background: selectedOrder && selectedFile ? "#5B755D" : "#E5E7EB",
                color: selectedOrder && selectedFile ? "#FFFFFF" : "#9CA3AF",
                fontSize: "13.5px",
                fontWeight: "700",
                cursor: selectedOrder && selectedFile && !uploading ? "pointer" : "not-allowed",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: selectedOrder && selectedFile ? "0 4px 12px rgba(91, 117, 93, 0.25)" : "none",
                transition: "all 0.15s ease",
              }}
            >
              {uploading ? (
                <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />
              ) : (
                <UploadCloud size={16} />
              )}
              <span>{uploading ? "Sedang Mengunggah & Menyimpan..." : "Simpan & Kirim Foto ke Admin"}</span>
            </button>
          </div>
        </div>

        {/* Sidebar: Uploaded Photos History + Guidelines */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: 0 }}>
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "16px",
              border: "1px solid rgba(91, 117, 93, 0.14)",
              overflow: "hidden",
              boxShadow: "0 2px 12px rgba(61, 53, 48, 0.04)",
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                borderBottom: "1px solid rgba(91, 117, 93, 0.1)",
                background: "#FDFBF9",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                <FolderOpen size={16} color="#5B755D" style={{ flexShrink: 0 }} />
                <div>
                  <h3
                    style={{
                      fontSize: "13.5px",
                      fontWeight: "700",
                      color: "#2A1A20",
                      fontFamily: "inherit",
                      margin: 0,
                    }}
                  >
                    Dokumentasi Terupload
                  </h3>
                  <p style={{ fontSize: "11px", color: "#9E8A90", margin: "1px 0 0", lineHeight: 1.3 }}>
                    Foto yang telah dikirim ke Admin
                  </p>
                </div>
              </div>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "800",
                  color: "#5B755D",
                  background: "rgba(91, 117, 93, 0.12)",
                  padding: "2px 8px",
                  borderRadius: "100px",
                  flexShrink: 0,
                }}
              >
                {displayPhotos.length}
              </span>
            </div>

            <div style={{ maxHeight: "360px", overflowY: "auto" }}>
              {loading && displayPhotos.length === 0 ? (
                <div
                  style={{
                    padding: "28px 20px",
                    textAlign: "center",
                    color: "#9E8A90",
                    fontSize: "13px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                  <span>Memuat foto...</span>
                </div>
              ) : (
                <>
                  {displayPhotos.map((photo, i) => (
                    <div
                      key={photo.id || i}
                      style={{
                        padding: "12px 16px",
                        borderBottom: i < displayPhotos.length - 1 ? "1px solid rgba(91, 117, 93, 0.08)" : "none",
                        display: "flex",
                        gap: "12px",
                        alignItems: "center",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxPhoto(photo)}
                        title="Perbesar foto"
                        style={{
                          width: "52px",
                          height: "52px",
                          borderRadius: "10px",
                          overflow: "hidden",
                          background: "#F8F5F0",
                          position: "relative",
                          flexShrink: 0,
                          border: "1px solid rgba(91, 117, 93, 0.16)",
                          padding: 0,
                          cursor: "pointer",
                        }}
                      >
                        <Image
                          src={photo.image}
                          alt={photo.orderNumber}
                          fill
                          sizes="52px"
                          style={{ objectFit: "cover" }}
                          unoptimized
                        />
                        <span
                          style={{
                            position: "absolute",
                            right: "3px",
                            bottom: "3px",
                            width: "16px",
                            height: "16px",
                            borderRadius: "4px",
                            background: "rgba(42, 26, 32, 0.65)",
                            color: "#FFFFFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <ZoomIn size={10} />
                        </span>
                      </button>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
                          <span
                            style={{
                              fontSize: "12.5px",
                              fontWeight: "800",
                              color: "#5B755D",
                              fontFamily: "monospace",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {photo.orderNumber}
                          </span>
                          <span style={{ fontSize: "10.5px", color: "#9E8A90", flexShrink: 0 }}>
                            {photo.time}
                          </span>
                        </div>
                        {photo.keterangan && (
                          <div
                            style={{
                              fontSize: "11.5px",
                              color: "#6B5660",
                              marginTop: "2px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {photo.keterangan}
                          </div>
                        )}
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            marginTop: "5px",
                            padding: "2px 8px",
                            borderRadius: "100px",
                            background: "#ECFDF5",
                            border: "1px solid #A7F3D0",
                            fontSize: "10px",
                            fontWeight: "700",
                            color: "#059669",
                          }}
                        >
                          <CheckCircle2 size={10} />
                          <span>Terkirim ke Admin</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {displayPhotos.length === 0 && (
                    <div style={{ padding: "28px 20px", textAlign: "center" }}>
                      <CameraOff size={28} color="#9E8A90" style={{ margin: "0 auto 8px" }} />
                      <div style={{ fontSize: "12.5px", color: "#9E8A90" }}>Belum ada foto terupload</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Photography Guidelines Card */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "16px",
              border: "1px solid rgba(91, 117, 93, 0.14)",
              padding: "16px 18px",
              boxShadow: "0 2px 10px rgba(61, 53, 48, 0.03)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "13px",
                fontWeight: "700",
                color: "#5B755D",
                marginBottom: "8px",
              }}
            >
              <Sparkles size={15} />
              <span>Panduan Foto Rangkaian</span>
            </div>
            <ul
              style={{
                fontSize: "12px",
                color: "#6B5660",
                lineHeight: "1.6",
                paddingLeft: "16px",
                margin: 0,
              }}
            >
              <li>Pencahayaan cukup agar warna bunga terlihat natural.</li>
              <li>Ambil foto tampak depan &amp; sudut 45 derajat.</li>
              <li>Pastikan kartu ucapan terpasang rapi dan terbaca.</li>
              <li>Sertakan kemasan akhir (wrapping/box/pita).</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Lightbox Modal Preview */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#FFFFFF",
              borderRadius: "16px",
              overflow: "hidden",
              width: "100%",
              maxWidth: "480px",
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div
              style={{
                padding: "12px 16px",
                borderBottom: "1px solid #E8DDD9",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#5B755D", fontFamily: "monospace" }}>
                  {lightboxPhoto.orderNumber}
                </div>
                <div style={{ fontSize: "11px", color: "#9E8A90" }}>Diunggah pukul {lightboxPhoto.time} WIB</div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                style={{
                  background: "#F8F5F0",
                  border: "none",
                  borderRadius: "8px",
                  width: "30px",
                  height: "30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#2A1A20",
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ position: "relative", width: "100%", height: "320px", background: "#F8F5F0" }}>
              <Image
                src={lightboxPhoto.image}
                alt={lightboxPhoto.orderNumber}
                fill
                sizes="480px"
                style={{ objectFit: "contain" }}
                unoptimized
              />
            </div>
            {lightboxPhoto.keterangan && (
              <div style={{ padding: "12px 16px", fontSize: "12.5px", color: "#6B5660", borderTop: "1px solid #F2EDED" }}>
                {lightboxPhoto.keterangan}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            background: toast.type === "error" ? "#DC2626" : "#059669",
            color: "#FFFFFF",
            padding: "12px 18px",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.22)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13px",
            fontWeight: "600",
            maxWidth: "360px",
          }}
        >
          {toast.type === "error" ? (
            <AlertTriangle size={17} strokeWidth={2.4} style={{ flexShrink: 0 }} />
          ) : (
            <CheckCircle2 size={17} strokeWidth={2.4} style={{ flexShrink: 0 }} />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      <style>{`
        .staf-foto-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          gap: 20px;
          align-items: start;
        }
        .staf-foto-select,
        .staf-foto-input {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          padding: 10px 14px;
          border-radius: 10px;
          border: 1.5px solid rgba(91, 117, 93, 0.22);
          background-color: #FFFFFF;
          font-size: 13px;
          font-family: inherit;
          color: #2A1A20;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .staf-foto-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%235B755D' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 12px center;
          padding-right: 36px;
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
          cursor: pointer;
        }
        .staf-foto-select:focus,
        .staf-foto-input:focus {
          border-color: #5B755D;
          box-shadow: 0 0 0 3px rgba(91, 117, 93, 0.14);
        }
        .staf-foto-specs {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 14px;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 1024px) {
          .staf-foto-layout {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .staf-foto-card {
            padding: 16px !important;
          }
          .staf-foto-preview-box {
            flex-direction: column;
            align-items: flex-start !important;
          }
        }
      `}</style>
    </StafShell>
  );
}

export default function StafFotoPage() {
  return (
    <Suspense
      fallback={
        <StafShell
          title="Foto Rangkaian"
          subtitle="Unggah dokumentasi hasil rangkaian bunga sebelum dikirim"
        >
          <div style={{ padding: "40px", textAlign: "center", color: "#9E8A90", fontSize: "13px" }}>
            Memuat halaman foto rangkaian...
          </div>
        </StafShell>
      }
    >
      <StafFotoContent />
    </Suspense>
  );
}

"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import StafShell from "@/components/staf/StafShell";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { stafPesananApi, stafKendalaApi, Pesanan } from "@/lib/api";
import {
  getOrderStatusColor,
  getOrderStatusLabel,
  normalizeOrderStatus,
  formatDateTime,
  formatDate,
  OrderStatus,
  PaymentStatus,
} from "@/lib/admin-data";
import { formatPrice } from "@/lib/data";
import {
  Search,
  Zap,
  Flower2,
  Package,
  Truck,
  CheckCircle2,
  ArrowRight,
  User,
  MapPin,
  MessageSquareQuote,
  FileText,
  Camera,
  AlertTriangle,
  Play,
  Clock,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";

const STAFF_STATUS_TABS = [
  { key: "all", label: "Semua", icon: Package },
  { key: "DIKONFIRMASI", label: "Perlu Dirangkai", icon: Zap },
  { key: "SEDANG_DIPROSES", label: "Sedang Dirangkai", icon: Flower2 },
  { key: "SIAP_DIKIRIM", label: "Siap Kirim", icon: Package },
  { key: "DALAM_PENGIRIMAN", label: "Dikirim Admin", icon: Truck },
  { key: "SELESAI", label: "Selesai", icon: CheckCircle2 },
];

const NEXT_STATUS: Partial<Record<string, { status: string; label: string; color: string }>> = {
  PEMBAYARAN_DIVERIFIKASI: { status: "SEDANG_DIPROSES", label: "Mulai Merangkai", color: "#5B755D" },
  DIKONFIRMASI: { status: "SEDANG_DIPROSES", label: "Mulai Merangkai", color: "#5B755D" },
  DIPROSES: { status: "SEDANG_DIPROSES", label: "Mulai Merangkai", color: "#5B755D" },
  SEDANG_DIPROSES: { status: "SIAP_DIKIRIM", label: "Selesai Dirangkai / Siap Kirim", color: "#0284C7" },
  SEDANG_DIRANGKAI: { status: "SIAP_DIKIRIM", label: "Selesai Dirangkai / Siap Kirim", color: "#0284C7" },
};

// Modal laporkan kendala langsung dari halaman pesanan
function ModalKendala({
  pesananId,
  nomorPesanan,
  token,
  onClose,
  onSuccess,
}: {
  pesananId: string;
  nomorPesanan: string;
  token: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [deskripsi, setDeskripsi] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!deskripsi.trim()) {
      setError("Deskripsi kendala wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await stafPesananApi.laporKendala(token, pesananId, deskripsi.trim());
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal melaporkan kendala.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "white",
          borderRadius: "20px",
          padding: "28px",
          width: "100%",
          maxWidth: "460px",
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div>
            <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#3D3530", margin: 0 }}>
              Laporkan Kendala
            </h3>
            <p style={{ fontSize: "12px", color: "#9E8A90", margin: "2px 0 0" }}>
              Pesanan {nomorPesanan}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#9E8A90" }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <textarea
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            rows={4}
            placeholder="Jelaskan kendala yang terjadi pada pesanan ini..."
            autoFocus
            style={{
              width: "100%",
              padding: "10px 14px",
              borderRadius: "10px",
              border: "1.5px solid rgba(91,117,93,0.25)",
              fontSize: "14px",
              outline: "none",
              resize: "vertical",
              boxSizing: "border-box",
              fontFamily: "inherit",
            }}
          />
          {error && (
            <div style={{ fontSize: "13px", color: "#DC2626", background: "#FEF2F2", borderRadius: "8px", padding: "8px 12px" }}>
              {error}
            </div>
          )}
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "8px 16px",
                borderRadius: "10px",
                border: "1.5px solid rgba(91,117,93,0.2)",
                background: "transparent",
                fontSize: "13px",
                fontWeight: "700",
                color: "#6B5660",
                cursor: "pointer",
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "8px 16px",
                borderRadius: "10px",
                border: "none",
                background: "#BE123C",
                color: "white",
                fontSize: "13px",
                fontWeight: "700",
                cursor: saving ? "not-allowed" : "pointer",
                opacity: saving ? 0.7 : 1,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {saving && <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} />}
              Kirim Laporan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StafPesananPage() {
  const { token: contextToken, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState<Pesanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [modalKendala, setModalKendala] = useState<{ pesananId: string; nomorPesanan: string } | null>(null);

  const getToken = useCallback((): string | null => {
    if (contextToken) return contextToken;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  }, [contextToken]);

  const fetchOrders = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await stafPesananApi.getMyOrders(token);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat pesanan.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (authLoading) return;
    fetchOrders();
  }, [authLoading, fetchOrders]);

  const handleUpdateStatus = async (orderId: string, nextStatus: string) => {
    const token = getToken();
    if (!token) return;
    setUpdatingOrderId(orderId);
    try {
      await stafPesananApi.updateStatus(token, orderId, nextStatus);
      // Update status lokal langsung tanpa refetch
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, statusPesanan: nextStatus as Pesanan["statusPesanan"] } : o
        )
      );
    } catch (e) {
      console.warn("Gagal update status:", e);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const filtered = useMemo(() => {
    const normalizedTab = activeTab === "all" ? "all" : normalizeOrderStatus(activeTab);
    return orders.filter((o) => {
      const matchTab =
        normalizedTab === "all" || normalizeOrderStatus(o.statusPesanan) === normalizedTab;
      const matchSearch =
        !search.trim() ||
        o.nomorPesanan.toLowerCase().includes(search.toLowerCase()) ||
        o.namaPelanggan.toLowerCase().includes(search.toLowerCase()) ||
        (o.itemPesanan || []).some((i) =>
          i.namaProduk.toLowerCase().includes(search.toLowerCase())
        );
      return matchTab && matchSearch;
    });
  }, [orders, activeTab, search]);

  return (
    <StafShell
      title="Daftar Pesanan Saya"
      subtitle={loading ? "Memuat pesanan..." : `${filtered.length} pesanan`}
      actions={
        <button
          onClick={fetchOrders}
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
            border: "1.5px solid rgba(91,117,93,0.3)",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <RefreshCw size={14} style={loading ? { animation: "spin 1s linear infinite" } : {}} />
          Refresh
        </button>
      }
    >
      {/* Modal kendala */}
      {modalKendala && getToken() && (
        <ModalKendala
          pesananId={modalKendala.pesananId}
          nomorPesanan={modalKendala.nomorPesanan}
          token={getToken()!}
          onClose={() => setModalKendala(null)}
          onSuccess={() => setModalKendala(null)}
        />
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {STAFF_STATUS_TABS.map((tab) => {
          const Icon = tab.icon;
          const count =
            tab.key === "all"
              ? orders.length
              : orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === tab.key).length;
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: "8px 16px",
                borderRadius: "100px",
                border: isSelected ? "1.5px solid #8B264A" : "1px solid var(--border)",
                background: isSelected ? "rgba(139, 38, 74, 0.08)" : "white",
                color: isSelected ? "#8B264A" : "var(--text-secondary)",
                fontSize: "12px",
                fontWeight: isSelected ? "700" : "500",
                cursor: "pointer",
                display: "inline-flex",
                gap: "7px",
                alignItems: "center",
                transition: "all 0.15s ease",
              }}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {count > 0 && (
                <span
                  style={{
                    background: isSelected ? "#8B264A" : "var(--neutral-dark)",
                    color: isSelected ? "white" : "var(--text-muted)",
                    fontSize: "10px",
                    fontWeight: "800",
                    padding: "1px 7px",
                    borderRadius: "100px",
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          border: "1px solid rgba(139, 38, 74, 0.08)",
          padding: "14px 18px",
          marginBottom: "22px",
          boxShadow: "0 2px 10px rgba(61, 53, 48, 0.04)",
        }}
      >
        <div style={{ position: "relative" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor pesanan, nama pemesan, atau nama produk..."
            className="input-floriva"
            style={{ paddingLeft: "40px", fontSize: "13px" }}
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            padding: "64px",
            color: "#9E8A90",
            fontSize: "14px",
          }}
        >
          <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
          Memuat pesanan...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          style={{
            background: "#FEF2F2",
            border: "1px solid rgba(220,38,38,0.2)",
            borderRadius: "12px",
            padding: "14px 18px",
            color: "#DC2626",
            fontSize: "14px",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <span>{error}</span>
          <button
            onClick={fetchOrders}
            style={{
              flexShrink: 0,
              padding: "5px 12px",
              borderRadius: "8px",
              border: "1px solid rgba(220,38,38,0.3)",
              background: "transparent",
              color: "#DC2626",
              fontSize: "12px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Order Cards List */}
      {!loading && !error && (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {filtered.length === 0 ? (
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                padding: "60px 24px",
                textAlign: "center",
                border: "1px solid rgba(139, 38, 74, 0.08)",
                boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "16px",
                  background: "rgba(139, 38, 74, 0.08)",
                  color: "#8B264A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 14px",
                }}
              >
                <Package size={28} />
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "18px",
                  color: "#3D3530",
                  marginBottom: "6px",
                }}
              >
                Tidak Ada Pesanan
              </h3>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: 0 }}>
                {orders.length === 0
                  ? "Belum ada pesanan yang ditugaskan ke akun Anda."
                  : "Tidak ada pesanan yang sesuai dengan filter."}
              </p>
            </div>
          ) : (
            filtered.map((order) => {
              const statusColor = getOrderStatusColor(order.statusPesanan);
              const statusLabel = getOrderStatusLabel(order.statusPesanan);
              const nextAction = NEXT_STATUS[order.statusPesanan] ??
                NEXT_STATUS[(order.statusPesanan || "").toUpperCase().replace(/\s+/g, "_")];
              const isUrgent = [
                "PEMBAYARAN_DIVERIFIKASI",
                "DIKONFIRMASI",
                "DIPROSES",
                "SEDANG_DIPROSES",
              ].includes((order.statusPesanan || "").toUpperCase().replace(/\s+/g, "_"));

              const paymentLabel =
                order.pembayaran?.status === "LUNAS"
                  ? "Lunas"
                  : order.pembayaran?.status === "DP"
                  ? "DP"
                  : "Belum Bayar";

              return (
                <div
                  key={order.id}
                  style={{
                    background: "white",
                    borderRadius: "20px",
                    border: isUrgent
                      ? "1.5px solid #FCD34D"
                      : "1px solid rgba(139, 38, 74, 0.08)",
                    boxShadow: isUrgent
                      ? "0 4px 20px rgba(217, 119, 6, 0.08)"
                      : "0 4px 18px rgba(61, 53, 48, 0.04)",
                    overflow: "hidden",
                  }}
                >
                  {/* Card Header */}
                  <div
                    style={{
                      padding: "16px 22px",
                      borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
                      background: isUrgent ? "#FFFBEB" : "#FDFBF9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "14px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: "700",
                          color: "#8B264A",
                          fontFamily: "monospace",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {order.nomorPesanan}
                      </span>
                      <span
                        style={{
                          padding: "3px 10px",
                          borderRadius: "100px",
                          fontSize: "10px",
                          fontWeight: "700",
                          background: statusColor?.bg || "#ECFDF5",
                          color: statusColor?.text || "#047857",
                          border: `1px solid ${statusColor?.border || "#A7F3D0"}`,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {statusLabel}
                      </span>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: "100px",
                          fontSize: "10px",
                          fontWeight: "600",
                          background:
                            order.pembayaran?.status === "LUNAS"
                              ? "rgba(5,150,105,0.1)"
                              : "rgba(217,119,6,0.1)",
                          color:
                            order.pembayaran?.status === "LUNAS" ? "#059669" : "#D97706",
                          border: `1px solid ${
                            order.pembayaran?.status === "LUNAS"
                              ? "rgba(5,150,105,0.25)"
                              : "rgba(217,119,6,0.25)"
                          }`,
                        }}
                      >
                        {paymentLabel}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                      <span
                        style={{
                          fontSize: "11px",
                          color: "var(--text-muted)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Clock size={12} />
                        <span>{formatDateTime(order.createdAt)}</span>
                      </span>
                      <Link
                        href={`/staf/pesanan/${order.id}`}
                        style={{
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#8B264A",
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <span>Detail</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: "20px 22px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "24px",
                        flexWrap: "wrap",
                      }}
                    >
                      {/* Product & Customer Info */}
                      <div style={{ flex: 1, minWidth: "240px" }}>
                        <div
                          style={{
                            fontSize: "15px",
                            fontWeight: "700",
                            color: "#3D3530",
                            marginBottom: "4px",
                          }}
                        >
                          {(order.itemPesanan || []).map((i) => i.namaProduk).join(" + ") ||
                            "Tanpa item"}
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "var(--text-muted)",
                            marginBottom: "12px",
                          }}
                        >
                          {(order.itemPesanan || [])
                            .map((i) => `×${i.jumlah}`)
                            .join(", ")}
                        </div>

                        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                          <div
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "12px",
                              color: "var(--text-secondary)",
                            }}
                          >
                            <User size={13} color="#8B264A" />
                            <span>
                              {order.namaPelanggan}{" "}
                              <span style={{ color: "var(--text-muted)" }}>
                                · {order.telepon}
                              </span>
                            </span>
                          </div>
                          {order.alamatPengiriman && (
                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                fontSize: "12px",
                                color: "var(--text-secondary)",
                              }}
                            >
                              <MapPin size={13} color="#5B755D" />
                              <span
                                style={{
                                  maxWidth: "240px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {order.alamatPengiriman}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Price & Date */}
                      <div style={{ flexShrink: 0, textAlign: "right" }}>
                        <div style={{ marginBottom: "8px" }}>
                          <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                            Tanggal Pesanan
                          </div>
                          <div
                            style={{
                              fontSize: "13px",
                              fontWeight: "700",
                              color: "#3D3530",
                            }}
                          >
                            {formatDate(order.tanggalPesan)}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: "16px",
                            fontWeight: "800",
                            color: "#8B264A",
                            fontFamily: "var(--font-playfair), serif",
                          }}
                        >
                          {formatPrice(order.totalHarga)}
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    {order.catatan && (
                      <div
                        style={{
                          marginTop: "16px",
                          padding: "12px 16px",
                          borderRadius: "12px",
                          background: "#F8F5F0",
                          border: "1px solid rgba(139, 38, 74, 0.08)",
                          fontSize: "12px",
                          color: "#3D3530",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "6px",
                        }}
                      >
                        <FileText size={13} color="#D97706" style={{ flexShrink: 0, marginTop: "2px" }} />
                        <span>Catatan: {order.catatan}</span>
                      </div>
                    )}

                    {/* Action buttons */}
                    {["DIKONFIRMASI", "SEDANG_DIPROSES", "SIAP_DIKIRIM"].includes(
                      normalizeOrderStatus(order.statusPesanan)
                    ) && (
                      <div
                        style={{
                          marginTop: "16px",
                          display: "flex",
                          gap: "10px",
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        {nextAction && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, nextAction.status)}
                            disabled={updatingOrderId === order.id}
                            style={{
                              padding: "9px 18px",
                              borderRadius: "100px",
                              border: "none",
                              background: nextAction.color,
                              color: "white",
                              fontSize: "12px",
                              fontWeight: "700",
                              cursor: updatingOrderId === order.id ? "wait" : "pointer",
                              opacity: updatingOrderId === order.id ? 0.75 : 1,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                            }}
                          >
                            {updatingOrderId === order.id ? (
                              <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} />
                            ) : (
                              <Play size={12} fill="white" />
                            )}
                            <span>
                              {updatingOrderId === order.id ? "Menyimpan..." : nextAction.label}
                            </span>
                          </button>
                        )}

                        <Link
                          href={`/staf/foto?pesanan=${order.id}`}
                          style={{
                            padding: "8px 16px",
                            borderRadius: "100px",
                            border: "1px solid var(--border)",
                            background: "white",
                            fontSize: "12px",
                            fontWeight: "600",
                            color: "var(--text-secondary)",
                            textDecoration: "none",
                            display: "inline-flex",
                            gap: "6px",
                            alignItems: "center",
                          }}
                        >
                          <Camera size={13} />
                          <span>Upload Foto</span>
                        </Link>

                        <button
                          onClick={() =>
                            setModalKendala({
                              pesananId: order.id,
                              nomorPesanan: order.nomorPesanan,
                            })
                          }
                          style={{
                            padding: "8px 14px",
                            borderRadius: "100px",
                            border: "1px solid #FECDD3",
                            background: "#FFF1F2",
                            fontSize: "12px",
                            fontWeight: "600",
                            color: "#BE123C",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <AlertTriangle size={13} />
                          <span>Laporkan Kendala</span>
                        </button>
                      </div>
                    )}

                    {["MENUNGGU_KONFIRMASI", "MENUNGGU_PEMBAYARAN"].includes(
                      normalizeOrderStatus(order.statusPesanan)
                    ) && (
                      <div
                        style={{
                          marginTop: "14px",
                          padding: "8px 14px",
                          borderRadius: "10px",
                          background: "#FFFBEB",
                          border: "1px solid #FDE68A",
                          fontSize: "12px",
                          color: "#B45309",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          fontWeight: "600",
                        }}
                      >
                        <Clock size={14} />
                        <span>Menunggu Admin memverifikasi pembayaran sebelum dirangkai.</span>
                      </div>
                    )}

                    {normalizeOrderStatus(order.statusPesanan) === "SIAP_DIKIRIM" && (
                      <div
                        style={{
                          marginTop: "12px",
                          padding: "8px 14px",
                          borderRadius: "10px",
                          background: "#F0F9FF",
                          border: "1px solid #BAE6FD",
                          fontSize: "12px",
                          color: "#0369A1",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          fontWeight: "600",
                        }}
                      >
                        <Package size={14} />
                        <span>Selesai dirangkai — menunggu Admin mempersiapkan pengiriman.</span>
                      </div>
                    )}

                    {normalizeOrderStatus(order.statusPesanan) === "DALAM_PENGIRIMAN" && (
                      <div
                        style={{
                          marginTop: "14px",
                          padding: "8px 14px",
                          borderRadius: "10px",
                          background: "#EFF6FF",
                          border: "1px solid #BFDBFE",
                          fontSize: "12px",
                          color: "#1D4ED8",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          fontWeight: "600",
                        }}
                      >
                        <Truck size={14} />
                        <span>Pesanan sedang dikirim oleh Admin / kurir ke penerima.</span>
                      </div>
                    )}

                    {normalizeOrderStatus(order.statusPesanan) === "SELESAI" && (
                      <div
                        style={{
                          marginTop: "14px",
                          padding: "8px 14px",
                          borderRadius: "10px",
                          background: "#ECFDF5",
                          border: "1px solid #A7F3D0",
                          fontSize: "12px",
                          color: "#059669",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          fontWeight: "600",
                        }}
                      >
                        <CheckCircle2 size={14} />
                        <span>Rangkaian pesanan ini telah selesai dikerjakan &amp; terkirim.</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </StafShell>
  );
}

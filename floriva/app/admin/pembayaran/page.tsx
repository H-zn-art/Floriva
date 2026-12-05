"use client";

import { useState, useEffect, useCallback } from "react";
import AdminShell from "@/components/admin/AdminShell";
import {
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  formatDate,
  PaymentStatus,
  OrderStatus,
} from "@/lib/admin-data";
import { formatPrice } from "@/lib/data";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  MessageCircle,
  Banknote,
  AlertCircle,
  FileText,
  Check,
  X,
  ArrowRight,
  Eye,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminPesananApi, adminPembayaranApi, Pesanan } from "@/lib/api";

// Tipe tampilan untuk item pembayaran
interface PayItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  total: number;
  status: string;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  paymentDate: string;
  adminNotes: string;
  items: { productName: string; variantName: string; quantity: number }[];
}

function mapToPayItem(o: Pesanan): PayItem {
  let payStatus: PaymentStatus = "MENUNGGU_VERIFIKASI";
  const ps = o.pembayaran?.status;
  if (ps === "LUNAS" || ["PEMBAYARAN_DIVERIFIKASI", "SEDANG_DIPROSES", "DIPROSES", "SEDANG_DIRANGKAI", "SIAP_DIKIRIM", "MENUNGGU_PENGIRIMAN", "DALAM_PENGIRIMAN", "SELESAI", "DIKONFIRMASI"].includes(o.statusPesanan)) {
    payStatus = "TERVERIFIKASI";
  } else if (ps === "DP") {
    payStatus = "MENUNGGU_VERIFIKASI"; // DP masih perlu verifikasi pelunasan
  } else if (o.statusPesanan === "DIBATALKAN" || (ps as string) === "DITOLAK") {
    payStatus = "DITOLAK";
  } else if (o.statusPesanan === "MENUNGGU_PEMBAYARAN") {
    payStatus = "MENUNGGU_PEMBAYARAN";
  } else {
    payStatus = "MENUNGGU_VERIFIKASI";
  }

  return {
    id: o.id,
    orderNumber: o.nomorPesanan,
    customerName: o.namaPelanggan,
    customerPhone: o.telepon,
    total: o.totalHarga,
    status: o.statusPesanan,
    paymentStatus: payStatus,
    paymentMethod: o.pembayaran?.metodePembayaran ?? "Transfer Manual",
    paymentDate: o.pembayaran?.tanggalBayar ?? o.tanggalPesan,
    adminNotes: o.catatan ?? "",
    items: (o.itemPesanan ?? []).map((i) => ({
      productName: i.namaProduk,
      variantName: "",
      quantity: i.jumlah,
    })),
  };
}

export default function AdminPembayaranPage() {
  const { token: contextToken, isLoading: authLoading } = useAuth();
  const [ordersList, setOrdersList] = useState<PayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const getToken = useCallback((): string | null => {
    if (contextToken) return contextToken;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  }, [contextToken]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchOrders = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await adminPesananApi.getAll(token);
      const mapped = Array.isArray(data) ? data.map(mapToPayItem) : [];
      setOrdersList(mapped);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data pembayaran.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (authLoading) return;
    fetchOrders();
  }, [authLoading, fetchOrders]);

  const handleVerify = async (order: PayItem) => {
    const token = getToken();
    if (!token) return;
    setProcessingId(order.id);
    try {
      await adminPesananApi.updateStatus(token, order.id, "PEMBAYARAN_DIVERIFIKASI");
      setOrdersList((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? { ...o, paymentStatus: "TERVERIFIKASI", status: "PEMBAYARAN_DIVERIFIKASI", paymentDate: new Date().toISOString() }
            : o
        )
      );
      showToast(`Pembayaran pesanan #${order.orderNumber} berhasil diverifikasi!`);
    } catch (e) {
      showToast(`Gagal memverifikasi: ${e instanceof Error ? e.message : "Terjadi kesalahan."}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (order: PayItem) => {
    if (!confirm(`Tolak bukti pembayaran untuk pesanan #${order.orderNumber}?`)) return;
    const token = getToken();
    if (!token) return;
    setProcessingId(order.id);
    try {
      await adminPesananApi.updateStatus(token, order.id, "DIBATALKAN");
      setOrdersList((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, paymentStatus: "DITOLAK", status: "DIBATALKAN" } : o
        )
      );
      showToast(`Pembayaran pesanan #${order.orderNumber} ditolak.`);
    } catch (e) {
      showToast(`Gagal menolak: ${e instanceof Error ? e.message : "Terjadi kesalahan."}`);
    } finally {
      setProcessingId(null);
    }
  };

  const needsVerification = ordersList.filter((o) => o.paymentStatus === "MENUNGGU_VERIFIKASI");
  const verified = ordersList.filter((o) => o.paymentStatus === "TERVERIFIKASI");
  const waiting = ordersList.filter((o) => o.paymentStatus === "MENUNGGU_PEMBAYARAN");
  const totalVerified = verified.reduce((sum, o) => sum + o.total, 0);

  return (
    <AdminShell
      title="Verifikasi Pembayaran"
      subtitle="Periksa konfirmasi transfer dan mutasi pembayaran pesanan"
      actions={
        <button
          onClick={fetchOrders}
          disabled={loading}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "transparent", color: "#5B755D", borderRadius: "10px", padding: "8px 14px", fontWeight: "700", fontSize: "13px", border: "1.5px solid rgba(91,117,93,0.3)", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1 }}
        >
          <RefreshCw size={14} style={loading ? { animation: "spin 1s linear infinite" } : {}} />
          Refresh
        </button>
      }
    >
      {/* Stats Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "28px" }}>
        {[
          { label: "Perlu Diverifikasi", value: loading ? "–" : needsVerification.length, color: "#D97706", bg: "rgba(217,119,6,0.1)", icon: Clock, urgent: true },
          { label: "Terverifikasi", value: loading ? "–" : verified.length, color: "#059669", bg: "rgba(5,150,105,0.1)", icon: CheckCircle2 },
          { label: "Menunggu Pembayaran", value: loading ? "–" : waiting.length, color: "#2563EB", bg: "rgba(37,99,235,0.1)", icon: MessageCircle },
          { label: "Total Terverifikasi", value: loading ? "–" : formatPrice(totalVerified), color: "#8B264A", bg: "rgba(139,38,74,0.1)", icon: Banknote },
        ].map((stat) => {
          const IconComp = stat.icon;
          return (
            <div key={stat.label} style={{ background: "white", borderRadius: "18px", padding: "20px", border: (stat.urgent && typeof stat.value === "number" && stat.value > 0) ? "1.5px solid #FCD34D" : "1px solid rgba(139,38,74,0.08)", boxShadow: (stat.urgent && typeof stat.value === "number" && stat.value > 0) ? "0 4px 20px rgba(217,119,6,0.12)" : "0 2px 10px rgba(61,53,48,0.04)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: stat.bg, display: "flex", alignItems: "center", justifyContent: "center", color: stat.color }}>
                  <IconComp size={20} strokeWidth={2.2} />
                </div>
                {stat.urgent && typeof stat.value === "number" && stat.value > 0 && (
                  <span style={{ background: "#D97706", color: "white", fontSize: "10px", fontWeight: "700", padding: "3px 10px", borderRadius: "100px", letterSpacing: "0.08em", textTransform: "uppercase" }}>Perlu Tindakan</span>
                )}
              </div>
              <div style={{ fontSize: typeof stat.value === "string" && stat.value.startsWith("Rp") ? "20px" : "26px", fontWeight: "800", color: stat.color, fontFamily: "var(--font-playfair), serif", marginBottom: "4px" }}>{stat.value}</div>
              <div style={{ fontSize: "12px", fontWeight: "600", color: "var(--text-secondary)" }}>{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", padding: "64px", color: "#9E8A90", fontSize: "14px" }}>
          <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
          Memuat data pembayaran...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div style={{ background: "#FEF2F2", border: "1px solid rgba(220,38,38,0.2)", borderRadius: "12px", padding: "14px 18px", color: "#DC2626", fontSize: "14px", marginBottom: "20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <span>{error}</span>
          <button onClick={fetchOrders} style={{ padding: "5px 12px", borderRadius: "8px", border: "1px solid rgba(220,38,38,0.3)", background: "transparent", color: "#DC2626", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}>Coba Lagi</button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Needs Verification */}
          {needsVerification.length > 0 && (
            <div style={{ marginBottom: "32px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "rgba(217,119,6,0.12)", color: "#D97706", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <AlertCircle size={18} strokeWidth={2.4} />
                </div>
                <div>
                  <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#92400E", fontFamily: "var(--font-playfair), serif", margin: 0 }}>Menunggu Verifikasi ({needsVerification.length})</h2>
                  <p style={{ margin: 0, fontSize: "11px", color: "#B45309" }}>Segera konfirmasi bukti pembayaran agar pesanan dapat diproses</p>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {needsVerification.map((order) => {
                  const payColor = PAYMENT_STATUS_COLORS[order.paymentStatus];
                  return (
                    <div key={order.id} style={{ background: "white", borderRadius: "18px", border: "1.5px solid #FCD34D", padding: "20px 24px", boxShadow: "0 6px 24px rgba(217,119,6,0.08)" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "20px", flexWrap: "wrap" }}>
                        <div style={{ flex: 1, minWidth: "260px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                            <span style={{ fontSize: "14px", fontWeight: "700", color: "#8B264A", fontFamily: "monospace", letterSpacing: "0.04em" }}>{order.orderNumber}</span>
                            <span style={{ padding: "3px 10px", borderRadius: "100px", fontSize: "10px", fontWeight: "700", background: payColor.bg, color: payColor.text, border: `1px solid ${payColor.border}` }}>
                              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                            </span>
                          </div>
                          <div style={{ fontSize: "15px", fontWeight: "700", color: "#3D3530", marginBottom: "4px" }}>
                            {order.customerName} <span style={{ fontWeight: "400", color: "var(--text-muted)", fontSize: "13px" }}>· {order.customerPhone}</span>
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "12px" }}>
                            {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(" · ")}
                          </div>
                          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", background: "#F8F5F0", padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(139,38,74,0.06)" }}>
                            <div>
                              <div style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.06em" }}>Total Tagihan</div>
                              <div style={{ fontSize: "15px", fontWeight: "800", color: "#8B264A", fontFamily: "var(--font-playfair), serif" }}>{formatPrice(order.total)}</div>
                            </div>
                            <div>
                              <div style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.06em" }}>Metode</div>
                              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)" }}>{order.paymentMethod}</div>
                            </div>
                            {order.paymentDate && (
                              <div>
                                <div style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)", letterSpacing: "0.06em" }}>Tgl Transfer</div>
                                <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)" }}>{formatDate(order.paymentDate)}</div>
                              </div>
                            )}
                          </div>
                          {order.adminNotes && (
                            <div style={{ marginTop: "12px", padding: "8px 12px", background: "#FFFBEB", borderRadius: "8px", border: "1px solid #FDE68A", fontSize: "12px", color: "#92400E", display: "flex", alignItems: "center", gap: "6px" }}>
                              <FileText size={13} /><span>{order.adminNotes}</span>
                            </div>
                          )}
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px", flexShrink: 0, minWidth: "160px" }}>
                          <button className="btn btn-primary btn-sm" onClick={() => handleVerify(order)} disabled={processingId === order.id} style={{ justifyContent: "center", background: "#059669", borderColor: "#059669", boxShadow: "0 4px 12px rgba(5,150,105,0.25)", display: "flex", alignItems: "center", gap: "6px", cursor: processingId === order.id ? "wait" : "pointer", opacity: processingId === order.id ? 0.7 : 1 }}>
                            {processingId === order.id ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Check size={14} strokeWidth={2.5} />}
                            <span>{processingId === order.id ? "Memproses..." : "Terima & Verifikasi"}</span>
                          </button>
                          <button className="btn btn-sm" onClick={() => handleReject(order)} disabled={processingId === order.id} style={{ justifyContent: "center", background: "#FFF1F2", color: "#BE123C", border: "1px solid #FECDD3", display: "flex", alignItems: "center", gap: "6px", cursor: processingId === order.id ? "wait" : "pointer" }}>
                            <X size={14} strokeWidth={2.5} /><span>Tolak Pembayaran</span>
                          </button>
                          <Link href={`/admin/pesanan/${order.id}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "6px 12px", borderRadius: "var(--radius-full)", border: "1px solid var(--border)", fontSize: "12px", fontWeight: "600", color: "var(--text-secondary)", textDecoration: "none", background: "white" }}>
                            <Eye size={13} /><span>Lihat Detail</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* All Payment History Table */}
          <div style={{ background: "white", borderRadius: "20px", border: "1px solid rgba(139,38,74,0.08)", overflow: "hidden", boxShadow: "0 4px 20px rgba(61,53,48,0.04)" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(139,38,74,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ fontSize: "17px", fontWeight: "700", color: "#3D3530", fontFamily: "var(--font-playfair), serif", margin: 0 }}>Riwayat Pembayaran</h2>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "2px 0 0" }}>Semua transaksi dan status rekonsiliasi keuangan</p>
              </div>
              <span style={{ fontSize: "12px", color: "var(--text-secondary)", background: "#F8F5F0", padding: "4px 12px", borderRadius: "100px" }}>
                {ordersList.length} data
              </span>
            </div>
            <div style={{ overflowX: "auto" }}>
              {ordersList.length === 0 ? (
                <div style={{ padding: "48px", textAlign: "center", color: "#9E8A90", fontSize: "14px" }}>
                  Belum ada data pembayaran.
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#FDFBF9" }}>
                      {["No. Pesanan", "Pelanggan", "Metode", "Tgl Bayar", "Total", "Status Pesanan", "Status Bayar", "Aksi"].map((h) => (
                        <th key={h} style={{ padding: "12px 18px", fontSize: "11px", fontWeight: "700", color: "#78716C", textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "left", borderBottom: "1px solid rgba(139,38,74,0.08)", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ordersList.map((order, i) => {
                      const payColor = PAYMENT_STATUS_COLORS[order.paymentStatus] ?? PAYMENT_STATUS_COLORS.MENUNGGU_KONFIRMASI;
                      return (
                        <tr key={order.id} style={{ borderBottom: i < ordersList.length - 1 ? "1px solid rgba(139,38,74,0.05)" : "none" }}>
                          <td style={{ padding: "14px 18px" }}><span style={{ fontSize: "12px", fontWeight: "700", color: "#8B264A", fontFamily: "monospace" }}>{order.orderNumber}</span></td>
                          <td style={{ padding: "14px 18px" }}><div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)", whiteSpace: "nowrap" }}>{order.customerName}</div></td>
                          <td style={{ padding: "14px 18px" }}><div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{order.paymentMethod}</div></td>
                          <td style={{ padding: "14px 18px" }}><div style={{ fontSize: "12px", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{order.paymentDate ? formatDate(order.paymentDate) : "–"}</div></td>
                          <td style={{ padding: "14px 18px" }}><div style={{ fontSize: "13px", fontWeight: "700", color: "var(--text-primary)", whiteSpace: "nowrap", fontFamily: "var(--font-playfair), serif" }}>{formatPrice(order.total)}</div></td>
                          <td style={{ padding: "14px 18px" }}><div style={{ fontSize: "12px", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{(ORDER_STATUS_LABELS as Record<string, string>)[order.status] ?? order.status}</div></td>
                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: "100px", fontSize: "11px", fontWeight: "600", background: payColor.bg, color: payColor.text, border: `1px solid ${payColor.border}`, whiteSpace: "nowrap" }}>
                              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                            </span>
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <Link href={`/admin/pesanan/${order.id}`} style={{ fontSize: "12px", fontWeight: "700", color: "#8B264A", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                              <span>Detail</span><ArrowRight size={13} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {/* Toast */}
      {toastMessage && (
        <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 9999, background: "#059669", color: "white", padding: "12px 20px", borderRadius: "12px", boxShadow: "0 8px 24px rgba(0,0,0,0.25)", display: "flex", alignItems: "center", gap: "10px", fontSize: "13.5px", fontWeight: "600" }}>
          <Check size={18} strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AdminShell>
  );
}

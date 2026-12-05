"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import AdminShell from "@/components/admin/AdminShell";
import Link from "next/link";
import {
  ORDER_STATUS_LABELS,
  getOrderStatusColor,
  getOrderStatusLabel,
  normalizeOrderStatus,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
  OrderStatus,
  PaymentStatus,
} from "@/lib/admin-data";
import { formatPrice, buildNotaShareWaUrl } from "@/lib/data";
import { useAuth } from "@/lib/auth-context";
import { adminPesananApi, adminStafApi, Pesanan, User, CreatePesananPayload } from "@/lib/api";
import {
  Plus,
  Search,
  X,
  Inbox,
  ArrowRight,
  Loader2,
  User as UserIcon,
  MapPin,
  Phone,
  FileText,
  Package,
  Trash2,
  MessageCircle,
} from "lucide-react";

const ALL_STATUSES: OrderStatus[] = [
  "MENUNGGU_KONFIRMASI",
  "MENUNGGU_PEMBAYARAN",
  "DIKONFIRMASI",
  "SEDANG_DIPROSES",
  "SIAP_DIKIRIM",
  "DALAM_PENGIRIMAN",
  "SELESAI",
  "DIBATALKAN",
];

// ── Modal Catat Pesanan Baru ──────────────────────────────────────────────────
function ModalCatatPesanan({
  token,
  stafList,
  onClose,
  onSuccess,
}: {
  token: string;
  stafList: User[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    namaPelanggan: "",
    telepon: "",
    alamatPengiriman: "",
    catatan: "",
    assignedStafId: "",
  });
  const [items, setItems] = useState([{ produkId: "", namaProduk: "", jumlah: 1, harga: 0 }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function addItem() {
    setItems((prev) => [...prev, { produkId: "", namaProduk: "", jumlah: 1, harga: 0 }]);
  }
  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }
  function updateItem(idx: number, field: string, value: string | number) {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  }

  const totalHarga = items.reduce((sum, i) => sum + i.harga * i.jumlah, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.namaPelanggan.trim() || !form.telepon.trim()) {
      setError("Nama pelanggan dan nomor telepon wajib diisi.");
      return;
    }
    if (items.some((i) => !i.namaProduk.trim())) {
      setError("Nama produk pada setiap item wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload: CreatePesananPayload = {
        namaPelanggan: form.namaPelanggan.trim(),
        telepon: form.telepon.trim(),
        alamatPengiriman: form.alamatPengiriman.trim() || undefined,
        catatan: form.catatan.trim() || undefined,
        assignedStafId: form.assignedStafId || undefined,
        items: items.map((i) => ({
          produkId: i.produkId.trim() || "MANUAL",
          namaProduk: i.namaProduk.trim(),
          jumlah: Number(i.jumlah),
          harga: Number(i.harga),
        })),
      };
      await adminPesananApi.create(token, payload);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mencatat pesanan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "white",
          borderRadius: "20px",
          padding: "28px",
          width: "100%",
          maxWidth: "640px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div>
            <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#3D3530", margin: 0 }}>
              Catat Pesanan dari WhatsApp
            </h3>
            <p style={{ fontSize: "12px", color: "#9E8A90", margin: "3px 0 0" }}>
              Masukkan detail pesanan yang diterima melalui WhatsApp
            </p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#9E8A90" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Info Pelanggan */}
          <div style={{ background: "#F8F5F0", borderRadius: "12px", padding: "16px" }}>
            <div style={{ fontSize: "11px", fontWeight: "800", color: "#9E8A90", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px" }}>
              Data Pelanggan
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#6B5660", display: "block", marginBottom: "5px" }}>
                  <UserIcon size={11} style={{ marginRight: 4 }} />Nama Pelanggan *
                </label>
                <input
                  value={form.namaPelanggan}
                  onChange={(e) => setForm((p) => ({ ...p, namaPelanggan: e.target.value }))}
                  placeholder="Nama pemesan"
                  required
                  style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "13px", outline: "none", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "12px", fontWeight: "700", color: "#6B5660", display: "block", marginBottom: "5px" }}>
                  <Phone size={11} style={{ marginRight: 4 }} />No. WhatsApp *
                </label>
                <input
                  value={form.telepon}
                  onChange={(e) => setForm((p) => ({ ...p, telepon: e.target.value }))}
                  placeholder="08xxxxxxxxxx"
                  required
                  style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "13px", outline: "none", boxSizing: "border-box" }}
                />
              </div>
            </div>
            <div style={{ marginTop: "10px" }}>
              <label style={{ fontSize: "12px", fontWeight: "700", color: "#6B5660", display: "block", marginBottom: "5px" }}>
                <MapPin size={11} style={{ marginRight: 4 }} />Alamat Pengiriman
              </label>
              <input
                value={form.alamatPengiriman}
                onChange={(e) => setForm((p) => ({ ...p, alamatPengiriman: e.target.value }))}
                placeholder="Alamat lengkap tujuan pengiriman"
                style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "13px", outline: "none", boxSizing: "border-box" }}
              />
            </div>
          </div>

          {/* Item Pesanan */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <div style={{ fontSize: "11px", fontWeight: "800", color: "#9E8A90", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Item Pesanan
              </div>
              <button
                type="button"
                onClick={addItem}
                style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "5px 12px", borderRadius: "8px", border: "1px solid rgba(139,38,74,0.2)", background: "rgba(139,38,74,0.05)", color: "#8B264A", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}
              >
                <Plus size={12} /> Tambah Item
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {items.map((item, idx) => (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: "8px", alignItems: "center", background: "#F8F5F0", borderRadius: "10px", padding: "10px" }}>
                  <input
                    value={item.namaProduk}
                    onChange={(e) => updateItem(idx, "namaProduk", e.target.value)}
                    placeholder="Nama produk / rangkaian"
                    required
                    style={{ padding: "7px 10px", borderRadius: "7px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "12px", outline: "none" }}
                  />
                  <input
                    type="number"
                    value={item.jumlah}
                    min={1}
                    onChange={(e) => updateItem(idx, "jumlah", e.target.value)}
                    placeholder="Jml"
                    style={{ padding: "7px 10px", borderRadius: "7px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "12px", outline: "none" }}
                  />
                  <input
                    type="number"
                    value={item.harga || ""}
                    min={0}
                    onChange={(e) => updateItem(idx, "harga", e.target.value)}
                    placeholder="Harga"
                    style={{ padding: "7px 10px", borderRadius: "7px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "12px", outline: "none" }}
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    disabled={items.length === 1}
                    style={{ background: "none", border: "none", cursor: items.length === 1 ? "not-allowed" : "pointer", color: items.length === 1 ? "#D1C4C8" : "#BE123C", padding: "4px" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            {totalHarga > 0 && (
              <div style={{ textAlign: "right", marginTop: "8px", fontSize: "13px", fontWeight: "800", color: "#8B264A" }}>
                Total: {formatPrice(totalHarga)}
              </div>
            )}
          </div>

          {/* Catatan & Staf */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", color: "#6B5660", display: "block", marginBottom: "5px" }}>
                <FileText size={11} style={{ marginRight: 4 }} />Catatan Pesanan
              </label>
              <textarea
                value={form.catatan}
                onChange={(e) => setForm((p) => ({ ...p, catatan: e.target.value }))}
                rows={3}
                placeholder="Pesan ucapan, permintaan khusus..."
                style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "13px", outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }}
              />
            </div>
            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", color: "#6B5660", display: "block", marginBottom: "5px" }}>
                Tugaskan Staf
              </label>
              <select
                value={form.assignedStafId}
                onChange={(e) => setForm((p) => ({ ...p, assignedStafId: e.target.value }))}
                style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(91,117,93,0.2)", fontSize: "13px", outline: "none", background: "white" }}
              >
                <option value="">— Pilih Staf (opsional) —</option>
                {stafList.map((s) => (
                  <option key={s.id} value={s.id}>{s.nama}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div style={{ background: "#FEF2F2", border: "1px solid rgba(220,38,38,0.2)", borderRadius: "10px", padding: "10px 14px", color: "#DC2626", fontSize: "13px" }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", paddingTop: "4px" }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: "9px 20px", borderRadius: "10px", border: "1.5px solid rgba(91,117,93,0.2)", background: "transparent", fontSize: "13px", fontWeight: "700", color: "#6B5660", cursor: "pointer" }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{ padding: "9px 20px", borderRadius: "10px", border: "none", background: "#8B264A", color: "white", fontSize: "13px", fontWeight: "700", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1, display: "inline-flex", alignItems: "center", gap: "7px", boxShadow: "0 4px 12px rgba(139,38,74,0.25)" }}
            >
              {saving && <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />}
              Simpan Pesanan
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminPesananPage() {
  const { token: contextToken, isLoading: authLoading } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [orders, setOrders] = useState<Pesanan[]>([]);
  const [stafList, setStafList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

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
      const data = await adminPesananApi.getAll(token);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat pesanan.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const handleQuickAssign = async (orderId: string, currentStatus: string, newStaffId: string) => {
    const token = getToken();
    if (!token) return;
    try {
      await adminPesananApi.updateStatus(token, orderId, currentStatus, newStaffId ? newStaffId : null);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, assignedStafId: newStaffId || undefined } : o))
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal memperbarui penugasan staf.");
    }
  };

  useEffect(() => {
    if (authLoading) return;
    const token = getToken();
    if (!token) return;
    fetchOrders();
    adminStafApi.getAll(token).then((data) => setStafList(Array.isArray(data) ? data : [])).catch(() => {});
  }, [authLoading, fetchOrders, getToken]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch =
        !search.trim() ||
        o.nomorPesanan.toLowerCase().includes(search.toLowerCase()) ||
        o.namaPelanggan.toLowerCase().includes(search.toLowerCase()) ||
        o.telepon.includes(search);
      const matchStatus =
        statusFilter === "all" ||
        normalizeOrderStatus(o.statusPesanan) === normalizeOrderStatus(statusFilter);
      const payStatus = o.pembayaran?.status === "LUNAS" ? "LUNAS" : o.pembayaran?.status === "DP" ? "DP" : "MENUNGGU_PEMBAYARAN";
      const matchPayment = paymentFilter === "all" || payStatus === paymentFilter;
      return matchSearch && matchStatus && matchPayment;
    });
  }, [search, statusFilter, paymentFilter, orders]);

  const orderCounts = {
    all: orders.length,
    MENUNGGU_KONFIRMASI: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "MENUNGGU_KONFIRMASI").length,
    MENUNGGU_PEMBAYARAN: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "MENUNGGU_PEMBAYARAN").length,
    DIKONFIRMASI: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "DIKONFIRMASI").length,
    SEDANG_DIPROSES: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "SEDANG_DIPROSES").length,
    SIAP_DIKIRIM: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "SIAP_DIKIRIM").length,
    DALAM_PENGIRIMAN: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "DALAM_PENGIRIMAN").length,
    SELESAI: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "SELESAI").length,
    DIBATALKAN: orders.filter((o) => normalizeOrderStatus(o.statusPesanan) === "DIBATALKAN").length,
  };

  return (
    <AdminShell
      title="Manajemen Pesanan"
      subtitle={loading ? "Memuat..." : `${filtered.length} pesanan ${statusFilter !== "all" ? `(${ORDER_STATUS_LABELS[statusFilter as OrderStatus]})` : "total terdaftar"}`}
      actions={
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", borderRadius: "10px", padding: "8px 16px", fontWeight: "700", boxShadow: "0 4px 12px rgba(139,38,74,0.25)" }}
          >
            <Plus size={15} /> Catat Pesanan Baru
          </button>
        </div>
      }
    >
      {/* Modal */}
      {showModal && getToken() && (
        <ModalCatatPesanan
          token={getToken()!}
          stafList={stafList}
          onClose={() => setShowModal(false)}
          onSuccess={fetchOrders}
        />
      )}

      {/* Filter Bar */}
      <div style={{ background: "white", borderRadius: "18px", border: "1px solid rgba(139,38,74,0.08)", padding: "16px 20px", marginBottom: "20px", display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", boxShadow: "0 6px 20px rgba(61,53,48,0.03)" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari no. pesanan, nama, atau WhatsApp..." className="input-floriva" style={{ paddingLeft: "40px", fontSize: "13px", borderRadius: "10px" }} />
          <Search size={16} color="#9CA3AF" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-floriva select-floriva" style={{ width: "auto", minWidth: "180px", fontSize: "13px", borderRadius: "10px" }}>
          <option value="all">Semua Status Pesanan</option>
          {ALL_STATUSES.map((s) => (<option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>))}
        </select>
        <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="input-floriva select-floriva" style={{ width: "auto", minWidth: "180px", fontSize: "13px", borderRadius: "10px" }}>
          <option value="all">Semua Status Bayar</option>
          <option value="MENUNGGU_PEMBAYARAN">Belum Bayar</option>
          <option value="DP">DP</option>
          <option value="LUNAS">Lunas</option>
        </select>
        {(search || statusFilter !== "all" || paymentFilter !== "all") && (
          <button onClick={() => { setSearch(""); setStatusFilter("all"); setPaymentFilter("all"); }} className="btn btn-ghost btn-sm" style={{ display: "inline-flex", alignItems: "center", gap: "5px", color: "var(--primary)" }}>
            <X size={14} /> Reset
          </button>
        )}
      </div>

      {/* Quick-Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "18px", flexWrap: "wrap" }}>
        {[
          { key: "all", label: "Semua", count: orderCounts.all },
          { key: "MENUNGGU_KONFIRMASI", label: "Perlu Konfirmasi", count: orderCounts.MENUNGGU_KONFIRMASI },
          { key: "MENUNGGU_PEMBAYARAN", label: "Belum Bayar", count: orderCounts.MENUNGGU_PEMBAYARAN },
          { key: "DIKONFIRMASI", label: "Terverifikasi", count: orderCounts.DIKONFIRMASI },
          { key: "SEDANG_DIPROSES", label: "Dirangkai", count: orderCounts.SEDANG_DIPROSES },
          { key: "SIAP_DIKIRIM", label: "Siap Kirim", count: orderCounts.SIAP_DIKIRIM },
          { key: "DALAM_PENGIRIMAN", label: "Dikirim", count: orderCounts.DALAM_PENGIRIMAN },
          { key: "SELESAI", label: "Selesai", count: orderCounts.SELESAI },
          { key: "DIBATALKAN", label: "Dibatalkan", count: orderCounts.DIBATALKAN },
        ].map((tab) => (
          <button key={tab.key} onClick={() => setStatusFilter(tab.key)} style={{ padding: "7px 15px", borderRadius: "100px", border: statusFilter === tab.key ? "1.5px solid var(--primary)" : "1.5px solid rgba(0,0,0,0.08)", background: statusFilter === tab.key ? "rgba(139,38,74,0.08)" : "white", color: statusFilter === tab.key ? "var(--primary)" : "#6B7280", fontSize: "12px", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
            {tab.label}
            {tab.count > 0 && (<span style={{ background: statusFilter === tab.key ? "var(--primary)" : "rgba(0,0,0,0.06)", color: statusFilter === tab.key ? "white" : "var(--text-muted)", padding: "1px 6px", borderRadius: "100px", fontSize: "10px", fontWeight: "800" }}>{tab.count}</span>)}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", padding: "64px", color: "#9E8A90", fontSize: "14px" }}>
          <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
          Memuat pesanan...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div style={{ background: "#FEF2F2", border: "1px solid rgba(220,38,38,0.2)", borderRadius: "12px", padding: "14px 18px", color: "#DC2626", fontSize: "14px", marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <span>{error}</span>
          <button onClick={fetchOrders} style={{ padding: "5px 12px", borderRadius: "8px", border: "1px solid rgba(220,38,38,0.3)", background: "transparent", color: "#DC2626", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}>Coba Lagi</button>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <div style={{ background: "white", borderRadius: "20px", border: "1px solid rgba(139,38,74,0.08)", overflow: "hidden", boxShadow: "0 6px 20px rgba(61,53,48,0.04)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
            <colgroup><col style={{ width: "17%" }} /><col style={{ width: "20%" }} /><col style={{ width: "11%" }} /><col style={{ width: "17%" }} /><col style={{ width: "11%" }} /><col style={{ width: "15%" }} /><col style={{ width: "9%" }} /></colgroup>
            <thead>
              <tr style={{ background: "var(--neutral)" }}>
                {["No. Pesanan", "Pelanggan", "Total", "Status Pesanan", "Bayar", "Staf Florist", "Aksi"].map((h) => (
                  <th key={h} style={{ padding: "11px 14px", fontSize: "11px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", textAlign: "left", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: "54px 20px", textAlign: "center", color: "var(--text-muted)" }}>
                    <div style={{ width: "56px", height: "56px", borderRadius: "16px", background: "rgba(139,38,74,0.06)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", color: "var(--primary)" }}>
                      <Inbox size={28} />
                    </div>
                    <div style={{ fontSize: "15px", fontWeight: "700", color: "#3D3530", marginBottom: "4px" }}>
                      {orders.length === 0 ? "Belum Ada Pesanan" : "Tidak Ada Pesanan Ditemukan"}
                    </div>
                    <div style={{ fontSize: "12.5px" }}>
                      {orders.length === 0 ? "Klik \"Catat Pesanan Baru\" untuk mencatat pesanan dari WhatsApp." : "Coba ubah kata kunci pencarian atau filter status."}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((order, i) => {
                  const statusColor = getOrderStatusColor(order.statusPesanan);
                  const statusLabel = getOrderStatusLabel(order.statusPesanan);
                  const payStatus = order.pembayaran?.status === "LUNAS" ? "LUNAS" : order.pembayaran?.status === "DP" ? "DP" : "MENUNGGU_PEMBAYARAN";
                  const payColor = PAYMENT_STATUS_COLORS[payStatus as PaymentStatus] ?? PAYMENT_STATUS_COLORS.MENUNGGU_KONFIRMASI;
                  const payLabel = PAYMENT_STATUS_LABELS[payStatus as PaymentStatus] ?? payStatus;
                  const stafNama = stafList.find((s) => s.id === order.assignedStafId)?.nama;
                  const itemNames = (order.itemPesanan || []).map((it) => it.namaProduk).join(", ") || "–";
                  return (
                    <tr key={order.id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid rgba(0,0,0,0.05)" : "none" }}>

                      {/* No. Pesanan + tanggal */}
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ fontSize: "12px", fontWeight: "700", color: "var(--primary)", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{order.nomorPesanan}</div>
                        <div style={{ fontSize: "10.5px", color: "var(--text-muted)", marginTop: "2px" }}>
                          {new Date(order.tanggalPesan).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "2-digit" })}
                        </div>
                      </td>

                      {/* Pelanggan + item */}
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ fontSize: "13px", fontWeight: "700", color: "#3D3530", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{order.namaPelanggan}</div>
                        <div style={{ fontSize: "10.5px", color: "var(--text-muted)", marginTop: "1px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{order.telepon}</div>
                        <div style={{ fontSize: "10.5px", color: "#6B7280", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {(order.itemPesanan || []).length} item — {itemNames}
                        </div>
                      </td>

                      {/* Total */}
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ fontSize: "12.5px", fontWeight: "800", color: "#3D3530", whiteSpace: "nowrap" }}>{formatPrice(order.totalHarga)}</div>
                      </td>

                      {/* Status Pesanan */}
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ display: "inline-block", padding: "3px 8px", borderRadius: "100px", fontSize: "10px", fontWeight: "700", background: statusColor.bg, color: statusColor.text, border: `1px solid ${statusColor.border}`, whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {statusLabel}
                        </span>
                      </td>

                      {/* Status Bayar */}
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ display: "inline-block", padding: "3px 8px", borderRadius: "100px", fontSize: "10px", fontWeight: "700", background: payColor.bg, color: payColor.text, border: `1px solid ${payColor.border}`, whiteSpace: "nowrap" }}>
                          {payLabel}
                        </span>
                      </td>

                      {/* Staf Dropdown */}
                      <td style={{ padding: "8px 14px" }}>
                        <select
                          value={order.assignedStafId || ""}
                          onChange={(e) => handleQuickAssign(order.id, order.statusPesanan, e.target.value)}
                          style={{
                            padding: "5px 8px",
                            borderRadius: "8px",
                            border: order.assignedStafId ? "1.5px solid rgba(139,38,74,0.3)" : "1px solid rgba(0,0,0,0.12)",
                            background: order.assignedStafId ? "#FFF1F4" : "white",
                            color: order.assignedStafId ? "#8B264A" : "#6B7280",
                            fontSize: "11px",
                            fontWeight: order.assignedStafId ? "700" : "500",
                            outline: "none",
                            cursor: "pointer",
                            width: "100%",
                            maxWidth: "130px",
                          }}
                        >
                          <option value="">— Belum —</option>
                          {stafList.map((s) => (
                            <option key={s.id} value={s.id}>{s.nama}</option>
                          ))}
                        </select>
                      </td>

                      {/* Aksi */}
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                          <Link
                            href={`/admin/pesanan/${order.id}`}
                            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "3px", padding: "5px 8px", borderRadius: "7px", border: "1px solid rgba(0,0,0,0.1)", background: "var(--neutral)", fontSize: "11.5px", fontWeight: "700", color: "#3D3530", textDecoration: "none", whiteSpace: "nowrap" }}
                          >
                            Detail <ArrowRight size={11} />
                          </Link>
                          {order.telepon && (
                            <a
                              href={buildNotaShareWaUrl({
                                customerName: order.namaPelanggan,
                                customerPhone: order.telepon,
                                orderNumber: order.nomorPesanan,
                                total: order.totalHarga,
                                items: (order.itemPesanan || []).map((item) => ({
                                  productName: item.namaProduk,
                                  quantity: item.jumlah,
                                })),
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Kirim link nota PDF ke pelanggan via WhatsApp"
                              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "3px", padding: "5px 8px", borderRadius: "7px", background: "#25D366", color: "white", fontSize: "11.5px", fontWeight: "700", textDecoration: "none", whiteSpace: "nowrap", boxShadow: "0 2px 6px rgba(37,211,102,0.2)" }}
                            >
                              <MessageCircle size={11} /> Nota
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AdminShell>
  );
}

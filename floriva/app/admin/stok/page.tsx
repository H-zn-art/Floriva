"use client";

import { useState, useEffect, useMemo } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminModal from "@/components/admin/AdminModal";
import { formatPrice, resolveImageUrl } from "@/lib/data";
import { useAuth } from "@/lib/auth-context";
import { adminProdukApi, Produk } from "@/lib/api";
import Image from "next/image";
import {
  AlertTriangle,
  Layers,
  CheckCircle2,
  XCircle,
  Search,
  Pencil,
  Filter,
  Plus,
  Minus,
  Check,
  X,
  Loader2,
  Sparkles,
  Package,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

export interface StockItem {
  id: string;
  nama: string;
  kode: string;
  kategori: string;
  harga: number;
  stok: number;
  stokMinimum: number;
  gambar: string;
  aktif: boolean;
}

export default function AdminStokPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  // Stock Adjustment Modal
  const [adjustModalItem, setAdjustModalItem] = useState<StockItem | null>(null);
  const [adjustMode, setAdjustMode] = useState<"add" | "subtract" | "set">("add");
  const [adjustAmount, setAdjustAmount] = useState<number>(5);
  const [adjustNote, setAdjustNote] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Toast feedback
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const getActiveToken = () => {
    if (token) return token;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  };

  // Muat data stok dari backend API
  const fetchStock = async (showNotification = false) => {
    setLoading(true);

    const activeToken = getActiveToken();
    try {
      if (activeToken) {
        const apiData = await adminProdukApi.getAll(activeToken);
        if (Array.isArray(apiData)) {
          const mapped: StockItem[] = apiData.map((p: Produk) => ({
            id: p.id,
            nama: p.nama,
            kode: (p as any).kode || `FLV-${p.slug ? p.slug.toUpperCase().slice(0, 6) : p.id.slice(0, 6)}`,
            kategori: p.kategori?.nama || "Bunga Segar",
            harga: p.harga,
            stok: p.stok,
            stokMinimum: (p as any).stokMinimum || 5,
            gambar: p.gambar || (p as any).foto?.[0] || "/images/rose-blush-bouquet.jpg",
            aktif: p.aktif ?? true,
          }));

          setItems(mapped);
          if (showNotification) {
            showToast("Data stok berhasil dimuat! ✓");
          }
          return;
        }
      }
    } catch (e) {
      console.warn("Gagal fetch produk dari API:", e);
      if (showNotification) {
        showToast("Gagal memuat data stok dari server", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Kategori unik untuk dropdown filter
  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      if (item.kategori) set.add(item.kategori);
    });
    return Array.from(set);
  }, [items]);

  // Statistik Stok
  const stats = useMemo(() => {
    const total = items.length;
    const empty = items.filter((i) => i.stok === 0);
    const low = items.filter((i) => i.stok > 0 && i.stok < (i.stokMinimum || 5));
    const healthy = items.filter((i) => i.stok >= (i.stokMinimum || 5));
    return { total, empty, low, healthy };
  }, [items]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Pencarian
      const query = search.toLowerCase();
      const matchSearch =
        (item.nama || "").toLowerCase().includes(query) ||
        (item.kode || "").toLowerCase().includes(query) ||
        (item.kategori || "").toLowerCase().includes(query);

      if (!matchSearch) return false;

      // Filter Kategori
      if (filterCategory !== "all" && item.kategori !== filterCategory) {
        return false;
      }

      // Filter Status Stok
      const threshold = item.stokMinimum || 5;
      if (filterStatus === "empty") return item.stok === 0;
      if (filterStatus === "low") return item.stok > 0 && item.stok < threshold;
      if (filterStatus === "healthy") return item.stok >= threshold;

      return true;
    });
  }, [items, search, filterCategory, filterStatus]);

  // Quick adjust (+1 atau -1)
  const handleQuickAdjust = async (item: StockItem, delta: number) => {
    const newStock = Math.max(0, item.stok + delta);
    if (newStock === item.stok) return;

    // Update UI seketika
    const updated = items.map((i) => (i.id === item.id ? { ...i, stok: newStock } : i));
    setItems(updated);
    showToast(`Stok ${item.nama}: ${newStock} unit`);

    // Kirim ke backend jika ada sesi
    const activeToken = getActiveToken();
    if (activeToken) {
      try {
        await adminProdukApi.updateStok(
          activeToken,
          item.id,
          delta,
          delta > 0 ? "Penambahan cepat stok admin" : "Pengurangan cepat stok admin"
        );
      } catch {
        // Coba fallback update produk biasa
        try {
          await adminProdukApi.update(activeToken, item.id, { stok: newStock });
        } catch (err) {
          console.warn("Gagal update stok ke API backend:", err);
        }
      }
    }
  };

  // Buka Modal Penyesuaian Stok
  const openAdjustModal = (item: StockItem) => {
    setAdjustModalItem(item);
    setAdjustMode("add");
    setAdjustAmount(5);
    setAdjustNote("");
  };

  // Simpan Penyesuaian Stok dari Modal
  const handleSaveAdjustment = async () => {
    if (!adjustModalItem) return;

    setIsSaving(true);
    let newStock = adjustModalItem.stok;

    if (adjustMode === "add") {
      newStock = adjustModalItem.stok + Math.max(1, Number(adjustAmount) || 0);
    } else if (adjustMode === "subtract") {
      newStock = Math.max(0, adjustModalItem.stok - Math.max(1, Number(adjustAmount) || 0));
    } else if (adjustMode === "set") {
      newStock = Math.max(0, Number(adjustAmount) || 0);
    }

    const delta = newStock - adjustModalItem.stok;
    const note =
      adjustNote.trim() ||
      (adjustMode === "add"
        ? `Restock masuk +${adjustAmount} unit`
        : adjustMode === "subtract"
        ? `Pengurangan stok -${adjustAmount} unit`
        : `Opname stok fisik ke ${newStock} unit`);

    // Update state
    const updated = items.map((i) =>
      i.id === adjustModalItem.id ? { ...i, stok: newStock } : i
    );
    setItems(updated);

    // Sync ke API backend jika online
    const activeToken = getActiveToken();
    if (activeToken) {
      try {
        if (delta !== 0) {
          await adminProdukApi.updateStok(activeToken, adjustModalItem.id, delta, note);
        }
      } catch {
        try {
          await adminProdukApi.update(activeToken, adjustModalItem.id, { stok: newStock });
        } catch (err) {
          console.warn("Gagal simpan stok ke backend API:", err);
        }
      }
    }

    showToast(`Stok "${adjustModalItem.nama}" berhasil diatur menjadi ${newStock} unit! 🌸`);
    setIsSaving(false);
    setAdjustModalItem(null);
  };

  // Preview hasil stok di modal
  const previewStock = useMemo(() => {
    if (!adjustModalItem) return 0;
    const current = adjustModalItem.stok;
    const val = Number(adjustAmount) || 0;
    if (adjustMode === "add") return current + val;
    if (adjustMode === "subtract") return Math.max(0, current - val);
    if (adjustMode === "set") return Math.max(0, val);
    return current;
  }, [adjustModalItem, adjustMode, adjustAmount]);

  return (
    <AdminShell
      title="Manajemen Stok Produk"
      subtitle={`${items.length} total produk terdaftar · ${stats.empty.length} stok habis · ${stats.low.length} perlu restock`}
    >
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 999999,
            background: toast.type === "success" ? "#065F46" : "#BE123C",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            fontSize: "13px",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            animation: "fadeIn 0.2s ease",
          }}
        >
          {toast.type === "success" ? <Check size={16} /> : <X size={16} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Alert Banner Jika Ada Stok Habis atau Menipis */}
      {(stats.empty.length > 0 || stats.low.length > 0) && (
        <div
          style={{
            background: stats.empty.length > 0 ? "#FEF2F2" : "#FFFBEB",
            border: `1.5px solid ${stats.empty.length > 0 ? "#FECDD3" : "#FDE68A"}`,
            borderRadius: "16px",
            padding: "16px 20px",
            marginBottom: "24px",
            display: "flex",
            gap: "14px",
            alignItems: "center",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              background: stats.empty.length > 0 ? "rgba(220, 38, 38, 0.12)" : "rgba(217, 119, 6, 0.15)",
              color: stats.empty.length > 0 ? "#DC2626" : "#D97706",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={22} strokeWidth={2.4} />
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: "14px",
                fontWeight: "800",
                color: stats.empty.length > 0 ? "#991B1B" : "#92400E",
              }}
            >
              Peringatan Ketersediaan Stok Bunga
            </div>
            <div
              style={{
                fontSize: "12.5px",
                color: stats.empty.length > 0 ? "#B91C1C" : "#B45309",
                marginTop: "2px",
                lineHeight: "1.4",
              }}
            >
              {stats.empty.length > 0 && (
                <span>
                  <strong>{stats.empty.length} produk stok telah habis</strong> dan tidak dapat dipesan customer.{" "}
                </span>
              )}
              {stats.low.length > 0 && (
                <span>
                  <strong>{stats.low.length} produk mendekati batas minimum (&lt; 5 unit)</strong>. Segera lakukan restock ke supplier florist.
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilterStatus(stats.empty.length > 0 ? "empty" : "low")}
            style={{
              padding: "7px 14px",
              borderRadius: "10px",
              background: stats.empty.length > 0 ? "#DC2626" : "#D97706",
              color: "white",
              fontSize: "12px",
              fontWeight: "700",
              border: "none",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Tampilkan Yang Perlu Restock
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {[
          {
            label: "Total Produk",
            value: stats.total,
            color: "#8B264A",
            bg: "rgba(139, 38, 74, 0.1)",
            icon: Layers,
            filterVal: "all",
          },
          {
            label: "Stok Aman (≥ 5)",
            value: stats.healthy.length,
            color: "#059669",
            bg: "rgba(5, 150, 105, 0.1)",
            icon: CheckCircle2,
            filterVal: "healthy",
          },
          {
            label: "Stok Menipis (< 5)",
            value: stats.low.length,
            color: "#D97706",
            bg: "rgba(217, 119, 6, 0.1)",
            icon: AlertTriangle,
            filterVal: "low",
          },
          {
            label: "Stok Habis (0)",
            value: stats.empty.length,
            color: "#DC2626",
            bg: "rgba(220, 38, 38, 0.1)",
            icon: XCircle,
            filterVal: "empty",
          },
        ].map((s) => {
          const Icon = s.icon;
          const isActiveFilter = filterStatus === s.filterVal;
          return (
            <div
              key={s.label}
              onClick={() => setFilterStatus(isActiveFilter ? "all" : s.filterVal)}
              style={{
                background: "white",
                borderRadius: "18px",
                padding: "20px",
                border: isActiveFilter ? `2px solid ${s.color}` : "1px solid rgba(139, 38, 74, 0.08)",
                boxShadow: isActiveFilter
                  ? `0 6px 20px ${s.color}20`
                  : "0 2px 10px rgba(61, 53, 48, 0.04)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                  background: s.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: s.color,
                  marginBottom: "12px",
                }}
              >
                <Icon size={18} strokeWidth={2.3} />
              </div>
              <div
                style={{
                  fontSize: "28px",
                  fontWeight: "800",
                  color: s.color,
                  fontFamily: "var(--font-playfair), serif",
                  marginBottom: "4px",
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "var(--text-secondary)",
                  fontWeight: "600",
                }}
              >
                {s.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stock Table Container */}
      <div
        style={{
          background: "white",
          borderRadius: "20px",
          border: "1px solid rgba(139, 38, 74, 0.08)",
          overflow: "hidden",
          boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
        }}
      >
        {/* Search & Filter Toolbar */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
            display: "flex",
            gap: "12px",
            alignItems: "center",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          {/* Search Box */}
          <div style={{ position: "relative", flex: 1, minWidth: "240px" }}>
            <Search
              size={16}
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
              placeholder="Cari nama bunga, kode SKU, atau kategori..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-floriva"
              style={{
                paddingLeft: "40px",
                fontSize: "13px",
                borderRadius: "10px",
                border: "1.5px solid rgba(0,0,0,0.1)",
                width: "100%",
                paddingTop: "9px",
                paddingBottom: "9px",
                outline: "none",
              }}
              id="stok-search"
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {/* Filter Kategori */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Filter size={15} color="var(--text-muted)" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="input-floriva select-floriva"
                style={{
                  width: "auto",
                  fontSize: "13px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(0,0,0,0.1)",
                  padding: "8px 12px",
                  background: "white",
                  outline: "none",
                }}
              >
                <option value="all">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Status Stok */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-floriva select-floriva"
              style={{
                width: "auto",
                fontSize: "13px",
                borderRadius: "10px",
                border: "1.5px solid rgba(0,0,0,0.1)",
                padding: "8px 12px",
                background: "white",
                outline: "none",
              }}
              id="stok-filter"
            >
              <option value="all">Semua Status Stok</option>
              <option value="low">Stok Menipis (&lt; 5)</option>
              <option value="empty">Stok Habis (0)</option>
              <option value="healthy">Stok Cukup (≥ 5)</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <Loader2 size={32} className="animate-spin" style={{ color: "#8B264A", margin: "0 auto 12px" }} />
            <div style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: "600" }}>
              Memuat data inventaris stok produk...
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <Package size={40} style={{ color: "#D1D5DB", margin: "0 auto 12px" }} />
            <div style={{ fontSize: "16px", fontWeight: "700", color: "#374151" }}>Tidak Ada Produk Ditemukan</div>
            <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
              Coba sesuaikan kata kunci pencarian atau filter status stok Anda.
            </div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#FDFBF9" }}>
                  {["Produk", "Kode SKU", "Kategori", "Harga Satuan", "Jumlah Stok", "Status", "Atur Stok Cepat", "Aksi"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "14px 18px",
                        fontSize: "11px",
                        fontWeight: "700",
                        color: "#78716C",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        textAlign: "left",
                        borderBottom: "1px solid rgba(139, 38, 74, 0.08)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((v, i) => {
                  const isEmpty = v.stok === 0;
                  const isLow = v.stok > 0 && v.stok < (v.stokMinimum || 5);

                  return (
                    <tr
                      key={v.id}
                      style={{
                        borderBottom: i < filteredItems.length - 1 ? "1px solid rgba(139, 38, 74, 0.05)" : "none",
                        background: isEmpty
                          ? "rgba(254, 242, 242, 0.6)"
                          : isLow
                          ? "rgba(255, 251, 235, 0.6)"
                          : "transparent",
                        transition: "background 0.15s ease",
                      }}
                    >
                      {/* Produk Detail */}
                      <td style={{ padding: "14px 18px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div
                            style={{
                              position: "relative",
                              width: "44px",
                              height: "44px",
                              borderRadius: "10px",
                              overflow: "hidden",
                              background: "#F3F4F6",
                              flexShrink: 0,
                              border: "1px solid rgba(0,0,0,0.06)",
                            }}
                          >
                            <Image
                              src={resolveImageUrl(v.gambar)}
                              alt={v.nama}
                              fill
                              unoptimized
                              style={{ objectFit: "cover" }}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#2A1A20" }}>
                              {v.nama}
                            </div>
                            <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                              {v.aktif ? "Tampil di Katalog" : "Disembunyikan"}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Kode SKU */}
                      <td style={{ padding: "14px 18px" }}>
                        <span
                          style={{
                            fontSize: "11.5px",
                            fontFamily: "monospace",
                            fontWeight: "600",
                            background: "#F8F5F0",
                            padding: "4px 8px",
                            borderRadius: "6px",
                            color: "#8B264A",
                            border: "1px solid rgba(139, 38, 74, 0.1)",
                          }}
                        >
                          {v.kode}
                        </span>
                      </td>

                      {/* Kategori */}
                      <td style={{ padding: "14px 18px" }}>
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#5B755D",
                            fontWeight: "700",
                            background: "rgba(91, 117, 93, 0.1)",
                            padding: "4px 10px",
                            borderRadius: "100px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {v.kategori}
                        </span>
                      </td>

                      {/* Harga */}
                      <td style={{ padding: "14px 18px" }}>
                        <div
                          style={{
                            fontSize: "13.5px",
                            fontWeight: "700",
                            color: "#8B264A",
                            whiteSpace: "nowrap",
                            fontFamily: "var(--font-playfair), serif",
                          }}
                        >
                          {formatPrice(v.harga)}
                        </div>
                      </td>

                      {/* Jumlah Stok */}
                      <td style={{ padding: "14px 18px" }}>
                        <div
                          style={{
                            fontSize: "18px",
                            fontWeight: "800",
                            color: isEmpty ? "#DC2626" : isLow ? "#D97706" : "#059669",
                            fontFamily: "monospace",
                            letterSpacing: "-0.03em",
                          }}
                        >
                          {v.stok} <span style={{ fontSize: "11px", fontWeight: "600", color: "var(--text-muted)" }}>unit</span>
                        </div>
                      </td>

                      {/* Status Stok */}
                      <td style={{ padding: "14px 18px" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            padding: "4px 12px",
                            borderRadius: "100px",
                            fontSize: "11px",
                            fontWeight: "700",
                            background: isEmpty ? "#FFF1F2" : isLow ? "#FFFBEB" : "#ECFDF5",
                            color: isEmpty ? "#DC2626" : isLow ? "#D97706" : "#059669",
                            border: `1px solid ${isEmpty ? "#FECDD3" : isLow ? "#FDE68A" : "#A7F3D0"}`,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isEmpty ? (
                            <>
                              <XCircle size={12} strokeWidth={2.5} />
                              <span>Habis</span>
                            </>
                          ) : isLow ? (
                            <>
                              <AlertTriangle size={12} strokeWidth={2.5} />
                              <span>Menipis</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={12} strokeWidth={2.5} />
                              <span>Cukup</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Tombol Atur Cepat (- / +) */}
                      <td style={{ padding: "14px 18px" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(v, -1)}
                            disabled={v.stok <= 0}
                            title="Kurangi 1 unit"
                            style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "8px",
                              border: "1px solid rgba(0,0,0,0.12)",
                              background: v.stok <= 0 ? "#F3F4F6" : "white",
                              color: v.stok <= 0 ? "#9CA3AF" : "#DC2626",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: v.stok <= 0 ? "not-allowed" : "pointer",
                              transition: "all 0.15s ease",
                            }}
                          >
                            <Minus size={13} strokeWidth={2.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(v, 1)}
                            title="Tambah 1 unit"
                            style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "8px",
                              border: "1px solid rgba(0,0,0,0.12)",
                              background: "white",
                              color: "#059669",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              transition: "all 0.15s ease",
                            }}
                          >
                            <Plus size={13} strokeWidth={2.5} />
                          </button>
                        </div>
                      </td>

                      {/* Tombol Aksi Lengkap */}
                      <td style={{ padding: "14px 18px" }}>
                        <button
                          type="button"
                          id={`update-stock-${v.id}`}
                          onClick={() => openAdjustModal(v)}
                          style={{
                            padding: "7px 14px",
                            borderRadius: "10px",
                            border: "1.5px solid rgba(139, 38, 74, 0.2)",
                            background: "white",
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#8B264A",
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            boxShadow: "0 2px 6px rgba(139, 38, 74, 0.06)",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <Pencil size={12} />
                          <span>Ubah Stok</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Penyesuaian Stok (Admin Modal Portal) */}
      <AdminModal
        isOpen={!!adjustModalItem}
        onClose={() => setAdjustModalItem(null)}
        title="Penyesuaian Stok Produk"
        subtitle={adjustModalItem ? `${adjustModalItem.nama} (${adjustModalItem.kode})` : ""}
        footer={
          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", width: "100%" }}>
            <button
              type="button"
              onClick={() => setAdjustModalItem(null)}
              style={{
                padding: "10px 18px",
                borderRadius: "10px",
                border: "1.5px solid #E5E7EB",
                background: "white",
                color: "#4B5563",
                fontWeight: "700",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveAdjustment}
              disabled={isSaving}
              style={{
                padding: "10px 22px",
                borderRadius: "10px",
                border: "none",
                background: "#8B264A",
                color: "white",
                fontWeight: "700",
                fontSize: "13px",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                cursor: isSaving ? "not-allowed" : "pointer",
                boxShadow: "0 4px 14px rgba(139, 38, 74, 0.3)",
              }}
            >
              {isSaving ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Check size={15} />
                  <span>Simpan Perubahan Stok</span>
                </>
              )}
            </button>
          </div>
        }
      >
        {adjustModalItem && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Header info produk */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "14px 16px",
                background: "#FDFBF9",
                borderRadius: "14px",
                border: "1px solid rgba(139, 38, 74, 0.08)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "56px",
                  height: "56px",
                  borderRadius: "10px",
                  overflow: "hidden",
                  flexShrink: 0,
                  border: "1px solid rgba(0,0,0,0.08)",
                }}
              >
                <Image
                  src={resolveImageUrl(adjustModalItem.gambar)}
                  alt={adjustModalItem.nama}
                  fill
                  unoptimized
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "14.5px", fontWeight: "800", color: "#2A1A20" }}>
                  {adjustModalItem.nama}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                  SKU: <strong style={{ color: "#8B264A" }}>{adjustModalItem.kode}</strong> · Kategori: {adjustModalItem.kategori}
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Stok Sekarang</div>
                <div style={{ fontSize: "22px", fontWeight: "800", color: "#8B264A", fontFamily: "monospace" }}>
                  {adjustModalItem.stok} <span style={{ fontSize: "12px", fontWeight: "600" }}>unit</span>
                </div>
              </div>
            </div>

            {/* Pilihan Metode Penyesuaian */}
            <div>
              <label style={{ fontSize: "13px", fontWeight: "700", color: "#374151", marginBottom: "8px", display: "block" }}>
                Metode Penyesuaian Stok
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
                {[
                  {
                    key: "add",
                    label: "+ Tambah Stok Masuk",
                    desc: "Restock dari supplier",
                    color: "#059669",
                    bg: "#ECFDF5",
                  },
                  {
                    key: "subtract",
                    label: "- Kurangi Stok Keluar",
                    desc: "Bunga layu / rusak",
                    color: "#DC2626",
                    bg: "#FEF2F2",
                  },
                  {
                    key: "set",
                    label: "= Set Stok Baru",
                    desc: "Hasil opname fisik",
                    color: "#2563EB",
                    bg: "#EFF6FF",
                  },
                ].map((mode) => {
                  const isSel = adjustMode === mode.key;
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => setAdjustMode(mode.key as any)}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: isSel ? `2px solid ${mode.color}` : "1.5px solid #E5E7EB",
                        background: isSel ? mode.bg : "white",
                        textAlign: "left",
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <div style={{ fontSize: "12.5px", fontWeight: "800", color: isSel ? mode.color : "#374151" }}>
                        {mode.label}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                        {mode.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input Nilai Penyesuaian */}
            <div>
              <label style={{ fontSize: "13px", fontWeight: "700", color: "#374151", marginBottom: "8px", display: "block" }}>
                {adjustMode === "set" ? "Jumlah Total Stok Baru (Unit)" : "Jumlah Unit Penyesuaian"}
              </label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  type="number"
                  min="0"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Math.max(0, parseInt(e.target.value) || 0))}
                  style={{
                    flex: 1,
                    padding: "12px 16px",
                    borderRadius: "12px",
                    border: "1.5px solid rgba(0,0,0,0.15)",
                    fontSize: "16px",
                    fontWeight: "700",
                    fontFamily: "monospace",
                    outline: "none",
                  }}
                />
                {/* Quick Chips */}
                {adjustMode !== "set" && (
                  <div style={{ display: "flex", gap: "6px" }}>
                    {[5, 10, 25, 50].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAdjustAmount(amt)}
                        style={{
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: "1px solid rgba(0,0,0,0.1)",
                          background: adjustAmount === amt ? "#8B264A" : "#F3F4F6",
                          color: adjustAmount === amt ? "white" : "#374151",
                          fontSize: "12px",
                          fontWeight: "700",
                          cursor: "pointer",
                        }}
                      >
                        +{amt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Catatan / Keterangan Penyesuaian */}
            <div>
              <label style={{ fontSize: "13px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                Alasan / Catatan Penyesuaian (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Kiriman supplier kebun Lembang, sortir layu, dll."
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(0,0,0,0.12)",
                  fontSize: "13px",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>

            {/* Live Preview Stok Akhir */}
            <div
              style={{
                background: "linear-gradient(135deg, rgba(139,38,74,0.06) 0%, rgba(91,117,93,0.06) 100%)",
                borderRadius: "14px",
                border: "1px dashed rgba(139,38,74,0.25)",
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600" }}>
                  Ringkasan Perubahan:
                </div>
                <div style={{ fontSize: "14px", fontWeight: "700", color: "#2A1A20", marginTop: "2px" }}>
                  Stok Awal ({adjustModalItem.stok}){" "}
                  {adjustMode === "add" ? `+ ${adjustAmount}` : adjustMode === "subtract" ? `- ${adjustAmount}` : `→ set`}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Stok Setelah Disimpan:</div>
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "800",
                    color: previewStock === 0 ? "#DC2626" : previewStock < 5 ? "#D97706" : "#059669",
                    fontFamily: "monospace",
                  }}
                >
                  {previewStock} <span style={{ fontSize: "13px", fontWeight: "600" }}>unit</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </AdminModal>
    </AdminShell>
  );
}

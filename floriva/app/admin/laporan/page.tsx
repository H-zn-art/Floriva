"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatPrice } from "@/lib/data";
import {
  Download,
  Package,
  TrendingUp,
  Flower2,
  BarChart3,
  Trophy,
  Info,
  Users,
  Award,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  MessageCircle,
  ExternalLink,
  Loader2,
  Check,
  User,
  Phone,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import {
  adminLaporanApi,
  DashboardSummary,
  LaporanBulanan,
  ProdukTerlaris,
  adminKendalaApi,
  Kendala,
} from "@/lib/api";

type TabType = "analitik" | "kendala";
type KendalaFilterType = "SEMUA" | "BELUM_SELESAI" | "SUDAH_SELESAI";

// ── Skeleton Component ────────────────────────────────────────────────────────
function Skeleton({
  width = "100%",
  height = "16px",
  radius = "6px",
}: {
  width?: string;
  height?: string;
  radius?: string;
}) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background: "linear-gradient(90deg, #F3EEE9 25%, #EDE6DF 50%, #F3EEE9 75%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.6s infinite",
      }}
    />
  );
}

function formatDateTime(isoStr: string) {
  if (!isoStr) return "-";
  const d = new Date(isoStr);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function cleanPhone(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  }
  return cleaned;
}

function LaporanContent() {
  const searchParams = useSearchParams();
  const { token: authToken } = useAuth();
  const token = authToken || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);

  // ── Tab state ──────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    return searchParams.get("tab") === "kendala" ? "kendala" : "analitik";
  });

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "kendala" || tabParam === "analitik") {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabSwitch = (tab: TabType) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tab === "kendala") {
        url.searchParams.set("tab", "kendala");
      } else {
        url.searchParams.delete("tab");
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  // ── Data state: Analitik ───────────────────────────────────────────────────
  const [loadingAnalitik, setLoadingAnalitik] = useState(true);
  const [apiDashboard, setApiDashboard] = useState<DashboardSummary | null>(null);
  const [apiBulanan, setApiBulanan] = useState<LaporanBulanan[]>([]);
  const [apiTopProduk, setApiTopProduk] = useState<ProdukTerlaris[]>([]);
  const [errorAnalitik, setErrorAnalitik] = useState<string | null>(null);

  const fetchAnalitikData = useCallback(() => {
    if (!token) return;
    setLoadingAnalitik(true);
    setErrorAnalitik(null);

    Promise.all([
      adminLaporanApi.getDashboard(token).catch(() => null),
      adminLaporanApi.getBulanan(token).catch(() => [] as LaporanBulanan[]),
      adminLaporanApi.getProdukTerlaris(token, 5).catch(() => [] as ProdukTerlaris[]),
    ])
      .then(([dashboard, bulanan, topProduk]) => {
        setApiDashboard(dashboard);
        setApiBulanan(Array.isArray(bulanan) ? bulanan : []);
        setApiTopProduk(Array.isArray(topProduk) ? topProduk : []);
        if (!dashboard && (!bulanan || (bulanan as LaporanBulanan[]).length === 0)) {
          setErrorAnalitik("Tidak dapat memuat data analitik dari server. Pastikan API aktif.");
        }
      })
      .finally(() => setLoadingAnalitik(false));
  }, [token]);

  // ── Data state: Kendala ───────────────────────────────────────────────────
  const [loadingKendala, setLoadingKendala] = useState(true);
  const [kendalaList, setKendalaList] = useState<Kendala[]>([]);
  const [errorKendala, setErrorKendala] = useState("");
  const [kendalaFilter, setKendalaFilter] = useState<KendalaFilterType>("BELUM_SELESAI");
  const [kendalaSearch, setKendalaSearch] = useState("");
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const fetchKendalaData = useCallback(async () => {
    if (!token) return;
    setLoadingKendala(true);
    setErrorKendala("");
    try {
      const data = await adminKendalaApi.getAll(token);
      setKendalaList(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setErrorKendala(err instanceof Error ? err.message : "Gagal memuat daftar kendala.");
    } finally {
      setLoadingKendala(false);
    }
  }, [token]);

  // Initial load
  useEffect(() => {
    if (token) {
      fetchAnalitikData();
      fetchKendalaData();
    }
  }, [token, fetchAnalitikData, fetchKendalaData]);

  // Resolve Kendala Handler
  const handleResolveKendala = async (id: string) => {
    if (!token) return;
    setResolvingId(id);
    try {
      const updated = await adminKendalaApi.resolve(token, id);
      setKendalaList((prev) =>
        prev.map((k) => (k.id === id ? { ...k, ...updated, statusSelesai: true } : k))
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menyelesaikan kendala.");
    } finally {
      setResolvingId(null);
    }
  };

  // Excel Export Handler
  const handleExportExcel = async () => {
    if (!apiBulanan || apiBulanan.length === 0) {
      alert("Belum ada data untuk diexport.");
      return;
    }
    const XLSX = await import("xlsx");

    // Sheet 1: Laporan Penjualan Bulanan
    const penjualanData = apiBulanan.map((b) => ({
      "Bulan": b.bulan,
      "Nama Bulan": b.namaBulan,
      "Jumlah Pesanan": b.pesanan,
      "Total Pendapatan (IDR)": b.pendapatan,
    }));

    // Sheet 2: Ringkasan Dashboard
    const ringkasanData = apiDashboard ? [
      { "Metrik": "Total Pesanan", "Nilai": apiDashboard.pesanan.total },
      { "Metrik": "Pesanan Bulan Ini", "Nilai": apiDashboard.pesanan.bulanIni },
      { "Metrik": "Menunggu Konfirmasi", "Nilai": apiDashboard.pesanan.menungguKonfirmasi },
      { "Metrik": "Dibatalkan", "Nilai": apiDashboard.pesanan.dibatalkan },
      { "Metrik": "Pembayaran Lunas", "Nilai": apiDashboard.pembayaran?.lunas ?? 0 },
      { "Metrik": "Pembayaran DP", "Nilai": apiDashboard.pembayaran?.dp ?? 0 },
      { "Metrik": "Belum Bayar", "Nilai": apiDashboard.pembayaran?.belumBayar ?? 0 },
    ] : [];

    // Sheet 3: Produk Terlaris
    const produkData = apiTopProduk.map((p, i) => ({
      "Rank": i + 1,
      "Nama Produk": p.namaProduk ?? "-",
      "Jumlah Terjual": p.totalTerjual ?? 0,
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(penjualanData), "Penjualan Bulanan");
    if (ringkasanData.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ringkasanData), "Ringkasan");
    if (produkData.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(produkData), "Produk Terlaris");

    const fileName = `Laporan_Floriva_${new Date().getFullYear()}_${new Date().getMonth() + 1}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // PDF Export Handler (via print dialog)
  const handleExportPDF = () => {
    window.print();
  };

  // ── Derived metrics ────────────────────────────────────────────────────────
  const unsolvedKendalaCount = kendalaList.filter((k) => !k.statusSelesai).length;
  const resolvedKendalaCount = kendalaList.filter((k) => k.statusSelesai).length;
  const totalKendalaCount = kendalaList.length;

  const filteredKendala = kendalaList.filter((k) => {
    if (kendalaFilter === "BELUM_SELESAI" && k.statusSelesai) return false;
    if (kendalaFilter === "SUDAH_SELESAI" && !k.statusSelesai) return false;

    if (kendalaSearch.trim()) {
      const query = kendalaSearch.toLowerCase();
      const noPesanan = k.pesanan?.nomorPesanan?.toLowerCase() || "";
      const nama = k.pesanan?.namaPelanggan?.toLowerCase() || "";
      const deskripsi = k.deskripsi?.toLowerCase() || "";
      const stafNama = k.pesanan?.staf?.nama?.toLowerCase() || "";
      return (
        noPesanan.includes(query) ||
        nama.includes(query) ||
        deskripsi.includes(query) ||
        stafNama.includes(query)
      );
    }
    return true;
  });

  const maxBulananPendapatan = apiBulanan.length > 0
    ? Math.max(...apiBulanan.map((r) => r.pendapatan), 1)
    : 1;
  const totalBulananPendapatan = apiBulanan.reduce((s, r) => s + r.pendapatan, 0);

  const totalPesanan = apiDashboard?.pesanan.total ?? 0;
  const menungguKonfirmasi = apiDashboard?.pesanan.menungguKonfirmasi ?? 0;
  const dibatalkan = apiDashboard?.pesanan.dibatalkan ?? 0;

  const statusItems = apiDashboard
    ? [
        { label: "Bulan Ini", value: apiDashboard.pesanan.bulanIni, color: "#3B82F6" },
        { label: "Menunggu Konfirmasi", value: menungguKonfirmasi, color: "#D97706" },
        { label: "Dibatalkan", value: dibatalkan, color: "#EF4444" },
      ]
    : [];

  const pembayaran = apiDashboard?.pembayaran;
  const totalPembayaran = pembayaran
    ? pembayaran.lunas + pembayaran.dp + pembayaran.belumBayar
    : 0;

  return (
    <AdminShell
      title={
        activeTab === "analitik"
          ? "Laporan Operasional & Analitik"
          : "Laporan Kendala Pesanan"
      }
      subtitle={
        activeTab === "analitik"
          ? "Ringkasan performa finansial, tren pendapatan, dan statistik penjualan Floriva"
          : "Pantau dan tindak lanjuti kendala yang dilaporkan oleh florist dan kurir di lapangan"
      }
      actions={
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {activeTab === "analitik" && !loadingAnalitik && (
            <>
              <button
                type="button"
                onClick={handleExportExcel}
                className="btn btn-ghost btn-sm"
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <Download size={14} />
                <span>Export Excel</span>
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="btn btn-ghost btn-sm"
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <Download size={14} />
                <span>Export PDF</span>
              </button>
            </>
          )}
        </div>
      }
    >
      {/* Shimmer keyframe */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      {/* ── Sub-Navigation Tabs ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "white",
          padding: "6px",
          borderRadius: "16px",
          border: "1px solid rgba(139, 38, 74, 0.08)",
          boxShadow: "0 2px 10px rgba(61, 53, 48, 0.03)",
          marginBottom: "24px",
          width: "fit-content",
        }}
      >
        <button
          type="button"
          onClick={() => handleTabSwitch("analitik")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "9px 20px",
            borderRadius: "12px",
            border: "none",
            background: activeTab === "analitik" ? "#8B264A" : "transparent",
            color: activeTab === "analitik" ? "white" : "#6B5660",
            fontSize: "13px",
            fontWeight: "700",
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
        >
          <BarChart3 size={16} />
          <span>Analitik & Penjualan</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabSwitch("kendala")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "9px 20px",
            borderRadius: "12px",
            border: "none",
            background: activeTab === "kendala" ? "#8B264A" : "transparent",
            color: activeTab === "kendala" ? "white" : "#6B5660",
            fontSize: "13px",
            fontWeight: "700",
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
        >
          <AlertTriangle size={16} />
          <span>Kendala Lapangan & Staf</span>
          {unsolvedKendalaCount > 0 && (
            <span
              style={{
                padding: "2px 8px",
                borderRadius: "100px",
                fontSize: "11px",
                fontWeight: "800",
                background: activeTab === "kendala" ? "rgba(255,255,255,0.25)" : "#EF4444",
                color: "white",
              }}
            >
              {unsolvedKendalaCount}
            </span>
          )}
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* ── TAB 1: ANALITIK & PENJUALAN ───────────────────────────────────────── */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "analitik" && (
        <div>
          {/* Error banner */}
          {errorAnalitik && (
            <div
              style={{
                marginBottom: "20px",
                padding: "14px 18px",
                borderRadius: "14px",
                background: "rgba(239, 68, 68, 0.06)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontSize: "13px",
                color: "#B91C1C",
              }}
            >
              <AlertCircle size={16} />
              <span>{errorAnalitik}</span>
            </div>
          )}

          {/* Summary Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
              marginBottom: "28px",
            }}
          >
            {[
              {
                label: "Total Pesanan",
                value: loadingAnalitik ? null : totalPesanan,
                unit: loadingAnalitik ? null : `${apiDashboard?.pesanan.bulanIni ?? 0} pesanan bulan ini`,
                color: "#8B264A",
                bg: "rgba(139, 38, 74, 0.1)",
                icon: Package,
              },
              {
                label: "Total Pendapatan",
                value: loadingAnalitik ? null : formatPrice(apiDashboard?.pendapatan.total ?? 0),
                unit: loadingAnalitik ? null : `Bulan ini: ${formatPrice(apiDashboard?.pendapatan.bulanIni ?? 0)}`,
                color: "#8B264A",
                bg: "rgba(139, 38, 74, 0.1)",
                icon: TrendingUp,
              },
              {
                label: "Produk Aktif",
                value: loadingAnalitik ? null : (apiDashboard?.produk.total ?? 0),
                unit: loadingAnalitik ? null : `${apiDashboard?.produk.stokRendah ?? 0} stok hampir habis`,
                color: "#5B755D",
                bg: "rgba(91, 117, 93, 0.1)",
                icon: Flower2,
              },
              {
                label: "Total Pelanggan",
                value: loadingAnalitik ? null : (apiDashboard?.pelanggan?.total ?? apiDashboard?.staf?.total ?? 0),
                unit: loadingAnalitik ? null : `${apiDashboard?.staf?.aktif ?? 0} staf aktif`,
                color: "#0369A1",
                bg: "rgba(3, 105, 161, 0.1)",
                icon: Users,
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  style={{
                    background: "white",
                    borderRadius: "18px",
                    padding: "20px",
                    border: "1px solid rgba(139, 38, 74, 0.08)",
                    boxShadow: "0 2px 10px rgba(61, 53, 48, 0.04)",
                  }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "12px",
                      background: stat.bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: stat.color,
                      marginBottom: "12px",
                    }}
                  >
                    <Icon size={20} strokeWidth={2.2} />
                  </div>
                  {loadingAnalitik ? (
                    <>
                      <Skeleton height="28px" width="70%" radius="8px" />
                      <div style={{ marginTop: "8px" }}>
                        <Skeleton height="12px" width="90%" />
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        <Skeleton height="11px" width="60%" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        style={{
                          fontSize: typeof stat.value === "string" ? "20px" : "26px",
                          fontWeight: "800",
                          color: stat.color,
                          fontFamily: "var(--font-playfair), serif",
                          marginBottom: "2px",
                          lineHeight: 1.15,
                        }}
                      >
                        {stat.value ?? "—"}
                      </div>
                      <div style={{ fontSize: "12px", fontWeight: "700", color: "#3D3530" }}>
                        {stat.label}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                        {stat.unit ?? "—"}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
              gap: "24px",
              marginBottom: "24px",
            }}
          >
            {/* Revenue Bar Chart */}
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
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "24px",
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: "16px",
                      fontWeight: "700",
                      color: "#3D3530",
                      fontFamily: "var(--font-playfair), serif",
                      margin: 0,
                    }}
                  >
                    Pendapatan Bulanan {new Date().getFullYear()}
                  </h3>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)", margin: "4px 0 0" }}>
                    {loadingAnalitik ? (
                      <Skeleton width="180px" height="12px" />
                    ) : apiBulanan.length > 0 ? (
                      <>
                        Total periode ini:{" "}
                        <strong style={{ color: "#8B264A" }}>{formatPrice(totalBulananPendapatan)}</strong>
                      </>
                    ) : (
                      "Belum ada data pendapatan"
                    )}
                  </div>
                </div>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    background: "rgba(139, 38, 74, 0.08)",
                    color: "#8B264A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <BarChart3 size={18} />
                </div>
              </div>

              {loadingAnalitik ? (
                <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "140px" }}>
                  {[40, 65, 30, 80, 55, 70, 45, 90, 35, 60, 75, 50].map((h, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "8px",
                        height: "100%",
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "flex-end",
                        }}
                      >
                        <Skeleton width="100%" height={`${h}%`} radius="8px 8px 0 0" />
                      </div>
                      <Skeleton width="80%" height="10px" />
                    </div>
                  ))}
                </div>
              ) : apiBulanan.length === 0 ? (
                <div
                  style={{
                    height: "140px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: "8px",
                    color: "var(--text-muted)",
                  }}
                >
                  <BarChart3 size={28} strokeWidth={1.5} style={{ opacity: 0.3 }} />
                  <span style={{ fontSize: "13px" }}>Belum ada data bulanan</span>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    gap: "8px",
                    height: "140px",
                    paddingTop: "20px",
                  }}
                >
                  {apiBulanan.map((item, i) => {
                    const isLast = i === apiBulanan.length - 1;
                    const heightPct = maxBulananPendapatan > 0
                      ? (item.pendapatan / maxBulananPendapatan) * 100
                      : 0;
                    return (
                      <div
                        key={item.bulan}
                        title={`${item.namaBulan}: ${formatPrice(item.pendapatan)} (${item.pesanan} pesanan)`}
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "8px",
                          height: "100%",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "9px",
                            fontWeight: "700",
                            color: isLast ? "#8B264A" : "var(--text-muted)",
                            fontFamily: "monospace",
                            minHeight: "14px",
                            textAlign: "center",
                          }}
                        >
                          {isLast ? formatPrice(item.pendapatan).replace("Rp", "").trim() : ""}
                        </div>
                        <div
                          style={{
                            width: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "flex-end",
                            flex: 1,
                          }}
                        >
                          <div
                            style={{
                              width: "100%",
                              height: `${Math.max(heightPct, 4)}%`,
                              background: isLast
                                ? "linear-gradient(180deg, #8B264A 0%, #3D3530 100%)"
                                : "linear-gradient(180deg, #F3D2D9 0%, #E7C1C9 100%)",
                              borderRadius: "8px 8px 0 0",
                              minHeight: "4px",
                              boxShadow: isLast ? "0 4px 12px rgba(139, 38, 74, 0.25)" : "none",
                            }}
                          />
                        </div>
                        <span
                          style={{
                            fontSize: "10px",
                            color: isLast ? "#8B264A" : "var(--text-muted)",
                            fontWeight: isLast ? "700" : "500",
                            textAlign: "center",
                          }}
                        >
                          {item.namaBulan.slice(0, 3)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Distribution Chart */}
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
                  fontSize: "16px",
                  fontWeight: "700",
                  color: "#3D3530",
                  fontFamily: "var(--font-playfair), serif",
                  margin: "0 0 20px 0",
                }}
              >
                Distribusi Pesanan & Pembayaran
              </h3>

              {loadingAnalitik ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <Skeleton width="120px" height="12px" />
                        <Skeleton width="60px" height="12px" />
                      </div>
                      <Skeleton height="7px" radius="100px" />
                    </div>
                  ))}
                </div>
              ) : !apiDashboard ? (
                <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)", fontSize: "13px" }}>
                  Tidak ada data tersedia
                </div>
              ) : (
                <>
                  {statusItems.map((item) => (
                    <div key={item.label} style={{ marginBottom: "14px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "500" }}>
                          {item.label}
                        </span>
                        <span style={{ fontSize: "12px", fontWeight: "700", color: item.color }}>
                          {item.value}{" "}
                          {totalPesanan > 0 ? `(${Math.round((item.value / totalPesanan) * 100)}%)` : ""}
                        </span>
                      </div>
                      <div
                        style={{
                          height: "7px",
                          borderRadius: "100px",
                          background: "#F8F5F0",
                          overflow: "hidden",
                          border: "1px solid rgba(0,0,0,0.03)",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${totalPesanan > 0 ? (item.value / totalPesanan) * 100 : 0}%`,
                            background: item.color,
                            borderRadius: "100px",
                            transition: "width 0.5s ease",
                          }}
                        />
                      </div>
                    </div>
                  ))}

                  {pembayaran && (
                    <>
                      <div
                        style={{
                          borderTop: "1px dashed rgba(139,38,74,0.1)",
                          margin: "16px 0",
                        }}
                      />
                      <p
                        style={{
                          fontSize: "11px",
                          fontWeight: "700",
                          color: "var(--text-muted)",
                          marginBottom: "12px",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        Status Pembayaran
                      </p>
                      {[
                        { label: "Lunas", value: pembayaran.lunas, color: "#10B981" },
                        { label: "DP / Sebagian", value: pembayaran.dp, color: "#F59E0B" },
                        { label: "Belum Bayar", value: pembayaran.belumBayar, color: "#EF4444" },
                      ].map((item) => (
                        <div key={item.label} style={{ marginBottom: "12px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                            <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "500" }}>
                              {item.label}
                            </span>
                            <span style={{ fontSize: "12px", fontWeight: "700", color: item.color }}>
                              {item.value}{" "}
                              {totalPembayaran > 0 ? `(${Math.round((item.value / totalPembayaran) * 100)}%)` : ""}
                            </span>
                          </div>
                          <div
                            style={{
                              height: "6px",
                              borderRadius: "100px",
                              background: "#F8F5F0",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                height: "100%",
                                width: `${totalPembayaran > 0 ? (item.value / totalPembayaran) * 100 : 0}%`,
                                background: item.color,
                                borderRadius: "100px",
                                transition: "width 0.5s ease",
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Bottom Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
              gap: "24px",
            }}
          >
            {/* Top Products */}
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
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Trophy size={16} color="#D97706" />
                <h3
                  style={{
                    fontSize: "15px",
                    fontWeight: "700",
                    color: "#3D3530",
                    fontFamily: "var(--font-playfair), serif",
                    margin: 0,
                  }}
                >
                  Produk Terlaris
                </h3>
              </div>
              <div style={{ padding: "8px 0" }}>
                {loadingAnalitik ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        padding: "12px 24px",
                        borderBottom: i < 4 ? "1px solid rgba(139, 38, 74, 0.05)" : "none",
                      }}
                    >
                      <Skeleton width="30px" height="30px" radius="10px" />
                      <div style={{ flex: 1 }}>
                        <Skeleton height="13px" width="80%" />
                        <div style={{ marginTop: "5px" }}>
                          <Skeleton height="11px" width="50%" />
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <Skeleton width="40px" height="15px" />
                      </div>
                    </div>
                  ))
                ) : apiTopProduk.length === 0 ? (
                  <div
                    style={{
                      padding: "32px 24px",
                      textAlign: "center",
                      color: "var(--text-muted)",
                      fontSize: "13px",
                    }}
                  >
                    Belum ada data produk terlaris
                  </div>
                ) : (
                  apiTopProduk.map((produk, i) => (
                    <div
                      key={produk.produkId}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        padding: "12px 24px",
                        borderBottom:
                          i < apiTopProduk.length - 1 ? "1px solid rgba(139, 38, 74, 0.05)" : "none",
                      }}
                    >
                      <div
                        style={{
                          width: "30px",
                          height: "30px",
                          borderRadius: "10px",
                          background:
                            i === 0
                              ? "#FEF3C7"
                              : i === 1
                              ? "#F1F5F9"
                              : i === 2
                              ? "#FFEDD5"
                              : "#F8F5F0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: "800",
                          color:
                            i === 0
                              ? "#B45309"
                              : i === 1
                              ? "#475569"
                              : i === 2
                              ? "#C2410C"
                              : "var(--text-muted)",
                          flexShrink: 0,
                        }}
                      >
                        {i < 3 ? <Award size={15} /> : <span>{i + 1}</span>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "13px",
                            fontWeight: "700",
                            color: "#3D3530",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {produk.namaProduk}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                          {formatPrice(produk.totalPendapatan)}
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div
                          style={{
                            fontSize: "15px",
                            fontWeight: "800",
                            color: "#8B264A",
                            fontFamily: "var(--font-playfair), serif",
                          }}
                        >
                          {produk.totalTerjual}
                        </div>
                        <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>terjual</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Ringkasan Operasional */}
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
                  Ringkasan Operasional
                </h3>
              </div>
              <div style={{ padding: "18px 24px" }}>
                {loadingAnalitik ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Skeleton width="140px" height="13px" />
                        <Skeleton width="60px" height="20px" radius="8px" />
                      </div>
                    ))}
                  </div>
                ) : !apiDashboard ? (
                  <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)", fontSize: "13px" }}>
                    Tidak ada data tersedia
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
                    {[
                      {
                        label: "Total Staf",
                        value: apiDashboard.staf.total,
                        sub: `${apiDashboard.staf.aktif} aktif`,
                        color: "#0369A1",
                      },
                      {
                        label: "Total Produk",
                        value: apiDashboard.produk.total,
                        sub: `${apiDashboard.produk.stokRendah} stok rendah`,
                        color: "#5B755D",
                      },
                      {
                        label: "Total Pesanan",
                        value: apiDashboard.pesanan.total,
                        sub: `${apiDashboard.pesanan.bulanIni} bulan ini`,
                        color: "#8B264A",
                      },
                      {
                        label: "Total Pendapatan",
                        value: formatPrice(apiDashboard.pendapatan.total),
                        sub: `Bulan ini: ${formatPrice(apiDashboard.pendapatan.bulanIni)}`,
                        color: "#8B264A",
                      },
                      ...(apiDashboard.pelanggan
                        ? [
                            {
                              label: "Total Pelanggan",
                              value: apiDashboard.pelanggan.total,
                              sub: "unik terdaftar",
                              color: "#7C3AED",
                            },
                          ]
                        : []),
                    ].map((item, idx, arr) => (
                      <div
                        key={item.label}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "14px 0",
                          borderBottom: idx < arr.length - 1 ? "1px solid rgba(139,38,74,0.06)" : "none",
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                            {item.sub}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: typeof item.value === "string" ? "14px" : "20px",
                            fontWeight: "800",
                            color: item.color,
                            fontFamily: "var(--font-playfair), serif",
                          }}
                        >
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Realtime info Notice */}
          <div
            style={{
              marginTop: "24px",
              padding: "16px 20px",
              borderRadius: "14px",
              background: "rgba(139, 38, 74, 0.05)",
              border: "1px solid rgba(139, 38, 74, 0.12)",
              fontSize: "12px",
              color: "var(--text-secondary)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "8px",
                background: "rgba(139, 38, 74, 0.1)",
                color: "#8B264A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Info size={16} />
            </div>
            <span>
              Data analitik dan laporan ini terhubung langsung dengan transaksi Floriva secara realtime.
              Gunakan tombol <strong>Export Excel</strong> untuk mengunduh laporan lengkap dengan 3 sheet (Penjualan Bulanan, Ringkasan, Produk Terlaris), atau <strong>Export PDF</strong> untuk mencetak laporan.
            </span>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* ── TAB 2: KENDALA LAPANGAN & STAF ──────────────────────────────────── */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "kendala" && (
        <div>
          {/* Summary Stats Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
              marginBottom: "24px",
            }}
          >
            <div
              onClick={() => setKendalaFilter("BELUM_SELESAI")}
              style={{
                background: kendalaFilter === "BELUM_SELESAI" ? "#FEF2F2" : "white",
                borderRadius: "16px",
                padding: "20px",
                border: kendalaFilter === "BELUM_SELESAI" ? "2px solid #EF4444" : "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span style={{ fontSize: "12px", fontWeight: "700", color: "#DC2626", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Butuh Tindakan
                </span>
                <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "rgba(239,68,68,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#DC2626" }}>
                  <AlertTriangle size={16} />
                </div>
              </div>
              <div style={{ fontSize: "28px", fontWeight: "800", color: "#991B1B" }}>
                {unsolvedKendalaCount}
              </div>
              <div style={{ fontSize: "12px", color: "#6B5660", marginTop: "4px" }}>
                Kendala aktif belum terselesaikan
              </div>
            </div>

            <div
              onClick={() => setKendalaFilter("SUDAH_SELESAI")}
              style={{
                background: kendalaFilter === "SUDAH_SELESAI" ? "#F0FDF4" : "white",
                borderRadius: "16px",
                padding: "20px",
                border: kendalaFilter === "SUDAH_SELESAI" ? "2px solid #10B981" : "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span style={{ fontSize: "12px", fontWeight: "700", color: "#059669", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Terselesaikan
                </span>
                <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "rgba(16,185,129,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#059669" }}>
                  <CheckCircle2 size={16} />
                </div>
              </div>
              <div style={{ fontSize: "28px", fontWeight: "800", color: "#065F46" }}>
                {resolvedKendalaCount}
              </div>
              <div style={{ fontSize: "12px", color: "#6B5660", marginTop: "4px" }}>
                Kendala sudah ditangani dengan baik
              </div>
            </div>

            <div
              onClick={() => setKendalaFilter("SEMUA")}
              style={{
                background: kendalaFilter === "SEMUA" ? "#F8F5F0" : "white",
                borderRadius: "16px",
                padding: "20px",
                border: kendalaFilter === "SEMUA" ? "2px solid #8B264A" : "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span style={{ fontSize: "12px", fontWeight: "700", color: "#8B264A", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Total Laporan
                </span>
                <div style={{ width: "32px", height: "32px", borderRadius: "10px", background: "rgba(139,38,74,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#8B264A" }}>
                  <Clock size={16} />
                </div>
              </div>
              <div style={{ fontSize: "28px", fontWeight: "800", color: "#2A1A20" }}>
                {totalKendalaCount}
              </div>
              <div style={{ fontSize: "12px", color: "#6B5660", marginTop: "4px" }}>
                Semua catatan kendala dari staf
              </div>
            </div>
          </div>

          {/* Filter and Search Controls */}
          <div
            style={{
              background: "white",
              borderRadius: "16px",
              padding: "16px 20px",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "14px",
              border: "1px solid rgba(0,0,0,0.08)",
              boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {(
                [
                  { key: "BELUM_SELESAI", label: "Butuh Tindakan", count: unsolvedKendalaCount },
                  { key: "SUDAH_SELESAI", label: "Terselesaikan", count: resolvedKendalaCount },
                  { key: "SEMUA", label: "Semua", count: totalKendalaCount },
                ] as const
              ).map((tab) => {
                const isSelected = kendalaFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setKendalaFilter(tab.key)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "100px",
                      border: isSelected ? "1.5px solid #8B264A" : "1px solid rgba(0,0,0,0.08)",
                      background: isSelected ? "#8B264A" : "transparent",
                      color: isSelected ? "white" : "#6B5660",
                      fontSize: "13px",
                      fontWeight: "700",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <span>{tab.label}</span>
                    <span
                      style={{
                        padding: "2px 7px",
                        borderRadius: "100px",
                        fontSize: "11px",
                        background: isSelected ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.06)",
                        color: isSelected ? "white" : "#4B5563",
                      }}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div style={{ position: "relative", minWidth: "260px" }}>
              <Search
                size={16}
                style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }}
              />
              <input
                type="text"
                value={kendalaSearch}
                onChange={(e) => setKendalaSearch(e.target.value)}
                placeholder="Cari pesanan, pelanggan, kendala..."
                style={{
                  width: "100%",
                  padding: "9px 14px 9px 36px",
                  borderRadius: "100px",
                  border: "1px solid rgba(0,0,0,0.12)",
                  fontSize: "13px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          {/* Kendala List */}
          {loadingKendala ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#6B5660" }}>
              <Loader2 size={32} className="animate-spin" style={{ margin: "0 auto 12px", color: "#8B264A" }} />
              <div>Memuat data laporan kendala staf...</div>
            </div>
          ) : errorKendala ? (
            <div
              style={{
                padding: "20px",
                borderRadius: "16px",
                background: "#FEF2F2",
                border: "1px solid #FECDD3",
                color: "#DC2626",
                textAlign: "center",
              }}
            >
              {errorKendala}
            </div>
          ) : filteredKendala.length === 0 ? (
            <div
              style={{
                background: "white",
                borderRadius: "16px",
                padding: "60px 20px",
                textAlign: "center",
                border: "1px solid rgba(0,0,0,0.08)",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "rgba(16,185,129,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  color: "#10B981",
                }}
              >
                <CheckCircle2 size={28} />
              </div>
              <h4 style={{ fontSize: "16px", fontWeight: "700", color: "#2A1A20", margin: "0 0 6px" }}>
                Tidak Ada Kendala Ditemukan
              </h4>
              <p style={{ fontSize: "13px", color: "#6B5660", margin: 0 }}>
                {kendalaFilter === "BELUM_SELESAI"
                  ? "Semua pesanan berjalan lancar tanpa kendala operasional yang butuh tindakan."
                  : "Tidak ada data kendala yang sesuai dengan filter pencarian."}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {filteredKendala.map((k) => {
                const isResolved = k.statusSelesai;
                const waPhone = k.pesanan?.telepon ? cleanPhone(k.pesanan.telepon) : "";
                const waUrl = waPhone
                  ? `https://wa.me/${waPhone}?text=${encodeURIComponent(
                      `Halo Kak ${k.pesanan?.namaPelanggan || ""}, kami dari Floriva terkait pesanan *#${k.pesanan?.nomorPesanan || ""}*. Mohon konfirmasi perihal kendala: "${k.deskripsi}". Terima kasih!`
                    )}`
                  : null;

                return (
                  <div
                    key={k.id}
                    style={{
                      background: "white",
                      borderRadius: "16px",
                      border: isResolved ? "1px solid rgba(0,0,0,0.08)" : "1.5px solid #FCA5A5",
                      boxShadow: isResolved ? "0 2px 8px rgba(0,0,0,0.03)" : "0 4px 16px rgba(239,68,68,0.12)",
                      overflow: "hidden",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {/* Header status strip */}
                    <div
                      style={{
                        padding: "12px 20px",
                        background: isResolved ? "#F9FAFB" : "#FEF2F2",
                        borderBottom: `1px solid ${isResolved ? "rgba(0,0,0,0.06)" : "#FEE2E2"}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "10px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div
                          style={{
                            padding: "4px 10px",
                            borderRadius: "100px",
                            fontSize: "12px",
                            fontWeight: "800",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            background: isResolved ? "#DCFCE7" : "#FEE2E2",
                            color: isResolved ? "#15803D" : "#B91C1C",
                          }}
                        >
                          {isResolved ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                          <span>{isResolved ? "Terselesaikan" : "Butuh Tindakan Admin"}</span>
                        </div>

                        <span style={{ fontSize: "12px", color: "#6B5660" }}>
                          Waktu Lapor: <strong>{formatDateTime(k.createdAt)}</strong>
                        </span>
                      </div>

                      {k.pesanan?.staf?.nama && (
                        <div style={{ fontSize: "12px", color: "#6B5660", display: "flex", alignItems: "center", gap: "6px" }}>
                          <User size={13} style={{ color: "#8B264A" }} />
                          <span>
                            Staf Pelapor: <strong style={{ color: "#2A1A20" }}>{k.pesanan.staf.nama}</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Main Body */}
                    <div style={{ padding: "20px" }}>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                          gap: "20px",
                          marginBottom: "16px",
                        }}
                      >
                        {/* Kolom Informasi Pesanan */}
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                            <Package size={16} style={{ color: "#8B264A" }} />
                            <span style={{ fontSize: "14px", fontWeight: "800", color: "#2A1A20" }}>
                              No. Pesanan: #{k.pesanan?.nomorPesanan || k.pesananId}
                            </span>
                          </div>

                          <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "#4B5563" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <User size={13} style={{ color: "#9CA3AF" }} />
                              <span>Pelanggan: <strong>{k.pesanan?.namaPelanggan || "-"}</strong></span>
                            </div>

                            {k.pesanan?.telepon && (
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <Phone size={13} style={{ color: "#9CA3AF" }} />
                                <span>Kontak: <strong>{k.pesanan.telepon}</strong></span>
                              </div>
                            )}

                            {k.pesanan?.alamatPengiriman && (
                              <div style={{ display: "flex", alignItems: "flex-start", gap: "6px" }}>
                                <MapPin size={13} style={{ color: "#9CA3AF", marginTop: "3px", flexShrink: 0 }} />
                                <span style={{ fontSize: "12.5px" }}>Alamat: {k.pesanan.alamatPengiriman}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Kolom Deskripsi Kendala */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "700",
                              textTransform: "uppercase",
                              letterSpacing: "0.06em",
                              color: isResolved ? "#6B5660" : "#DC2626",
                              marginBottom: "6px",
                            }}
                          >
                            Detail Masalah / Kendala:
                          </div>
                          <div
                            style={{
                              padding: "14px 16px",
                              borderRadius: "12px",
                              background: isResolved ? "#F9FAFB" : "#FFF1F2",
                              border: `1px solid ${isResolved ? "rgba(0,0,0,0.06)" : "#FECDD3"}`,
                              fontSize: "13.5px",
                              lineHeight: "1.6",
                              color: isResolved ? "#374151" : "#991B1B",
                              fontWeight: "600",
                            }}
                          >
                            &quot;{k.deskripsi}&quot;
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div
                        style={{
                          borderTop: "1px solid rgba(0,0,0,0.06)",
                          paddingTop: "16px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "10px",
                        }}
                      >
                        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                borderRadius: "100px",
                                background: "#25D366",
                                color: "white",
                                fontSize: "12.5px",
                                fontWeight: "700",
                                textDecoration: "none",
                                boxShadow: "0 2px 8px rgba(37,211,102,0.3)",
                              }}
                            >
                              <MessageCircle size={14} />
                              <span>Hubungi Pemesan via WhatsApp</span>
                            </a>
                          )}

                          {k.pesananId && (
                            <Link
                              href={`/admin/pesanan/${k.pesananId}`}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                borderRadius: "100px",
                                background: "white",
                                border: "1px solid rgba(0,0,0,0.12)",
                                color: "#3D3530",
                                fontSize: "12.5px",
                                fontWeight: "700",
                                textDecoration: "none",
                              }}
                            >
                              <ExternalLink size={14} />
                              <span>Buka Detail Pesanan</span>
                            </Link>
                          )}
                        </div>

                        {!isResolved && (
                          <button
                            type="button"
                            onClick={() => handleResolveKendala(k.id)}
                            disabled={resolvingId === k.id}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              padding: "8px 20px",
                              borderRadius: "100px",
                              border: "none",
                              background: "#059669",
                              color: "white",
                              fontSize: "12.5px",
                              fontWeight: "700",
                              cursor: resolvingId === k.id ? "not-allowed" : "pointer",
                              boxShadow: "0 2px 10px rgba(5,150,105,0.25)",
                            }}
                          >
                            {resolvingId === k.id ? (
                              <>
                                <Loader2 size={13} className="animate-spin" />
                                <span>Menyimpan...</span>
                              </>
                            ) : (
                              <>
                                <Check size={14} />
                                <span>Tandai Selesai / Teratasi</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminLaporanPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#F8F5F0",
            fontFamily: "var(--font-plus-jakarta), sans-serif",
            color: "#6B5660",
            fontSize: "14px",
          }}
        >
          Memuat halaman laporan...
        </div>
      }
    >
      <LaporanContent />
    </Suspense>
  );
}

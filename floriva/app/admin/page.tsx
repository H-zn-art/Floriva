"use client";

import AdminShell from "@/components/admin/AdminShell";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  formatDateTime,
} from "@/lib/admin-data";
import { formatPrice, resolveImageUrl } from "@/lib/data";
import { adminLaporanApi, adminPesananApi, Pesanan, DashboardSummary, LaporanBulanan } from "@/lib/api";
import {
  Package,
  CreditCard,
  ArrowRight,
  TrendingUp,
  Users,
  Filter,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { user, token } = useAuth();

  const [orders, setOrders] = useState<Pesanan[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [monthlyData, setMonthlyData] = useState<LaporanBulanan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterInvoiceStatus, setFilterInvoiceStatus] = useState<"all" | "paid" | "pending" | "overdue">("all");

  const getActiveToken = () => {
    if (token) return token;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  };

  // Muat data dashboard realtime dari database backend
  const fetchDashboardData = async () => {
    setLoading(true);

    const activeToken = getActiveToken();

    if (!activeToken) {
      setLoading(false);
      return;
    }

    try {
      const [resSummary, resMonthly, resOrders] = await Promise.allSettled([
        adminLaporanApi.getDashboard(activeToken),
        adminLaporanApi.getBulanan(activeToken, new Date().getFullYear()),
        adminPesananApi.getAll(activeToken),
      ]);

      if (resSummary.status === "fulfilled" && resSummary.value) {
        setSummary(resSummary.value);
      }

      if (resMonthly.status === "fulfilled" && Array.isArray(resMonthly.value)) {
        setMonthlyData(resMonthly.value);
      }

      if (resOrders.status === "fulfilled" && Array.isArray(resOrders.value)) {
        setOrders(resOrders.value);
      }
    } catch (err) {
      console.warn("Gagal menyinkronkan data dashboard dengan database:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Perhitungan Metrik Realtime dari Database ─────────────────────────────
  const stats = useMemo(() => {
    const hasDbOrders = orders.length > 0;

    // Total Pesanan
    const totalOrders = hasDbOrders ? orders.length : summary?.pesanan?.total || 0;

    // Pelanggan Unik
    const uniqueCustomers = hasDbOrders
      ? new Set(orders.map((o) => (o.telepon ? o.telepon.trim() : o.namaPelanggan.trim()))).size
      : summary?.pelanggan?.total || 0;

    // Total Pendapatan Realtime (akumulasi pesanan lunas / terverifikasi)
    let totalRevenue = 0;
    if (summary?.pendapatan?.total && summary.pendapatan.total > 0) {
      totalRevenue = summary.pendapatan.total;
    } else if (hasDbOrders) {
      totalRevenue = orders
        .filter((o) => {
          const isLunas = o.pembayaran?.status === "LUNAS";
          const isVerified = ["DIKONFIRMASI", "SEDANG_DIPROSES", "SIAP_DIKIRIM", "DALAM_PENGIRIMAN", "SELESAI"].includes(
            o.statusPesanan
          );
          return isLunas || isVerified;
        })
        .reduce((acc, curr) => acc + (curr.totalHarga || 0), 0);
    } else {
      totalRevenue = 0;
    }

    // Status Pembayaran (Donut Breakdown)
    let paidCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;

    if (hasDbOrders) {
      orders.forEach((o) => {
        const isPaid =
          o.pembayaran?.status === "LUNAS" ||
          ["DIKONFIRMASI", "SEDANG_DIPROSES", "SIAP_DIKIRIM", "DALAM_PENGIRIMAN", "SELESAI"].includes(o.statusPesanan);
        const isBatal = o.statusPesanan === "DIBATALKAN" || o.pembayaran?.status === "BELUM_BAYAR" && o.statusPesanan === "DIBATALKAN";

        if (isPaid) paidCount++;
        else if (isBatal) overdueCount++;
        else pendingCount++;
      });
    } else if (summary?.pembayaran) {
      paidCount = summary.pembayaran.lunas || 0;
      pendingCount = (summary.pembayaran.belumBayar || 0) + (summary.pembayaran.dp || 0);
      overdueCount = summary.pesanan?.dibatalkan || 0;
    } else {
      paidCount = 0;
      pendingCount = 0;
      overdueCount = 0;
    }

    const totalInvoices = paidCount + pendingCount + overdueCount || totalOrders || 0;
    const pctPaid = totalInvoices > 0 ? Math.round((paidCount / totalInvoices) * 100) : 0;
    const pctPending = totalInvoices > 0 ? Math.round((pendingCount / totalInvoices) * 100) : 0;
    const pctOverdue = totalInvoices > 0 ? Math.max(0, 100 - pctPaid - pctPending) : 0;

    // Tindakan Segera
    const pendingConfirmation = hasDbOrders
      ? orders.filter((o) => o.statusPesanan === "MENUNGGU_KONFIRMASI").length
      : summary?.pesanan?.menungguKonfirmasi ?? 0;

    const pendingVerification = hasDbOrders
      ? orders.filter((o) => o.pembayaran?.status === "BELUM_BAYAR" || o.pembayaran?.status === "DP").length
      : summary?.pembayaran?.belumBayar ?? 0;

    return {
      totalOrders,
      uniqueCustomers,
      totalRevenue,
      paidCount,
      pendingCount,
      overdueCount,
      totalInvoices,
      pctPaid,
      pctPending,
      pctOverdue,
      pendingConfirmation,
      pendingVerification,
    };
  }, [orders, summary]);

  // ── Data Grafik Bulanan Realtime ──────────────────────────────────────────
  const chartData = useMemo(() => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const currentYear = new Date().getFullYear();
    const currentMonthIdx = new Date().getMonth(); // 10 untuk November

    const monthlyBuckets = Array.from({ length: 12 }, (_, i) => ({
      label: monthNames[i],
      revenue: 0,
      orders: 0,
    }));

    // Cek apakah data dari API memiliki pendapatan riil
    let hasApiRevenue = false;
    if (Array.isArray(monthlyData) && monthlyData.length > 0) {
      monthlyData.forEach((m, idx) => {
        if (idx < 12) {
          monthlyBuckets[idx].revenue = m.pendapatan || 0;
          monthlyBuckets[idx].orders = m.pesanan || 0;
          if (m.pendapatan > 0) hasApiRevenue = true;
        }
      });
    }

    // Jika API belum memiliki omzet bulanan atau masih 0, hitung langsung dari orders realtime!
    if (!hasApiRevenue && orders.length > 0) {
      orders.forEach((o) => {
        const isPaid =
          o.pembayaran?.status === "LUNAS" ||
          ["DIKONFIRMASI", "SEDANG_DIPROSES", "SIAP_DIKIRIM", "DALAM_PENGIRIMAN", "SELESAI"].includes(o.statusPesanan);

        if (isPaid) {
          const rawDate = o.createdAt || o.tanggalPesan;
          if (rawDate) {
            const d = new Date(rawDate);
            const mIdx = d.getMonth();
            if (!isNaN(mIdx) && mIdx >= 0 && mIdx < 12) {
              monthlyBuckets[mIdx].revenue += o.totalHarga || 0;
              monthlyBuckets[mIdx].orders += 1;
              hasApiRevenue = true;
            }
          }
        }
      });
    }

    // Jika seluruh bulan masih 0 namun ada totalRevenue, petakan ke bulan berjalan (November)
    if (!hasApiRevenue && stats.totalRevenue > 0) {
      monthlyBuckets[currentMonthIdx].revenue = stats.totalRevenue;
      monthlyBuckets[currentMonthIdx].orders = stats.paidCount || 1;
    }

    // Tentukan maxVal secara dinamis agar grafik memiliki elevasi visual yang proporsional
    const highestMonthlyRev = Math.max(...monthlyBuckets.map((m) => m.revenue));
    const maxVal = highestMonthlyRev > 0 ? highestMonthlyRev * 1.2 : 100000;

    return { months: monthlyBuckets, maxVal, currentMonthIdx };
  }, [monthlyData, orders, stats.totalRevenue, stats.paidCount]);

  // Cari bulan yang aktif untuk tooltip dan indikator grafik
  const peakMonth = useMemo(() => {
    if (!chartData.months || chartData.months.length === 0) return null;

    const currentIdx = chartData.currentMonthIdx;
    let highestIdx = -1;
    let highestRev = 0;

    chartData.months.forEach((m, idx) => {
      if (m.revenue > highestRev) {
        highestRev = m.revenue;
        highestIdx = idx;
      }
    });

    // Jika ada bulan dengan omzet (misal November), sorot bulan tersebut!
    if (highestIdx >= 0 && highestRev > 0) {
      return { ...chartData.months[highestIdx], index: highestIdx };
    }

    // Jika belum ada omzet sama sekali, sorot bulan saat ini (November), BUKAN Januari!
    return { ...chartData.months[currentIdx], index: currentIdx };
  }, [chartData]);

  // ── Daftar Transaksi Terbaru (Recent Invoices) Realtime ────────────────────
  const recentInvoices = useMemo(() => {
    let sourceList: any[] = [];

    if (orders.length > 0) {
      sourceList = orders.map((o) => {
        const isPaid =
          o.pembayaran?.status === "LUNAS" ||
          ["DIKONFIRMASI", "SEDANG_DIPROSES", "SIAP_DIKIRIM", "DALAM_PENGIRIMAN", "SELESAI"].includes(o.statusPesanan);
        const isOverdue = o.statusPesanan === "DIBATALKAN";

        const firstItem = o.itemPesanan?.[0];
        const itemImage = firstItem?.produk?.gambar
          ? resolveImageUrl(firstItem.produk.gambar)
          : "/images/rose-blush-bouquet.jpg";

        return {
          id: o.id,
          orderNumber: o.nomorPesanan,
          customerName: o.namaPelanggan,
          itemName: firstItem ? `${firstItem.jumlah}x ${firstItem.namaProduk}` : "Buket Rangkaian Floriva",
          itemImage,
          createdAt: o.createdAt || o.tanggalPesan,
          status: isPaid ? "Paid" : isOverdue ? "Overdue" : "Pending",
          price: o.totalHarga,
        };
      });
    }

    if (filterInvoiceStatus !== "all") {
      sourceList = sourceList.filter((inv) => inv.status.toLowerCase() === filterInvoiceStatus);
    }

    return sourceList.slice(0, 6);
  }, [orders, filterInvoiceStatus]);

  // Nama Admin aktif
  const adminName = user?.nama || "Admin Floriva";

  return (
    <AdminShell
      title={`Welcome Back, ${adminName} 👋`}
      subtitle="Sales Management Dashboard · Florist Studio Database Realtime"
    >
      {/* ── 4 Top Metrics Cards (Realtime Database) ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "20px",
          marginBottom: "24px",
        }}
        className="admin-stats-row"
      >
        {/* Card 1: Customers */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "18px",
            padding: "20px 22px",
            border: "1px solid #EBF0F5",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.03)",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minHeight: "135px",
            transition: "all 0.2s ease",
          }}
          className="admin-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              <div
                style={{
                  width: "3.5px",
                  height: "38px",
                  borderRadius: "999px",
                  background: "#6366F1",
                  marginTop: "2px",
                }}
              />
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#64748B", marginBottom: "4px" }}>
                  Customers
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#0F172A",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                    fontFamily: "monospace",
                  }}
                >
                  {stats.uniqueCustomers}
                </div>
              </div>
            </div>

            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "rgba(99, 102, 241, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#6366F1",
                flexShrink: 0,
              }}
            >
              <Users size={18} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#10B981", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "2px" }}>
              <TrendingUp size={13} /> Realtime
            </span>
            <span style={{ color: "#94A3B8" }}>Pelanggan terdaftar</span>
          </div>
        </div>

        {/* Card 2: Revenue */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "18px",
            padding: "20px 22px",
            border: "1px solid #EBF0F5",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.03)",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minHeight: "135px",
            transition: "all 0.2s ease",
          }}
          className="admin-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              <div
                style={{
                  width: "3.5px",
                  height: "38px",
                  borderRadius: "999px",
                  background: "#10B981",
                  marginTop: "2px",
                }}
              />
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#64748B", marginBottom: "4px" }}>
                  Total Revenue
                </div>
                <div
                  style={{
                    fontSize: "22px",
                    fontWeight: "800",
                    color: "#0F172A",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.2",
                    fontFamily: "var(--font-playfair), serif",
                  }}
                >
                  {formatPrice(stats.totalRevenue)}
                </div>
              </div>
            </div>

            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "rgba(16, 185, 129, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#10B981",
                flexShrink: 0,
              }}
            >
              <CreditCard size={18} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#10B981", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "2px" }}>
              <TrendingUp size={13} /> {stats.paidCount} Transaksi
            </span>
            <span style={{ color: "#94A3B8" }}>Telah Lunas</span>
          </div>
        </div>

        {/* Card 3: Konversi Transaksi */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "18px",
            padding: "20px 22px",
            border: "1px solid #EBF0F5",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.03)",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minHeight: "135px",
            transition: "all 0.2s ease",
          }}
          className="admin-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              <div
                style={{
                  width: "3.5px",
                  height: "38px",
                  borderRadius: "999px",
                  background: "#8B5CF6",
                  marginTop: "2px",
                }}
              />
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#64748B", marginBottom: "4px" }}>
                  Paid Rate
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#0F172A",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                    fontFamily: "monospace",
                  }}
                >
                  {stats.pctPaid}%
                </div>
              </div>
            </div>

            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "rgba(139, 92, 246, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#8B5CF6",
                flexShrink: 0,
              }}
            >
              <TrendingUp size={18} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#8B5CF6", fontWeight: "700" }}>
              {stats.paidCount} dari {stats.totalInvoices}
            </span>
            <span style={{ color: "#94A3B8" }}>Pesanan terbayar</span>
          </div>
        </div>

        {/* Card 4: Total Invoices */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "18px",
            padding: "20px 22px",
            border: "1px solid #EBF0F5",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.03)",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minHeight: "135px",
            transition: "all 0.2s ease",
          }}
          className="admin-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              <div
                style={{
                  width: "3.5px",
                  height: "38px",
                  borderRadius: "999px",
                  background: "#3B82F6",
                  marginTop: "2px",
                }}
              />
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#64748B", marginBottom: "4px" }}>
                  Invoices
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#0F172A",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                    fontFamily: "monospace",
                  }}
                >
                  {stats.totalOrders}
                </div>
              </div>
            </div>

            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "rgba(59, 130, 246, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#3B82F6",
                flexShrink: 0,
              }}
            >
              <Package size={18} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#3B82F6", fontWeight: "700" }}>
              {summary?.pesanan?.bulanIni || stats.totalOrders}
            </span>
            <span style={{ color: "#94A3B8" }}>Pesanan bulan ini</span>
          </div>
        </div>
      </div>

      {/* ── Middle Row: Invoice Statistics & Sales Analytics Realtime ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "380px 1fr",
          gap: "24px",
          marginBottom: "24px",
        }}
        className="admin-charts-row"
      >
        {/* Left: Invoice Statistics (Dynamic Donut Chart) */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            border: "1px solid #EBF0F5",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.03)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#0F172A", margin: 0 }}>
              Invoice Statistics
            </h2>
            <Link
              href="/admin/pembayaran"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                color: "#8B264A",
                textDecoration: "none",
              }}
            >
              Kelola Bayar →
            </Link>
          </div>

          {/* Donut Chart & Legend */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
            {/* SVG Donut Chart */}
            <div style={{ position: "relative", width: "170px", height: "170px", flexShrink: 0 }}>
              <svg width="170" height="170" viewBox="0 0 170 170" style={{ transform: "rotate(-90deg)" }}>
                {/* Background Ring */}
                <circle cx="85" cy="85" r="62" fill="none" stroke="#F1F5F9" strokeWidth="20" />

                {/* Segment 1: Total Paid (Hijau Gelap / #10B981) */}
                <circle
                  cx="85"
                  cy="85"
                  r="62"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="20"
                  strokeDasharray="389.5"
                  strokeDashoffset={389.5 - (389.5 * stats.pctPaid) / 100}
                  strokeLinecap="round"
                />

                {/* Segment 2: Total Pending (Kuning Amber / #F59E0B) */}
                <circle
                  cx="85"
                  cy="85"
                  r="62"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="20"
                  strokeDasharray="389.5"
                  strokeDashoffset={389.5 - (389.5 * stats.pctPending) / 100}
                  style={{
                    transform: `rotate(${Math.round((stats.pctPaid / 100) * 360)}deg)`,
                    transformOrigin: "85px 85px",
                  }}
                />

                {/* Segment 3: Total Overdue / Batal (Merah / #EF4444) */}
                {stats.pctOverdue > 0 && (
                  <circle
                    cx="85"
                    cy="85"
                    r="62"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="20"
                    strokeDasharray="389.5"
                    strokeDashoffset={389.5 - (389.5 * stats.pctOverdue) / 100}
                    style={{
                      transform: `rotate(${Math.round(((stats.pctPaid + stats.pctPending) / 100) * 360)}deg)`,
                      transformOrigin: "85px 85px",
                    }}
                  />
                )}
              </svg>

              {/* Percentage Pill Callouts */}
              <div
                style={{
                  position: "absolute",
                  top: "24px",
                  right: "12px",
                  fontSize: "9px",
                  fontWeight: "800",
                  color: "#FFFFFF",
                  background: "#10B981",
                  padding: "2px 6px",
                  borderRadius: "100px",
                  boxShadow: "0 2px 6px rgba(16, 185, 129, 0.35)",
                }}
              >
                {stats.pctPaid}%
              </div>
              <div
                style={{
                  position: "absolute",
                  top: "72px",
                  left: "6px",
                  fontSize: "9px",
                  fontWeight: "800",
                  color: "#FFFFFF",
                  background: "#F59E0B",
                  padding: "2px 6px",
                  borderRadius: "100px",
                  boxShadow: "0 2px 6px rgba(245, 158, 11, 0.35)",
                }}
              >
                {stats.pctPending}%
              </div>

              {/* Center Raised Disc with Total Counter */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    width: "98px",
                    height: "98px",
                    borderRadius: "50%",
                    background: "#FFFFFF",
                    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: "22px",
                      fontWeight: "800",
                      color: "#0F172A",
                      letterSpacing: "-0.02em",
                      lineHeight: "1",
                      fontFamily: "monospace",
                    }}
                  >
                    {stats.totalInvoices}
                  </div>
                  <div style={{ fontSize: "11px", color: "#94A3B8", fontWeight: "600", marginTop: "3px" }}>
                    Invoices
                  </div>
                </div>
              </div>
            </div>

            {/* Right Legend Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1 }}>
              {/* Item 1: Total Paid */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10B981", flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "500" }}>Total Paid</span>
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#0F172A", paddingLeft: "16px", fontFamily: "monospace" }}>
                  {stats.paidCount}
                </div>
              </div>

              {/* Item 2: Total Pending */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#F59E0B", flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "500" }}>Total Pending</span>
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#0F172A", paddingLeft: "16px", fontFamily: "monospace" }}>
                  {stats.pendingCount}
                </div>
              </div>

              {/* Item 3: Total Overdue / Batal */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#EF4444", flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "500" }}>Total Batal / Gagal</span>
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#0F172A", paddingLeft: "16px", fontFamily: "monospace" }}>
                  {stats.overdueCount}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sales Analytics Realtime (Line / Area Chart) */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            border: "1px solid #EBF0F5",
            padding: "24px",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.03)",
            position: "relative",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div>
              <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#0F172A", margin: 0 }}>
                Sales Analytics ({new Date().getFullYear()})
              </h2>
              <div style={{ fontSize: "11.5px", color: "#64748B", marginTop: "2px" }}>
                Total Akumulasi: <strong style={{ color: "#8B264A" }}>{formatPrice(stats.totalRevenue)}</strong>
              </div>
            </div>
            <Link
              href="/admin/laporan"
              style={{
                fontSize: "12px",
                fontWeight: "600",
                color: "#8B264A",
                textDecoration: "none",
              }}
            >
              Lihat Laporan Lengkap →
            </Link>
          </div>

          {/* Chart Canvas with SVG */}
          <div style={{ position: "relative", height: "205px", width: "100%" }}>
            {/* Tooltip Badge on Peak Month */}
            {peakMonth && peakMonth.revenue > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: `${((40 + (peakMonth.index * (600 - 40)) / (chartData.months.length - 1 || 1)) / 650) * 100}%`,
                  top: "6px",
                  transform: "translateX(-50%)",
                  background: "#181C28",
                  color: "#FFFFFF",
                  borderRadius: "10px",
                  padding: "5px 12px",
                  fontSize: "11.5px",
                  fontWeight: "700",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 8px 24px rgba(24, 28, 40, 0.35)",
                  zIndex: 10,
                  whiteSpace: "nowrap",
                }}
              >
                <div
                  style={{
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    background: "#10B981",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "9px",
                    color: "#FFFFFF",
                  }}
                >
                  ↗
                </div>
                <span>
                  {peakMonth.label}: {formatPrice(peakMonth.revenue)}
                </span>
                <div
                  style={{
                    position: "absolute",
                    bottom: "-5px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 0,
                    height: 0,
                    borderLeft: "5px solid transparent",
                    borderRight: "5px solid transparent",
                    borderTop: "5px solid #181C28",
                  }}
                />
              </div>
            )}

            {/* SVG Chart */}
            <svg
              viewBox="0 0 650 160"
              preserveAspectRatio="none"
              style={{ width: "100%", height: "160px", overflow: "visible" }}
            >
              <defs>
                <linearGradient id="salesGradReal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B264A" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#8B264A" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Y Axis Grid Lines */}
              <g stroke="#F1F5F9" strokeDasharray="3 3" strokeWidth="1">
                <line x1="30" y1="20" x2="640" y2="20" />
                <line x1="30" y1="55" x2="640" y2="55" />
                <line x1="30" y1="90" x2="640" y2="90" />
                <line x1="30" y1="125" x2="640" y2="125" />
                <line x1="30" y1="155" x2="640" y2="155" />
              </g>

              {/* Dynamic Path Points */}
              {(() => {
                const pts = chartData.months.map((m, idx) => {
                  const x = 40 + (idx * (600 - 40)) / (chartData.months.length - 1 || 1);
                  const normalized = Math.min(1, Math.max(0, m.revenue / (chartData.maxVal || 1)));
                  const y = 145 - normalized * 110;
                  return { x, y, active: idx === peakMonth?.index };
                });

                if (pts.length === 0) return null;

                const pathD = pts.reduce((acc, pt, i) => {
                  if (i === 0) return `M ${pt.x} ${pt.y}`;
                  const prev = pts[i - 1];
                  const cx = (prev.x + pt.x) / 2;
                  return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
                }, "");

                const areaD = `${pathD} L ${pts[pts.length - 1].x} 155 L ${pts[0].x} 155 Z`;

                return (
                  <>
                    <path d={areaD} fill="url(#salesGradReal)" />
                    <path d={pathD} fill="none" stroke="#8B264A" strokeWidth="2.8" strokeLinecap="round" />
                    {pts.map((pt, idx) => (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r={pt.active ? 6 : 4}
                        fill={pt.active ? "#8B264A" : "#FFFFFF"}
                        stroke="#8B264A"
                        strokeWidth={pt.active ? 3 : 2}
                        style={pt.active ? { filter: "drop-shadow(0 0 6px rgba(139,38,74,0.6))" } : {}}
                      />
                    ))}
                  </>
                );
              })()}
            </svg>

            {/* X Axis Months */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingLeft: "30px",
                paddingRight: "10px",
                marginTop: "6px",
              }}
            >
              {chartData.months.map((item, idx) => {
                const isActive = idx === peakMonth?.index;
                return (
                  <div
                    key={item.label + idx}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "11px",
                        color: isActive ? "#0F172A" : "#94A3B8",
                        fontWeight: isActive ? "800" : "500",
                      }}
                    >
                      {item.label}
                    </span>
                    {isActive && (
                      <div
                        style={{
                          width: "14px",
                          height: "2.5px",
                          borderRadius: "999px",
                          background: "#8B264A",
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Section: Recent Invoices Realtime Database ── */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          border: "1px solid #EBF0F5",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 14px rgba(0, 0, 0, 0.03)",
          overflow: "hidden",
        }}
      >
        {/* Table Header */}
        <div
          style={{
            padding: "20px 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #F1F5F9",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#0F172A", margin: 0 }}>
              Recent Invoices & Transaksi Terbaru
            </h2>
            <div style={{ fontSize: "11.5px", color: "#64748B", marginTop: "2px" }}>
              Data otomatis disinkronkan langsung dari riwayat pemesanan pelanggan
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {/* Filter status */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Filter size={13} color="#94A3B8" />
              <select
                value={filterInvoiceStatus}
                onChange={(e) => setFilterInvoiceStatus(e.target.value as any)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "1px solid #E2E8F0",
                  background: "#FFFFFF",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#475569",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="all">Semua Status</option>
                <option value="paid">Paid (Lunas)</option>
                <option value="pending">Pending (Menunggu)</option>
                <option value="overdue">Batal / Ditolak</option>
              </select>
            </div>

            <Link
              href="/admin/pesanan"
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
              <span>Semua Pesanan</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 20px" }}>
            <Loader2 size={32} className="animate-spin" style={{ color: "#8B264A", margin: "0 auto 12px" }} />
            <div style={{ fontSize: "13.5px", color: "#64748B", fontWeight: "600" }}>
              Memuat data transaksi dari database...
            </div>
          </div>
        ) : recentInvoices.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 20px" }}>
            <Package size={36} style={{ color: "#CBD5E1", margin: "0 auto 10px" }} />
            <div style={{ fontSize: "15px", fontWeight: "700", color: "#334155" }}>Belum Ada Data Transaksi</div>
            <div style={{ fontSize: "12.5px", color: "#94A3B8", marginTop: "2px" }}>
              Pesanan pelanggan yang masuk akan langsung muncul di sini.
            </div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#FAFAF9" }}>
                  {["No", "Id Pesanan", "Nama Pelanggan", "Produk Dipesan", "Tanggal Pesan", "Status", "Total Harga", "Aksi"].map(
                    (th) => (
                      <th
                        key={th}
                        style={{
                          padding: "12px 18px",
                          fontSize: "11px",
                          fontWeight: "700",
                          color: "#64748B",
                          textAlign: "left",
                          whiteSpace: "nowrap",
                          borderBottom: "1px solid #F1F5F9",
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {th}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((inv, i) => (
                  <tr
                    key={inv.id}
                    style={{
                      borderBottom: i < recentInvoices.length - 1 ? "1px solid #F1F5F9" : "none",
                      transition: "background 0.15s ease",
                    }}
                    className="admin-table-row"
                  >
                    {/* No */}
                    <td style={{ padding: "16px 18px", fontSize: "12px", color: "#64748B", fontWeight: "600" }}>
                      {i + 1}
                    </td>

                    {/* Id Pesanan */}
                    <td style={{ padding: "16px 18px", fontSize: "12px", color: "#8B264A", fontFamily: "monospace", fontWeight: "700" }}>
                      #{inv.orderNumber.replace("FLV-", "")}
                    </td>

                    {/* Customers Name */}
                    <td style={{ padding: "16px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            background: "linear-gradient(135deg, #8B264A 0%, #3D3530 100%)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "12px",
                            fontWeight: "800",
                            color: "white",
                            flexShrink: 0,
                          }}
                        >
                          {inv.customerName ? inv.customerName.slice(0, 1).toUpperCase() : "C"}
                        </div>
                        <span style={{ fontSize: "13px", fontWeight: "600", color: "#0F172A", whiteSpace: "nowrap" }}>
                          {inv.customerName}
                        </span>
                      </div>
                    </td>

                    {/* Items Name */}
                    <td style={{ padding: "16px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div
                          style={{
                            width: "30px",
                            height: "30px",
                            borderRadius: "6px",
                            overflow: "hidden",
                            position: "relative",
                            background: "#F1F5F9",
                            flexShrink: 0,
                            border: "1px solid #E2E8F0",
                          }}
                        >
                          <Image
                            src={inv.itemImage}
                            alt={inv.itemName}
                            fill
                            unoptimized
                            sizes="30px"
                            style={{ objectFit: "cover" }}
                          />
                        </div>
                        <span style={{ fontSize: "12.5px", color: "#334155", whiteSpace: "nowrap", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {inv.itemName}
                        </span>
                      </div>
                    </td>

                    {/* Order Date */}
                    <td style={{ padding: "16px 18px", fontSize: "12px", color: "#64748B", whiteSpace: "nowrap" }}>
                      {formatDateTime(inv.createdAt)}
                    </td>

                    {/* Status Pill Badge */}
                    <td style={{ padding: "16px 18px" }}>
                      {inv.status === "Paid" ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            padding: "4px 10px",
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: "700",
                            background: "#E6F7ED",
                            color: "#059669",
                          }}
                        >
                          <CheckCircle2 size={11} strokeWidth={2.5} />
                          <span>Paid</span>
                        </span>
                      ) : inv.status === "Overdue" ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            padding: "4px 10px",
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: "700",
                            background: "#FEE2E2",
                            color: "#DC2626",
                          }}
                        >
                          <XCircle size={11} strokeWidth={2.5} />
                          <span>Batal</span>
                        </span>
                      ) : (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            padding: "4px 10px",
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: "700",
                            background: "#FEF3C7",
                            color: "#D97706",
                          }}
                        >
                          <Clock size={11} strokeWidth={2.5} />
                          <span>Pending</span>
                        </span>
                      )}
                    </td>

                    {/* Price */}
                    <td style={{ padding: "16px 18px" }}>
                      <span
                        style={{
                          fontSize: "13.5px",
                          fontWeight: "800",
                          color: "#8B264A",
                          whiteSpace: "nowrap",
                          fontFamily: "var(--font-playfair), serif",
                        }}
                      >
                        {formatPrice(inv.price)}
                      </span>
                    </td>

                    {/* Aksi */}
                    <td style={{ padding: "16px 18px" }}>
                      <Link
                        href={`/admin/pesanan/${inv.id}`}
                        style={{
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#8B264A",
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          whiteSpace: "nowrap",
                          transition: "color 0.15s ease",
                        }}
                      >
                        <span>Detail</span>
                        <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .admin-stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06) !important;
        }
        .admin-table-row:hover {
          background: #F8FAFC !important;
        }
        @media (max-width: 1200px) {
          .admin-stats-row { grid-template-columns: repeat(2, 1fr) !important; }
          .admin-charts-row { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          .admin-stats-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </AdminShell>
  );
}

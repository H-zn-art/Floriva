"use client";

import { useState, useEffect } from "react";
import StafShell from "@/components/staf/StafShell";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";
import { stafPesananApi, Pesanan } from "@/lib/api";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  formatDate,
  formatDateTime,
  OrderStatus,
} from "@/lib/admin-data";
import { formatPrice } from "@/lib/data";
import {
  Package,
  Flower2,
  Truck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  MoreHorizontal,
  Filter,
  Zap,
  RefreshCw,
} from "lucide-react";

export default function StafDashboardPage() {
  const { user, token: contextToken, isLoading: authLoading } = useAuth();
  const [apiOrders, setApiOrders] = useState<Pesanan[]>([]);
  const [loading, setLoading] = useState(false);

  const token = contextToken || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);

  const fetchOrders = () => {
    if (!token) return;
    setLoading(true);
    stafPesananApi.getMyOrders(token)
      .then((data) => {
        if (Array.isArray(data)) setApiOrders(data);
      })
      .catch((err) => {
        console.error("Gagal mengambil pesanan staf:", err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (authLoading) return;
    fetchOrders();
  }, [token, authLoading]);

  const staffFirstName = user?.nama ? user.nama.split(" ")[0] : "Staf";

  const myOrders = apiOrders.map((o) => ({
    id: o.id,
    orderNumber: o.nomorPesanan,
    customerName: o.namaPelanggan,
    status: o.statusPesanan as OrderStatus,
    total: o.totalHarga,
    deliveryDate: o.tanggalPesan,
    deliveryTime: '-',
    assignedStaffId: o.assignedStafId,
    items: (o.itemPesanan || []).map((item) => ({
      productName: item.namaProduk,
      quantity: item.jumlah,
      productId: (item as any).produkId,
    })),
    updatedAt: o.createdAt,
    createdAt: o.createdAt,
  }));

  const needAction = myOrders.filter((o) =>
    ["DIKONFIRMASI", "PEMBAYARAN_DIVERIFIKASI"].includes(o.status)
  );
  const inProgress = myOrders.filter((o) =>
    ["SEDANG_DIPROSES", "SEDANG_DIRANGKAI", "DIPROSES"].includes(o.status)
  );
  const delivering = myOrders.filter((o) =>
    ["SIAP_DIKIRIM", "MENUNGGU_PENGIRIMAN", "DALAM_PENGIRIMAN"].includes(o.status)
  );
  const completed = myOrders.filter((o) => o.status === "SELESAI");

  const completedPct = myOrders.length > 0 ? Math.round((completed.length / myOrders.length) * 100) : 0;
  const inProgressPct = myOrders.length > 0 ? Math.round((inProgress.length / myOrders.length) * 100) : 0;
  const needActionPct = myOrders.length > 0 ? Math.round((needAction.length / myOrders.length) * 100) : 0;

  const recentTasks = myOrders.slice(0, 5);

  return (
    <StafShell
      title={`Welcome Back, ${staffFirstName} 👋`}
      subtitle="Florist Workspace Portal"
    >
      {/* ── Alert: Urgent Actions ── */}
      {needAction.length > 0 && (
        <div
          style={{
            background: "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)",
            border: "1px solid #FCD34D",
            borderRadius: "16px",
            padding: "16px 20px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            flexWrap: "wrap",
            boxShadow: "0 2px 8px rgba(245, 158, 11, 0.08)",
          }}
        >
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background: "#F59E0B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "14px", fontWeight: "800", color: "#92400E" }}>
              {needAction.length} Pesanan Bunga Perlu Segera Dikerjakan!
            </div>
            <div style={{ fontSize: "12.5px", color: "#B45309", marginTop: "2px" }}>
              Pembayaran telah terverifikasi Admin — silakan mulai proses perangkaian bunga.
            </div>
          </div>
          <Link
            href="/staf/pesanan"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              borderRadius: "8px",
              background: "#D97706",
              color: "white",
              fontSize: "12px",
              fontWeight: "700",
              textDecoration: "none",
              boxShadow: "0 2px 8px rgba(217, 119, 6, 0.25)",
              transition: "background 0.15s ease",
            }}
          >
            <span>Mulai Merangkai</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {/* ── 4 Top Metrics Cards (Matching Reference Layout) ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "20px",
          marginBottom: "24px",
        }}
        className="staf-stats-row"
      >
        {/* Card 1: Total Assigned */}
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
          className="staf-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              {/* Left Vertical Accent Bar */}
              <div
                style={{
                  width: "3.5px",
                  height: "38px",
                  borderRadius: "999px",
                  background: "#5B755D",
                  marginTop: "2px",
                }}
              />
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#64748B", marginBottom: "4px" }}>
                  Total Assigned
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#0F172A",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                  }}
                >
                  {myOrders.length}
                </div>
              </div>
            </div>

            {/* Top Right Icon Badge */}
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "rgba(91, 117, 93, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#5B755D",
                flexShrink: 0,
              }}
            >
              <Package size={18} />
            </div>
          </div>

          {/* Trend Indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#10B981", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "2px" }}>
              ↑ +8,5%
            </span>
            <span style={{ color: "#94A3B8" }}>Since last week</span>
          </div>
        </div>

        {/* Card 2: Need Action */}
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
          className="staf-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              {/* Left Vertical Accent Bar */}
              <div
                style={{
                  width: "3.5px",
                  height: "38px",
                  borderRadius: "999px",
                  background: "#D97706",
                  marginTop: "2px",
                }}
              />
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#64748B", marginBottom: "4px" }}>
                  Need Action
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#D97706",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                  }}
                >
                  {needAction.length}
                </div>
              </div>
            </div>

            {/* Top Right Icon Badge */}
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "rgba(217, 119, 6, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#D97706",
                flexShrink: 0,
              }}
            >
              <Zap size={18} />
            </div>
          </div>

          {/* Trend Indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#D97706", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "2px" }}>
              ⚡ High Priority
            </span>
            <span style={{ color: "#94A3B8" }}>Siap dirangkai</span>
          </div>
        </div>

        {/* Card 3: In Crafting */}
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
          className="staf-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              {/* Left Vertical Accent Bar */}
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
                  In Crafting
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#0F172A",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                  }}
                >
                  {inProgress.length}
                </div>
              </div>
            </div>

            {/* Top Right Icon Badge */}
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
              <Flower2 size={18} />
            </div>
          </div>

          {/* Trend Indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#10B981", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "2px" }}>
              ↑ +12%
            </span>
            <span style={{ color: "#94A3B8" }}>Efficiency rate</span>
          </div>
        </div>

        {/* Card 4: Completed */}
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
          className="staf-stat-card"
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              {/* Left Vertical Accent Bar */}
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
                  Completed
                </div>
                <div
                  style={{
                    fontSize: "26px",
                    fontWeight: "800",
                    color: "#0F172A",
                    letterSpacing: "-0.02em",
                    lineHeight: "1.1",
                  }}
                >
                  {completed.length}
                </div>
              </div>
            </div>

            {/* Top Right Icon Badge */}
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
              <CheckCircle2 size={18} />
            </div>
          </div>

          {/* Trend Indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11.5px", marginTop: "14px" }}>
            <span style={{ color: "#10B981", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "2px" }}>
              ↑ 100%
            </span>
            <span style={{ color: "#94A3B8" }}>On-time delivery</span>
          </div>
        </div>
      </div>

      {/* ── Middle Row: Task Statistics & Crafting Analytics ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "380px 1fr",
          gap: "24px",
          marginBottom: "24px",
        }}
        className="staf-charts-row"
      >
        {/* Left: Task Statistics (Donut Chart) */}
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
              Task Statistics
            </h2>
            <button
              style={{
                background: "transparent",
                border: "none",
                color: "#94A3B8",
                cursor: "pointer",
                padding: "4px",
                borderRadius: "6px",
              }}
              title="More options"
            >
              <MoreHorizontal size={18} />
            </button>
          </div>

          {/* Donut Chart & Legend */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
            {/* SVG Donut Chart */}
            <div style={{ position: "relative", width: "170px", height: "170px", flexShrink: 0 }}>
              <svg width="170" height="170" viewBox="0 0 170 170" style={{ transform: "rotate(-90deg)" }}>
                {/* Background Ring */}
                <circle
                  cx="85"
                  cy="85"
                  r="62"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="20"
                />
                {/* Segment 1: Completed (Emerald) */}
                {completed.length > 0 && (
                  <circle
                    cx="85"
                    cy="85"
                    r="62"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="22"
                    strokeDasharray="389.5"
                    strokeDashoffset={`${389.5 * (1 - completed.length / (myOrders.length || 1))}`}
                    strokeLinecap="round"
                  />
                )}
                {/* Segment 2: In Crafting (Purple) */}
                {inProgress.length > 0 && (
                  <circle
                    cx="85"
                    cy="85"
                    r="62"
                    fill="none"
                    stroke="#8B5CF6"
                    strokeWidth="20"
                    strokeDasharray="389.5"
                    strokeDashoffset={`${389.5 * (1 - inProgress.length / (myOrders.length || 1))}`}
                    style={{ transform: `rotate(${(completed.length / (myOrders.length || 1)) * 360}deg)`, transformOrigin: "85px 85px" }}
                  />
                )}
                {/* Segment 3: Need Action (Amber) */}
                {needAction.length > 0 && (
                  <circle
                    cx="85"
                    cy="85"
                    r="62"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="20"
                    strokeDasharray="389.5"
                    strokeDashoffset={`${389.5 * (1 - needAction.length / (myOrders.length || 1))}`}
                    style={{ transform: `rotate(${((completed.length + inProgress.length) / (myOrders.length || 1)) * 360}deg)`, transformOrigin: "85px 85px" }}
                  />
                )}
              </svg>

              {/* Percentage Pill Callouts */}
              <div
                style={{
                  position: "absolute",
                  top: "30px",
                  right: "10px",
                  fontSize: "9px",
                  fontWeight: "700",
                  color: "#FFFFFF",
                  background: "#059669",
                  padding: "1.5px 6px",
                  borderRadius: "100px",
                  boxShadow: "0 2px 6px rgba(5, 150, 105, 0.3)",
                }}
              >
                {completedPct}%
              </div>
              <div
                style={{
                  position: "absolute",
                  bottom: "22px",
                  left: "12px",
                  fontSize: "9px",
                  fontWeight: "700",
                  color: "#FFFFFF",
                  background: "#8B5CF6",
                  padding: "1.5px 6px",
                  borderRadius: "100px",
                  boxShadow: "0 2px 6px rgba(139, 92, 246, 0.3)",
                }}
              >
                {inProgressPct}%
              </div>
              <div
                style={{
                  position: "absolute",
                  top: "72px",
                  left: "6px",
                  fontSize: "9px",
                  fontWeight: "700",
                  color: "#FFFFFF",
                  background: "#F59E0B",
                  padding: "1.5px 6px",
                  borderRadius: "100px",
                  boxShadow: "0 2px 6px rgba(245, 158, 11, 0.3)",
                }}
              >
                {needActionPct}%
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
                    }}
                  >
                    {myOrders.length}
                  </div>
                  <div style={{ fontSize: "11px", color: "#94A3B8", fontWeight: "600", marginTop: "3px" }}>
                    Tasks
                  </div>
                </div>
              </div>
            </div>

            {/* Right Legend Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1 }}>
              {/* Item 1: Selesai */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#059669", flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "500" }}>Selesai</span>
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#0F172A", paddingLeft: "16px" }}>
                  {completed.length}
                </div>
              </div>

              {/* Item 2: Dirangkai */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#8B5CF6", flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "500" }}>Dirangkai</span>
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#0F172A", paddingLeft: "16px" }}>
                  {inProgress.length}
                </div>
              </div>

              {/* Item 3: Perlu Tindakan */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#F59E0B", flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "500" }}>Perlu Tindakan</span>
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "#0F172A", paddingLeft: "16px" }}>
                  {needAction.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Crafting & Production Analytics (Area Chart) */}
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
            <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#0F172A", margin: 0 }}>
              Crafting & Production Analytics
            </h2>
            <button
              style={{
                background: "transparent",
                border: "none",
                color: "#94A3B8",
                cursor: "pointer",
                padding: "4px",
                borderRadius: "6px",
              }}
              title="More options"
            >
              <MoreHorizontal size={18} />
            </button>
          </div>

          {/* Chart Canvas */}
          <div style={{ position: "relative", height: "205px", width: "100%" }}>
            {/* Tooltip on active peak */}
            <div
              style={{
                position: "absolute",
                left: "31.5%",
                top: "10px",
                transform: "translateX(-50%)",
                background: "#181C28",
                color: "#FFFFFF",
                borderRadius: "10px",
                padding: "6px 12px",
                fontSize: "12px",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 8px 24px rgba(24, 28, 40, 0.35)",
                zIndex: 10,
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
              <span>{myOrders.length} Rangkaian</span>

              {/* Tooltip Caret Pointer */}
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

            {/* SVG Curve Line */}
            <svg
              viewBox="0 0 650 170"
              preserveAspectRatio="none"
              style={{ width: "100%", height: "170px", overflow: "visible" }}
            >
              <defs>
                <linearGradient id="stafGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B755D" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#5B755D" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Y Axis Grid Lines */}
              <g stroke="#F1F5F9" strokeDasharray="3 3" strokeWidth="1">
                <line x1="30" y1="20" x2="640" y2="20" />
                <line x1="30" y1="55" x2="640" y2="55" />
                <line x1="30" y1="90" x2="640" y2="90" />
                <line x1="30" y1="125" x2="640" y2="125" />
                <line x1="30" y1="160" x2="640" y2="160" />
              </g>

              {/* Y Axis Labels */}
              <g fontSize="10" fill="#94A3B8" textAnchor="end">
                <text x="22" y="24">10</text>
                <text x="22" y="59">8</text>
                <text x="22" y="94">6</text>
                <text x="22" y="129">4</text>
                <text x="22" y="164">2</text>
              </g>

              {/* Area Fill */}
              <path
                d="M 40 125
                   C 70 110, 80 120, 100 120
                   C 125 120, 135 140, 155 140
                   C 175 140, 185 55, 205 55
                   C 225 55, 235 130, 255 130
                   C 275 130, 285 95, 305 95
                   C 325 95, 335 130, 355 130
                   C 375 130, 385 125, 405 125
                   C 425 125, 435 125, 455 125
                   C 475 125, 485 125, 505 125
                   C 525 125, 535 140, 555 140
                   C 575 140, 595 145, 620 145
                   L 620 160 L 40 160 Z"
                fill="url(#stafGrad)"
              />

              {/* Curved Line */}
              <path
                d="M 40 125
                   C 70 110, 80 120, 100 120
                   C 125 120, 135 140, 155 140
                   C 175 140, 185 55, 205 55
                   C 225 55, 235 130, 255 130
                   C 275 130, 285 95, 305 95
                   C 325 95, 335 130, 355 130
                   C 375 130, 385 125, 405 125
                   C 425 125, 435 125, 455 125
                   C 475 125, 485 125, 505 125
                   C 525 125, 535 140, 555 140
                   C 575 140, 595 145, 620 145"
                fill="none"
                stroke="#5B755D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Data Point Circles */}
              {[
                { x: 40, y: 125 },
                { x: 100, y: 120 },
                { x: 155, y: 140 },
                { x: 205, y: 55, active: true },
                { x: 255, y: 130 },
                { x: 305, y: 95 },
                { x: 355, y: 130 },
                { x: 405, y: 125 },
                { x: 455, y: 125 },
                { x: 505, y: 125 },
                { x: 555, y: 140 },
                { x: 620, y: 145 },
              ].map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={pt.active ? 6 : 4}
                  fill={pt.active ? "#5B755D" : "#FFFFFF"}
                  stroke="#5B755D"
                  strokeWidth={pt.active ? 3 : 2}
                  style={pt.active ? { filter: "drop-shadow(0 0 6px rgba(91,117,93,0.6))" } : {}}
                />
              ))}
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
              {[
                { m: "Jan" },
                { m: "Feb" },
                { m: "Mar" },
                { m: "Apr", active: true },
                { m: "Mei" },
                { m: "Jun" },
                { m: "Jul" },
                { m: "Aug" },
                { m: "Sep" },
                { m: "Oct" },
                { m: "Nov" },
                { m: "Des" },
              ].map((item) => (
                <div
                  key={item.m}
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
                      color: item.active ? "#0F172A" : "#94A3B8",
                      fontWeight: item.active ? "800" : "500",
                    }}
                  >
                    {item.m}
                  </span>
                  {item.active && (
                    <div
                      style={{
                        width: "14px",
                        height: "2.5px",
                        borderRadius: "999px",
                        background: "#181C28",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Section: Recent Assigned Orders to Craft (Matching Deskboard Table) ── */}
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
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h2 style={{ fontSize: "15px", fontWeight: "700", color: "#0F172A", margin: 0 }}>
              Recent Assigned Orders to Craft
            </h2>
            {loading && (
              <span style={{ fontSize: "12px", color: "#64748B" }}>
                (Memuat data...)
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="staf-filter-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                background: "#FFFFFF",
                fontSize: "12px",
                fontWeight: "600",
                color: "#475569",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.15s ease",
              }}
              title="Refresh Data"
            >
              <RefreshCw size={13} color="#94A3B8" />
              <span>{loading ? "Memuat..." : "Refresh"}</span>
            </button>

            <Link
              href="/staf/pesanan"
              className="staf-filter-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                background: "#FFFFFF",
                fontSize: "12px",
                fontWeight: "600",
                color: "#475569",
                textDecoration: "none",
                transition: "all 0.15s ease",
              }}
            >
              <Filter size={13} color="#94A3B8" />
              <span>Filter Status</span>
            </Link>

            <button
              style={{
                background: "transparent",
                border: "none",
                color: "#94A3B8",
                cursor: "pointer",
                padding: "4px",
                borderRadius: "6px",
              }}
              title="More options"
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#FAFAF9" }}>
                {[
                  "No",
                  "Id Orders",
                  "Customer Name",
                  "Items to Craft",
                  "Delivery Schedule",
                  "Status",
                  "Total Price",
                  "Aksi",
                ].map((th) => (
                  <th
                    key={th}
                    style={{
                      padding: "12px 18px",
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#64748B",
                      textAlign: "left",
                      whiteSpace: "nowrap",
                      borderBottom: "1px solid #F1F5F9",
                    }}
                  >
                    {th}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentTasks.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "48px 20px", color: "#64748B" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
                      <Package size={36} color="#94A3B8" />
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#334155" }}>
                        {loading ? "Sedang memuat data pesanan..." : "Belum Ada Pesanan yang Ditugaskan"}
                      </div>
                      <div style={{ fontSize: "12px", color: "#94A3B8" }}>
                        {loading ? "Mohon tunggu sebentar." : "Pesanan yang ditugaskan kepada Anda oleh admin akan muncul di sini."}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                recentTasks.map((order, i) => {
                  const mainItemName = order.items[0]?.productName || "Buket Bunga";
                  const itemPhoto = "/images/black-rose-bouquet.jpg";

                  const isCompleted = order.status === "SELESAI";
                  const isCrafting = [
                    "SEDANG_DIPROSES",
                    "SEDANG_DIRANGKAI",
                    "DIPROSES",
                    "SIAP_DIKIRIM",
                    "MENUNGGU_PENGIRIMAN",
                    "DALAM_PENGIRIMAN",
                  ].includes(order.status);
                  const isNeedAction = ["DIKONFIRMASI", "PEMBAYARAN_DIVERIFIKASI"].includes(order.status);

                  return (
                    <tr
                      key={order.id}
                      style={{
                        borderBottom: i < recentTasks.length - 1 ? "1px solid #F1F5F9" : "none",
                        transition: "background 0.15s ease",
                      }}
                      className="staf-table-row"
                    >
                      {/* No */}
                      <td style={{ padding: "16px 18px", fontSize: "12px", color: "#64748B", fontWeight: "600" }}>
                        {i + 1}
                      </td>

                      {/* Id Orders */}
                      <td style={{ padding: "16px 18px", fontSize: "12px", color: "#64748B", fontFamily: "monospace" }}>
                        #{order.orderNumber.replace("FLV-", "")}
                      </td>

                      {/* Customer Name */}
                      <td style={{ padding: "16px 18px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div
                            style={{
                              width: "30px",
                              height: "30px",
                              borderRadius: "50%",
                              background: "linear-gradient(135deg, #5B755D 0%, #3D3530 100%)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "11px",
                              fontWeight: "800",
                              color: "white",
                              flexShrink: 0,
                            }}
                          >
                            {order.customerName.slice(0, 1)}
                          </div>
                          <span style={{ fontSize: "13px", fontWeight: "600", color: "#0F172A", whiteSpace: "nowrap" }}>
                            {order.customerName}
                          </span>
                        </div>
                      </td>

                      {/* Items to Craft */}
                      <td style={{ padding: "16px 18px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div
                            style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "6px",
                              overflow: "hidden",
                              position: "relative",
                              background: "#F1F5F9",
                              flexShrink: 0,
                              border: "1px solid #E2E8F0",
                            }}
                          >
                            <Image
                              src={itemPhoto}
                              alt={mainItemName}
                              fill
                              sizes="28px"
                              style={{ objectFit: "cover" }}
                            />
                          </div>
                          <span style={{ fontSize: "12.5px", color: "#334155", whiteSpace: "nowrap" }}>
                            {order.items[0]?.quantity || 1}x {mainItemName}
                          </span>
                        </div>
                      </td>

                      {/* Delivery Schedule */}
                      <td style={{ padding: "16px 18px", fontSize: "12px", color: "#64748B", whiteSpace: "nowrap" }}>
                        {formatDate(order.deliveryDate)} ({order.deliveryTime})
                      </td>

                      {/* Status Pill Badge */}
                      <td style={{ padding: "16px 18px" }}>
                        {isCompleted ? (
                          <span
                            style={{
                              display: "inline-block",
                              padding: "3px 12px",
                              borderRadius: "6px",
                              fontSize: "11px",
                              fontWeight: "600",
                              background: "#E6F7ED",
                              color: "#059669",
                            }}
                          >
                            Selesai
                          </span>
                        ) : isCrafting ? (
                          <span
                            style={{
                              display: "inline-block",
                              padding: "3px 12px",
                              borderRadius: "6px",
                              fontSize: "11px",
                              fontWeight: "600",
                              background: "#F3E8FF",
                              color: "#7C3AED",
                            }}
                          >
                            Dirangkai
                          </span>
                        ) : isNeedAction ? (
                          <span
                            style={{
                              display: "inline-block",
                              padding: "3px 12px",
                              borderRadius: "6px",
                              fontSize: "11px",
                              fontWeight: "600",
                              background: "#FEF3C7",
                              color: "#D97706",
                            }}
                          >
                            Perlu Tindakan
                          </span>
                        ) : (
                          <span
                            style={{
                              display: "inline-block",
                              padding: "3px 12px",
                              borderRadius: "6px",
                              fontSize: "11px",
                              fontWeight: "600",
                              background: "#F1F5F9",
                              color: "#475569",
                            }}
                          >
                            Menunggu
                          </span>
                        )}
                      </td>

                      {/* Total Price */}
                      <td style={{ padding: "16px 18px" }}>
                        <span
                          style={{
                            fontSize: "13.5px",
                            fontWeight: "700",
                            color: "#0F172A",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatPrice(order.total)}
                        </span>
                      </td>

                      {/* Action */}
                      <td style={{ padding: "16px 18px" }}>
                        <Link
                          href={`/staf/pesanan/${order.id}`}
                          style={{
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#5B755D",
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            whiteSpace: "nowrap",
                            transition: "color 0.15s ease",
                          }}
                        >
                          <span>Proses</span>
                          <ArrowRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .staf-stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06) !important;
        }
        .staf-filter-btn:hover {
          border-color: #CBD5E1 !important;
          color: #0F172A !important;
        }
        .staf-table-row:hover {
          background: #F8FAFC !important;
        }
        @media (max-width: 1200px) {
          .staf-stats-row { grid-template-columns: repeat(2, 1fr) !important; }
          .staf-charts-row { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          .staf-stats-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </StafShell>
  );
}

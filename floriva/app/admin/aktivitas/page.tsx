"use client";

import { useState, useEffect, useCallback } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { useAuth } from "@/lib/auth-context";
import { adminAktivitasApi, LogAktivitas } from "@/lib/api";
import {
  Download,
  Calendar,
  Package,
  CreditCard,
  CheckCircle2,
  RefreshCw,
  XCircle,
  Sparkles,
  Info,
  Clock,
  Loader2,
  Inbox,
  AlertTriangle,
  UserCheck,
  UserX,
  LogIn,
  LogOut,
  BarChart3,
} from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

type AksiFilter =
  | "all"
  | "PESANAN_DIBUAT"
  | "STATUS_PESANAN_DIUBAH"
  | "PESANAN_DIBATALKAN"
  | "STAF_DITUGASKAN"
  | "PEMBAYARAN_DIVERIFIKASI"
  | "KENDALA_DILAPORKAN"
  | "USER_LOGIN"
  | "USER_LOGOUT"
  | "UBAH_STOK";

const FILTER_TABS: { key: AksiFilter; label: string }[] = [
  { key: "all", label: "Semua Aktivitas" },
  { key: "USER_LOGIN", label: "Login" },
  { key: "USER_LOGOUT", label: "Logout" },
  { key: "PESANAN_DIBUAT", label: "Pesanan Baru" },
  { key: "PEMBAYARAN_DIVERIFIKASI", label: "Pembayaran" },
  { key: "STATUS_PESANAN_DIUBAH", label: "Perubahan Status" },
  { key: "PESANAN_DIBATALKAN", label: "Dibatalkan" },
  { key: "STAF_DITUGASKAN", label: "Penugasan Staf" },
  { key: "KENDALA_DILAPORKAN", label: "Kendala" },
  { key: "UBAH_STOK", label: "Perubahan Stok" },
];

// ─── Helper: warna & ikon per aksi ───────────────────────────────────────────

function getAksiMeta(aksi: string): {
  color: string;
  icon: React.ReactNode;
  label: string;
} {
  switch (aksi) {
    case "PESANAN_DIBUAT":
      return {
        color: "#3B82F6",
        icon: <Package size={16} />,
        label: "Pesanan Baru",
      };
    case "STATUS_PESANAN_DIUBAH":
      return {
        color: "#0284C7",
        icon: <RefreshCw size={16} />,
        label: "Ubah Status",
      };
    case "PESANAN_DIBATALKAN":
      return {
        color: "#DC2626",
        icon: <XCircle size={16} />,
        label: "Dibatalkan",
      };
    case "STAF_DITUGASKAN":
      return {
        color: "#7C3AED",
        icon: <UserCheck size={16} />,
        label: "Penugasan Staf",
      };
    case "PENUGASAN_STAF_DIBATALKAN":
      return {
        color: "#9CA3AF",
        icon: <UserX size={16} />,
        label: "Batal Tugaskan",
      };
    case "PEMBAYARAN_DIVERIFIKASI":
      return {
        color: "#059669",
        icon: <CheckCircle2 size={16} />,
        label: "Pembayaran",
      };
    case "STATUS_PEMBAYARAN_DIUBAH":
      return {
        color: "#D97706",
        icon: <CreditCard size={16} />,
        label: "Status Bayar",
      };
    case "KENDALA_DILAPORKAN":
      return {
        color: "#EA580C",
        icon: <AlertTriangle size={16} />,
        label: "Kendala",
      };
    case "USER_LOGIN":
      return {
        color: "#059669",
        icon: <LogIn size={16} />,
        label: "Login",
      };
    case "USER_LOGOUT":
      return {
        color: "#6B7280",
        icon: <LogOut size={16} />,
        label: "Logout",
      };
    case "UBAH_STOK":
      return {
        color: "#0891B2",
        icon: <BarChart3 size={16} />,
        label: "Ubah Stok",
      };
    default:
      return {
        color: "#6B7280",
        icon: <Sparkles size={16} />,
        label: aksi.replace(/_/g, " "),
      };
  }
}

// ─── Komponen Utama ───────────────────────────────────────────────────────────

export default function AdminAktivitasPage() {
  const { token: authToken } = useAuth();
  const [activities, setActivities] = useState<LogAktivitas[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<AksiFilter>("all");
  const [lastFetch, setLastFetch] = useState<Date | null>(null);

  const getToken = useCallback((): string => {
    return (
      authToken ??
      (typeof window !== "undefined"
        ? (localStorage.getItem("floriva_token") ?? "")
        : "")
    );
  }, [authToken]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const result = await adminAktivitasApi.getAll(token, { limit: 200 });
      setActivities(result.data);
      setLastFetch(new Date());
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal memuat riwayat aktivitas";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filter berdasarkan aksi
  const filtered =
    activeFilter === "all"
      ? activities
      : activities.filter((a) => a.aksi === activeFilter);

  // Group by tanggal
  const grouped: Record<string, LogAktivitas[]> = {};
  filtered.forEach((a) => {
    const date = new Date(a.createdAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(a);
  });

  // ── Render ──

  return (
    <AdminShell
      title="Log Aktivitas Sistem"
      subtitle={
        loading
          ? "Memuat data aktivitas…"
          : `${filtered.length} peristiwa dan tindakan operasional tercatat`
      }
      actions={
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {lastFetch && !loading && (
            <span
              style={{
                fontSize: "11px",
                color: "var(--text-muted)",
                whiteSpace: "nowrap",
              }}
            >
              Diperbarui:{" "}
              {lastFetch.toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              WIB
            </span>
          )}
          <button
            className="btn btn-ghost btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Download size={14} />
            <span>Export Log</span>
          </button>
        </div>
      }
    >
      {/* Filter tabs */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "24px",
          flexWrap: "wrap",
        }}
      >
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              style={{
                padding: "7px 16px",
                borderRadius: "100px",
                border: isActive
                  ? "1.5px solid #8B264A"
                  : "1px solid var(--border)",
                background: isActive ? "rgba(139, 38, 74, 0.08)" : "white",
                color: isActive ? "#8B264A" : "var(--text-secondary)",
                fontSize: "12px",
                fontWeight: isActive ? "700" : "500",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Loading state */}
      {loading && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "80px 20px",
            gap: "16px",
            color: "var(--text-muted)",
          }}
        >
          <Loader2 size={36} color="#8B264A" className="animate-spin" />
          <span style={{ fontSize: "14px", fontWeight: "600" }}>
            Memuat log aktivitas…
          </span>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "60px 20px",
            gap: "12px",
            background: "rgba(220, 38, 38, 0.04)",
            borderRadius: "16px",
            border: "1px solid rgba(220, 38, 38, 0.12)",
          }}
        >
          <XCircle size={36} color="#DC2626" />
          <span
            style={{ fontSize: "14px", fontWeight: "700", color: "#DC2626" }}
          >
            Gagal memuat data
          </span>
          <span
            style={{
              fontSize: "12px",
              color: "var(--text-muted)",
              textAlign: "center",
            }}
          >
            {error}
          </span>
          <button
            className="btn btn-sm"
            style={{
              marginTop: "8px",
              background: "#8B264A",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "8px 20px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
            }}
            onClick={fetchData}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filtered.length === 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "80px 20px",
            gap: "14px",
            color: "var(--text-muted)",
          }}
        >
          <Inbox size={48} color="rgba(139, 38, 74, 0.25)" />
          <span
            style={{ fontSize: "15px", fontWeight: "700", color: "#78716C" }}
          >
            Belum ada aktivitas
          </span>
          <span style={{ fontSize: "13px", textAlign: "center" }}>
            {activeFilter === "all"
              ? "Belum ada aktivitas yang tercatat di sistem."
              : "Tidak ada aktivitas untuk kategori yang dipilih."}
          </span>
        </div>
      )}

      {/* Activity Timeline */}
      {!loading && !error && filtered.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          {Object.entries(grouped).map(([date, dayActivities]) => (
            <div key={date}>
              {/* Date separator */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  marginBottom: "14px",
                }}
              >
                <div
                  style={{
                    height: "1px",
                    flex: 1,
                    background: "rgba(139, 38, 74, 0.1)",
                  }}
                />
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "#78716C",
                    background: "#F8F5F0",
                    padding: "4px 14px",
                    borderRadius: "100px",
                    whiteSpace: "nowrap",
                    border: "1px solid rgba(139, 38, 74, 0.08)",
                    letterSpacing: "0.04em",
                  }}
                >
                  <Calendar size={13} color="#8B264A" />
                  <span>{date}</span>
                </div>
                <div
                  style={{
                    height: "1px",
                    flex: 1,
                    background: "rgba(139, 38, 74, 0.1)",
                  }}
                />
              </div>

              {/* Activity list */}
              <div
                style={{
                  background: "white",
                  borderRadius: "20px",
                  border: "1px solid rgba(139, 38, 74, 0.08)",
                  overflow: "hidden",
                  boxShadow: "0 4px 20px rgba(61, 53, 48, 0.04)",
                }}
              >
                {dayActivities.map((activity, i) => {
                  const meta = getAksiMeta(activity.aksi);
                  const userName =
                    activity.user?.nama ?? `User ${activity.userId.slice(-6)}`;
                  return (
                    <div
                      key={activity.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        padding: "16px 22px",
                        borderBottom:
                          i < dayActivities.length - 1
                            ? "1px solid rgba(139, 38, 74, 0.05)"
                            : "none",
                      }}
                    >
                      {/* Icon */}
                      <div
                        style={{
                          width: "38px",
                          height: "38px",
                          borderRadius: "12px",
                          background: `${meta.color}15`,
                          border: `1px solid ${meta.color}30`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: meta.color,
                          flexShrink: 0,
                        }}
                      >
                        {meta.icon}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "13px",
                            fontWeight: "600",
                            color: "#3D3530",
                            marginBottom: "4px",
                            lineHeight: "1.4",
                          }}
                        >
                          {activity.detail ?? activity.aksi.replace(/_/g, " ")}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            flexWrap: "wrap",
                          }}
                        >
                          {/* User badge */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                          >
                            <div
                              style={{
                                width: "18px",
                                height: "18px",
                                borderRadius: "50%",
                                background: "#8B264A",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "8px",
                                fontWeight: "800",
                                color: "white",
                              }}
                            >
                              {userName.charAt(0).toUpperCase()}
                            </div>
                            <span
                              style={{
                                fontSize: "11px",
                                color: "var(--text-muted)",
                                fontWeight: "600",
                              }}
                            >
                              {userName}
                            </span>
                          </div>

                          {/* Time */}
                          <span
                            style={{
                              fontSize: "11px",
                              color: "var(--text-muted)",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            <Clock size={11} />
                            <span>
                              {new Date(activity.createdAt).toLocaleTimeString(
                                "id-ID",
                                { hour: "2-digit", minute: "2-digit" }
                              )}{" "}
                              WIB
                            </span>
                          </span>
                        </div>
                      </div>

                      {/* Type badge */}
                      <div
                        style={{
                          padding: "4px 10px",
                          borderRadius: "100px",
                          fontSize: "10px",
                          fontWeight: "700",
                          background: `${meta.color}10`,
                          color: meta.color,
                          border: `1px solid ${meta.color}25`,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {meta.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer info */}
      {!loading && (
        <div
          style={{
            marginTop: "24px",
            padding: "14px 18px",
            borderRadius: "12px",
            background: "rgba(139, 38, 74, 0.05)",
            border: "1px solid rgba(139, 38, 74, 0.1)",
            fontSize: "12px",
            color: "var(--text-secondary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <Info size={15} color="#8B264A" />
          <span>
            Log aktivitas dicatat secara realtime dari database — setiap aksi
            penting sistem tersimpan otomatis.
          </span>
        </div>
      )}
    </AdminShell>
  );
}

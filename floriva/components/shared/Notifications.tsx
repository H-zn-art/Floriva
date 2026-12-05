"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  Camera,
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Flower2,
  Info,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  UserPlus,
} from "lucide-react";
import {
  adminNotifikasiApi,
  stafNotifikasiApi,
  type NotifikasiCategory,
  type NotifikasiItem,
  type NotifikasiPriority,
} from "@/lib/api";

export type NotificationRole = "ADMIN" | "STAF";

const SYNC_EVENT = "floriva-notif-sync";

function getStorageKey(role: NotificationRole, userId?: string): string {
  return `floriva_notif_read_${role}_${userId || "default"}`;
}

function readStoredIds(storageKey: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function writeStoredIds(storageKey: string, ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    // Batasi maksimal 200 id agar localStorage tetap ringan
    const trimmed = ids.slice(-200);
    window.localStorage.setItem(storageKey, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { storageKey } }));
  } catch {
    // Abaikan error quota penyimpanan lokal
  }
}

function formatRelativeTime(dateStr: string, nowMs: number): string {
  if (!dateStr || !nowMs) return "";
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(dateStr).getTime()) / 1000));
  if (diffSec < 60) return "Baru saja";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

function getCategoryMeta(category: NotifikasiCategory, priority: NotifikasiPriority) {
  switch (category) {
    case "pengiriman":
      return {
        icon: Truck,
        bg: "#E0F2FE",
        color: "#0369A1",
        border: "#BAE6FD",
        label: "Pengiriman",
      };
    case "pembayaran":
      return {
        icon: CreditCard,
        bg: "#FEF3C7",
        color: "#B45309",
        border: "#FDE68A",
        label: "Pembayaran",
      };
    case "penugasan":
      return {
        icon: UserPlus,
        bg: "#FDF2F4",
        color: "#8B264A",
        border: "#FBCFE8",
        label: "Penugasan",
      };
    case "kendala":
      return {
        icon: AlertTriangle,
        bg: "#FFF1F2",
        color: "#BE123C",
        border: "#FECDD3",
        label: "Kendala",
      };
    case "stok":
      return {
        icon: ShoppingBag,
        bg: priority === "high" ? "#FEE2E2" : "#FFFBEB",
        color: priority === "high" ? "#DC2626" : "#B45309",
        border: priority === "high" ? "#FCA5A5" : "#FDE68A",
        label: "Stok",
      };
    case "produksi":
      return {
        icon: Camera,
        bg: "#ECFDF5",
        color: "#047857",
        border: "#A7F3D0",
        label: "Produksi",
      };
    case "pesanan":
      return {
        icon: Package,
        bg: "#FDF2F4",
        color: "#8B264A",
        border: "#FBCFE8",
        label: "Pesanan",
      };
    case "aktivitas":
      return {
        icon: Flower2,
        bg: "#F3E8FF",
        color: "#7C3AED",
        border: "#DDD6FE",
        label: "Aktivitas",
      };
    default:
      return {
        icon: Info,
        bg: "#F1F5F9",
        color: "#475569",
        border: "#E2E8F0",
        label: "Info",
      };
  }
}

function getTheme(role: NotificationRole) {
  return role === "ADMIN"
    ? {
        primary: "#8B264A",
        softBg: "rgba(139, 38, 74, 0.08)",
        softBorder: "rgba(139, 38, 74, 0.22)",
        hoverBorder: "#8B264A",
      }
    : {
        primary: "#5B755D",
        softBg: "rgba(91, 117, 93, 0.1)",
        softBorder: "rgba(91, 117, 93, 0.24)",
        hoverBorder: "#5B755D",
      };
}

export function useNotifications(
  role: NotificationRole,
  token?: string | null,
  userId?: string,
) {
  const [items, setItems] = useState<NotifikasiItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [nowMs, setNowMs] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const storageKey = useMemo(() => getStorageKey(role, userId), [role, userId]);

  const fetchNotifications = useCallback(
    async (showSpinner = false) => {
      const authToken =
        token ||
        (typeof window !== "undefined" ? window.localStorage.getItem("floriva_token") : null);
      if (!authToken) return;

      if (showSpinner) setLoading(true);
      try {
        const res =
          role === "ADMIN"
            ? await adminNotifikasiApi.getAll(authToken)
            : await stafNotifikasiApi.getAll(authToken);
        setItems(Array.isArray(res?.items) ? res.items : []);
        setReadIds(readStoredIds(storageKey));
        setNowMs(Date.now());
      } catch {
        // Biarkan state sebelumnya bila permintaan sementara gagal
      } finally {
        setLoading(false);
      }
    },
    [role, storageKey, token],
  );

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      const authToken =
        token ||
        (typeof window !== "undefined" ? window.localStorage.getItem("floriva_token") : null);
      if (!authToken) return;

      try {
        const res =
          role === "ADMIN"
            ? await adminNotifikasiApi.getAll(authToken)
            : await stafNotifikasiApi.getAll(authToken);
        if (!active) return;
        setItems(Array.isArray(res?.items) ? res.items : []);
        setReadIds(readStoredIds(storageKey));
        setNowMs(Date.now());
      } catch {
        // Silent
      }
    }

    loadInitial();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchNotifications(false);
      }
    }, 30000);

    const handleSync = (evt: Event) => {
      const customEvt = evt as CustomEvent<{ storageKey?: string }>;
      if (!customEvt.detail?.storageKey || customEvt.detail.storageKey === storageKey) {
        setReadIds(readStoredIds(storageKey));
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, [fetchNotifications, role, storageKey, token]);

  const readSet = useMemo(() => new Set(readIds), [readIds]);

  const unreadItems = useMemo(
    () => items.filter((item) => !readSet.has(item.id)),
    [items, readSet],
  );

  const markAsRead = useCallback(
    (id: string) => {
      const current = readStoredIds(storageKey);
      if (!current.includes(id)) {
        const next = [...current, id];
        setReadIds(next);
        writeStoredIds(storageKey, next);
      }
    },
    [storageKey],
  );

  const markAllAsRead = useCallback(() => {
    const current = new Set(readStoredIds(storageKey));
    items.forEach((item) => current.add(item.id));
    const next = Array.from(current);
    setReadIds(next);
    writeStoredIds(storageKey, next);
  }, [items, storageKey]);

  return {
    items,
    unreadItems,
    unreadCount: unreadItems.length,
    readSet,
    nowMs,
    loading,
    markAsRead,
    markAllAsRead,
    refresh: () => fetchNotifications(true),
  };
}

/**
 * Tombol lonceng notifikasi pada top bar Dashboard Admin dan Staf,
 * lengkap dengan lencana jumlah belum dibaca dan popover interaktif.
 */
export function NotificationBell({
  role,
  token,
  userId,
}: {
  role: NotificationRole;
  token?: string | null;
  userId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const {
    items,
    unreadItems,
    unreadCount,
    readSet,
    nowMs,
    loading,
    markAsRead,
    markAllAsRead,
    refresh,
  } = useNotifications(role, token, userId);

  const theme = getTheme(role);
  const visibleItems = filter === "unread" ? unreadItems : items;

  return (
    <div style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) refresh();
        }}
        style={{
          width: "38px",
          height: "38px",
          borderRadius: "10px",
          border: `1px solid ${open ? theme.hoverBorder : "#E8DDD9"}`,
          background: open ? theme.softBg : "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          color: open ? theme.primary : "#2A1A20",
          transition: "all 0.15s ease",
          position: "relative",
        }}
        title={
          unreadCount > 0
            ? `${unreadCount} notifikasi belum dibaca`
            : "Notifikasi Dashboard"
        }
        aria-label="Buka Notifikasi"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: "-5px",
              right: "-5px",
              minWidth: "18px",
              height: "18px",
              padding: "0 5px",
              borderRadius: "100px",
              background: theme.primary,
              color: "#FFFFFF",
              fontSize: "10px",
              fontWeight: "800",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #FFFFFF",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.18)",
            }}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 55 }}
          />
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 10px)",
              right: 0,
              width: "min(390px, calc(100vw - 24px))",
              background: "#FFFFFF",
              borderRadius: "18px",
              border: "1px solid #E8DDD9",
              boxShadow: "0 18px 44px rgba(28, 20, 23, 0.16)",
              zIndex: 60,
              overflow: "hidden",
              color: "#2A1A20",
            }}
          >
            {/* Header Popover */}
            <div
              style={{
                padding: "14px 16px 12px",
                borderBottom: "1px solid #F1F5F9",
                background: "#FAF7F2",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "14px", fontWeight: "800", color: "#2A1A20" }}>
                    Notifikasi
                  </span>
                  {unreadCount > 0 && (
                    <span
                      style={{
                        fontSize: "10.5px",
                        fontWeight: "700",
                        padding: "2px 8px",
                        borderRadius: "100px",
                        background: theme.softBg,
                        color: theme.primary,
                      }}
                    >
                      {unreadCount} baru
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "4px 8px",
                        borderRadius: "8px",
                        border: "1px solid #E2E8F0",
                        background: "#FFFFFF",
                        color: "#475569",
                        fontSize: "11px",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      <CheckCheck size={12} />
                      <span>Tandai Dibaca</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={refresh}
                    title="Muat Ulang Notifikasi"
                    style={{
                      width: "26px",
                      height: "26px",
                      borderRadius: "8px",
                      border: "1px solid #E2E8F0",
                      background: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#64748B",
                      cursor: "pointer",
                    }}
                  >
                    <RefreshCw
                      size={12}
                      style={loading ? { animation: "florivaNotifSpin 1s linear infinite" } : undefined}
                    />
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", gap: "6px" }}>
                {[
                  { key: "all" as const, label: `Semua (${items.length})` },
                  { key: "unread" as const, label: `Belum Dibaca (${unreadCount})` },
                ].map((tab) => {
                  const active = filter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: "100px",
                        border: active ? `1px solid ${theme.softBorder}` : "1px solid transparent",
                        background: active ? theme.softBg : "transparent",
                        color: active ? theme.primary : "#64748B",
                        fontSize: "11.5px",
                        fontWeight: active ? "700" : "600",
                        cursor: "pointer",
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daftar Notifikasi */}
            <div style={{ maxHeight: "360px", overflowY: "auto" }}>
              {visibleItems.length === 0 ? (
                <div style={{ padding: "32px 20px", textAlign: "center" }}>
                  <CheckCircle2
                    size={28}
                    style={{ color: theme.primary, opacity: 0.6, margin: "0 auto 8px" }}
                  />
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#334155" }}>
                    {filter === "unread"
                      ? "Semua notifikasi sudah dibaca"
                      : "Belum ada notifikasi baru"}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#94A3B8", marginTop: "3px" }}>
                    Aktivitas pesanan, pembayaran, dan tugas akan muncul di sini.
                  </div>
                </div>
              ) : (
                visibleItems.map((item, idx) => {
                  const meta = getCategoryMeta(item.category, item.priority);
                  const Icon = meta.icon;
                  const unread = !readSet.has(item.id);
                  const timeText = formatRelativeTime(item.createdAt, nowMs);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        markAsRead(item.id);
                        setOpen(false);
                        router.push(item.href);
                      }}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "11px",
                        padding: "12px 16px",
                        background: unread ? "#FFFDFB" : "#FFFFFF",
                        border: "none",
                        borderBottom:
                          idx < visibleItems.length - 1 ? "1px solid #F1F5F9" : "none",
                        textAlign: "left",
                        cursor: "pointer",
                        transition: "background 0.15s ease",
                      }}
                    >
                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          borderRadius: "10px",
                          background: meta.bg,
                          color: meta.color,
                          border: `1px solid ${meta.border}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: "2px",
                        }}
                      >
                        <Icon size={15} />
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "8px",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "12.5px",
                              fontWeight: unread ? "800" : "600",
                              color: "#0F172A",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.title}
                          </span>
                          {unread && (
                            <span
                              style={{
                                width: "7px",
                                height: "7px",
                                borderRadius: "50%",
                                background: theme.primary,
                                flexShrink: 0,
                              }}
                            />
                          )}
                        </div>
                        <div
                          style={{
                            fontSize: "11.5px",
                            color: "#475569",
                            marginTop: "2px",
                            lineHeight: 1.45,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {item.message}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginTop: "5px",
                            fontSize: "10.5px",
                          }}
                        >
                          <span style={{ color: theme.primary, fontWeight: "700" }}>
                            {item.actionLabel} →
                          </span>
                          {timeText && <span style={{ color: "#94A3B8" }}>{timeText}</span>}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
      <style>{`@keyframes florivaNotifSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

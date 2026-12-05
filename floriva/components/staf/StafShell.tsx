"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, type ComponentType } from "react";
import { useAuth } from "@/lib/auth-context";
import { stafPesananApi, type Pesanan } from "@/lib/api";
import { NotificationBell } from "@/components/shared/Notifications";
import {
  LayoutDashboard,
  Package,
  Camera,
  Flower2,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Search,
  AlertTriangle,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  exact?: boolean;
  badge?: number;
};

const MENU_ITEMS: NavItem[] = [
  { href: "/staf", label: "DASHBOARD", icon: LayoutDashboard, exact: true },
  { href: "/staf/pesanan", label: "PESANAN SAYA", icon: Package },
  { href: "/staf/foto", label: "FOTO RANGKAIAN", icon: Camera },
  { href: "/staf/kendala", label: "LAPORAN KENDALA", icon: AlertTriangle },
  { href: "/katalog", label: "KATALOG BUNGA", icon: Flower2 },
];

// Exact soft ivory cream from Floriva Landing Page "Kenapa Kami" section (Image 3)
const ACTIVE_BG = "#F8F5F0";

// Top concave inverted curve connecting dark sidebar to landing page light background
function CurveTop({ bg = ACTIVE_BG }: { bg?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      style={{
        position: "absolute",
        top: "-20px",
        right: "-1px",
        width: "20px",
        height: "20px",
        pointerEvents: "none",
        zIndex: 15,
      }}
    >
      <path
        d="M 20 0 L 20 20 L 0 20 C 11.046 20, 20 11.046, 20 0 Z"
        fill={bg}
      />
    </svg>
  );
}

// Bottom concave inverted curve connecting dark sidebar to landing page light background
function CurveBottom({ bg = ACTIVE_BG }: { bg?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      style={{
        position: "absolute",
        bottom: "-20px",
        right: "-1px",
        width: "20px",
        height: "20px",
        pointerEvents: "none",
        zIndex: 15,
      }}
    >
      <path
        d="M 20 20 L 20 0 L 0 0 C 11.046 0, 20 8.954, 20 20 Z"
        fill={bg}
      />
    </svg>
  );
}

type StafShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
};

export default function StafShell({ children, title, subtitle, actions }: StafShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { user, logout, token } = useAuth();
  const [pesananBadge, setPesananBadge] = useState<number | undefined>(undefined);

  // Fetch badge pesanan aktif dari API (realtime)
  useEffect(() => {
    const authToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!authToken) return;

    stafPesananApi.getMyOrders(authToken)
      .then((data: Pesanan[]) => {
        if (Array.isArray(data)) {
          // Hitung pesanan yang membutuhkan tindakan florist (mulai merangkai hingga selesai dirangkai)
          const aktif = data.filter((o: Pesanan) =>
            [
              "DIKONFIRMASI",
              "PEMBAYARAN_DIVERIFIKASI",
              "DIPROSES",
              "SEDANG_DIPROSES",
              "SEDANG_DIRANGKAI",
            ].includes(o.statusPesanan)
          ).length;
          setPesananBadge(aktif > 0 ? aktif : undefined);
        }
      })
      .catch(() => setPesananBadge(undefined));
  }, [pathname, token]);

  const isDashboard = pathname === "/staf";

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  const displayName = user?.nama || "";

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#F8F5F0",
        fontFamily: "var(--font-plus-jakarta), -apple-system, BlinkMacSystemFont, sans-serif",
        color: "#2A1A20",
        position: "relative",
      }}
    >
      {/* Mobile backdrop overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(6px)",
            zIndex: 40,
          }}
        />
      )}

      {/* ── Dark Luxury Botanical Sidebar (Matching Landing Page Hero Palette) ── */}
      <aside
        style={{
          width: sidebarOpen ? "260px" : "80px",
          height: "100vh",
          maxHeight: "100vh",
          background: "linear-gradient(180deg, #2a2320 0%, #352c28 50%, #2a2320 100%)",
          flexShrink: 0,
          transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          position: "fixed",
          top: 0,
          bottom: 0,
          left: mobileMenuOpen ? 0 : undefined,
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          overflow: "visible",
          borderRight: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "6px 0 28px rgba(42, 35, 32, 0.25)",
        }}
        className="staf-sidebar"
      >
        {/* ── Header: Website Logo & Toggle Button ── */}
        <div
          style={{
            flexShrink: 0,
            padding: sidebarOpen ? "22px 20px 18px" : "22px 14px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarOpen ? "space-between" : "center",
            minHeight: "76px",
          }}
        >
          <Link
            href="/staf"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              textDecoration: "none",
              overflow: "hidden",
            }}
          >
            {/* Minimalist Logo Icon */}
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #5B755D 0%, #3D5240 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                color: "#FFFFFF",
                boxShadow: "0 4px 14px rgba(91, 117, 93, 0.4)",
              }}
            >
              <Flower2 size={20} strokeWidth={2.2} />
            </div>

            {sidebarOpen && (
              <div style={{ overflow: "hidden" }}>
                <div
                  style={{
                    fontSize: "17px",
                    fontWeight: "800",
                    color: "#FFFFFF",
                    letterSpacing: "0.06em",
                    fontFamily: "var(--font-playfair), serif",
                    textTransform: "uppercase",
                    lineHeight: "1.1",
                  }}
                >
                  Floriva
                </div>
                <div
                  style={{
                    fontSize: "9px",
                    fontWeight: "700",
                    color: "#A7F3D0",
                    opacity: 0.85,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    marginTop: "2px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Florist Studio
                </div>
              </div>
            )}
          </Link>

          {/* Toggle Button */}
          {sidebarOpen ? (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                color: "#CBD5E1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              className="staf-sidebar-toggle-btn"
              title="Kecilkan Sidebar"
            >
              <X size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                color: "#CBD5E1",
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
              title="Perbesar Sidebar"
            >
              <Menu size={16} />
            </button>
          )}
        </div>

        {/* ── Navigation Links (with Inverted Border Radius curve) ── */}
        <nav
          style={{
            flex: 1,
            minHeight: 0,
            padding: "12px 0",
            overflowY: "auto",
            overflowX: "hidden",
          }}
          className="staf-sidebar-nav"
        >
          {MENU_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            const IconComp = item.icon;
            // Badge realtime dari API — hanya untuk menu Pesanan Saya
            const badgeValue = item.href === "/staf/pesanan" ? pesananBadge : undefined;

            return (
              <div
                key={item.href}
                style={{
                  position: "relative",
                  marginBottom: "4px",
                }}
              >
                <Link
                  href={item.href}
                  title={!sidebarOpen ? item.label : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    height: "48px",
                    padding: sidebarOpen ? "0 16px 0 16px" : "0",
                    justifyContent: sidebarOpen ? "flex-start" : "center",
                    textDecoration: "none",
                    background: active ? ACTIVE_BG : "transparent",
                    color: active ? "#5B755D" : "#CBD5E1",
                    borderTopLeftRadius: active ? "24px" : "12px",
                    borderBottomLeftRadius: active ? "24px" : "12px",
                    borderTopRightRadius: 0,
                    borderBottomRightRadius: 0,
                    marginLeft: "12px",
                    marginRight: active ? "-1px" : "12px",
                    boxShadow: active ? "0 4px 14px rgba(42, 35, 32, 0.08)" : "none",
                    transition: "all 0.16s ease",
                    zIndex: active ? 10 : 1,
                  }}
                  className={!active ? "staf-ref-nav-item" : undefined}
                >
                  {/* Inverted Concave Curves for Active Tab */}
                  {active && (
                    <>
                      <CurveTop bg={ACTIVE_BG} />
                      <CurveBottom bg={ACTIVE_BG} />
                    </>
                  )}

                  {/* Icon Badge: Vibrant Sage Green Circle when Active */}
                  <span
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      background: active
                        ? "linear-gradient(135deg, #5B755D 0%, #3D5240 100%)"
                        : "rgba(255, 255, 255, 0.06)",
                      color: active ? "#FFFFFF" : "#CBD5E1",
                      boxShadow: active
                        ? "0 4px 14px rgba(91, 117, 93, 0.35)"
                        : "none",
                      transition: "all 0.18s ease",
                    }}
                    className={!active ? "staf-nav-icon-badge" : undefined}
                  >
                    <IconComp size={17} strokeWidth={active ? 2.4 : 1.9} />
                  </span>

                  {/* Uppercase Label */}
                  {sidebarOpen && (
                    <>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: active ? "800" : "600",
                          letterSpacing: "0.06em",
                          whiteSpace: "nowrap",
                          flex: 1,
                          textTransform: "uppercase",
                          color: active ? "#2A1A20" : "#CBD5E1",
                        }}
                      >
                        {item.label}
                      </span>

                      {/* Pill Badge */}
                      {badgeValue && badgeValue > 0 && (
                        <span
                          style={{
                            background: active ? "#5B755D" : "rgba(255, 255, 255, 0.12)",
                            color: active ? "#FFFFFF" : "#A7F3D0",
                            border: active ? "1px solid rgba(91, 117, 93, 0.3)" : "1px solid rgba(255, 255, 255, 0.15)",
                            fontSize: "10px",
                            fontWeight: "800",
                            padding: "2px 7px",
                            borderRadius: "100px",
                            minWidth: "18px",
                            textAlign: "center",
                          }}
                        >
                          {badgeValue}
                        </span>
                      )}
                    </>
                  )}

                  {/* Collapsed dot badge */}
                  {!sidebarOpen && badgeValue && badgeValue > 0 && !active && (
                    <span
                      style={{
                        position: "absolute",
                        top: "6px",
                        right: "6px",
                        width: "7px",
                        height: "7px",
                        background: "#5B755D",
                        borderRadius: "50%",
                        border: "1.5px solid #2a2320",
                      }}
                    />
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        {/* ── Bottom Section: Profile + Logout (Exact Reference Match) ── */}
        <div
          style={{
            flexShrink: 0,
            padding: sidebarOpen ? "14px 16px 18px" : "14px 10px 18px",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            background: "transparent",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {/* User Profile Item */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: sidebarOpen ? "6px 8px" : "6px 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              borderRadius: "12px",
            }}
            className="staf-sidebar-profile-row"
            title={displayName}
          >
            {/* Circular Avatar */}
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #5B755D 0%, #3D5240 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
                fontWeight: "800",
                color: "#FFFFFF",
                flexShrink: 0,
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.25)",
                border: "2px solid rgba(255, 255, 255, 0.2)",
              }}
            >
              {displayName.slice(0, 2).toUpperCase()}
            </div>

            {sidebarOpen && (
              <div style={{ overflow: "hidden", flex: 1 }}>
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: "800",
                    color: "#FFFFFF",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {displayName}
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: "600",
                    color: "#A7F3D0",
                    opacity: 0.8,
                    letterSpacing: "0.02em",
                    textTransform: "uppercase",
                  }}
                >
                  Tim Florist
                </div>
              </div>
            )}
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={logout}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: sidebarOpen ? "8px 10px" : "8px 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              borderRadius: "10px",
              border: "none",
              background: "transparent",
              color: "#F87171",
              fontSize: "12px",
              fontWeight: "700",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            className="staf-sidebar-logout-row"
            title="Log Out dari Floriva Staf"
          >
            <LogOut size={17} style={{ flexShrink: 0 }} />
            {sidebarOpen && <span>LOGOUT</span>}
          </button>
        </div>
      </aside>

      {/* ── Main Content Area with Landing Page Warm Ivory Background (Image 3) ── */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          marginLeft: sidebarOpen ? "260px" : "80px",
          transition: "margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: "#F8F5F0",
          position: "relative",
        }}
        className="staf-main"
      >
        {/* ── Top Bar Header (Frosted Glass Light Aesthetic matching #F8F5F0) ── */}
        <header
          className="staf-header"
          style={{
            background: "rgba(248, 245, 240, 0.94)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid #E8DDD9",
            padding: "12px 32px",
            minHeight: "76px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "20px",
            position: "sticky",
            top: 0,
            zIndex: 30,
            boxShadow: "0 2px 10px rgba(61, 53, 48, 0.03)",
          }}
        >
          {/* Left Greeting or Page Title */}
          <div style={{ display: "flex", alignItems: "center", gap: "14px", flex: 1, minWidth: 0 }}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="staf-mobile-menu-btn"
              style={{
                display: "none",
                background: "#FFFFFF",
                border: "1px solid #E8DDD9",
                borderRadius: "10px",
                width: "36px",
                height: "36px",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#2A1A20",
              }}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #E8DDD9",
                  borderRadius: "10px",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#2A1A20",
                  transition: "all 0.15s ease",
                }}
                className="staf-sidebar-expand-btn"
                title="Buka Sidebar"
              >
                <Menu size={18} />
              </button>
            )}

            <div style={{ minWidth: 0 }}>
              <h1
                style={{
                  fontSize: "19px",
                  fontWeight: "800",
                  color: "#2A1A20",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  letterSpacing: "-0.02em",
                }}
              >
                {isDashboard ? (
                  <>
                    <span>Welcome Back, {displayName}</span>
                    <span style={{ fontSize: "20px" }}>👋</span>
                  </>
                ) : (
                  <span>{title}</span>
                )}
              </h1>
              {subtitle && (
                <p style={{ fontSize: "12px", color: "#6B5660", margin: "2px 0 0", lineHeight: 1.4 }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Right Area: Dashboard Widgets OR Subpage Actions */}
          {isDashboard ? (
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              {actions}

              {/* Search Input Bar */}
              <div
                className="staf-header-search"
                style={{
                  position: "relative",
                  width: "220px",
                }}
              >
                <Search
                  size={15}
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#9E8A90",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="text"
                  placeholder="Search Anything"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 14px 9px 38px",
                    borderRadius: "12px",
                    border: "1px solid #E8DDD9",
                    background: "#FFFFFF",
                    fontSize: "13px",
                    outline: "none",
                    color: "#2A1A20",
                    transition: "all 0.15s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#5B755D";
                    e.target.style.boxShadow = "0 0 0 3px rgba(91, 117, 93, 0.15)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#E8DDD9";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>

              {/* Vertical Divider */}
              <div
                className="staf-header-divider"
                style={{
                  width: "1px",
                  height: "24px",
                  background: "#E8DDD9",
                }}
              />

              {/* Shift Status Pill */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 12px",
                  borderRadius: "100px",
                  background: "rgba(16, 185, 129, 0.12)",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                }}
              >
                <span
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    background: "#10B981",
                    boxShadow: "0 0 6px #10B981",
                  }}
                />
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#065F46" }}>
                  Shift Aktif
                </span>
              </div>

              {/* Storefront Link */}
              <Link
                href="/"
                target="_blank"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 14px",
                  borderRadius: "100px",
                  border: "1px solid rgba(91, 117, 93, 0.3)",
                  background: "rgba(91, 117, 93, 0.08)",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#5B755D",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  transition: "all 0.15s ease",
                }}
                className="staf-toko-btn"
              >
                <ExternalLink size={12} />
                <span className="staf-toko-text">Lihat Toko</span>
              </Link>

              {/* Notification Bell */}
              <NotificationBell role="STAF" token={token} userId={user?.id} />

              {/* User Profile Pill with Interactive Dropdown */}
              <div style={{ position: "relative" }}>
                <div
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "4px 8px 4px 4px",
                    borderRadius: "100px",
                    cursor: "pointer",
                    border: "1px solid #E8DDD9",
                    background: profileMenuOpen ? "#F1EAE2" : "#FFFFFF",
                    transition: "all 0.15s ease",
                  }}
                  className="staf-profile-pill"
                >
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #5B755D 0%, #2a2320 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: "800",
                      color: "#FFFFFF",
                      flexShrink: 0,
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
                    }}
                  >
                    {displayName.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="staf-profile-name" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontSize: "13.5px", fontWeight: "700", color: "#2A1A20" }}>
                      {displayName}
                    </span>
                    <ChevronDown size={14} color="#6B5660" />
                  </div>
                </div>

                {/* Profile Dropdown */}
                {profileMenuOpen && (
                  <>
                    <div
                      onClick={() => setProfileMenuOpen(false)}
                      style={{ position: "fixed", inset: 0, zIndex: 55 }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 8px)",
                        right: 0,
                        width: "220px",
                        background: "#FFFFFF",
                        borderRadius: "16px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 12px 36px rgba(0, 0, 0, 0.12)",
                        padding: "8px",
                        zIndex: 60,
                        color: "#1E293B",
                      }}
                    >
                      <div style={{ padding: "10px 12px", borderBottom: "1px solid #F1F5F9" }}>
                        <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#0F172A" }}>
                          {displayName}
                        </div>
                        <div style={{ fontSize: "11.5px", color: "#64748B", marginTop: "2px" }}>
                          {user?.email || "rina@floriva.id"}
                        </div>
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: "6px",
                            fontSize: "10px",
                            fontWeight: "700",
                            color: "#5B755D",
                            background: "#ECFDF5",
                            padding: "2px 8px",
                            borderRadius: "100px",
                          }}
                        >
                          Tim Florist
                        </span>
                      </div>

                      <div style={{ padding: "4px 0" }}>
                        <Link
                          href="/"
                          target="_blank"
                          onClick={() => setProfileMenuOpen(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 12px",
                            fontSize: "12.5px",
                            fontWeight: "600",
                            color: "#334155",
                            textDecoration: "none",
                            borderRadius: "8px",
                            transition: "all 0.15s ease",
                          }}
                          className="staf-menu-item"
                        >
                          <ExternalLink size={15} color="#64748B" />
                          <span>Lihat Website Toko</span>
                        </Link>
                      </div>

                      <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: "4px" }}>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logout();
                          }}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            padding: "8px 12px",
                            fontSize: "12.5px",
                            fontWeight: "700",
                            color: "#DC2626",
                            background: "transparent",
                            border: "none",
                            borderRadius: "8px",
                            cursor: "pointer",
                            textAlign: "left",
                            transition: "all 0.15s ease",
                          }}
                          className="staf-menu-logout"
                        >
                          <LogOut size={15} color="#DC2626" />
                          <span>LOGOUT</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
              {actions}
            </div>
          )}
        </header>

        {/* ── Page Content ── */}
        <main className="staf-content" style={{ flex: 1, minWidth: 0, padding: "28px 32px", position: "relative", zIndex: 1 }}>{children}</main>
      </div>

      <style>{`
        .staf-ref-nav-item:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #FFFFFF !important;
        }
        .staf-ref-nav-item:hover .staf-nav-icon-badge {
          color: #FFFFFF !important;
          background: rgba(255, 255, 255, 0.14) !important;
        }
        .staf-sidebar-toggle-btn:hover {
          background: rgba(255, 255, 255, 0.14) !important;
          color: #FFFFFF !important;
        }
        .staf-sidebar-expand-btn:hover {
          background: #FFFFFF !important;
          color: #5B755D !important;
        }
        .staf-sidebar-profile-row:hover {
          background: rgba(255, 255, 255, 0.08) !important;
        }
        .staf-sidebar-logout-row:hover {
          color: #EF4444 !important;
          background: rgba(239, 68, 68, 0.12) !important;
        }
        .staf-profile-pill:hover {
          background: #F1EAE2 !important;
        }
        .staf-toko-btn:hover {
          background: rgba(91, 117, 93, 0.15) !important;
        }
        .staf-header-icon-btn:hover {
          border-color: #5B755D !important;
          color: #5B755D !important;
        }
        .profile-menu-item:hover {
          background: #F1F5F9 !important;
          color: #0F172A !important;
        }
        .profile-menu-logout:hover {
          background: #FEF2F2 !important;
        }
        @media (max-width: 1024px) {
          .staf-sidebar {
            position: fixed !important;
            left: ${mobileMenuOpen ? "0" : "-260px"} !important;
            width: 260px !important;
          }
          .staf-main {
            margin-left: 0 !important;
          }
          .staf-mobile-menu-btn {
            display: flex !important;
          }
          .staf-header-search {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .staf-header {
            padding: 12px 16px !important;
          }
          .staf-content {
            padding: 20px 16px !important;
          }
          .staf-profile-name {
            display: none !important;
          }
          .staf-toko-text {
            display: none !important;
          }
          .staf-header-divider {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

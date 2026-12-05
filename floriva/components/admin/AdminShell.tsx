"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { adminPesananApi, adminKendalaApi } from "@/lib/api";
import { NotificationBell } from "@/components/shared/Notifications";
import {
  LayoutDashboard,
  Package,
  CreditCard,
  Flower2,
  FolderOpen,
  ClipboardList,
  BarChart2,
  Clock,
  Users,
  Settings,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Search,
  Image,
  Tag,
  HelpCircle,
  Calendar,
  AlertTriangle,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: any;
  exact?: boolean;
  badge?: number;
};

const MENU_ITEMS: NavItem[] = [
  { href: "/admin", label: "DASHBOARD", icon: LayoutDashboard, exact: true },
  { href: "/admin/pesanan", label: "PESANAN", icon: Package },
  { href: "/admin/pembayaran", label: "VERIFIKASI BAYAR", icon: CreditCard },
  { href: "/admin/produk", label: "PRODUK BUNGA", icon: Flower2 },
  { href: "/admin/kategori", label: "KATEGORI", icon: FolderOpen },
  { href: "/admin/acara", label: "ACARA & MOMEN", icon: Calendar },
  { href: "/admin/stok", label: "MANAJEMEN STOK", icon: ClipboardList },
  { href: "/admin/banner", label: "BANNER", icon: Image },
  { href: "/admin/promo", label: "PROMOSI & VOUCHER", icon: Tag },
  { href: "/admin/faq", label: "FAQ & KEBIJAKAN", icon: HelpCircle },
  { href: "/admin/laporan", label: "LAPORAN", icon: BarChart2 },
  { href: "/admin/aktivitas", label: "AKTIVITAS", icon: Clock },
  { href: "/admin/staf", label: "MANAJEMEN STAF", icon: Users },
  { href: "/admin/pengaturan", label: "PENGATURAN", icon: Settings },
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

type AdminShellProps = {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
};

export default function AdminShell({ children, title, subtitle, actions }: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { user, logout, token } = useAuth();
  const [unverifiedBadge, setUnverifiedBadge] = useState<number | undefined>(undefined);
  const [pesananBadge, setPesananBadge] = useState<number | undefined>(undefined);
  const [kendalaBadge, setKendalaBadge] = useState<number | undefined>(undefined);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null;
    if (!token) return;

    adminPesananApi.getAll(token).then((data) => {
      if (Array.isArray(data)) {
        // Hitung pesanan yang butuh verifikasi pembayaran — berdasarkan status dari DB langsung
        const needsVerify = data.filter((o: any) =>
          o.statusPesanan === "MENUNGGU_KONFIRMASI" ||
          o.statusPesanan === "MENUNGGU_PEMBAYARAN" ||
          (o.pembayaran?.status === "MENUNGGU_VERIFIKASI")
        ).length;
        setUnverifiedBadge(needsVerify > 0 ? needsVerify : undefined);

        // Hitung pesanan yang butuh tindakan segera (hanya konfirmasi & pembayaran)
        const activePesanan = data.filter((o: any) =>
          o.statusPesanan === "MENUNGGU_KONFIRMASI" ||
          o.statusPesanan === "MENUNGGU_PEMBAYARAN"
        ).length;
        setPesananBadge(activePesanan > 0 ? activePesanan : undefined);
      }
    }).catch(() => {});

    // Hitung kendala belum selesai
    adminKendalaApi.getAll(token).then((data) => {
      if (Array.isArray(data)) {
        const unsolved = data.filter((k) => !k.statusSelesai).length;
        setKendalaBadge(unsolved > 0 ? unsolved : undefined);
      }
    }).catch(() => {});
  }, [pathname]);

  const isDashboard = pathname === "/admin";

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
        className="admin-sidebar"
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
            href="/admin"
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
                background: "linear-gradient(135deg, #8B264A 0%, #681A36 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                color: "#FFFFFF",
                boxShadow: "0 4px 14px rgba(139, 38, 74, 0.4)",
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
                    color: "#F3D2D9",
                    opacity: 0.85,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    marginTop: "2px",
                    whiteSpace: "nowrap",
                  }}
                >
                  Sales Management
                </div>
              </div>
            )}
          </Link>

          {/* Minimize / Expand Toggle Button */}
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
              className="admin-sidebar-toggle-btn"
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

        {/* ── Navigation Links (with Inverted Border Radius curve to landing page light background) ── */}
        <nav
          style={{
            flex: 1,
            minHeight: 0,
            padding: "12px 0",
            overflowY: "auto",
            overflowX: "hidden",
          }}
          className="admin-sidebar-nav"
        >
          {MENU_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            const IconComp = item.icon;
            const badgeValue =
              item.href === "/admin/pembayaran" && unverifiedBadge !== undefined
                ? unverifiedBadge
                : item.href === "/admin/pesanan" && pesananBadge !== undefined
                ? pesananBadge
                : item.href === "/admin/laporan" && kendalaBadge !== undefined
                ? kendalaBadge
                : item.badge;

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
                    color: active ? "#8B264A" : "#CBD5E1",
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
                  className={!active ? "admin-ref-nav-item" : undefined}
                >
                  {/* Inverted Concave Curves for Active Tab */}
                  {active && (
                    <>
                      <CurveTop bg={ACTIVE_BG} />
                      <CurveBottom bg={ACTIVE_BG} />
                    </>
                  )}

                  {/* Icon Badge: Vibrant Colored Circle when Active */}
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
                        ? "linear-gradient(135deg, #8B264A 0%, #681A36 100%)"
                        : "rgba(255, 255, 255, 0.06)",
                      color: active ? "#FFFFFF" : "#CBD5E1",
                      boxShadow: active
                        ? "0 4px 14px rgba(139, 38, 74, 0.35)"
                        : "none",
                      transition: "all 0.18s ease",
                    }}
                    className={!active ? "admin-nav-icon-badge" : undefined}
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
                      {badgeValue && badgeValue > 0 ? (
                        <span
                          style={{
                            background: active ? "#8B264A" : "rgba(255, 255, 255, 0.12)",
                            color: active ? "#FFFFFF" : "#F3D2D9",
                            border: active ? "1px solid rgba(139, 38, 74, 0.3)" : "1px solid rgba(255, 255, 255, 0.15)",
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
                      ) : null}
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
                        background: "#8B264A",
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
          <Link
            href="/admin/pengaturan"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: sidebarOpen ? "6px 8px" : "6px 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              textDecoration: "none",
              borderRadius: "12px",
              transition: "background 0.15s ease",
            }}
            className="admin-sidebar-profile-row"
            title={displayName}
          >
            {/* Circular Avatar */}
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #8B264A 0%, #681A36 100%)",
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
                    color: "#F3D2D9",
                    opacity: 0.8,
                    letterSpacing: "0.02em",
                    textTransform: "uppercase",
                  }}
                >
                  Administrator
                </div>
              </div>
            )}
          </Link>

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
            className="admin-sidebar-logout-row"
            title="Log Out dari Floriva Admin"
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
          marginLeft: sidebarOpen ? "260px" : "80px",
          transition: "margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          background: "#F8F5F0",
          position: "relative",
        }}
        className="admin-main"
      >
        {/* ── Top Bar Header (Frosted Glass Light Aesthetic matching #F8F5F0) ── */}
        <header
          style={{
            background: "rgba(248, 245, 240, 0.94)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid #E8DDD9",
            padding: "0 32px",
            height: "76px",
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
          <div style={{ display: "flex", alignItems: "center", gap: "14px", flexShrink: 0 }}>
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="admin-mobile-menu-btn"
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

            {/* Desktop toggle button if sidebar collapsed */}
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
                className="admin-sidebar-expand-btn"
                title="Buka Sidebar"
              >
                <Menu size={18} />
              </button>
            )}

            <div>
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
                <p style={{ fontSize: "12px", color: "#6B5660", margin: "2px 0 0" }}>
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Right Area: Dashboard Widgets OR Subpage Actions */}
          {isDashboard ? (
            /* Dashboard Header: Full widgets */
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              {actions}

              {/* Search Input Bar */}
              <div
                className="admin-header-search"
                style={{
                  position: "relative",
                  width: "240px",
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
                    e.target.style.borderColor = "#8B264A";
                    e.target.style.boxShadow = "0 0 0 3px rgba(139, 38, 74, 0.12)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#E8DDD9";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>

              {/* Vertical Divider */}
              <div
                className="admin-header-divider"
                style={{
                  width: "1px",
                  height: "24px",
                  background: "#E8DDD9",
                }}
              />

              {/* Storefront Link Pill */}
              <Link
                href="/"
                target="_blank"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 14px",
                  borderRadius: "100px",
                  border: "1px solid rgba(139, 38, 74, 0.25)",
                  background: "rgba(139, 38, 74, 0.08)",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#8B264A",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  transition: "all 0.15s ease",
                }}
                className="admin-toko-btn"
              >
                <ExternalLink size={12} />
                <span className="admin-toko-text">Lihat Toko</span>
              </Link>

              {/* Notification Bell */}
              <NotificationBell role="ADMIN" token={token} userId={user?.id} />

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
                  className="admin-profile-pill"
                >
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #8B264A 0%, #2a2320 100%)",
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

                  <div className="admin-profile-name" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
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
                          {user?.email || "admin@floriva.id"}
                        </div>
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: "6px",
                            fontSize: "10px",
                            fontWeight: "700",
                            color: "#8B264A",
                            background: "#FDF2F4",
                            padding: "2px 8px",
                            borderRadius: "100px",
                          }}
                        >
                          Administrator
                        </span>
                      </div>

                      <div style={{ padding: "4px 0" }}>
                        <Link
                          href="/admin/pengaturan"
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
                          className="profile-menu-item"
                        >
                          <Settings size={15} color="#64748B" />
                          <span>Pengaturan Toko</span>
                        </Link>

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
                          className="profile-menu-item"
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
                          className="profile-menu-logout"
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
            /* Sub-pages: Clean and focused with ONLY the page's actions */
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {actions}
            </div>
          )}
        </header>

        {/* ── Page Content ── */}
        <main style={{ flex: 1, padding: "28px 32px" }}>{children}</main>
      </div>

      <style>{`
        /* Reference Nav Item Hover */
        .admin-ref-nav-item:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #FFFFFF !important;
        }
        .admin-ref-nav-item:hover .admin-nav-icon-badge {
          color: #FFFFFF !important;
          background: rgba(255, 255, 255, 0.14) !important;
        }
        .admin-sidebar-toggle-btn:hover {
          background: rgba(255, 255, 255, 0.14) !important;
          color: #FFFFFF !important;
        }
        .admin-sidebar-expand-btn:hover {
          background: #FFFFFF !important;
          color: #8B264A !important;
        }
        .admin-sidebar-profile-row:hover {
          background: rgba(255, 255, 255, 0.08) !important;
        }
        .admin-sidebar-logout-row:hover {
          color: #EF4444 !important;
          background: rgba(239, 68, 68, 0.12) !important;
        }
        .admin-profile-pill:hover {
          background: #F1EAE2 !important;
        }
        .admin-toko-btn:hover {
          background: rgba(139, 38, 74, 0.15) !important;
        }
        .admin-header-icon-btn:hover {
          border-color: #8B264A !important;
          color: #8B264A !important;
        }
        .profile-menu-item:hover {
          background: #F1F5F9 !important;
          color: #0F172A !important;
        }
        .profile-menu-logout:hover {
          background: #FEF2F2 !important;
        }
        @media (max-width: 1024px) {
          .admin-sidebar {
            position: fixed !important;
            left: ${mobileMenuOpen ? "0" : "-260px"} !important;
            width: 260px !important;
          }
          .admin-main {
            margin-left: 0 !important;
          }
          .admin-mobile-menu-btn {
            display: flex !important;
          }
          .admin-header-search {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .admin-profile-name {
            display: none !important;
          }
          .admin-toko-text {
            display: none !important;
          }
          .admin-header-divider {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

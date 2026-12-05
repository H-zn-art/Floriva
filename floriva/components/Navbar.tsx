"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { buildWhatsAppContactUrl, FLORIVA_WHATSAPP } from "@/lib/data";
import { useFlorivaWaNumber } from "@/lib/use-floriva-settings";
import {
  Search, X, Menu, MessageCircle, Flower2, ChevronDown,
  LogIn, ShieldCheck, UserCog,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/faq", label: "FAQ" },
  { href: "/kontak", label: "Kontak" },
];

export default function Navbar() {
  const pathname = usePathname();
  const waNumber = useFlorivaWaNumber();
  const waContactUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent("Halo Floriva, saya ingin bertanya mengenai produk dan layanan Floriva. Bisa dibantu? Terima kasih.")}`;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);

  // Auto-hide navbar on scroll down
  const [navVisible, setNavVisible] = useState(true);
  const lastScrollY = useRef(0);

  const searchRef = useRef<HTMLInputElement>(null);
  const loginRef = useRef<HTMLDivElement>(null);

  // Hero gelap hanya di halaman utama
  const isHomePage = pathname === "/";

  // Scroll: track scrolled state + auto-hide direction
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;

      // Auto-hide: sembunyikan saat scroll ke bawah > 80px, tampilkan saat scroll ke atas
      if (currentY > lastScrollY.current && currentY > 80) {
        setNavVisible(false);
        // Tutup semua dropdown saat navbar hilang
        setSearchOpen(false);
        setLoginOpen(false);
      } else if (currentY < lastScrollY.current) {
        setNavVisible(true);
      }
      lastScrollY.current = currentY;

      // Glassmorphism trigger
      setScrolled(currentY > 40);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setLoginOpen(false);
    setNavVisible(true);
  }, [pathname]);

  // Close login dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (loginRef.current && !loginRef.current.contains(e.target as Node)) {
        setLoginOpen(false);
      }
    };
    if (loginOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [loginOpen]);

  // Di home, navbar transparan di atas hero gelap → teks putih
  // Setelah scroll atau di halaman lain → glass putih
  const isTransparent = isHomePage && !scrolled && !menuOpen;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/katalog?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const navTextColor = isTransparent ? "rgba(255,255,255,0.85)" : "var(--text-secondary)";
  const activeColor  = isTransparent ? "white" : "var(--primary)";
  const activeBg     = isTransparent ? "rgba(255,255,255,0.18)" : "var(--primary-subtle)";
  const logoBg       = isTransparent ? "rgba(255,255,255,0.15)" : "var(--primary)";
  const borderColor  = isTransparent ? "rgba(255,255,255,0.15)" : "var(--border)";
  const iconBtnBg    = isTransparent ? "rgba(255,255,255,0.08)" : "transparent";

  // Nav background — dark espresso tinted glass setelah scroll
  const navBg = isTransparent
    ? "transparent"
    : scrolled
      ? "rgba(42, 35, 32, 0.90)"
      : "rgba(42, 35, 32, 0.80)";

  // Teks setelah scroll juga putih karena bg sudah gelap
  const scrolledTextColor = isTransparent ? navTextColor : "rgba(255,255,255,0.85)";
  const scrolledActiveColor = isTransparent ? activeColor : "white";
  const scrolledActiveBg = isTransparent ? activeBg : "rgba(255,255,255,0.18)";
  const scrolledBorderColor = isTransparent ? borderColor : "rgba(255,255,255,0.15)";
  const scrolledIconBg = isTransparent ? iconBtnBg : "rgba(255,255,255,0.08)";

  // Computed per-state
  const finalTextColor   = isTransparent ? navTextColor   : scrolledTextColor;
  const finalActiveColor = isTransparent ? activeColor    : scrolledActiveColor;
  const finalActiveBg    = isTransparent ? activeBg       : scrolledActiveBg;
  const finalBorderColor = isTransparent ? borderColor    : scrolledBorderColor;
  const finalIconBg      = isTransparent ? iconBtnBg      : scrolledIconBg;

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0, left: 0, right: 0,
          zIndex: 100,
          // Smooth auto-hide animation
          transform: navVisible ? "translateY(0)" : "translateY(-100%)",
          opacity: navVisible ? 1 : 0,
          transition: "transform 0.42s cubic-bezier(0.4,0,0.2,1), opacity 0.35s ease, background 0.35s ease, box-shadow 0.35s ease",
          background: navBg,
          backdropFilter: isTransparent ? "none" : "blur(20px) saturate(180%)",
          WebkitBackdropFilter: isTransparent ? "none" : "blur(20px) saturate(180%)",
          borderBottom: isTransparent
            ? "1px solid rgba(255,255,255,0.08)"
            : scrolled
              ? "1px solid rgba(255,255,255,0.08)"
              : "1px solid transparent",
          boxShadow: scrolled && !isTransparent
            ? "0 4px 32px rgba(0,0,0,0.25)"
            : "none",
        }}
      >
        <div className="container-floriva">
          <div style={{
            display: "flex", alignItems: "center",
            justifyContent: "space-between",
            height: "72px",
          }}>

            {/* ── Logo ── */}
            <Link
              href="/"
              style={{
                display: "flex", alignItems: "center",
                gap: "10px", textDecoration: "none", flexShrink: 0,
              }}
            >
              <div style={{
                width: "36px", height: "36px",
                background: logoBg,
                borderRadius: "10px",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.3s",
                border: "1px solid rgba(255,255,255,0.2)",
              }}>
                <Flower2
                  size={18}
                  color="white"
                  strokeWidth={1.8}
                />
              </div>
              <div>
                <span style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "20px", fontWeight: "700",
                  color: isTransparent ? "white" : "white",
                  letterSpacing: "-0.02em",
                  display: "block", lineHeight: "1",
                  transition: "color 0.3s",
                }}>
                  Floriva
                </span>
                <span style={{
                  fontSize: "8px", letterSpacing: "0.18em",
                  color: isTransparent ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.45)",
                  textTransform: "uppercase", fontWeight: "600",
                  transition: "color 0.3s",
                }}>
                  Flowers for Every Feeling
                </span>
              </div>
            </Link>

            {/* ── Desktop Nav ── */}
            <nav
              className="nav-desktop"
              style={{
                display: "flex", alignItems: "center",
                gap: "2px",
              }}
            >
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href.split("?")[0]);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`nav-link${isActive ? " nav-link-active" : ""}`}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "100px",
                      fontSize: "14px",
                      fontWeight: isActive ? "600" : "500",
                      color: isActive ? finalActiveColor : finalTextColor,
                      background: isActive ? finalActiveBg : "transparent",
                      textDecoration: "none",
                      transition: "all 0.22s cubic-bezier(0.4,0,0.2,1)",
                      letterSpacing: "0.01em",
                      position: "relative",
                    }}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* ── Right Actions ── */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>

              {/* Search toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                style={{
                  width: "36px", height: "36px",
                  borderRadius: "10px",
                  border: `1px solid ${searchOpen ? "rgba(255,255,255,0.3)" : finalBorderColor}`,
                  background: searchOpen
                    ? "rgba(255,255,255,0.2)"
                    : finalIconBg,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer",
                  color: "rgba(255,255,255,0.85)",
                  transition: "all 0.2s",
                }}
                aria-label="Cari produk"
              >
                {searchOpen
                  ? <X size={15} strokeWidth={2} />
                  : <Search size={15} strokeWidth={2} />
                }
              </button>

              {/* Login Dropdown Button */}
              <div ref={loginRef} style={{ position: "relative" }}>
                <button
                  onClick={() => setLoginOpen(!loginOpen)}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "6px",
                    padding: "8px 14px",
                    borderRadius: "10px",
                    border: `1px solid ${isTransparent ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.2)"}`,
                    background: loginOpen
                      ? "rgba(255,255,255,0.2)"
                      : finalIconBg,
                    color: "rgba(255,255,255,0.9)",
                    fontSize: "13px", fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  aria-label="Login"
                >
                  <LogIn size={15} strokeWidth={2} />
                  <span className="hide-mobile" style={{ fontSize: "13px" }}>Masuk</span>
                  <ChevronDown
                    size={13}
                    strokeWidth={2}
                    className="hide-mobile"
                    style={{
                      transition: "transform 0.2s",
                      transform: loginOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  />
                </button>

                {/* Dropdown Menu */}
                {loginOpen && (
                  <div style={{
                    position: "absolute",
                    top: "calc(100% + 8px)",
                    right: 0,
                    width: "210px",
                    background: "rgba(42,35,32,0.97)",
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                    borderRadius: "14px",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "0 16px 48px rgba(0,0,0,0.4), 0 4px 12px rgba(0,0,0,0.2)",
                    overflow: "hidden",
                    zIndex: 200,
                    animation: "fadeInDown 0.18s cubic-bezier(0.4,0,0.2,1)",
                  }}>
                    {/* Header */}
                    <div style={{
                      padding: "12px 16px 10px",
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                      background: "rgba(255,255,255,0.04)",
                    }}>
                      <div style={{ fontSize: "11px", fontWeight: "700", color: "rgba(255,255,255,0.4)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        Portal Login
                      </div>
                    </div>

                    {/* Admin Login */}
                    <Link
                      href="/admin/login"
                      style={{
                        display: "flex", alignItems: "center", gap: "12px",
                        padding: "12px 16px",
                        textDecoration: "none",
                        color: "rgba(255,255,255,0.9)",
                        transition: "background 0.15s",
                        borderBottom: "1px solid rgba(255,255,255,0.06)",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(139,38,74,0.25)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <div style={{
                        width: "32px", height: "32px",
                        borderRadius: "8px",
                        background: "rgba(139,38,74,0.2)",
                        border: "1px solid rgba(139,38,74,0.3)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        <ShieldCheck size={16} color="#e87fa8" />
                      </div>
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: "600", color: "white" }}>Admin</div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)" }}>Dashboard Admin</div>
                      </div>
                    </Link>

                    {/* Staff Login */}
                    <Link
                      href="/staf/login"
                      style={{
                        display: "flex", alignItems: "center", gap: "12px",
                        padding: "12px 16px",
                        textDecoration: "none",
                        color: "rgba(255,255,255,0.9)",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(91,117,93,0.2)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <div style={{
                        width: "32px", height: "32px",
                        borderRadius: "8px",
                        background: "rgba(91,117,93,0.2)",
                        border: "1px solid rgba(91,117,93,0.3)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        <UserCog size={16} color="#86c98a" />
                      </div>
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: "600", color: "white" }}>Staff</div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)" }}>Dashboard Staff</div>
                      </div>
                    </Link>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div style={{
                width: "1px", height: "20px",
                background: isTransparent ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.15)",
              }} />

              {/* WhatsApp CTA — modern pill */}
              <a
                href={waContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-btn"
                style={{
                  display: "inline-flex", alignItems: "center", gap: "7px",
                  padding: "9px 20px", borderRadius: "100px",
                  background: isTransparent
                    ? "rgba(255,255,255,0.15)"
                    : "linear-gradient(135deg, #8B264A 0%, #681A36 100%)",
                  border: isTransparent
                    ? "1px solid rgba(255,255,255,0.3)"
                    : "none",
                  color: "white", fontWeight: "600", fontSize: "13px",
                  textDecoration: "none", transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
                  letterSpacing: "0.01em",
                  boxShadow: isTransparent
                    ? "0 2px 12px rgba(0,0,0,0.15)"
                    : "0 4px 20px rgba(139,38,74,0.4)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <MessageCircle size={14} strokeWidth={2} />
                <span className="hide-mobile">Pesan Sekarang</span>
              </a>

              {/* Hamburger — mobile */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="show-mobile"
                style={{
                  width: "36px", height: "36px",
                  borderRadius: "10px",
                  border: `1px solid ${finalBorderColor}`,
                  background: menuOpen
                    ? "rgba(255,255,255,0.2)"
                    : finalIconBg,
                  display: "none", alignItems: "center", justifyContent: "center",
                  cursor: "pointer",
                  color: "rgba(255,255,255,0.85)",
                  transition: "all 0.2s",
                }}
                aria-label="Menu navigasi"
              >
                {menuOpen
                  ? <X size={16} strokeWidth={2} />
                  : <Menu size={16} strokeWidth={2} />
                }
              </button>
            </div>
          </div>

          {/* ── Search Bar ── */}
          {searchOpen && (
            <div style={{
              borderTop: "1px solid rgba(255,255,255,0.1)",
              padding: "14px 0 16px",
              animation: "fadeInDown 0.18s cubic-bezier(0.4,0,0.2,1)",
            }}>
              <form onSubmit={handleSearch}>
                <div style={{
                  position: "relative",
                  maxWidth: "500px",
                  margin: "0 auto",
                }}>
                  <Search
                    size={15}
                    color="rgba(255,255,255,0.4)"
                    style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)" }}
                  />
                  <input
                    ref={searchRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari bunga, kategori..."
                    style={{
                      width: "100%",
                      padding: "11px 100px 11px 44px",
                      borderRadius: "100px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(255,255,255,0.1)",
                      color: "white",
                      fontSize: "14px",
                      outline: "none",
                      backdropFilter: "blur(8px)",
                      boxSizing: "border-box",
                    }}
                    id="navbar-search-input"
                  />
                  <button
                    type="submit"
                    style={{
                      position: "absolute", right: "6px", top: "50%",
                      transform: "translateY(-50%)",
                      background: "linear-gradient(135deg, #8B264A 0%, #681A36 100%)",
                      color: "white",
                      border: "none", borderRadius: "100px",
                      padding: "7px 18px", fontSize: "13px",
                      fontWeight: "600", cursor: "pointer",
                      boxShadow: "0 2px 10px rgba(139,38,74,0.3)",
                    }}
                  >
                    Cari
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* ── Mobile Menu ── */}
        {menuOpen && (
          <div style={{
            background: "rgba(42,35,32,0.97)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            padding: "12px 16px 20px",
            animation: "fadeInDown 0.22s cubic-bezier(0.4,0,0.2,1)",
          }}>
            <div style={{ maxWidth: "480px", margin: "0 auto" }}>
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href.split("?")[0]);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "13px 16px",
                      borderRadius: "12px",
                      fontSize: "15px", fontWeight: isActive ? "600" : "500",
                      color: isActive ? "white" : "rgba(255,255,255,0.75)",
                      background: isActive ? "rgba(255,255,255,0.12)" : "transparent",
                      marginBottom: "2px", textDecoration: "none",
                      transition: "all 0.15s",
                    }}
                  >
                    <span>{link.label}</span>
                    <ChevronDown size={14} color={isActive ? "white" : "rgba(255,255,255,0.4)"} style={{ transform: "rotate(-90deg)" }} />
                  </Link>
                );
              })}

              {/* Mobile Login Divider */}
              <div style={{
                marginTop: "12px", paddingTop: "12px",
                borderTop: "1px solid rgba(255,255,255,0.08)",
                display: "flex", flexDirection: "column", gap: "8px",
              }}>
                {/* Mobile Login options */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "4px" }}>
                  <Link
                    href="/admin/login"
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      gap: "7px", padding: "11px",
                      borderRadius: "12px",
                      background: "rgba(139,38,74,0.2)",
                      border: "1px solid rgba(139,38,74,0.3)",
                      color: "#e87fa8",
                      fontWeight: "600", fontSize: "13px",
                      textDecoration: "none",
                    }}
                  >
                    <ShieldCheck size={15} />
                    Login Admin
                  </Link>
                  <Link
                    href="/staf/login"
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      gap: "7px", padding: "11px",
                      borderRadius: "12px",
                      background: "rgba(91,117,93,0.2)",
                      border: "1px solid rgba(91,117,93,0.3)",
                      color: "#86c98a",
                      fontWeight: "600", fontSize: "13px",
                      textDecoration: "none",
                    }}
                  >
                    <UserCog size={15} />
                    Login Staff
                  </Link>
                </div>

                <a
                  href={waContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    gap: "8px", padding: "13px",
                    borderRadius: "12px",
                    background: "linear-gradient(135deg, #8B264A 0%, #681A36 100%)",
                    color: "white",
                    fontWeight: "700", fontSize: "14px",
                    textDecoration: "none",
                    boxShadow: "0 4px 20px rgba(139,38,74,0.35)",
                  }}
                >
                  <MessageCircle size={16} />
                  Hubungi via WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Spacer — hanya di non-homepage atau saat sudah scroll */}
      <div style={{ height: isHomePage ? "0px" : "72px" }} />

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .show-mobile { display: flex !important; }
          .hide-mobile { display: none !important; }
        }
        #navbar-search-input::placeholder {
          color: rgba(255,255,255,0.4);
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        /* Nav link hover effect */
        .nav-link:hover {
          background: rgba(255,255,255,0.12) !important;
          color: white !important;
        }
        .nav-link-active:hover {
          background: rgba(255,255,255,0.22) !important;
        }
        /* CTA button shimmer on hover */
        .cta-btn:hover {
          transform: translateY(-1px) scale(1.02);
          box-shadow: 0 8px 28px rgba(139,38,74,0.5) !important;
          filter: brightness(1.1);
        }
        .cta-btn:active {
          transform: translateY(0) scale(0.99);
        }
      `}</style>
    </>
  );
}

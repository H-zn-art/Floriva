"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";
import { Search, Layers, Sparkles, Wallet, SlidersHorizontal, Trash2, X, ChevronRight, Flower2 } from "lucide-react";
import {
  BUDGET_RANGES,
  Product,
  resolveImageUrl,
  resolveOriginalPrice,
} from "@/lib/data";
import { produkApi, kategoriApi, acaraApi, Acara } from "@/lib/api";

// Tipe filter kategori dari API
type ApiKategori = { id: string; nama: string; slug: string; _count?: { produk: number } };
type SortOption = "default" | "price-asc" | "price-desc" | "name-asc";

function LeafDividerDown({ fill = "#F8F5F0" }: { fill?: string }) {
  return (
    <div style={{ lineHeight: 0, display: "block", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1440 60"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", width: "100%" }}
        preserveAspectRatio="none"
      >
        <path
          d="M0,0 C120,45 240,60 360,45 C480,30 600,0 720,15 C840,30 960,60 1080,45 C1200,30 1320,0 1440,30 L1440,60 L0,60 Z"
          fill={fill}
        />
        <ellipse cx="180" cy="38" rx="14" ry="6" fill={fill} opacity="0.7" transform="rotate(-20,180,38)" />
        <ellipse cx="360" cy="46" rx="12" ry="5" fill={fill} opacity="0.6" transform="rotate(15,360,46)" />
        <ellipse cx="540" cy="28" rx="14" ry="5" fill={fill} opacity="0.7" transform="rotate(-10,540,28)" />
        <ellipse cx="720" cy="16" rx="16" ry="6" fill={fill} opacity="0.6" transform="rotate(5,720,16)" />
        <ellipse cx="900" cy="32" rx="12" ry="5" fill={fill} opacity="0.7" transform="rotate(-15,900,32)" />
        <ellipse cx="1080" cy="46" rx="14" ry="5" fill={fill} opacity="0.6" transform="rotate(20,1080,46)" />
        <ellipse cx="1260" cy="34" rx="13" ry="5" fill={fill} opacity="0.7" transform="rotate(-8,1260,34)" />
      </svg>
    </div>
  );
}

function KatalogContent() {
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("kategori") || "all");
  const [activeOccasion, setActiveOccasion] = useState(searchParams.get("acara") || "all");
  const [activeBudget, setActiveBudget] = useState(searchParams.get("anggaran") || "all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [showFilters, setShowFilters] = useState(false);

  // Voucher dari URL (dari halaman promo landing page)
  const voucherFromUrl = searchParams.get("voucher") || "";

  // ── API-connected state ────────────────────────────────────────────────────
  const [apiProducts, setApiProducts] = useState<Product[]>([]);
  const [apiLoaded, setApiLoaded] = useState(false);
  const [apiKategori, setApiKategori] = useState<ApiKategori[]>([]);
  const [apiAcara, setApiAcara] = useState<Acara[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch produk
    produkApi.getAll()
      .then((data: any[]) => {
        if (Array.isArray(data) && data.length > 0) {
          // Map API response ke format Product lokal
          const mapped: Product[] = data.map((p: any) => ({
            id: p.id,
            code: p.kode || `FLV-${p.id.slice(-4).toUpperCase()}`,
            name: p.nama,
            slug: p.slug,
            shortDescription: p.deskripsiSingkat || p.deskripsi?.substring(0, 120) || "",
            description: p.deskripsi || "",
            price: p.harga,
            originalPrice: resolveOriginalPrice(p.harga, p.hargaCoret),
            images: p.gambar ? [resolveImageUrl(p.gambar)] : [],
            category: p.kategori?.nama || "",
            categoryId: p.kategori?.slug || p.kategoriId || "",
            tags: p.tags || [],
            occasions: p.produkAcara ? p.produkAcara.map((pa: any) => pa.acara?.slug || pa.acaraId) : [],
            variants:
              p.varian && p.varian.length > 0
                ? p.varian.map((v: any) => ({
                    id: v.id || v.nama,
                    name: v.nama,
                    price: v.harga || p.harga,
                    stock: v.stok ?? 10,
                    inStock: (v.stok ?? 1) > 0,
                  }))
                : [{ id: "std", name: "Standar", price: p.harga, inStock: (p.stok ?? 1) > 0, stock: p.stok ?? 10 }],
            inStock: (p.stok ?? 1) > 0,
            isAvailable: p.aktif ?? true,
            isFeatured: p.featured || false,
            isNew: p.createdAt ? (Date.now() - new Date(p.createdAt).getTime()) < 14 * 24 * 60 * 60 * 1000 : false,
            preparationTime: "1-2 hari",
          }));
          setApiProducts(mapped);
        }
        setApiLoaded(true);
      })
      .catch(() => setApiLoaded(true))
      .finally(() => setLoading(false));

    // Fetch kategori untuk filter sidebar
    kategoriApi.getAll()
      .then((data: any[]) => {
        if (Array.isArray(data)) setApiKategori(data);
      })
      .catch(() => {});

    // Fetch acara dari API (dynamic, bukan static)
    acaraApi.getAll()
      .then((data: Acara[]) => {
        if (Array.isArray(data)) setApiAcara(data);
      })
      .catch(() => {});
  }, []);

  // Gunakan produk realtime dari database; jika kosong/loading tampilkan empty state
  const baseProducts = useMemo(() => {
    if (!apiLoaded) return [];
    return apiProducts;
  }, [apiLoaded, apiProducts]);

  const filteredProducts = useMemo<Product[]>(() => {
    let results = [...baseProducts];

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Filter by category
    if (activeCategory !== "all") {
      results = results.filter(
        (p) =>
          p.categoryId === activeCategory ||
          p.category.toLowerCase().replace(/\s+/g, "-") === activeCategory
      );
    }

    // Filter by occasion
    if (activeOccasion !== "all") {
      results = results.filter((p) => p.occasions.includes(activeOccasion));
    }

    // Filter by budget
    if (activeBudget !== "all") {
      const budgetRange = BUDGET_RANGES.find((b) => b.slug === activeBudget);
      if (budgetRange) {
        results = results.filter(
          (p) => p.price >= budgetRange.min && p.price <= budgetRange.max
        );
      }
    }

    // Sort
    switch (sortBy) {
      case "price-asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "name-asc":
        results.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        results.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }

    return results;
  }, [searchQuery, activeCategory, activeOccasion, activeBudget, sortBy, baseProducts]);

  const hasActiveFilters =
    activeCategory !== "all" ||
    activeOccasion !== "all" ||
    activeBudget !== "all" ||
    searchQuery.trim() !== "";

  const clearFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setActiveOccasion("all");
    setActiveBudget("all");
    setSortBy("default");
  };

  return (
    <>
      <Navbar />
      <main style={{ minHeight: "70vh", background: "#F8F5F0" }}>
        {/* Page Header — Dark Luxury Aesthetic matching Homepage */}
        <div
          style={{
            background: "#3D3530",
            paddingTop: "64px",
            paddingBottom: "48px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Subtle Ambient Glow */}
          <div
            style={{
              position: "absolute",
              top: "-80px",
              right: "-40px",
              width: "360px",
              height: "360px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(139,38,74,0.3) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "0",
              left: "5%",
              width: "250px",
              height: "250px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(91,117,93,0.15) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <div className="container-floriva" style={{ position: "relative", zIndex: 1 }}>
            {/* Breadcrumb */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
                fontSize: "13px",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              <Link href="/" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>
                Beranda
              </Link>
              <ChevronRight size={12} />
              <span style={{ color: "#F3D2D9" }}>Katalog Produk</span>
            </div>

            <p
              style={{
                fontSize: "12px",
                fontWeight: "700",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#F3D2D9",
                marginBottom: "10px",
              }}
            >
              — Koleksi Eksklusif —
            </p>

            <h1
              style={{
                fontFamily: "var(--font-playfair), serif",
                color: "white",
                fontSize: "clamp(2rem, 4.5vw, 3rem)",
                fontWeight: "700",
                marginBottom: "12px",
                lineHeight: 1.2,
              }}
            >
              Katalog Rangkaian Bunga
            </h1>

            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "15px", maxWidth: "560px", lineHeight: 1.6, marginBottom: "20px" }}>
              Pilih rangkaian bunga segar terbaik untuk pernikahan, wisuda, perayaan, hingga hampers mewah dengan kemudahan pesan via WhatsApp.
            </p>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 14px",
                borderRadius: "100px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                fontSize: "13px",
                color: "#F3D2D9",
              }}
            >
              <Flower2 size={14} />
              <span>
                {filteredProducts.length} produk tersedia {hasActiveFilters && "(difilter)"}
              </span>
            </div>
          </div>
        </div>

        {/* Leaf Divider wave transition into content */}
        <div style={{ background: "#3D3530", lineHeight: 0, overflow: "hidden" }}>
          <LeafDividerDown fill="#F8F5F0" />
        </div>

        <div className="container-floriva" style={{ paddingTop: "24px", paddingBottom: "64px" }}>
          {/* Search + Sort bar */}
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginBottom: "24px",
              flexWrap: "wrap",
            }}
          >
            {/* Search */}
            <div style={{ flex: 1, minWidth: "240px", position: "relative" }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk, kategori, atau acara..."
                className="input-floriva"
                style={{ paddingLeft: "44px" }}
                id="katalog-search"
              />
              <Search
                size={16}
                style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center", justifyContent: "center" }}
                  aria-label="Hapus kata kunci"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="input-floriva select-floriva"
              style={{ width: "auto", minWidth: "180px" }}
              id="katalog-sort"
            >
              <option value="default">Urutkan: Unggulan</option>
              <option value="price-asc">Harga: Termurah</option>
              <option value="price-desc">Harga: Termahal</option>
              <option value="name-asc">Nama: A–Z</option>
            </select>

            {/* Filter toggle (mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-ghost"
              id="filter-toggle"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <SlidersHorizontal size={15} />
              Filter
              {hasActiveFilters && (
                <span
                  style={{
                    width: "18px", height: "18px", borderRadius: "50%",
                    background: "var(--primary)", color: "white",
                    fontSize: "10px", fontWeight: "700",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  !
                </span>
              )}
            </button>
          </div>

          <div style={{ display: "flex", gap: "24px", alignItems: "flex-start" }}>
            {/* Sidebar Filters */}
            <aside
              style={{
                width: "256px",
                flexShrink: 0,
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
              className="filter-sidebar"
            >
              {/* Clear Filters */}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  style={{
                    width: "100%", padding: "10px", borderRadius: "var(--radius-md)",
                    background: "var(--primary-subtle)", border: "1px solid var(--primary)",
                    color: "var(--primary)", fontSize: "13px", fontWeight: "600",
                    cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", justifyContent: "center",
                  }}
                >
                  <Trash2 size={14} />
                  Hapus Semua Filter
                </button>
              )}

              {/* Category Filter */}
              <FilterSection title="Kategori" icon={<Layers size={15} />}>
                <FilterOption
                  label="Semua Kategori"
                  active={activeCategory === "all"}
                  onClick={() => setActiveCategory("all")}
                />
                {apiKategori.map((cat) => (
                  <FilterOption
                    key={cat.id}
                    label={cat.nama}
                    count={cat._count?.produk}
                    active={activeCategory === cat.slug}
                    onClick={() => setActiveCategory(cat.slug)}
                  />
                ))}
              </FilterSection>

              {/* Occasion Filter */}
              <FilterSection title="Acara" icon={<Sparkles size={15} />}>
                <FilterOption
                  label="Semua Acara"
                  active={activeOccasion === "all"}
                  onClick={() => setActiveOccasion("all")}
                />
                {apiAcara.map((occ) => (
                  <FilterOption
                    key={occ.id}
                    label={`${occ.icon ? occ.icon + " " : ""}${occ.nama}`}
                    active={activeOccasion === occ.slug}
                    onClick={() => setActiveOccasion(occ.slug)}
                  />
                ))}
              </FilterSection>

              {/* Budget Filter */}
              <FilterSection title="Anggaran" icon={<Wallet size={15} />}>
                <FilterOption
                  label="Semua Harga"
                  active={activeBudget === "all"}
                  onClick={() => setActiveBudget("all")}
                />
                {BUDGET_RANGES.map((range) => (
                  <FilterOption
                    key={range.slug}
                    label={range.label}
                    active={activeBudget === range.slug}
                    onClick={() => setActiveBudget(range.slug)}
                  />
                ))}
              </FilterSection>
            </aside>

            {/* Products Grid */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Active filter pills */}
              {hasActiveFilters && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
                  {searchQuery && (
                    <FilterPill label={`"${searchQuery}"`} onRemove={() => setSearchQuery("")} />
                  )}
                  {activeCategory !== "all" && (
                    <FilterPill
                      label={apiKategori.find((c) => c.slug === activeCategory)?.nama || activeCategory}
                      onRemove={() => setActiveCategory("all")}
                    />
                  )}
                  {activeOccasion !== "all" && (
                    <FilterPill
                      label={apiAcara.find((o) => o.slug === activeOccasion)?.nama || activeOccasion}
                      onRemove={() => setActiveOccasion("all")}
                    />
                  )}
                  {activeBudget !== "all" && (
                    <FilterPill
                      label={BUDGET_RANGES.find((b) => b.slug === activeBudget)?.label || activeBudget}
                      onRemove={() => setActiveBudget("all")}
                    />
                  )}
                </div>
              )}

              {/* Banner voucher aktif dari URL promo */}
              {voucherFromUrl && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  background: "linear-gradient(135deg, #FDF2F4 0%, #F9EBF0 100%)",
                  border: "1.5px solid rgba(139,38,74,0.2)",
                  borderRadius: "14px",
                  padding: "14px 20px",
                  marginBottom: "20px",
                }}>
                  <span style={{ fontSize: "22px" }}>🎁</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "12.5px", fontWeight: "700", color: "#8B264A", marginBottom: "2px" }}>
                      Kode Voucher Aktif
                    </div>
                    <div style={{ fontSize: "12px", color: "#6B5660" }}>
                      Klik produk mana pun — kode{" "}
                      <span style={{ fontFamily: "monospace", fontWeight: "800", color: "#8B264A", letterSpacing: "0.08em" }}>
                        {voucherFromUrl}
                      </span>{" "}
                      akan otomatis terisi di halaman pemesanan.
                    </div>
                  </div>
                </div>
              )}

              {!apiLoaded || loading ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "80px 24px",
                    background: "var(--white)",
                    borderRadius: "var(--radius-xl)",
                    border: "1px solid var(--border-light)",
                  }}
                >
                  <div style={{ marginBottom: "16px", color: "var(--primary)", display: "flex", justifyContent: "center" }}>
                    <Flower2 size={48} strokeWidth={1.5} />
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      color: "var(--text-primary)",
                      marginBottom: "8px",
                    }}
                  >
                    Memuat katalog...
                  </h3>
                  <p style={{ color: "var(--text-muted)" }}>
                    Sedang mengambil data produk terbaru.
                  </p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "80px 24px",
                    background: "var(--white)",
                    borderRadius: "var(--radius-xl)",
                    border: "1px solid var(--border-light)",
                  }}
                >
                  <div style={{ marginBottom: "16px", color: "var(--text-muted)", display: "flex", justifyContent: "center" }}>
                    <Search size={52} strokeWidth={1.5} />
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      color: "var(--text-primary)",
                      marginBottom: "8px",
                    }}
                  >
                    {hasActiveFilters ? "Produk tidak ditemukan" : "Belum ada produk tersedia"}
                  </h3>
                  <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>
                    {hasActiveFilters
                      ? "Coba ubah kata kunci pencarian atau hapus beberapa filter."
                      : "Koleksi bunga Floriva sedang disiapkan. Silakan hubungi kami via WhatsApp untuk informasi produk."}
                  </p>
                  {hasActiveFilters && (
                    <button onClick={clearFilters} className="btn btn-primary">
                      Hapus Filter
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid-products">
                  {filteredProducts.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} voucherCode={voucherFromUrl || undefined} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <style>{`
        @media (max-width: 768px) {
          .filter-sidebar { display: none !important; }
        }
      `}</style>
    </>
  );
}

// Helper Components
function FilterSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: "16px",
        border: "1px solid rgba(139,38,74,0.08)",
        boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "14px 16px",
          borderBottom: "1px solid rgba(139,38,74,0.06)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "#FAF7F2",
        }}
      >
        <span style={{ color: "var(--primary)", display: "flex" }}>{icon}</span>
        <span style={{ fontSize: "13px", fontWeight: "700", color: "#2a2320", letterSpacing: "0.02em" }}>
          {title}
        </span>
      </div>
      <div style={{ padding: "8px" }}>{children}</div>
    </div>
  );
}

function FilterOption({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 10px",
        borderRadius: "var(--radius-sm)",
        border: "none",
        background: active ? "var(--primary-subtle)" : "transparent",
        color: active ? "var(--primary)" : "var(--text-secondary)",
        fontSize: "13px",
        fontWeight: active ? "600" : "400",
        cursor: "pointer",
        textAlign: "left",
        transition: "var(--transition)",
      }}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span
          style={{
            fontSize: "11px",
            color: active ? "var(--primary)" : "var(--text-muted)",
            background: active ? "rgba(139,38,74,0.1)" : "var(--neutral-dark)",
            padding: "1px 6px",
            borderRadius: "var(--radius-full)",
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "4px 12px",
        borderRadius: "var(--radius-full)",
        background: "var(--primary-subtle)",
        border: "1px solid rgba(139,38,74,0.2)",
        color: "var(--primary)",
        fontSize: "12px",
        fontWeight: "600",
      }}
    >
      {label}
      <button
        onClick={onRemove}
        style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", display: "flex", alignItems: "center", padding: 0 }}
        aria-label={`Hapus filter ${label}`}
      >
        <X size={12} strokeWidth={2.5} />
      </button>
    </span>
  );
}

// Wrapper dengan Suspense untuk useSearchParams()
export default function KatalogPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Memuat katalog...</div>}>
      <KatalogContent />
    </Suspense>
  );
}

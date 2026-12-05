"use client";

import AdminShell from "@/components/admin/AdminShell";
import AdminModal, { AdminConfirmModal } from "@/components/admin/AdminModal";
import { formatPrice } from "@/lib/data";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import { adminProdukApi, adminKategoriApi, kategoriApi, uploadApi, adminAcaraApi, acaraApi, adminPengaturanApi, Produk, Kategori, Acara } from "@/lib/api";
import {
  Plus,
  Download,
  Search,
  Flower2,
  ExternalLink,
  Edit,
  Star,
  Sparkles,
  AlertTriangle,
  GraduationCap,
  Package,
  Building2,
  Heart,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  ImageIcon,
  Check,
  Loader2,
  DollarSign,
  Layers,
  FileText,
  Clock,
  Info,
} from "lucide-react";

// Helper: resolve full URL for uploaded images
function getProductImageUrl(gambar?: string | null): string | null {
  if (!gambar) return null;
  if (
    gambar.startsWith("http://") ||
    gambar.startsWith("https://") ||
    gambar.startsWith("blob:") ||
    gambar.startsWith("data:")
  ) {
    return gambar;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
  const backendHost = apiBase.replace(/\/api\/?$/, "");
  return `${backendHost}${gambar.startsWith("/") ? "" : "/"}${gambar}`;
}

function getCategoryIcon(slug?: string) {
  switch (slug) {
    case "hand-bouquet":
    case "rangkaian-buket":
      return <Flower2 size={13} />;
    case "buket-wisuda":
      return <GraduationCap size={13} />;
    case "flower-box":
      return <Package size={13} />;
    case "standing-flower":
    case "dekorasi-event":
      return <Building2 size={13} />;
    case "bloom-box":
      return <Heart size={13} />;
    case "bunga-segar":
      return <Sparkles size={13} />;
    default:
      return <Flower2 size={13} />;
  }
}

function toSlug(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const emptyForm = {
  nama: "",
  slug: "",
  deskripsi: "",
  harga: 0,
  hargaCoret: 0,
  stok: 0,
  kategoriId: "",
  gambar: "",
  aktif: true,
  acaraIds: [] as string[],
  waktuPersiapan: "1-2 hari",
  ketentuanKhusus: "",
};

type FormState = typeof emptyForm;

type ProductCustomInfo = {
  preparationTime?: string;
  customTerms?: string[];
};

type DisplayProduct = Produk;

export default function AdminProdukPage() {
  const { token } = useAuth();

  // ── Data State ──
  const [apiProducts, setApiProducts] = useState<Produk[]>([]);
  const [apiCategories, setApiCategories] = useState<Kategori[]>([]);
  const [apiAcara, setApiAcara] = useState<Acara[]>([]);
  const [productInfoMap, setProductInfoMap] = useState<Record<string, ProductCustomInfo>>({});
  const [loading, setLoading] = useState(false);

  // ── Filter State ──
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [filterKategori, setFilterKategori] = useState("semua");
  const [sortBy, setSortBy] = useState("terbaru");

  // ── Modal State ──
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Produk | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<DisplayProduct | null>(null);
  const [saving, setSaving] = useState(false);

  // ── Upload State ──
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  // ── Toast State ──
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Helper get active token
  const getActiveToken = useCallback(() => {
    if (token) return token;
    if (typeof window !== "undefined") {
      return localStorage.getItem("floriva_token");
    }
    return null;
  }, [token]);

  // ── Fetch Data ──
  const fetchData = useCallback(async () => {
    const activeToken = getActiveToken();
    setLoading(true);
    try {
      // 1. Fetch Produk
      if (activeToken) {
        try {
          const produkData = await adminProdukApi.getAll(activeToken);
          if (Array.isArray(produkData)) {
            setApiProducts(produkData);
          }
        } catch (e) {
          console.warn("Gagal fetch admin produk:", e);
        }
      }

      // 2. Fetch Kategori (admin first, public fallback)
      try {
        let katData: Kategori[] = [];
        if (activeToken) {
          try {
            katData = await adminKategoriApi.getAll(activeToken);
          } catch {
            // fallback public
          }
        }
        if (!Array.isArray(katData) || katData.length === 0) {
          katData = await kategoriApi.getAll();
        }
        if (Array.isArray(katData) && katData.length > 0) {
          setApiCategories(katData);
        }
      } catch (e) {
        console.warn("Gagal fetch kategori:", e);
      }

      // 3. Fetch Acara (admin first, public fallback)
      try {
        let acaraData: Acara[] = [];
        if (activeToken) {
          try {
            acaraData = await adminAcaraApi.getAll(activeToken);
          } catch {
            // fallback public
          }
        }
        if (!Array.isArray(acaraData) || acaraData.length === 0) {
          acaraData = await acaraApi.getAll();
        }
        if (Array.isArray(acaraData)) {
          setApiAcara(acaraData);
        }
      } catch (e) {
        console.warn("Gagal fetch acara:", e);
      }
      // 4. Fetch Pengaturan per-produk (waktu persiapan & ketentuan khusus)
      if (activeToken) {
        try {
          const settings = await adminPengaturanApi.getAll(activeToken);
          if (Array.isArray(settings)) {
            const infoMap: Record<string, ProductCustomInfo> = {};
            settings.forEach((s) => {
              if (s.kunci?.startsWith("produk_info_") && s.nilai) {
                try {
                  const parsed = JSON.parse(s.nilai);
                  const prodId = s.kunci.replace("produk_info_", "");
                  infoMap[prodId] = {
                    preparationTime: parsed?.preparationTime || "1-2 hari",
                    customTerms: Array.isArray(parsed?.customTerms) ? parsed.customTerms : [],
                  };
                } catch {}
              }
            });
            setProductInfoMap(infoMap);
          }
        } catch {
          // Abaikan jika pengaturan belum tersedia
        }
      }
    } finally {
      setLoading(false);
    }
  }, [getActiveToken]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Open Create Modal ──
  const openCreate = () => {
    setEditItem(null);
    setForm({
      ...emptyForm,
      kategoriId: apiCategories.length > 0 ? apiCategories[0].id : "",
      acaraIds: [],
    });
    setUploadFile(null);
    setUploadPreview("");
    setModalOpen(true);
  };

  // ── Open Edit Modal ──
  const openEdit = (p: DisplayProduct) => {
    const realItem = apiProducts.find((ap) => ap.id === p.id) || p;
    setEditItem(realItem);
    // Ambil acaraIds dari produkAcara jika ada
    const existingAcaraIds = (realItem as any).produkAcara
      ? (realItem as any).produkAcara.map((pa: any) => pa.acara?.id || pa.acaraId)
      : [];
    const savedInfo = productInfoMap[realItem.id];
    setForm({
      nama: realItem.nama,
      slug: realItem.slug,
      deskripsi: realItem.deskripsi || "",
      harga: realItem.harga,
      hargaCoret: realItem.hargaCoret || 0,
      stok: realItem.stok,
      kategoriId: realItem.kategoriId || apiCategories[0]?.id || "",
      gambar: realItem.gambar || "",
      aktif: realItem.aktif,
      acaraIds: existingAcaraIds,
      waktuPersiapan: savedInfo?.preparationTime || "1-2 hari",
      ketentuanKhusus: savedInfo?.customTerms?.join("\n") || "",
    });
    setUploadFile(null);
    setUploadPreview(realItem.gambar || "");
    setModalOpen(true);
  };

  // ── Handle File Select ──
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 5 MB", "error");
      return;
    }

    setUploadFile(file);
    const objectUrl = URL.createObjectURL(file);
    setUploadPreview(objectUrl);
  };

  // ── Handle Submit (Create / Update) ──
  const handleSubmit = async () => {
    const activeToken = getActiveToken();
    if (!activeToken) {
      showToast("Sesi login tidak ditemukan. Silakan login kembali.", "error");
      return;
    }

    if (!form.nama.trim()) {
      showToast("Nama produk wajib diisi", "error");
      return;
    }

    if (!form.harga || Number(form.harga) <= 0) {
      showToast("Harga produk harus lebih dari Rp 0", "error");
      return;
    }

    if (!form.kategoriId) {
      showToast("Silakan pilih kategori produk", "error");
      return;
    }

    setSaving(true);
    try {
      // 1. Upload foto jika ada file baru yang dipilih
      let finalGambar = form.gambar;
      if (uploadFile) {
        setUploading(true);
        try {
          const uploadRes = await uploadApi.uploadProduk(activeToken, uploadFile);
          finalGambar = uploadRes.url;
        } catch (uploadErr) {
          const msg = uploadErr instanceof Error ? uploadErr.message : "Gagal mengunggah foto produk";
          showToast(msg, "error");
          setSaving(false);
          setUploading(false);
          return;
        } finally {
          setUploading(false);
        }
      }

      // 2. Generate slug yang valid
      let slug = form.slug.trim() || toSlug(form.nama);
      if (!slug) slug = `produk-${Date.now()}`;

      const payload: Partial<Produk> = {
        nama: form.nama.trim(),
        slug,
        deskripsi: form.deskripsi.trim() || undefined,
        harga: Math.round(Number(form.harga)),
        hargaCoret:
          form.hargaCoret && Number(form.hargaCoret) > 0
            ? Math.round(Number(form.hargaCoret))
            : editItem
            ? 0
            : undefined,
        stok: Math.max(0, Math.round(Number(form.stok) || 0)),
        kategoriId: form.kategoriId,
        gambar: finalGambar || undefined,
        aktif: form.aktif,
        acaraIds: form.acaraIds,
      } as any;

      let savedProductId = editItem?.id || "";
      if (editItem) {
        const updated = await adminProdukApi.update(activeToken, editItem.id, payload);
        if (updated?.id) savedProductId = updated.id;
        showToast(`Produk "${payload.nama}" berhasil diperbarui ✓`);
      } else {
        const created = await adminProdukApi.create(activeToken, payload);
        if (created?.id) savedProductId = created.id;
        showToast(`Produk "${payload.nama}" berhasil ditambahkan! 🌸`);
      }

      if (savedProductId) {
        const prep = form.waktuPersiapan.trim() || "1-2 hari";
        const terms = form.ketentuanKhusus
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        try {
          await adminPengaturanApi.upsert(activeToken, {
            kunci: `produk_info_${savedProductId}`,
            nilai: JSON.stringify({
              preparationTime: prep,
              customTerms: terms,
            }),
            deskripsi: `Informasi & ketentuan khusus produk ${payload.nama}`,
          });
        } catch {
          // Tidak memblokir penyimpanan utama produk jika pengaturan gagal
        }
      }

      setModalOpen(false);
      setUploadFile(null);
      setUploadPreview("");
      await fetchData();
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Gagal menyimpan produk";
      showToast(errMsg, "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Handle Delete ──
  const handleDelete = async () => {
    if (!confirmDelete) return;
    const activeToken = getActiveToken();
    if (!activeToken) {
      showToast("Sesi login tidak ditemukan. Silakan login kembali.", "error");
      return;
    }

    setSaving(true);
    try {
      await adminProdukApi.delete(activeToken, confirmDelete.id);
      setApiProducts((prev) => prev.filter((p) => p.id !== confirmDelete.id));
      showToast(`Produk "${confirmDelete.nama}" berhasil dihapus`);
      setConfirmDelete(null);
      await fetchData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus produk", "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Process display products ──
  const rawProducts: DisplayProduct[] = apiProducts;

  // Dynamic category pills
  const categoryPills = useMemo(() => {
    return apiCategories.map((c) => ({ id: c.id, name: c.nama, slug: c.slug }));
  }, [apiCategories]);

  // ── Filter & Sort ──
  const displayProducts = useMemo(() => {
    let list = rawProducts.filter((p) => {
      const matchSearch =
        !search ||
        p.nama.toLowerCase().includes(search.toLowerCase()) ||
        (p.slug && p.slug.toLowerCase().includes(search.toLowerCase()));
      const matchStatus =
        filterStatus === "semua" ||
        (filterStatus === "aktif" && p.aktif) ||
        (filterStatus === "nonaktif" && !p.aktif);
      const currentCatName = p.kategori?.nama || "";
      const matchKategori = filterKategori === "semua" || currentCatName === filterKategori;
      return matchSearch && matchStatus && matchKategori;
    });

    if (sortBy === "termurah") list = [...list].sort((a, b) => a.harga - b.harga);
    else if (sortBy === "termahal") list = [...list].sort((a, b) => b.harga - a.harga);
    else if (sortBy === "nama") list = [...list].sort((a, b) => a.nama.localeCompare(b.nama));

    return list;
  }, [rawProducts, search, filterStatus, filterKategori, sortBy]);

  return (
    <AdminShell
      title="Manajemen Produk Bunga"
      subtitle={`${displayProducts.length} produk ditampilkan · ${rawProducts.filter((p) => p.aktif).length} aktif siap jual`}
      actions={
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="btn btn-ghost btn-sm"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              border: "1px solid rgba(0,0,0,0.1)",
              borderRadius: "10px",
              padding: "8px 14px",
            }}
          >
            <Download size={14} /> Export Katalog
          </button>
          <button
            onClick={openCreate}
            className="btn btn-primary btn-sm"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              borderRadius: "10px",
              padding: "8px 18px",
              fontWeight: "700",
              boxShadow: "0 4px 14px rgba(139,38,74,0.3)",
              cursor: "pointer",
            }}
          >
            <Plus size={16} /> Tambah Produk Baru
          </button>
        </div>
      }
    >
      {/* ── Toast Notification ── */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 9999,
            background: toast.type === "success" ? "#059669" : "#DC2626",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px",
            fontWeight: "600",
            fontSize: "13px",
            boxShadow: "0 10px 28px rgba(0,0,0,0.22)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            maxWidth: "380px",
            animation: "slideIn 0.2s ease-out",
          }}
        >
          <span>{toast.type === "success" ? "✓" : "✗"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ── Category Filter Pills ── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center" }}>
        <button
          onClick={() => setFilterKategori("semua")}
          className="btn btn-sm"
          style={{
            background: filterKategori === "semua" ? "var(--primary)" : "white",
            color: filterKategori === "semua" ? "white" : "#4B5563",
            border: filterKategori === "semua" ? "none" : "1.5px solid rgba(0,0,0,0.08)",
            borderRadius: "100px",
            padding: "7px 16px",
            fontWeight: "700",
            fontSize: "12px",
            boxShadow: filterKategori === "semua" ? "0 2px 8px rgba(139,38,74,0.3)" : "none",
            cursor: "pointer",
          }}
        >
          Semua ({rawProducts.length})
        </button>
        {categoryPills.map((cat) => {
          const isSelected = filterKategori === cat.name;
          const count = rawProducts.filter(
            (p) => p.kategori?.nama === cat.name
          ).length;
          return (
            <button
              key={cat.id}
              onClick={() => setFilterKategori(isSelected ? "semua" : cat.name)}
              className="btn btn-sm btn-ghost"
              style={{
                borderRadius: "100px",
                padding: "7px 14px",
                border: isSelected ? "1.5px solid var(--primary)" : "1.5px solid rgba(0,0,0,0.08)",
                background: isSelected ? "rgba(139,38,74,0.08)" : "white",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                color: isSelected ? "var(--primary)" : "#4B5563",
                fontSize: "12px",
                fontWeight: isSelected ? "700" : "600",
                cursor: "pointer",
              }}
            >
              <span style={{ color: isSelected ? "var(--primary)" : "#8B264A" }}>
                {getCategoryIcon(cat.slug)}
              </span>
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* ── Search + Filter Controls ── */}
      <div
        style={{
          background: "white",
          borderRadius: "18px",
          border: "1px solid rgba(139,38,74,0.08)",
          padding: "16px 20px",
          marginBottom: "20px",
          display: "flex",
          gap: "12px",
          alignItems: "center",
          flexWrap: "wrap",
          boxShadow: "0 6px 20px rgba(61,53,48,0.03)",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
          <input
            type="text"
            placeholder="Cari produk berdasarkan nama atau slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-floriva"
            style={{ paddingLeft: "40px", fontSize: "13px", borderRadius: "10px" }}
          />
          <Search
            size={16}
            color="#9CA3AF"
            style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }}
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input-floriva select-floriva"
          style={{ width: "auto", fontSize: "13px", borderRadius: "10px" }}
        >
          <option value="terbaru">Urutkan: Koleksi Terbaru</option>
          <option value="termurah">Harga: Termurah</option>
          <option value="termahal">Harga: Termahal</option>
          <option value="nama">Nama: A–Z</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-floriva select-floriva"
          style={{ width: "auto", fontSize: "13px", borderRadius: "10px" }}
        >
          <option value="semua">Status: Semua</option>
          <option value="aktif">Aktif Siap Jual</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)", fontSize: "14px" }}>
          <Loader2 size={24} className="animate-spin" style={{ display: "inline-block", marginBottom: "8px" }} />
          <div>Memuat data produk...</div>
        </div>
      )}

      {/* ── Products Table Card ── */}
      {!loading && (
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            border: "1px solid rgba(139,38,74,0.08)",
            overflow: "hidden",
            boxShadow: "0 6px 20px rgba(61,53,48,0.04)",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--neutral)" }}>
                  <th style={{ width: "36px", padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                    <input type="checkbox" style={{ cursor: "pointer", borderRadius: "4px" }} />
                  </th>
                  {["Produk Bunga", "Slug URL", "Kategori", "Harga", "Stok", "Status", "Aksi"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "12px 16px",
                        fontSize: "11px",
                        fontWeight: "700",
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        textAlign: "left",
                        borderBottom: "1px solid rgba(0,0,0,0.06)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: "48px", color: "var(--text-muted)", fontSize: "14px" }}>
                      {search || filterStatus !== "semua" ? "Tidak ada produk yang sesuai filter." : "Belum ada produk bunga tersimpan."}
                    </td>
                  </tr>
                ) : (
                  displayProducts.map((product, i) => {
                    const isLowStock = product.stok < 10;
                    const rawPhoto = product.gambar || null;
                    const resolvedPhoto = getProductImageUrl(rawPhoto);

                    return (
                      <tr
                        key={product.id}
                        style={{
                          borderBottom: i < displayProducts.length - 1 ? "1px solid rgba(0,0,0,0.05)" : "none",
                          transition: "background 0.15s",
                        }}
                      >
                        <td style={{ padding: "14px 16px" }}>
                          <input type="checkbox" style={{ cursor: "pointer" }} />
                        </td>
                        {/* Nama + Foto */}
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                            <div
                              style={{
                                width: "52px",
                                height: "52px",
                                borderRadius: "12px",
                                overflow: "hidden",
                                position: "relative",
                                background: "var(--neutral)",
                                flexShrink: 0,
                                border: "1px solid rgba(0,0,0,0.08)",
                              }}
                            >
                              {resolvedPhoto ? (
                                <Image
                                  src={resolvedPhoto}
                                  alt={product.nama}
                                  fill
                                  sizes="52px"
                                  style={{ objectFit: "cover" }}
                                  unoptimized
                                />
                              ) : (
                                <div
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "var(--primary)",
                                    opacity: 0.7,
                                  }}
                                >
                                  <Flower2 size={24} />
                                </div>
                              )}
                            </div>
                            <div>
                              <div style={{ fontSize: "14px", fontWeight: "700", color: "#3D3530", maxWidth: "220px" }}>
                                {product.nama}
                              </div>
                              <div
                                style={{
                                  fontSize: "11px",
                                  color: "var(--text-muted)",
                                  maxWidth: "220px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {product.deskripsi || "—"}
                              </div>
                              <div style={{ display: "flex", gap: "5px", marginTop: "4px" }}>
                                {product.featured && (
                                  <span
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "3px",
                                      fontSize: "9.5px",
                                      padding: "2px 7px",
                                      borderRadius: "100px",
                                      background: "rgba(139,38,74,0.1)",
                                      color: "var(--primary)",
                                      fontWeight: "700",
                                    }}
                                  >
                                    <Star size={9} fill="currentColor" /> Pilihan
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        {/* Slug */}
                        <td style={{ padding: "14px 16px" }}>
                          <span
                            style={{
                              fontSize: "11.5px",
                              fontFamily: "monospace",
                              background: "var(--neutral)",
                              padding: "4px 8px",
                              borderRadius: "6px",
                              color: "var(--text-secondary)",
                              fontWeight: "600",
                            }}
                          >
                            {product.slug || "—"}
                          </span>
                        </td>
                        {/* Kategori */}
                        <td style={{ padding: "14px 16px" }}>
                          <span
                            style={{
                              fontSize: "12px",
                              padding: "4px 10px",
                              borderRadius: "100px",
                              background: "rgba(91,117,93,0.08)",
                              color: "var(--secondary-dark)",
                              fontWeight: "700",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {product.kategori?.nama || "—"}
                          </span>
                        </td>
                        {/* Harga */}
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ fontSize: "13.5px", fontWeight: "800", color: "var(--primary)", whiteSpace: "nowrap" }}>
                            {formatPrice(product.harga)}
                          </div>
                          {product.hargaCoret && product.hargaCoret > product.harga && (
                            <div style={{ fontSize: "11px", color: "var(--text-muted)", textDecoration: "line-through" }}>
                              {formatPrice(product.hargaCoret)}
                            </div>
                          )}
                        </td>
                        {/* Stok */}
                        <td style={{ padding: "14px 16px" }}>
                          <div
                            style={{
                              fontSize: "13px",
                              fontWeight: "700",
                              color: isLowStock ? "#D97706" : "#3D3530",
                              display: "flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            {product.stok}
                            {isLowStock && <AlertTriangle size={13} color="#D97706" />}
                          </div>
                        </td>
                        {/* Status */}
                        <td style={{ padding: "14px 16px" }}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              padding: "3px 10px",
                              borderRadius: "100px",
                              fontSize: "11px",
                              fontWeight: "700",
                              background: product.aktif ? "#ECFDF5" : "#F9FAFB",
                              color: product.aktif ? "#059669" : "var(--text-muted)",
                              border: `1px solid ${product.aktif ? "#A7F3D0" : "var(--border-light)"}`,
                            }}
                          >
                            <span
                              style={{
                                width: "6px",
                                height: "6px",
                                borderRadius: "50%",
                                background: product.aktif ? "#059669" : "var(--text-muted)",
                              }}
                            />
                            {product.aktif ? "Siap Jual" : "Nonaktif"}
                          </span>
                        </td>
                        {/* Aksi */}
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              onClick={() => openEdit(product)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: "8px",
                                border: "1px solid rgba(0,0,0,0.1)",
                                fontSize: "12px",
                                fontWeight: "600",
                                color: "#3D3530",
                                background: "var(--neutral)",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                              }}
                            >
                              <Edit size={12} /> Edit
                            </button>
                            <button
                              onClick={() => setConfirmDelete(product)}
                              style={{
                                padding: "6px 8px",
                                borderRadius: "8px",
                                border: "1px solid rgba(220,38,38,0.2)",
                                fontSize: "12px",
                                color: "#DC2626",
                                background: "rgba(220,38,38,0.05)",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                              }}
                              title="Hapus produk"
                            >
                              <Trash2 size={12} />
                            </button>
                            <Link
                              href={`/produk/${product.slug}`}
                              target="_blank"
                              title="Lihat Halaman Publik"
                              style={{
                                padding: "6px 8px",
                                borderRadius: "8px",
                                border: "1px solid rgba(0,0,0,0.1)",
                                fontSize: "12px",
                                color: "var(--text-secondary)",
                                background: "white",
                                textDecoration: "none",
                                display: "flex",
                                alignItems: "center",
                              }}
                            >
                              <ExternalLink size={13} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          MODAL BOX: CREATE / EDIT PRODUK (PORTAL RAPI & MODERN)
      ══════════════════════════════════════════════════════ */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Produk Bunga" : "Tambah Produk Bunga Baru"}
        subtitle={editItem ? `Memperbarui produk: ${editItem.nama}` : "Isi detail katalog bunga dengan rapi dan lengkap"}
        icon={Flower2}
        maxWidth="740px"
        isSaving={saving || uploading}
        footer={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <div style={{ fontSize: "12px", color: "#6B7280" }}>
              <span style={{ color: "#DC2626", fontWeight: "700" }}>*</span> Bidang wajib diisi
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving || uploading}
                style={{
                  padding: "10px 20px",
                  borderRadius: "10px",
                  border: "1px solid rgba(0,0,0,0.12)",
                  background: "white",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: saving || uploading ? "not-allowed" : "pointer",
                  color: "#374151",
                }}
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving || uploading}
                style={{
                  padding: "10px 26px",
                  borderRadius: "10px",
                  border: "none",
                  background: saving || uploading ? "#9CA3AF" : "var(--primary)",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: saving || uploading ? "not-allowed" : "pointer",
                  boxShadow: saving || uploading ? "none" : "0 4px 14px rgba(139,38,74,0.3)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {uploading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Mengunggah Foto...</span>
                  </>
                ) : saving ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Menyimpan Produk...</span>
                  </>
                ) : editItem ? (
                  <>
                    <Check size={16} />
                    <span>Simpan Perubahan</span>
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    <span>Tambah Produk Bunga</span>
                  </>
                )}
              </button>
            </div>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* ── SEKSI 1: INFORMASI UTAMA ── */}
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "12px",
              }}
            >
              <Layers size={13} />
              <span>1. Informasi Produk</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {/* Nama Produk (Full width) */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                  Nama Rangkaian Bunga <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="cth. Hand Bouquet Pastel Dream Elegance"
                  value={form.nama}
                  onChange={(e) => {
                    const nama = e.target.value;
                    setForm((f) => ({
                      ...f,
                      nama,
                      slug: editItem ? f.slug : toSlug(nama),
                    }));
                  }}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    fontSize: "13.5px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Kategori Bunga */}
              <div>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                  Kategori Bunga <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <select
                  value={form.kategoriId}
                  onChange={(e) => setForm((f) => ({ ...f, kategoriId: e.target.value }))}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    fontSize: "13px",
                    outline: "none",
                    background: "white",
                    boxSizing: "border-box",
                    cursor: "pointer",
                  }}
                >
                  <option value="">-- Pilih Kategori --</option>
                  {apiCategories.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* Slug URL */}
              <div>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                  Slug URL
                </label>
                <input
                  type="text"
                  placeholder="auto-generate dari nama"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: toSlug(e.target.value) }))}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    fontSize: "12.5px",
                    fontFamily: "monospace",
                    outline: "none",
                    background: "#FBFBFC",
                    boxSizing: "border-box",
                  }}
                />
                <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                  URL: /produk/{form.slug || "slug-produk"}
                </div>
              </div>
            </div>
          </div>

          {/* ── SEKSI 2: HARGA & INVENTARIS ── */}
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "12px",
              }}
            >
              <DollarSign size={13} />
              <span>2. Harga & Inventaris</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px" }}>
              {/* Harga Jual */}
              <div>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                  Harga Jual (Rp) <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="number"
                  placeholder="150000"
                  value={form.harga || ""}
                  onChange={(e) => setForm((f) => ({ ...f, harga: Number(e.target.value) }))}
                  min={0}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    fontSize: "13.5px",
                    fontWeight: "600",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Harga Coret */}
              <div>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                  Harga Coret (Diskon)
                </label>
                <input
                  type="number"
                  placeholder="200000 (opsional)"
                  value={form.hargaCoret || ""}
                  onChange={(e) => setForm((f) => ({ ...f, hargaCoret: Number(e.target.value) }))}
                  min={0}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    fontSize: "13.5px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
                {form.hargaCoret > 0 && form.harga > 0 && form.hargaCoret <= form.harga ? (
                  <div style={{ fontSize: "11px", color: "#D97706", marginTop: "4px", fontWeight: "600" }}>
                    Harus lebih tinggi dari Harga Jual agar tampil dicoret.
                  </div>
                ) : (
                  <div style={{ fontSize: "10.5px", color: "#9CA3AF", marginTop: "4px" }}>
                    Harga pembanding sebelum diskon (opsional).
                  </div>
                )}
              </div>

              {/* Stok */}
              <div>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                  Jumlah Stok
                </label>
                <input
                  type="number"
                  placeholder="50"
                  value={form.stok}
                  onChange={(e) => setForm((f) => ({ ...f, stok: Number(e.target.value) }))}
                  min={0}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    fontSize: "13.5px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
                {form.hargaCoret > 0 && form.harga > 0 && form.hargaCoret <= form.harga ? (
                  <div style={{ fontSize: "11px", color: "#D97706", marginTop: "4px", fontWeight: "600" }}>
                    Harus lebih tinggi dari Harga Jual agar tampil dicoret.
                  </div>
                ) : (
                  <div style={{ fontSize: "10.5px", color: "#9CA3AF", marginTop: "4px" }}>
                    Harga pembanding sebelum diskon (opsional).
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── SEKSI 3: FOTO PRODUK BUNGA ── */}
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "12px",
              }}
            >
              <ImageIcon size={13} />
              <span>3. Foto Rangkaian Bunga</span>
            </div>

            <div
              style={{
                border: "1.5px dashed rgba(139,38,74,0.3)",
                borderRadius: "16px",
                padding: "18px 22px",
                background: "rgba(139,38,74,0.02)",
                display: "flex",
                alignItems: "center",
                gap: "20px",
              }}
            >
              {/* Thumbnail Box */}
              <div
                style={{
                  width: "96px",
                  height: "96px",
                  borderRadius: "14px",
                  overflow: "hidden",
                  background: "#F8F5F0",
                  border: "1px solid rgba(0,0,0,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  position: "relative",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                }}
              >
                {uploadPreview ? (
                  <Image
                    src={getProductImageUrl(uploadPreview) || uploadPreview}
                    alt="Preview Foto"
                    fill
                    sizes="96px"
                    style={{ objectFit: "cover" }}
                    unoptimized
                  />
                ) : (
                  <div style={{ textAlign: "center", color: "var(--primary)", opacity: 0.5 }}>
                    <Flower2 size={32} style={{ margin: "0 auto 4px" }} />
                    <div style={{ fontSize: "10px", fontWeight: "600" }}>Belum ada foto</div>
                  </div>
                )}
              </div>

              {/* Action Controls */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#2A2320", marginBottom: "4px" }}>
                  {uploadFile ? uploadFile.name : uploadPreview ? "Foto telah terpasang" : "Unggah Foto Bunga"}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "12px", lineHeight: "1.4" }}>
                  Pilih foto langsung dari komputer Anda. Format yang didukung: <strong>JPG, PNG, WEBP</strong> (Maks. 5 MB).
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "9px 18px",
                      borderRadius: "10px",
                      background: "var(--primary)",
                      color: "white",
                      fontSize: "12.5px",
                      fontWeight: "700",
                      cursor: "pointer",
                      boxShadow: "0 2px 8px rgba(139,38,74,0.25)",
                    }}
                  >
                    <Upload size={14} />
                    {uploadPreview ? "Ganti Foto" : "Pilih Foto Bunga"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileSelect}
                      style={{ display: "none" }}
                    />
                  </label>

                  {uploadFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setUploadFile(null);
                        setUploadPreview(form.gambar || "");
                      }}
                      style={{
                        padding: "8px 14px",
                        borderRadius: "10px",
                        border: "1px solid rgba(0,0,0,0.12)",
                        background: "white",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#6B7280",
                        cursor: "pointer",
                      }}
                    >
                      Batal Pilihan
                    </button>
                  )}

                  {uploadPreview && !uploadFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm((f) => ({ ...f, gambar: "" }));
                        setUploadPreview("");
                      }}
                      style={{
                        padding: "8px 14px",
                        borderRadius: "10px",
                        border: "1px solid rgba(220,38,38,0.2)",
                        background: "rgba(220,38,38,0.05)",
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#DC2626",
                        cursor: "pointer",
                      }}
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── SEKSI 4: DESKRIPSI & PENGATURAN STATUS ── */}
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "12px",
              }}
            >
              <FileText size={13} />
              <span>4. Deskripsi & Opsi Tampilan</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {/* Deskripsi */}
              <div>
                <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                  Deskripsi Produk
                </label>
                <textarea
                  placeholder="Jelaskan jenis bunga, keharuman, wrapping mewah, atau momen acara yang cocok untuk buket ini..."
                  value={form.deskripsi}
                  onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
                  style={{
                    width: "100%",
                    minHeight: "85px",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid rgba(0,0,0,0.12)",
                    fontSize: "13px",
                    fontFamily: "inherit",
                    outline: "none",
                    resize: "vertical",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Toggle Status Ketersediaan */}
              <div
                onClick={() => setForm((f) => ({ ...f, aktif: !f.aktif }))}
                style={{
                  padding: "14px 16px",
                  borderRadius: "14px",
                  border: `1.5px solid ${form.aktif ? "rgba(5,150,105,0.4)" : "rgba(0,0,0,0.1)"}`,
                  background: form.aktif ? "rgba(5,150,105,0.05)" : "#FAFAFA",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "all 0.15s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      background: form.aktif ? "rgba(5,150,105,0.12)" : "rgba(0,0,0,0.06)",
                      color: form.aktif ? "#059669" : "#9CA3AF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {form.aktif ? <Eye size={18} /> : <EyeOff size={18} />}
                  </div>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: form.aktif ? "#065F46" : "#4B5563" }}>
                      {form.aktif ? "Siap Dijual" : "Dinonaktifkan"}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                      {form.aktif ? "Tampil di katalog pembeli" : "Sembunyikan dari katalog"}
                    </div>
                  </div>
                </div>

                {/* Custom Switch Pill */}
                <div
                  style={{
                    width: "40px",
                    height: "22px",
                    borderRadius: "100px",
                    background: form.aktif ? "#059669" : "#D1D5DB",
                    position: "relative",
                    transition: "background 0.2s",
                  }}
                >
                  <div
                    style={{
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      background: "white",
                      position: "absolute",
                      top: "3px",
                      left: form.aktif ? "21px" : "3px",
                      transition: "left 0.2s",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }}
                  />
                </div>
              </div>

              {/* ── Acara & Momen ── */}
              {apiAcara.length > 0 && (
                <div style={{ marginTop: "4px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <Sparkles size={13} />
                    Acara &amp; Momen
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {apiAcara.map((ac) => {
                      const isSelected = form.acaraIds.includes(ac.id);
                      return (
                        <button
                          key={ac.id}
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              acaraIds: isSelected
                                ? f.acaraIds.filter((id) => id !== ac.id)
                                : [...f.acaraIds, ac.id],
                            }))
                          }
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            padding: "6px 12px",
                            borderRadius: "100px",
                            border: `1.5px solid ${isSelected ? "var(--primary)" : "rgba(0,0,0,0.12)"}`,
                            background: isSelected ? "rgba(139,38,74,0.08)" : "#FAFAFA",
                            color: isSelected ? "var(--primary)" : "#6B7280",
                            fontSize: "12px",
                            fontWeight: isSelected ? "700" : "500",
                            cursor: "pointer",
                            transition: "all 0.15s",
                          }}
                        >
                          {ac.icon && <span>{ac.icon}</span>}
                          {ac.nama}
                          {isSelected && <Check size={11} />}
                        </button>
                      );
                    })}
                  </div>
                  {form.acaraIds.length > 0 && (
                    <div style={{ fontSize: "11px", color: "var(--primary)", marginTop: "6px" }}>
                      {form.acaraIds.length} acara dipilih
                    </div>
                  )}
                </div>
              )}

              {/* ── Informasi & Ketentuan Produk ── */}
              <div
                style={{
                  marginTop: "6px",
                  padding: "16px",
                  borderRadius: "14px",
                  background: "#FDFBF9",
                  border: "1px solid rgba(139,38,74,0.12)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: "700", color: "var(--primary)" }}>
                    <Info size={13} />
                    <span>Informasi &amp; Ketentuan Detail Produk</span>
                  </div>
                  <Link
                    href="/admin/faq"
                    target="_blank"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "var(--primary)",
                      textDecoration: "none",
                    }}
                  >
                    <span>Edit Ketentuan Umum</span>
                    <ExternalLink size={11} />
                  </Link>
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                    <Clock size={12} color="#6B7280" />
                    Estimasi Waktu Persiapan
                  </label>
                  <input
                    type="text"
                    placeholder="contoh: 1-2 hari / Same-day (3-5 jam)"
                    value={form.waktuPersiapan}
                    onChange={(e) => setForm((f) => ({ ...f, waktuPersiapan: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid rgba(0,0,0,0.12)",
                      fontSize: "13px",
                      outline: "none",
                      boxSizing: "border-box",
                      background: "white",
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: "700", color: "#374151", marginBottom: "6px", display: "block" }}>
                    Ketentuan Khusus Produk (Opsional)
                  </label>
                  <textarea
                    placeholder={"Contoh (1 baris = 1 poin):\nPemesanan minimal H-1 sebelum acara\nPengiriman area Jabodetabek dengan kurir khusus"}
                    value={form.ketentuanKhusus}
                    onChange={(e) => setForm((f) => ({ ...f, ketentuanKhusus: e.target.value }))}
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "10px",
                      border: "1.5px solid rgba(0,0,0,0.12)",
                      fontSize: "13px",
                      fontFamily: "inherit",
                      outline: "none",
                      resize: "vertical",
                      boxSizing: "border-box",
                      background: "white",
                    }}
                  />
                  <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "4px" }}>
                    Ditampilkan di tab <strong>Informasi &amp; Ketentuan</strong> halaman detail produk (bersama ketentuan umum dari menu FAQ &amp; Kebijakan).
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AdminModal>

      {/* ══════════════════════════════════════════════════════
          MODAL KONFIRMASI HAPUS
      ══════════════════════════════════════════════════════ */}
      <AdminConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Hapus Produk Bunga?"
        message={
          confirmDelete ? (
            <>
              Produk <strong>&quot;{confirmDelete.nama}&quot;</strong> akan dinonaktifkan atau dihapus dari katalog aktif.
            </>
          ) : null
        }
        confirmLabel="Ya, Hapus"
        isConfirming={saving}
        danger={true}
      />
    </AdminShell>
  );
}

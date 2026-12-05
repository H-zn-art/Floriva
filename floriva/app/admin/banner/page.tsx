"use client";

import { useState, useEffect, useRef } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminModal, { AdminConfirmModal } from "@/components/admin/AdminModal";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  ImageIcon,
  Upload,
  Loader2,
  Check,
  CheckCircle2,
  X,
  Sparkles,
  Link as LinkIcon,
  Search,
  Layers,
  ArrowUpRight,
  LayoutGrid,
  FolderOpen,
  PartyPopper,
  Flower2,
  Gift,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminBannerApi, uploadApi, adminKategoriApi, kategoriApi, adminAcaraApi, acaraApi, adminProdukApi, produkApi, adminPromosiApi, Banner, Kategori, Acara, Produk, Promosi } from "@/lib/api";
import { resolveImageUrl } from "@/lib/data";
import Image from "next/image";

const GRADIENTS = [
  "linear-gradient(135deg, rgba(139,38,74,0.18) 0%, rgba(91,117,93,0.12) 100%)",
  "linear-gradient(135deg, rgba(91,117,93,0.18) 0%, rgba(139,38,74,0.10) 100%)",
  "linear-gradient(135deg, rgba(217,119,6,0.14) 0%, rgba(139,38,74,0.12) 100%)",
  "linear-gradient(135deg, rgba(139,38,74,0.12) 0%, rgba(37,99,235,0.10) 100%)",
];

// Tipe Link Tujuan
type LinkType =
  | "katalog_semua"
  | "katalog_kategori"
  | "katalog_acara"
  | "produk_spesifik"
  | "promo_voucher"
  | "url_custom";

const LINK_TYPE_OPTIONS: {
  value: LinkType;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  color: string;
  bg: string;
  desc: string;
}[] = [
  {
    value: "katalog_semua",
    label: "Katalog Semua Produk",
    icon: LayoutGrid,
    color: "#8B264A",
    bg: "rgba(139,38,74,0.10)",
    desc: "Arahkan ke semua produk bunga",
  },
  {
    value: "katalog_kategori",
    label: "Katalog per Kategori",
    icon: FolderOpen,
    color: "#D97706",
    bg: "rgba(217,119,6,0.10)",
    desc: "Filter katalog berdasarkan kategori tertentu",
  },
  {
    value: "katalog_acara",
    label: "Katalog per Acara/Momen",
    icon: PartyPopper,
    color: "#DB2777",
    bg: "rgba(219,39,119,0.10)",
    desc: "Filter katalog berdasarkan acara/momen",
  },
  {
    value: "produk_spesifik",
    label: "Produk Tertentu",
    icon: Flower2,
    color: "#5B755D",
    bg: "rgba(91,117,93,0.12)",
    desc: "Langsung ke halaman detail produk",
  },
  {
    value: "promo_voucher",
    label: "Halaman Promo & Voucher",
    icon: Gift,
    color: "#059669",
    bg: "rgba(5,150,105,0.10)",
    desc: "Arahkan ke halaman promo/diskon aktif",
  },
  {
    value: "url_custom",
    label: "URL Kustom",
    icon: LinkIcon,
    color: "#2563EB",
    bg: "rgba(37,99,235,0.10)",
    desc: "Masukkan URL halaman tertentu secara manual",
  },
];

function buildLinkTujuan(type: LinkType, extra: string): string {
  switch (type) {
    case "katalog_semua": return "/katalog";
    case "katalog_kategori": return extra ? `/katalog?kategori=${extra}` : "/katalog";
    case "katalog_acara": return extra ? `/katalog?acara=${extra}` : "/katalog";
    case "produk_spesifik": return extra ? `/produk/${extra}` : "/katalog";
    case "promo_voucher": return extra ? `/katalog?voucher=${extra}` : "/katalog?promo=true";
    case "url_custom": return extra || "/katalog";
    default: return "/katalog";
  }
}

function detectLinkType(url: string): { type: LinkType; extra: string } {
  if (!url || url === "/katalog") return { type: "katalog_semua", extra: "" };
  if (url.startsWith("/produk/")) return { type: "produk_spesifik", extra: url.replace("/produk/", "") };
  if (url.includes("voucher=") || url.includes("promo=")) {
    const match = url.match(/voucher=([^&]+)/);
    return { type: "promo_voucher", extra: match ? match[1] : "" };
  }
  if (url.includes("kategori=")) {
    const match = url.match(/kategori=([^&]+)/);
    return { type: "katalog_kategori", extra: match ? match[1] : "" };
  }
  if (url.includes("acara=")) {
    const match = url.match(/acara=([^&]+)/);
    return { type: "katalog_acara", extra: match ? match[1] : "" };
  }
  return { type: "url_custom", extra: url };
}

const emptyForm = {
  judul: "",
  subjudul: "",
  gambar: "",
  linkTujuan: "/katalog",
  urutan: 1,
  aktif: true,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: "10px",
  border: "1.5px solid rgba(0,0,0,0.12)",
  fontSize: "13.5px",
  fontFamily: "inherit",
  outline: "none",
  boxSizing: "border-box",
  background: "#FFFFFF",
};

const labelStyle: React.CSSProperties = {
  fontSize: "12.5px",
  fontWeight: "700",
  color: "#374151",
  marginBottom: "6px",
  display: "block",
};

export default function AdminBannerPage() {
  const { token } = useAuth();
  const [bannerList, setBannerList] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"semua" | "aktif" | "nonaktif">("semua");

  // Modal create/edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Banner | null>(null);
  const [form, setForm] = useState(emptyForm);

  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete modal
  const [confirmDelete, setConfirmDelete] = useState<Banner | null>(null);

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  // Smart Link Picker state
  const [linkType, setLinkType] = useState<LinkType>("katalog_semua");
  const [linkExtra, setLinkExtra] = useState<string>("");

  // Dynamic data for link picker
  const [linkKategoriList, setLinkKategoriList] = useState<Kategori[]>([]);
  const [linkAcaraList, setLinkAcaraList] = useState<Acara[]>([]);
  const [linkProdukList, setLinkProdukList] = useState<Produk[]>([]);
  const [linkPromoList, setLinkPromoList] = useState<Promosi[]>([]);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getActiveToken = () => {
    if (token) return token;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  };

  // Fetch banners from API (sumber data utama)
  const fetchData = async () => {
    const activeToken = getActiveToken();
    if (!activeToken) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await adminBannerApi.getAll(activeToken);
      if (Array.isArray(data)) {
        setBannerList(data);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal memuat data banner";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch dynamic data for link picker
  useEffect(() => {
    const activeToken = getActiveToken();

    // Kategori
    (activeToken ? adminKategoriApi.getAll(activeToken) : kategoriApi.getAll())
      .then((d: Kategori[]) => { if (Array.isArray(d)) setLinkKategoriList(d); })
      .catch(() => {});

    // Acara
    (activeToken ? adminAcaraApi.getAll(activeToken) : acaraApi.getAll())
      .then((d: Acara[]) => { if (Array.isArray(d)) setLinkAcaraList(d); })
      .catch(() => {});

    // Produk (admin if available)
    if (activeToken) {
      adminProdukApi.getAll(activeToken)
        .then((d: Produk[]) => { if (Array.isArray(d)) setLinkProdukList(d); })
        .catch(() => produkApi.getAll().then((d: Produk[]) => { if (Array.isArray(d)) setLinkProdukList(d); }).catch(() => {}));
    } else {
      produkApi.getAll()
        .then((d: Produk[]) => { if (Array.isArray(d)) setLinkProdukList(d); })
        .catch(() => {});
    }

    // Promosi
    if (activeToken) {
      adminPromosiApi.getAll(activeToken)
        .then((d: Promosi[]) => { if (Array.isArray(d)) setLinkPromoList(d.filter(p => p.aktif)); })
        .catch(() => {});
    }
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Open modal for Create
  const openCreateModal = () => {
    setEditItem(null);
    setForm({
      ...emptyForm,
      urutan: bannerList.length + 1,
    });
    setSelectedFile(null);
    setPreviewUrl(null);
    setLinkType("katalog_semua");
    setLinkExtra("");
    setModalOpen(true);
  };

  // Open modal for Edit
  const openEditModal = (banner: Banner) => {
    setEditItem(banner);
    const detected = detectLinkType(banner.linkTujuan || "/katalog");
    setLinkType(detected.type);
    setLinkExtra(detected.extra);
    setForm({
      judul: banner.judul || "",
      subjudul: banner.subjudul || "",
      gambar: banner.gambar || "",
      linkTujuan: banner.linkTujuan || "/katalog",
      urutan: banner.urutan ?? 1,
      aktif: banner.aktif ?? true,
    });
    setSelectedFile(null);
    setPreviewUrl(banner.gambar ? resolveImageUrl(banner.gambar) : null);
    setModalOpen(true);
  };

  // Handle local file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Pilih file gambar valid (JPG, PNG, atau WEBP)", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran gambar maksimal 5 MB", "error");
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setForm({ ...form, gambar: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Submit banner (Create or Edit)
  const handleSubmit = async () => {
    if (!form.judul.trim()) {
      showToast("Judul banner wajib diisi", "error");
      return;
    }

    const activeToken = getActiveToken();
    if (!activeToken) {
      showToast("Sesi login tidak ditemukan. Silakan login kembali.", "error");
      return;
    }

    setSaving(true);
    let finalGambarUrl = form.gambar;

    // Upload file if new file was selected
    if (selectedFile) {
      setUploading(true);
      try {
        const uploadRes = await uploadApi.uploadBanner(activeToken, selectedFile);
        finalGambarUrl = uploadRes.url;
      } catch {
        finalGambarUrl = previewUrl || "/images/rose-blush-bouquet.jpg";
      }
      setUploading(false);
    }

    const payload = {
      judul: form.judul.trim(),
      subjudul: form.subjudul.trim() || undefined,
      gambar: finalGambarUrl.trim() || undefined,
      linkTujuan: buildLinkTujuan(linkType, linkExtra.trim()) || undefined,
      urutan: Number(form.urutan) || 1,
      aktif: form.aktif,
    };

    try {
      if (editItem) {
        await adminBannerApi.update(activeToken, editItem.id, payload);
        showToast("Banner berhasil diperbarui di database!");
      } else {
        await adminBannerApi.create(activeToken, payload);
        showToast("Banner baru berhasil ditambahkan!");
      }
      setModalOpen(false);
      fetchData();
    } catch {
      showToast("Gagal menyimpan banner", "error");
    } finally {
      setSaving(false);
    }
  };

  // Toggle active/inactive
  const handleToggleStatus = async (banner: Banner) => {
    const updatedStatus = !banner.aktif;
    const activeToken = getActiveToken();
    if (!activeToken) return;

    try {
      await adminBannerApi.update(activeToken, banner.id, { aktif: updatedStatus });
      showToast(`Banner "${banner.judul}" ${updatedStatus ? "diaktifkan" : "dinonaktifkan"}`);
      fetchData();
    } catch (e) {
      console.warn("Gagal update status banner ke server:", e);
      showToast("Gagal mengubah status banner", "error");
    }
  };

  // Delete banner
  const handleDelete = async (banner: Banner) => {
    const activeToken = getActiveToken();
    if (!activeToken) return;

    setDeletingId(banner.id);
    try {
      await adminBannerApi.delete(activeToken, banner.id);
      showToast(`Banner "${banner.judul}" berhasil dihapus`);
      setConfirmDelete(null);
      fetchData();
    } catch (e) {
      console.warn("Gagal hapus banner di server:", e);
      showToast("Gagal menghapus banner di server", "error");
    } finally {
      setDeletingId(null);
    }
  };

  // Filtered banners dengan safe null-check
  const filteredBanners = bannerList.filter((b) => {
    const judul = (b.judul || "").toLowerCase();
    const subjudul = (b.subjudul || "").toLowerCase();
    const linkTujuan = (b.linkTujuan || "").toLowerCase();
    const query = search.toLowerCase();

    const matchSearch =
      judul.includes(query) ||
      subjudul.includes(query) ||
      linkTujuan.includes(query);

    if (!matchSearch) return false;
    if (filterStatus === "aktif") return !!b.aktif;
    if (filterStatus === "nonaktif") return !b.aktif;
    return true;
  });

  const totalAktif = bannerList.filter((b) => b.aktif).length;

  return (
    <AdminShell
      title="Manajemen Banner"
      subtitle="Kelola banner promosi dan highlight penawaran yang tampil di Landing Page"
      actions={
        <button
          type="button"
          onClick={openCreateModal}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "#8B264A",
            color: "white",
            borderRadius: "12px",
            padding: "10px 18px",
            fontWeight: "700",
            fontSize: "13px",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(139,38,74,0.28)",
            transition: "all 0.15s ease",
          }}
        >
          <Plus size={16} /> Tambah Banner Baru
        </button>
      }
    >
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 999999,
            background: toast.type === "success" ? "#065F46" : "#BE123C",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            fontSize: "13px",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            animation: "fadeIn 0.2s ease",
          }}
        >
          {toast.type === "success" ? <Check size={16} /> : <X size={16} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Info Card / Penjelasan Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, rgba(139,38,74,0.06) 0%, rgba(91,117,93,0.06) 100%)",
          border: "1px solid rgba(139,38,74,0.12)",
          borderRadius: "16px",
          padding: "16px 20px",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              background: "rgba(139,38,74,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8B264A",
              flexShrink: 0,
            }}
          >
            <Sparkles size={20} />
          </div>
          <div>
            <div style={{ fontSize: "14px", fontWeight: "800", color: "#2A1A20" }}>
              Fungsi Halaman Banner
            </div>
            <p style={{ fontSize: "12.5px", color: "#6B5660", margin: "2px 0 0", lineHeight: "1.4" }}>
              Banner digunakan untuk menampilkan pengumuman promosi, diskon musiman, atau highlight produk di Landing Page Floriva.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div
            style={{
              background: "white",
              padding: "6px 14px",
              borderRadius: "100px",
              border: "1px solid rgba(0,0,0,0.08)",
              fontSize: "12px",
              fontWeight: "700",
              color: "#3D3530",
            }}
          >
            Total: <strong>{bannerList.length}</strong> Banner
          </div>
          <div
            style={{
              background: "rgba(16,185,129,0.12)",
              border: "1px solid rgba(16,185,129,0.3)",
              padding: "6px 14px",
              borderRadius: "100px",
              fontSize: "12px",
              fontWeight: "700",
              color: "#065F46",
            }}
          >
            Aktif: <strong>{totalAktif}</strong>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          border: "1px solid rgba(139,38,74,0.08)",
          padding: "14px 18px",
          marginBottom: "24px",
          display: "flex",
          gap: "12px",
          alignItems: "center",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: "240px" }}>
          <input
            type="text"
            placeholder="Cari banner berdasarkan judul, subjudul, tautan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              ...inputStyle,
              paddingLeft: "38px",
              paddingTop: "9px",
              paddingBottom: "9px",
              fontSize: "13px",
            }}
          />
          <Search
            size={16}
            color="#9CA3AF"
            style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }}
          />
        </div>

        <div style={{ display: "flex", gap: "6px", background: "#FAF7F5", padding: "4px", borderRadius: "10px" }}>
          {(["semua", "aktif", "nonaktif"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                border: "none",
                background: filterStatus === st ? "#8B264A" : "transparent",
                color: filterStatus === st ? "white" : "#6B5660",
                fontSize: "12px",
                fontWeight: "700",
                textTransform: "capitalize",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <Loader2 size={32} className="animate-spin" style={{ color: "#8B264A", margin: "0 auto 12px" }} />
          <div style={{ fontSize: "14px", color: "#6B5660", fontWeight: "600" }}>Memuat daftar banner...</div>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredBanners.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "64px 20px",
            background: "white",
            borderRadius: "20px",
            border: "1px dashed rgba(139,38,74,0.2)",
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "rgba(139,38,74,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              color: "#8B264A",
            }}
          >
            <ImageIcon size={28} />
          </div>
          <h4 style={{ margin: "0 0 6px", fontSize: "17px", fontWeight: "800", color: "#2A1A20" }}>
            Belum Ada Banner Ditambahkan
          </h4>
          <p style={{ margin: "0 0 20px", fontSize: "13px", color: "#6B5660", maxWidth: "420px", marginLeft: "auto", marginRight: "auto" }}>
            Tambahkan banner promosi pertama Anda untuk memikat pengunjung dan mengarahkan mereka ke koleksi bunga unggulan.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "#8B264A",
              color: "white",
              padding: "10px 20px",
              borderRadius: "10px",
              border: "none",
              fontWeight: "700",
              fontSize: "13px",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(139,38,74,0.25)",
            }}
          >
            <Plus size={16} /> Buat Banner Sekarang
          </button>
        </div>
      )}

      {/* Grid Banner Cards */}
      {!loading && filteredBanners.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
            gap: "24px",
          }}
        >
          {filteredBanners.map((banner, i) => {
            const hasImage = !!banner.gambar;
            const fullImageUrl = hasImage ? resolveImageUrl(banner.gambar) : null;

            return (
              <div
                key={banner.id}
                style={{
                  background: "white",
                  borderRadius: "20px",
                  border: "1px solid rgba(139,38,74,0.08)",
                  boxShadow: "0 8px 24px rgba(61,53,48,0.04)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                }}
              >
                {/* Banner Visual Preview */}
                <div
                  style={{
                    height: "170px",
                    background: hasImage ? "#2A1A20" : GRADIENTS[i % GRADIENTS.length],
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {hasImage && fullImageUrl ? (
                    <>
                      <Image
                        src={fullImageUrl}
                        alt={banner.judul}
                        fill
                        unoptimized
                        style={{ objectFit: "cover" }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          background:
                            "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.65) 100%)",
                        }}
                      />
                    </>
                  ) : (
                    <div style={{ textAlign: "center" }}>
                      <div
                        style={{
                          width: "56px",
                          height: "56px",
                          borderRadius: "16px",
                          background: "rgba(255,255,255,0.85)",
                          color: "#8B264A",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          margin: "0 auto 8px",
                          boxShadow: "0 4px 12px rgba(139,38,74,0.1)",
                        }}
                      >
                        <Flower2 size={28} />
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", color: "#8B264A", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        Floriva Promo Banner
                      </span>
                    </div>
                  )}

                  {/* Urutan Badge */}
                  <div
                    style={{
                      position: "absolute",
                      top: "12px",
                      left: "12px",
                      background: "rgba(255,255,255,0.92)",
                      backdropFilter: "blur(4px)",
                      borderRadius: "100px",
                      padding: "4px 10px",
                      fontSize: "11px",
                      fontWeight: "800",
                      color: "#2A1A20",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <span>Urutan #{banner.urutan}</span>
                  </div>

                  {/* Status Badge */}
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(banner)}
                    title="Klik untuk mengubah status aktif/nonaktif"
                    style={{
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                      background: banner.aktif ? "rgba(16,185,129,0.92)" : "rgba(239,68,68,0.92)",
                      backdropFilter: "blur(4px)",
                      borderRadius: "100px",
                      padding: "4px 12px",
                      fontSize: "11px",
                      fontWeight: "800",
                      color: "white",
                      border: "none",
                      cursor: "pointer",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    {banner.aktif ? <Eye size={12} /> : <EyeOff size={12} />}
                    <span>{banner.aktif ? "Aktif" : "Nonaktif"}</span>
                  </button>

                  {/* Overlay Title preview if image present */}
                  {hasImage && (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "12px",
                        left: "16px",
                        right: "16px",
                        color: "white",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: "800",
                          textShadow: "0 2px 4px rgba(0,0,0,0.6)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {banner.judul}
                      </div>
                    </div>
                  )}
                </div>

                {/* Content Area */}
                <div style={{ padding: "18px 20px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <div
                    style={{
                      fontSize: "16px",
                      fontWeight: "800",
                      color: "#2A1A20",
                      fontFamily: "var(--font-playfair), serif",
                      marginBottom: "6px",
                      lineHeight: "1.3",
                    }}
                  >
                    {banner.judul}
                  </div>

                  {banner.subjudul && (
                    <p
                      style={{
                        fontSize: "12.5px",
                        color: "#6B5660",
                        margin: "0 0 14px",
                        lineHeight: "1.45",
                        flex: 1,
                      }}
                    >
                      {banner.subjudul}
                    </p>
                  )}

                  {banner.linkTujuan && (
                    <div
                      style={{
                        marginTop: "auto",
                        paddingTop: "10px",
                        borderTop: "1px dashed #F1ECE8",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <LinkIcon size={12} color="#8B264A" />
                      <span style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: "600" }}>Tautan:</span>
                      <a
                        href={banner.linkTujuan}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          fontSize: "12px",
                          color: "#8B264A",
                          fontWeight: "700",
                          fontFamily: "monospace",
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {banner.linkTujuan}
                        <ArrowUpRight size={11} />
                      </a>
                    </div>
                  )}
                </div>

                {/* Footer Action Buttons */}
                <div
                  style={{
                    padding: "12px 18px",
                    background: "#FAF7F5",
                    borderTop: "1px solid #F1ECE8",
                    display: "flex",
                    gap: "8px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => openEditModal(banner)}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: "9px",
                      border: "1px solid rgba(0,0,0,0.1)",
                      background: "white",
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#3D3530",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    <Pencil size={13} /> Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(banner)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "9px",
                      border: "1px solid rgba(0,0,0,0.1)",
                      background: "white",
                      fontSize: "12px",
                      fontWeight: "700",
                      color: banner.aktif ? "#D97706" : "#059669",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                    title={banner.aktif ? "Nonaktifkan sementara" : "Aktifkan banner"}
                  >
                    {banner.aktif ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDelete(banner)}
                    disabled={deletingId === banner.id}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "9px",
                      border: "1px solid #FECDD3",
                      background: "#FFF1F2",
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#BE123C",
                      cursor: deletingId === banner.id ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                    title="Hapus banner permanen"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          MODAL BOX: CREATE / EDIT BANNER (ADMIN MODAL PORTAL)
      ══════════════════════════════════════════════════════ */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Banner Promosi" : "Tambah Banner Baru"}
        subtitle="Atur foto banner, teks promosi, dan tautan halaman tujuan"
        icon={ImageIcon}
        maxWidth="620px"
        isSaving={saving || uploading}
        footer={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <div style={{ fontSize: "12px", color: "#6B7280" }}>
              <span style={{ color: "#DC2626", fontWeight: "700" }}>*</span> Wajib diisi
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving || uploading}
                style={{
                  padding: "10px 18px",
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
                disabled={saving || uploading || !form.judul.trim()}
                style={{
                  padding: "10px 24px",
                  borderRadius: "10px",
                  border: "none",
                  background: saving || uploading || !form.judul.trim() ? "#9CA3AF" : "#8B264A",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: saving || uploading || !form.judul.trim() ? "not-allowed" : "pointer",
                  boxShadow: saving || uploading ? "none" : "0 4px 14px rgba(139,38,74,0.3)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {uploading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Mengunggah Gambar...</span>
                  </>
                ) : saving ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Menyimpan Banner...</span>
                  </>
                ) : editItem ? (
                  <>
                    <Check size={16} />
                    <span>Simpan Perubahan</span>
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    <span>Tambah Banner</span>
                  </>
                )}
              </button>
            </div>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* 1. Unggah Gambar Banner */}
          <div>
            <label style={labelStyle}>Foto / Desain Banner</label>
            <div
              style={{
                border: "2px dashed #E8DDD9",
                borderRadius: "14px",
                padding: "20px",
                background: "#FAF7F5",
                textAlign: "center",
                position: "relative",
              }}
            >
              {previewUrl ? (
                <div style={{ position: "relative", width: "100%", height: "160px", borderRadius: "10px", overflow: "hidden" }}>
                  <Image
                    src={previewUrl}
                    alt="Preview banner"
                    fill
                    unoptimized
                    style={{ objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                      display: "flex",
                      gap: "6px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        background: "rgba(0,0,0,0.7)",
                        color: "white",
                        border: "none",
                        padding: "5px 10px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: "700",
                        cursor: "pointer",
                      }}
                    >
                      Ganti Foto
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      style={{
                        background: "#DC2626",
                        color: "white",
                        border: "none",
                        padding: "5px 8px",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                      title="Hapus foto"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{ cursor: "pointer", padding: "14px 0" }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "12px",
                      background: "rgba(139,38,74,0.08)",
                      color: "#8B264A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 10px",
                    }}
                  >
                    <Upload size={22} />
                  </div>
                  <div style={{ fontSize: "13.5px", fontWeight: "700", color: "#2A1A20" }}>
                    Klik atau Seret Foto Banner ke Sini
                  </div>
                  <div style={{ fontSize: "11.5px", color: "#6B5660", marginTop: "4px" }}>
                    Format yang didukung: JPG, PNG, WEBP (Maksimal 5 MB). Rasio rekomendasi 16:9 atau landscape.
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
            </div>

            {/* Opsi alternatif: Input URL Gambar langsung */}
            <div style={{ marginTop: "10px" }}>
              <input
                type="text"
                placeholder="Atau tempel URL gambar eksternal (opsional)..."
                value={form.gambar}
                onChange={(e) => {
                  setForm({ ...form, gambar: e.target.value });
                  if (!selectedFile) setPreviewUrl(e.target.value ? resolveImageUrl(e.target.value) : null);
                }}
                style={{
                  ...inputStyle,
                  fontSize: "12px",
                  padding: "8px 12px",
                  background: "#FAFAFA",
                }}
              />
            </div>
          </div>

          {/* 2. Informasi Konten Banner */}
          <div>
            <label style={labelStyle}>
              Judul Banner Promosi <span style={{ color: "#DC2626" }}>*</span>
            </label>
            <input
              type="text"
              placeholder="contoh: Promo Spesial Hari Valentine"
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Subjudul / Pesan Promo Singkat</label>
            <textarea
              placeholder="contoh: Diskon 20% untuk semua buket mawar segar pilihan hari ini!"
              value={form.subjudul}
              onChange={(e) => setForm({ ...form, subjudul: e.target.value })}
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          {/* 3. Smart Link Picker */}
          <div>
            <label style={{ ...labelStyle, display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <LinkIcon size={13} color="#8B264A" />
              <span>Tautan Halaman Tujuan</span>
            </label>

            {/* Step 1: Pilih Tipe Link */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
              {LINK_TYPE_OPTIONS.map((opt) => {
                const isActive = linkType === opt.value;
                const IconComp = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setLinkType(opt.value);
                      setLinkExtra("");
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border: `1.5px solid ${isActive ? "rgba(139,38,74,0.5)" : "rgba(0,0,0,0.1)"}`,
                      background: isActive ? "rgba(139,38,74,0.07)" : "#FAFAFA",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.15s",
                    }}
                  >
                    <span
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "8px",
                        background: isActive ? "rgba(139,38,74,0.14)" : opt.bg,
                        color: isActive ? "#8B264A" : opt.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <IconComp size={16} strokeWidth={2.2} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "12px", fontWeight: "700", color: isActive ? "#8B264A" : "#374151" }}>{opt.label}</div>
                      <div style={{ fontSize: "10.5px", color: "#9CA3AF", lineHeight: 1.3 }}>{opt.desc}</div>
                    </div>
                    {isActive && (
                      <Check size={14} style={{ marginLeft: "auto", color: "#8B264A", flexShrink: 0 }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Step 2: Input lanjutan berdasarkan tipe */}
            {linkType === "katalog_semua" && (
              <div
                style={{
                  padding: "10px 14px",
                  background: "#F0FDF4",
                  border: "1px solid rgba(5,150,105,0.2)",
                  borderRadius: "10px",
                  fontSize: "12.5px",
                  color: "#065F46",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <CheckCircle2 size={15} color="#059669" style={{ flexShrink: 0 }} />
                <span>
                  Banner akan mengarahkan ke halaman <strong>Katalog Semua Produk</strong> (<code>/katalog</code>)
                </span>
              </div>
            )}

            {linkType === "katalog_kategori" && (
              <div>
                <label style={{ ...labelStyle, marginBottom: "4px" }}>Pilih Kategori Produk</label>
                <select
                  value={linkExtra}
                  onChange={(e) => setLinkExtra(e.target.value)}
                  style={{ ...inputStyle }}
                >
                  <option value="">— Pilih kategori —</option>
                  {linkKategoriList.map((k) => (
                    <option key={k.id} value={k.slug}>{k.nama}</option>
                  ))}
                </select>
                {linkExtra && (
                  <div style={{ marginTop: "6px", fontSize: "11.5px", color: "#6B7280" }}>
                    URL: <code style={{ background: "#F3F4F6", padding: "2px 6px", borderRadius: "4px" }}>/katalog?kategori={linkExtra}</code>
                  </div>
                )}
              </div>
            )}

            {linkType === "katalog_acara" && (
              <div>
                <label style={{ ...labelStyle, marginBottom: "4px" }}>Pilih Acara / Momen</label>
                <select
                  value={linkExtra}
                  onChange={(e) => setLinkExtra(e.target.value)}
                  style={{ ...inputStyle }}
                >
                  <option value="">— Pilih acara —</option>
                  {linkAcaraList.map((a) => (
                    <option key={a.id} value={a.slug}>{a.nama}</option>
                  ))}
                </select>
                {linkExtra && (
                  <div style={{ marginTop: "6px", fontSize: "11.5px", color: "#6B7280" }}>
                    URL: <code style={{ background: "#F3F4F6", padding: "2px 6px", borderRadius: "4px" }}>/katalog?acara={linkExtra}</code>
                  </div>
                )}
              </div>
            )}

            {linkType === "produk_spesifik" && (
              <div>
                <label style={{ ...labelStyle, marginBottom: "4px" }}>Pilih Produk Bunga</label>
                <select
                  value={linkExtra}
                  onChange={(e) => setLinkExtra(e.target.value)}
                  style={{ ...inputStyle }}
                >
                  <option value="">— Pilih produk —</option>
                  {linkProdukList.map((p) => (
                    <option key={p.id} value={p.slug}>{p.nama}</option>
                  ))}
                </select>
                {linkExtra && (
                  <div style={{ marginTop: "6px", fontSize: "11.5px", color: "#6B7280" }}>
                    URL: <code style={{ background: "#F3F4F6", padding: "2px 6px", borderRadius: "4px" }}>/produk/{linkExtra}</code>
                  </div>
                )}
              </div>
            )}

            {linkType === "promo_voucher" && (
              <div>
                <label style={{ ...labelStyle, marginBottom: "4px" }}>Pilih Promo / Voucher (opsional)</label>
                <select
                  value={linkExtra}
                  onChange={(e) => setLinkExtra(e.target.value)}
                  style={{ ...inputStyle }}
                >
                  <option value="">— Halaman promo umum —</option>
                  {linkPromoList
                    .filter((p) => p.kodeVoucher)
                    .map((p) => (
                      <option key={p.id} value={p.kodeVoucher!}>
                        {p.nama} ({p.kodeVoucher})
                      </option>
                    ))}
                </select>
                <div style={{ marginTop: "6px", fontSize: "11.5px", color: "#6B7280" }}>
                  URL: <code style={{ background: "#F3F4F6", padding: "2px 6px", borderRadius: "4px" }}>
                    {linkExtra ? `/katalog?voucher=${linkExtra}` : `/katalog?promo=true`}
                  </code>
                  {linkExtra && (
                    <span style={{ marginLeft: "6px", color: "#059669" }}>
                      — Kode voucher otomatis terisi saat pelanggan klik banner
                    </span>
                  )}
                </div>
              </div>
            )}

            {linkType === "url_custom" && (
              <div>
                <label style={{ ...labelStyle, marginBottom: "4px" }}>URL Kustom</label>
                <input
                  type="text"
                  placeholder="Contoh: /katalog, /faq, /kontak, atau https://..."
                  value={linkExtra}
                  onChange={(e) => setLinkExtra(e.target.value)}
                  style={inputStyle}
                />
                <span style={{ fontSize: "11px", color: "#9CA3AF", display: "block", marginTop: "4px" }}>
                  Gunakan path relatif (misal <code>/katalog</code>) atau URL lengkap
                </span>
              </div>
            )}

            {/* Preview URL final */}
            {linkType !== "katalog_semua" && linkType !== "url_custom" && (
              <div style={{ marginTop: "10px", padding: "8px 12px", background: "#F8F5F0", borderRadius: "8px", fontSize: "11.5px", color: "#6B7280", display: "flex", alignItems: "center", gap: "6px" }}>
                <LinkIcon size={12} />
                URL yang akan disimpan: <strong style={{ color: "#374151" }}>{buildLinkTujuan(linkType, linkExtra)}</strong>
              </div>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div>
              <label style={labelStyle}>Urutan Tampil</label>
              <input
                type="number"
                min={1}
                value={form.urutan}
                onChange={(e) => setForm({ ...form, urutan: parseInt(e.target.value) || 1 })}
                style={inputStyle}
              />
              <span style={{ fontSize: "11px", color: "#9CA3AF" }}>Nilai lebih kecil tampil lebih dulu</span>
            </div>

            <div>
              <label style={labelStyle}>Status Tayang</label>
              <div
                onClick={() => setForm({ ...form, aktif: !form.aktif })}
                style={{
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: `1.5px solid ${form.aktif ? "rgba(5,150,105,0.4)" : "rgba(0,0,0,0.12)"}`,
                  background: form.aktif ? "rgba(5,150,105,0.06)" : "#FAFAFA",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  height: "44px",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {form.aktif ? <Eye size={16} color="#059669" /> : <EyeOff size={16} color="#9CA3AF" />}
                  <span style={{ fontSize: "13px", fontWeight: "700", color: form.aktif ? "#065F46" : "#6B7280" }}>
                    {form.aktif ? "Aktif (Tayang)" : "Nonaktif"}
                  </span>
                </div>
                <div
                  style={{
                    width: "36px",
                    height: "20px",
                    borderRadius: "100px",
                    background: form.aktif ? "#059669" : "#D1D5DB",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "14px",
                      height: "14px",
                      borderRadius: "50%",
                      background: "white",
                      position: "absolute",
                      top: "3px",
                      left: form.aktif ? "19px" : "3px",
                      transition: "left 0.2s",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </AdminModal>

      {/* Modal Konfirmasi Hapus */}
      <AdminConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Hapus Banner?"
        message={
          confirmDelete ? (
            <>
              Banner <strong>&quot;{confirmDelete.judul}&quot;</strong> akan dihapus permanen dari sistem dan tidak akan tampil lagi di Landing Page.
            </>
          ) : (
            ""
          )
        }
        confirmLabel="Ya, Hapus Banner"
        cancelLabel="Batal"
        isConfirming={!!deletingId}
        danger
      />
    </AdminShell>
  );
}

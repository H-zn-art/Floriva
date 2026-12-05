"use client";

import { useState, useEffect, useMemo } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminModal, { AdminConfirmModal } from "@/components/admin/AdminModal";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  Loader2,
  Calendar,
  Sparkles,
  Eye,
  EyeOff,
  Search,
  GraduationCap,
  Heart,
  Cake,
  PartyPopper,
  Building2,
  Store,
  Gift,
  Flower2,
  Leaf,
  Gem,
  Award,
  Trophy,
  Crown,
  HeartHandshake,
  Star,
  Sun,
  Smile,
  BadgeCheck,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminAcaraApi, Acara } from "@/lib/api";

// ── Definisi Koleksi Icon Modern Lucide untuk Acara & Momen ─────────────────
export type IconPreset = {
  key: string;
  label: string;
  desc: string;
  category: string;
  icon: React.ComponentType<{ size?: number; color?: string; className?: string; strokeWidth?: number }>;
  color: string;
  bg: string;
  border: string;
};

export const AVAILABLE_ACARA_ICONS: IconPreset[] = [
  {
    key: "graduation-cap",
    label: "Wisuda",
    desc: "Kelulusan, Sidang & Akademik",
    category: "Akademik",
    icon: GraduationCap,
    color: "#D97706",
    bg: "rgba(217, 119, 6, 0.12)",
    border: "rgba(217, 119, 6, 0.28)",
  },
  {
    key: "heart",
    label: "Pernikahan",
    desc: "Wedding, Lamaran & Cinta Romantis",
    category: "Romantis",
    icon: Heart,
    color: "#E11D48",
    bg: "rgba(225, 29, 72, 0.12)",
    border: "rgba(225, 29, 72, 0.28)",
  },
  {
    key: "cake",
    label: "Ulang Tahun",
    desc: "Birthday, Milad & Bertambah Usia",
    category: "Perayaan",
    icon: Cake,
    color: "#EA580C",
    bg: "rgba(234, 88, 12, 0.12)",
    border: "rgba(234, 88, 12, 0.28)",
  },
  {
    key: "sparkles",
    label: "Anniversary",
    desc: "Peringatan Hari Jadi & Cinta Abadi",
    category: "Romantis",
    icon: Sparkles,
    color: "#8B264A",
    bg: "rgba(139, 38, 74, 0.12)",
    border: "rgba(139, 38, 74, 0.28)",
  },
  {
    key: "party-popper",
    label: "Perayaan & Pesta",
    desc: "Party, Sukacita & Festival",
    category: "Perayaan",
    icon: PartyPopper,
    color: "#EC4899",
    bg: "rgba(236, 72, 153, 0.12)",
    border: "rgba(236, 72, 153, 0.28)",
  },
  {
    key: "building-2",
    label: "Grand Opening",
    desc: "Peresmian Kantor & Gedung Baru",
    category: "Bisnis",
    icon: Building2,
    color: "#2563EB",
    bg: "rgba(37, 99, 235, 0.12)",
    border: "rgba(37, 99, 235, 0.28)",
  },
  {
    key: "store",
    label: "Toko Baru",
    desc: "Pembukaan Usaha, Outlet & Cafe",
    category: "Bisnis",
    icon: Store,
    color: "#0284C7",
    bg: "rgba(2, 132, 199, 0.12)",
    border: "rgba(2, 132, 199, 0.28)",
  },
  {
    key: "gift",
    label: "Valentine & Hadiah",
    desc: "Hari Kasih Sayang & Kado Istimewa",
    category: "Romantis",
    icon: Gift,
    color: "#BE123C",
    bg: "rgba(190, 18, 60, 0.12)",
    border: "rgba(190, 18, 60, 0.28)",
  },
  {
    key: "flower-2",
    label: "Hari Ibu & Florist",
    desc: "Apresiasi Ibu & Rangkaian Segar",
    category: "Keluarga",
    icon: Flower2,
    color: "#5B755D",
    bg: "rgba(91, 117, 93, 0.12)",
    border: "rgba(91, 117, 93, 0.28)",
  },
  {
    key: "leaf",
    label: "Belasungkawa",
    desc: "Duka Cita Khidmat & Simpati",
    category: "Simpati",
    icon: Leaf,
    color: "#475569",
    bg: "rgba(71, 85, 105, 0.12)",
    border: "rgba(71, 85, 105, 0.28)",
  },
  {
    key: "gem",
    label: "Pertunangan",
    desc: "Lamaran, Cincin & Janji Suci",
    category: "Romantis",
    icon: Gem,
    color: "#7C3AED",
    bg: "rgba(124, 58, 237, 0.12)",
    border: "rgba(124, 58, 237, 0.28)",
  },
  {
    key: "award",
    label: "Penghargaan",
    desc: "Apresiasi, Piagam & Penghormatan",
    category: "Prestasi",
    icon: Award,
    color: "#D97706",
    bg: "rgba(217, 119, 6, 0.12)",
    border: "rgba(217, 119, 6, 0.28)",
  },
  {
    key: "trophy",
    label: "Prestasi & Juara",
    desc: "Kemenangan, Lomba & Sukses Karir",
    category: "Prestasi",
    icon: Trophy,
    color: "#CA8A04",
    bg: "rgba(202, 138, 4, 0.12)",
    border: "rgba(202, 138, 4, 0.28)",
  },
  {
    key: "crown",
    label: "Eksklusif VIP",
    desc: "Kemewahan, Royal & Momen Spesial",
    category: "Spesial",
    icon: Crown,
    color: "#B45309",
    bg: "rgba(180, 83, 9, 0.12)",
    border: "rgba(180, 83, 9, 0.28)",
  },
  {
    key: "heart-handshake",
    label: "Syukuran & Rekan",
    desc: "Kemitraan, Reuni & Kerjasama",
    category: "Keluarga",
    icon: HeartHandshake,
    color: "#059669",
    bg: "rgba(5, 150, 105, 0.12)",
    border: "rgba(5, 150, 105, 0.28)",
  },
  {
    key: "star",
    label: "Momen Spesial",
    desc: "Momen Emas & Kejutan Berkesan",
    category: "Spesial",
    icon: Star,
    color: "#F59E0B",
    bg: "rgba(245, 158, 11, 0.12)",
    border: "rgba(245, 158, 11, 0.28)",
  },
  {
    key: "sun",
    label: "Lekas Sembuh",
    desc: "Get Well Soon & Semangat Baru",
    category: "Harapan",
    icon: Sun,
    color: "#EA580C",
    bg: "rgba(234, 88, 12, 0.12)",
    border: "rgba(234, 88, 12, 0.28)",
  },
  {
    key: "calendar",
    label: "Musiman & Event",
    desc: "Kalender Tahunan & Hari Besar",
    category: "Umum",
    icon: Calendar,
    color: "#64748B",
    bg: "rgba(100, 116, 139, 0.12)",
    border: "rgba(100, 116, 139, 0.28)",
  },
];

// Helper: Memetakan icon key, slug lama, atau emoji legacy ke IconPreset modern
export function resolveAcaraIcon(iconOrSlug?: string): IconPreset {
  if (!iconOrSlug) return AVAILABLE_ACARA_ICONS[3]; // default: sparkles
  const key = iconOrSlug.toLowerCase().trim();

  // 1. Cek pencocokan langsung key
  const directMatch = AVAILABLE_ACARA_ICONS.find((item) => item.key === key);
  if (directMatch) return directMatch;

  // 2. Pencocokan berbasis slug atau kata kunci alias
  if (["wisuda", "kelulusan", "graduation", "🎓"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[0]; // graduation-cap
  }
  if (["pernikahan", "wedding", "nikah", "cinta", "love", "💍", "❤️"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[1]; // heart
  }
  if (["ulang-tahun", "ultah", "birthday", "milad", "🎂"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[2]; // cake
  }
  if (["anniversary", "hari-jadi", "harijadi", "💑", "✨"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[3]; // sparkles
  }
  if (["party", "pesta", "perayaan", "celebration", "🎉", "🎊"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[4]; // party-popper
  }
  if (["grand-opening", "opening", "kantor", "gedung", "🏢"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[5]; // building-2
  }
  if (["toko", "store", "usaha", "bisnis", "outlet", "shop", "🏪"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[6]; // store
  }
  if (["valentine", "kado", "hadiah", "gift", "💝", "🎁"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[7]; // gift
  }
  if (["hari-ibu", "hariibu", "ibu", "mother", "bunga", "florist", "💐", "🌸", "🌺"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[8]; // flower-2
  }
  if (["belasungkawa", "duka", "duka-cita", "dukacita", "simpati", "rip", "candle", "🕯️", "🕊️"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[9]; // leaf
  }
  if (["pertunangan", "tunangan", "lamaran", "cincin", "diamond", "💎"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[10]; // gem
  }
  if (["penghargaan", "apresiasi", "piagam"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[11]; // award
  }
  if (["prestasi", "juara", "trophy", "lomba", "sukses", "🏆"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[12]; // trophy
  }
  if (["vip", "eksklusif", "royal", "mewah", "luxury", "👑"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[13]; // crown
  }
  if (["syukuran", "rekan", "kerjasama", "mitra", "🤝"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[14]; // heart-handshake
  }
  if (["spesial", "bintang", "emas", "star", "⭐", "🌟"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[15]; // star
  }
  if (["lekas-sembuh", "get-well-soon", "sehat", "harapan", "☀️"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[16]; // sun
  }
  if (["musiman", "event", "kalender", "tahun-baru", "natal", "lebaran", "📅"].includes(key)) {
    return AVAILABLE_ACARA_ICONS[17]; // calendar
  }

  // Fallback default
  return AVAILABLE_ACARA_ICONS[3]; // sparkles
}

const dummyAcara: AcaraItem[] = [
  {
    id: "1",
    nama: "Wisuda",
    slug: "wisuda",
    icon: "graduation-cap",
    deskripsi: "Produk untuk momen wisuda dan kelulusan mahasiswa & pelajar",
    jumlahProduk: 8,
    aktif: true,
  },
  {
    id: "2",
    nama: "Ulang Tahun",
    slug: "ulang-tahun",
    icon: "cake",
    deskripsi: "Rangkaian bunga ceria untuk perayaan hari ulang tahun berkesan",
    jumlahProduk: 12,
    aktif: true,
  },
  {
    id: "3",
    nama: "Pernikahan",
    slug: "pernikahan",
    icon: "heart",
    deskripsi: "Dekorasi sakral dan buket bunga pengantin pernikahan",
    jumlahProduk: 6,
    aktif: true,
  },
  {
    id: "4",
    nama: "Anniversary",
    slug: "anniversary",
    icon: "sparkles",
    deskripsi: "Ungkapan cinta abadi untuk peringatan hari jadi pasangan",
    jumlahProduk: 5,
    aktif: true,
  },
  {
    id: "5",
    nama: "Grand Opening",
    slug: "grand-opening",
    icon: "building-2",
    deskripsi: "Standing flower mewah untuk peresmian kantor & usaha baru",
    jumlahProduk: 4,
    aktif: true,
  },
  {
    id: "6",
    nama: "Belasungkawa",
    slug: "belasungkawa",
    icon: "leaf",
    deskripsi: "Rangkaian bunga duka cita penuh simpati dan penghormatan",
    jumlahProduk: 3,
    aktif: true,
  },
];

type AcaraItem = {
  id: string;
  nama: string;
  slug: string;
  icon: string;
  deskripsi: string;
  jumlahProduk: number;
  aktif: boolean;
};

const emptyForm = {
  nama: "",
  slug: "",
  icon: "graduation-cap",
  deskripsi: "",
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
  transition: "all 0.15s ease",
};

const labelStyle: React.CSSProperties = {
  fontSize: "12.5px",
  fontWeight: "700",
  color: "#374151",
  marginBottom: "6px",
  display: "block",
};

export default function AdminAcaraPage() {
  const { token } = useAuth();
  const [acaraList, setAcaraList] = useState<AcaraItem[]>(dummyAcara);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<AcaraItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [iconSearch, setIconSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<AcaraItem | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = () => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!activeToken) return;
    setLoading(true);
    adminAcaraApi
      .getAll(activeToken)
      .then((data: Acara[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setAcaraList(
            data.map((a) => ({
              id: a.id,
              nama: a.nama,
              slug: a.slug,
              icon: a.icon || "sparkles",
              deskripsi: a.deskripsi || "",
              jumlahProduk: a._count?.produkAcara || 0,
              aktif: a.aktif,
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const openCreate = () => {
    setEditItem(null);
    setForm(emptyForm);
    setIconSearch("");
    setModalOpen(true);
  };

  const openEdit = (item: AcaraItem) => {
    setEditItem(item);
    setForm({
      nama: item.nama,
      slug: item.slug,
      icon: item.icon || "sparkles",
      deskripsi: item.deskripsi,
      aktif: item.aktif,
    });
    setIconSearch("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!activeToken) {
      showToast("Sesi login tidak ditemukan. Silakan login kembali.", "error");
      return;
    }
    if (!form.nama.trim()) {
      showToast("Nama acara wajib diisi", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        nama: form.nama.trim(),
        slug:
          form.slug.trim() ||
          form.nama
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-]/g, ""),
        icon: form.icon || "sparkles",
        deskripsi: form.deskripsi.trim() || undefined,
        aktif: form.aktif,
      };
      if (editItem) {
        await adminAcaraApi.update(activeToken, editItem.id, payload);
        showToast("Acara berhasil diperbarui ✓");
      } else {
        await adminAcaraApi.create(activeToken, payload);
        showToast("Acara baru berhasil ditambahkan! 🌸");
      }
      setModalOpen(false);
      fetchData();
    } catch {
      showToast("Gagal menyimpan acara", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AcaraItem) => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!activeToken) return;
    setDeleting(item.id);
    try {
      await adminAcaraApi.delete(activeToken, item.id);
      showToast("Acara berhasil dihapus");
      setConfirmDelete(null);
      fetchData();
    } catch {
      showToast("Gagal menghapus acara", "error");
    } finally {
      setDeleting(null);
    }
  };

  // Filter icon preset berdasarkan pencarian nama atau deskripsi
  const filteredIcons = useMemo(() => {
    if (!iconSearch.trim()) return AVAILABLE_ACARA_ICONS;
    const query = iconSearch.toLowerCase().trim();
    return AVAILABLE_ACARA_ICONS.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.key.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );
  }, [iconSearch]);

  // Icon yang saat ini terpilih dalam form
  const selectedIconPreset = useMemo(() => {
    return resolveAcaraIcon(form.icon || form.slug);
  }, [form.icon, form.slug]);

  const SelectedIconComp = selectedIconPreset.icon;

  return (
    <AdminShell
      title="Manajemen Acara & Momen"
      subtitle={`${acaraList.length} acara terdaftar · ${acaraList.filter((a) => a.aktif).length} aktif di landing page`}
      actions={
        <button
          onClick={openCreate}
          className="btn btn-primary btn-sm"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            borderRadius: "10px",
            padding: "9px 18px",
            fontWeight: "700",
            boxShadow: "0 4px 14px rgba(139,38,74,0.3)",
            cursor: "pointer",
            background: "linear-gradient(135deg, #8B264A 0%, #681A36 100%)",
            color: "#FFFFFF",
            border: "none",
            fontSize: "13px",
            transition: "all 0.15s ease",
          }}
        >
          <Plus size={16} /> Tambah Acara Baru
        </button>
      }
    >
      {toast && (
        <div
          style={{
            position: "fixed",
            top: "24px",
            right: "24px",
            zIndex: 99999,
            background: toast.type === "success" ? "#059669" : "#DC2626",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px",
            fontWeight: "600",
            fontSize: "13px",
            boxShadow: "0 10px 28px rgba(0,0,0,0.22)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span>{toast.type === "success" ? "✓" : "✗"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Grid Kartu Acara Modern */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "22px" }}>
        {acaraList.map((acara) => {
          const preset = resolveAcaraIcon(acara.icon || acara.slug);
          const IconComponent = preset.icon;

          return (
            <div
              key={acara.id}
              style={{
                background: "#FFFFFF",
                borderRadius: "22px",
                border: "1px solid rgba(139,38,74,0.08)",
                overflow: "hidden",
                boxShadow: "0 4px 20px rgba(61,53,48,0.04)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "all 0.2s ease",
              }}
              className="admin-acara-card"
            >
              {/* Header Card dengan Gradient & Icon Modern Lucide */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${preset.bg} 0%, rgba(248, 245, 240, 0.6) 100%)`,
                  padding: "26px 22px 20px",
                  textAlign: "center",
                  position: "relative",
                  borderBottom: "1px solid rgba(0,0,0,0.04)",
                }}
              >
                {/* Badge Status Aktif/Nonaktif */}
                <div style={{ position: "absolute", top: "14px", right: "14px" }}>
                  <span
                    style={{
                      fontSize: "10.5px",
                      fontWeight: "700",
                      padding: "3px 10px",
                      borderRadius: "100px",
                      background: acara.aktif ? "#ECFDF5" : "#F3F4F6",
                      color: acara.aktif ? "#059669" : "#9CA3AF",
                      border: `1px solid ${acara.aktif ? "rgba(5,150,105,0.2)" : "rgba(156,163,175,0.2)"}`,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: acara.aktif ? "#10B981" : "#9CA3AF",
                      }}
                    />
                    {acara.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                {/* Badge Icon Lucide Modern Bulat Squircle */}
                <div
                  style={{
                    width: "68px",
                    height: "68px",
                    borderRadius: "20px",
                    background: "#FFFFFF",
                    boxShadow: "0 8px 24px rgba(61, 53, 48, 0.08)",
                    border: `1.5px solid ${preset.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 12px",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "50px",
                      height: "50px",
                      borderRadius: "14px",
                      background: preset.bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: preset.color,
                    }}
                  >
                    <IconComponent size={26} strokeWidth={2.3} />
                  </div>
                </div>

                {/* Nama Acara */}
                <div
                  style={{
                    fontSize: "17px",
                    fontWeight: "800",
                    color: "#2A2320",
                    fontFamily: "var(--font-playfair), serif",
                    letterSpacing: "-0.01em",
                    marginBottom: "6px",
                  }}
                >
                  {acara.nama}
                </div>

                {/* Label Kategori Icon */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "3px 10px",
                    borderRadius: "100px",
                    background: "#FFFFFF",
                    border: "1px solid rgba(0,0,0,0.06)",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
                    fontSize: "11px",
                    fontWeight: "700",
                    color: preset.color,
                  }}
                >
                  <IconComponent size={12} strokeWidth={2.3} />
                  <span>{preset.label}</span>
                </div>
              </div>

              {/* Konten & Statistik Acara */}
              <div style={{ padding: "18px 20px", flex: 1 }}>
                <div
                  style={{
                    fontSize: "12.5px",
                    color: "#6B7280",
                    lineHeight: "1.5",
                    marginBottom: "14px",
                    minHeight: "38px",
                  }}
                >
                  {acara.deskripsi || "Tidak ada deskripsi"}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    background: "#F8F5F0",
                    borderRadius: "12px",
                    padding: "10px 14px",
                    border: "1px solid #EFE8E0",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "10px", color: "#9E8A90", fontWeight: "700", textTransform: "uppercase" }}>
                      Slug URL
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        fontFamily: "monospace",
                        color: "#8B264A",
                        fontWeight: "700",
                        marginTop: "2px",
                      }}
                    >
                      /{acara.slug}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "10px", color: "#9E8A90", fontWeight: "700", textTransform: "uppercase" }}>
                      Total Produk
                    </div>
                    <div
                      style={{
                        fontSize: "18px",
                        fontWeight: "800",
                        color: "#3D3530",
                        fontFamily: "var(--font-playfair), serif",
                      }}
                    >
                      {acara.jumlahProduk}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ padding: "0 20px 20px", display: "flex", gap: "8px" }}>
                <button
                  onClick={() => openEdit(acara)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "10px",
                    border: "1px solid rgba(0,0,0,0.1)",
                    background: "#F8F5F0",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    color: "#3D3530",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  onClick={() => setConfirmDelete(acara)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "10px",
                    border: "1px solid #FECDD3",
                    background: "#FFF1F2",
                    fontSize: "12.5px",
                    fontWeight: "700",
                    color: "#BE123C",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <Trash2 size={13} /> Hapus
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════════
          MODAL CREATE / EDIT ACARA DENGAN MODERN LUCIDE ICON PICKER
      ══════════════════════════════════════════════════════════════════════════ */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Acara & Momen" : "Tambah Acara Baru"}
        subtitle="Atur kategori momen spesial dan pilih icon modern untuk tampilan katalog"
        icon={Calendar}
        maxWidth="640px"
        isSaving={saving}
        footer={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <div style={{ fontSize: "12px", color: "#6B7280" }}>
              <span style={{ color: "#DC2626", fontWeight: "700" }}>*</span> Wajib diisi
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                style={{
                  padding: "10px 20px",
                  borderRadius: "10px",
                  border: "1px solid rgba(0,0,0,0.12)",
                  background: "white",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: saving ? "not-allowed" : "pointer",
                  color: "#374151",
                }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving || !form.nama.trim()}
                style={{
                  padding: "10px 24px",
                  borderRadius: "10px",
                  border: "none",
                  background: saving ? "#9CA3AF" : "var(--primary)",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: saving || !form.nama.trim() ? "not-allowed" : "pointer",
                  boxShadow: saving ? "none" : "0 4px 14px rgba(139,38,74,0.3)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {saving ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : editItem ? (
                  <>
                    <Check size={16} />
                    <span>Simpan Perubahan</span>
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    <span>Tambah Acara</span>
                  </>
                )}
              </button>
            </div>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* Baris 1: Nama Acara & Slug URL */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div>
              <label style={labelStyle}>
                Nama Acara <span style={{ color: "#DC2626" }}>*</span>
              </label>
              <input
                type="text"
                value={form.nama}
                onChange={(e) => {
                  const nama = e.target.value;
                  setForm({
                    ...form,
                    nama,
                    slug: editItem
                      ? form.slug
                      : nama
                          .toLowerCase()
                          .replace(/\s+/g, "-")
                          .replace(/[^a-z0-9-]/g, ""),
                  });
                }}
                placeholder="misal: Wisuda, Pernikahan, Ulang Tahun"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Slug URL</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="wisuda"
                style={{ ...inputStyle, fontFamily: "monospace", fontSize: "12.5px", background: "#FBFBFC" }}
              />
            </div>
          </div>

          {/* ── SELEKTOR ICON MODERN LUCIDE (TERBARU) ── */}
          <div
            style={{
              background: "#FDFBF9",
              borderRadius: "16px",
              padding: "16px",
              border: "1px solid #EFE8E0",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <label style={{ ...labelStyle, marginBottom: "2px" }}>
                  Pilih Icon Momen Spesial <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <div style={{ fontSize: "11.5px", color: "#6B7280" }}>
                  Icon Lucide modern SVG yang tampil pada kartu beranda & katalog
                </div>
              </div>

              {/* Pencarian Cepat Icon */}
              <div style={{ position: "relative", width: "180px" }}>
                <Search
                  size={13}
                  style={{
                    position: "absolute",
                    left: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#9CA3AF",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="text"
                  value={iconSearch}
                  onChange={(e) => setIconSearch(e.target.value)}
                  placeholder="Cari icon..."
                  style={{
                    width: "100%",
                    padding: "6px 10px 6px 30px",
                    fontSize: "11.5px",
                    borderRadius: "8px",
                    border: "1px solid #E5E7EB",
                    background: "#FFFFFF",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {/* Live Preview Icon Terpilih */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                background: "#FFFFFF",
                borderRadius: "12px",
                padding: "10px 14px",
                marginBottom: "12px",
                border: `1.5px solid ${selectedIconPreset.border}`,
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div
                style={{
                  width: "46px",
                  height: "46px",
                  borderRadius: "14px",
                  background: selectedIconPreset.bg,
                  color: selectedIconPreset.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <SelectedIconComp size={24} strokeWidth={2.4} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "13.5px", fontWeight: "700", color: "#1F2937" }}>
                    {selectedIconPreset.label}
                  </span>
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "700",
                      padding: "2px 7px",
                      borderRadius: "100px",
                      background: selectedIconPreset.bg,
                      color: selectedIconPreset.color,
                    }}
                  >
                    Key: {selectedIconPreset.key}
                  </span>
                </div>
                <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "2px" }}>
                  {selectedIconPreset.desc}
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  fontSize: "11px",
                  fontWeight: "700",
                  color: "#059669",
                  background: "#ECFDF5",
                  padding: "4px 8px",
                  borderRadius: "8px",
                }}
              >
                <BadgeCheck size={14} /> Terpilih
              </div>
            </div>

            {/* Grid Tombol Icon Modern */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, 1fr)",
                gap: "8px",
                maxHeight: "220px",
                overflowY: "auto",
                padding: "2px",
              }}
            >
              {filteredIcons.map((item) => {
                const ItemIcon = item.icon;
                const isSelected = form.icon === item.key || selectedIconPreset.key === item.key;

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setForm({ ...form, icon: item.key })}
                    title={`${item.label} (${item.desc})`}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "10px 4px 8px",
                      borderRadius: "12px",
                      border: isSelected ? "2px solid #8B264A" : "1px solid rgba(0,0,0,0.08)",
                      background: isSelected ? "rgba(139, 38, 74, 0.08)" : "#FFFFFF",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                      position: "relative",
                      boxShadow: isSelected ? "0 4px 12px rgba(139, 38, 74, 0.15)" : "none",
                    }}
                  >
                    {/* Checkmark Badge */}
                    {isSelected && (
                      <span
                        style={{
                          position: "absolute",
                          top: "3px",
                          right: "3px",
                          width: "14px",
                          height: "14px",
                          borderRadius: "50%",
                          background: "#8B264A",
                          color: "#FFFFFF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "8px",
                        }}
                      >
                        ✓
                      </span>
                    )}

                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "8px",
                        background: item.bg,
                        color: item.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "4px",
                      }}
                    >
                      <ItemIcon size={18} strokeWidth={2.3} />
                    </div>

                    <span
                      style={{
                        fontSize: "10.5px",
                        fontWeight: isSelected ? "700" : "500",
                        color: isSelected ? "#8B264A" : "#4B5563",
                        textAlign: "center",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "100%",
                        padding: "0 2px",
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label style={labelStyle}>Deskripsi Singkat</label>
            <textarea
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Keterangan singkat tentang momen spesial ini untuk pembeli..."
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          {/* Toggle Aktif Card */}
          <div
            onClick={() => setForm({ ...form, aktif: !form.aktif })}
            style={{
              padding: "14px 16px",
              borderRadius: "14px",
              border: `1.5px solid ${form.aktif ? "rgba(5,150,105,0.4)" : "rgba(0,0,0,0.1)"}`,
              background: form.aktif ? "rgba(5,150,105,0.05)" : "#FAFAFA",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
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
                  {form.aktif ? "Tampil di Landing Page" : "Sembunyikan Acara"}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  {form.aktif ? "Momen ini terlihat oleh pembeli di beranda" : "Acara dinonaktifkan sementara"}
                </div>
              </div>
            </div>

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
        </div>
      </AdminModal>

      {/* Modal Konfirmasi Hapus */}
      <AdminConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Hapus Acara?"
        message={
          confirmDelete ? (
            <>
              Acara <strong>&quot;{confirmDelete.nama}&quot;</strong> akan dihapus permanen. Produk yang terkait tidak akan terhapus.
            </>
          ) : null
        }
        confirmLabel="Ya, Hapus"
        isConfirming={deleting === confirmDelete?.id}
        danger={true}
      />
    </AdminShell>
  );
}
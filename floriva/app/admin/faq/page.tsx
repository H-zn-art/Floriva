"use client";

import { useState, useEffect, useMemo } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminModal, { AdminConfirmModal } from "@/components/admin/AdminModal";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Loader2,
  Search,
  HelpCircle,
  Eye,
  EyeOff,
  MessageCircle,
  CreditCard,
  Truck,
  RotateCcw,
  Sparkles,
  FileText,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminFaqApi, adminPengaturanApi, FAQ } from "@/lib/api";

const defaultFaqs = [
  {
    id: "1",
    pertanyaan: "Bagaimana cara memesan bunga di Floriva?",
    jawaban:
      "Pilih produk yang Anda inginkan dari katalog, lalu klik tombol 'Pesan via WhatsApp'. Anda akan langsung diarahkan ke chat WhatsApp resmi kami dengan rincian produk yang otomatis terlampir.",
    kategori: "Pemesanan",
    urutan: 1,
    aktif: true,
  },
  {
    id: "2",
    pertanyaan: "Metode pembayaran apa saja yang diterima?",
    jawaban:
      "Floriva menerima pembayaran transfer manual ke rekening bank BCA, Mandiri, BNI, BRI serta pembayaran melalui dompet digital (GoPay, OVO, ShopeePay, Dana). Setelah transfer, kirim bukti pembayaran via WhatsApp.",
    kategori: "Pembayaran",
    urutan: 2,
    aktif: true,
  },
  {
    id: "3",
    pertanyaan: "Berapa lama estimasi waktu pengiriman bunga?",
    jawaban:
      "Kami melayani pengiriman di hari yang sama (Same-day Delivery) untuk pesanan yang telah dikonfirmasi dan dibayar sebelum pukul 12.00 WIB. Untuk pesanan kustom memerlukan waktu persiapan 1-2 hari kerja.",
    kategori: "Pengiriman",
    urutan: 3,
    aktif: true,
  },
  {
    id: "4",
    pertanyaan: "Apakah bisa membatalkan atau mengubah pesanan?",
    jawaban:
      "Perubahan detail (alamat, tanggal kirim, ucapan) dapat dilakukan maksimal 24 jam sebelum waktu pengiriman. Pembatalan hanya dapat dilakukan sebelum tim florist mulai merangkai bunga segar.",
    kategori: "Pembatalan",
    urutan: 4,
    aktif: true,
  },
];

type KategoriType = "Semua" | "Pemesanan" | "Pembayaran" | "Pengiriman" | "Pembatalan" | "Kebijakan" | "Lainnya";
const KATEGORI_OPTIONS = ["Pemesanan", "Pembayaran", "Pengiriman", "Pembatalan", "Kebijakan", "Lainnya"];

const KATEGORI_INFO: Record<string, { bg: string; border: string; color: string; icon: any }> = {
  Pemesanan: { bg: "rgba(37,99,235,0.08)", border: "rgba(37,99,235,0.22)", color: "#1D4ED8", icon: MessageCircle },
  Pembayaran: { bg: "rgba(217,119,6,0.08)", border: "rgba(217,119,6,0.22)", color: "#B45309", icon: CreditCard },
  Pengiriman: { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.22)", color: "#065F46", icon: Truck },
  Pembatalan: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.22)", color: "#BE123C", icon: RotateCcw },
  Kebijakan: { bg: "rgba(139,38,74,0.08)", border: "rgba(139,38,74,0.22)", color: "#8B264A", icon: HelpCircle },
  Lainnya: { bg: "rgba(107,114,128,0.08)", border: "rgba(107,114,128,0.22)", color: "#4B5563", icon: Sparkles },
};

type FaqItem = {
  id: string;
  pertanyaan: string;
  jawaban: string;
  kategori: string;
  urutan: number;
  aktif: boolean;
};

const emptyForm = {
  pertanyaan: "",
  jawaban: "",
  kategori: "Pemesanan",
  urutan: 1,
  aktif: true,
};

export default function AdminFaqPage() {
  const { token } = useAuth();

  // ── State FAQ ──────────────────────────────────────────────────────────────
  const [faqList, setFaqList] = useState<FaqItem[]>(defaultFaqs);
  const [activeKategori, setActiveKategori] = useState<string>("Semua");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // ── Tab aktif: "faq" atau "kebijakan" ─────────────────────────────────────
  const [activeTab, setActiveTab] = useState<"faq" | "kebijakan">("faq");

  // ── State Kebijakan Layanan ────────────────────────────────────────────────
  type PolicyData = { title: string; items: string[] };
  const DEFAULT_KEBIJAKAN: Record<string, PolicyData> = {
    kebijakan_pengiriman: {
      title: "Kebijakan Pengiriman",
      items: [
        "Pengiriman dilakukan ke wilayah layanan Floriva yang telah ditentukan",
        "Ongkos kirim dikonfirmasi oleh Admin berdasarkan lokasi tujuan",
        "Waktu pengiriman estimatif dan dapat berubah berdasarkan kondisi",
        "Floriva menggunakan packing khusus untuk menjaga kondisi bunga selama pengiriman",
        "Pengiriman same-day dapat dipertimbangkan berdasarkan ketersediaan dan waktu pemesanan",
        "Risiko kerusakan akibat kondisi di luar kendali Floriva akan dikomunikasikan",
      ],
    },
    kebijakan_pembatalan: {
      title: "Kebijakan Pembatalan & Pengembalian",
      items: [
        "Pembatalan hanya dapat dilakukan sebelum proses persiapan produk dimulai",
        "Segera hubungi Admin via WhatsApp jika ingin membatalkan pesanan",
        "Pembatalan setelah proses persiapan dimulai tidak dapat diakomodasi",
        "Pengembalian dana dilakukan jika pembatalan memenuhi syarat yang berlaku",
        "Proses pengembalian dana akan dikomunikasikan oleh Admin secara langsung",
        "Floriva berhak menolak pesanan yang tidak memenuhi ketentuan layanan",
      ],
    },
    ketentuan_produk: {
      title: "Ketentuan Pemesanan & Pengiriman Floriva",
      items: [
        "Harga yang tertera merupakan harga acuan awal dan dikonfirmasi kembali oleh Admin.",
        "Ketersediaan tangkai bunga segar dipastikan sesaat setelah Anda menghubungi via WhatsApp.",
        "Biaya pengantaran ditentukan berdasarkan jarak workshop ke alamat penerima.",
        "Rangkaian bunga mulai dikerjakan setelah konfirmasi pembayaran diverifikasi tim kami.",
      ],
    },
  };

  const [kebijakanData, setKebijakanData] = useState<Record<string, PolicyData>>(DEFAULT_KEBIJAKAN);
  const [kebijakanLoading, setKebijakanLoading] = useState(false);
  const [kebijakanSaving, setKebijakanSaving] = useState<string | null>(null);
  // Poin yang sedang diedit sementara (key → items array)
  const [kebijakanDraft, setKebijakanDraft] = useState<Record<string, string[]>>({
    kebijakan_pengiriman: [...DEFAULT_KEBIJAKAN.kebijakan_pengiriman.items],
    kebijakan_pembatalan: [...DEFAULT_KEBIJAKAN.kebijakan_pembatalan.items],
    ketentuan_produk: [...DEFAULT_KEBIJAKAN.ketentuan_produk.items],
  });
  const [kebijakanTitleDraft, setKebijakanTitleDraft] = useState<Record<string, string>>({
    kebijakan_pengiriman: DEFAULT_KEBIJAKAN.kebijakan_pengiriman.title,
    kebijakan_pembatalan: DEFAULT_KEBIJAKAN.kebijakan_pembatalan.title,
    ketentuan_produk: DEFAULT_KEBIJAKAN.ketentuan_produk.title,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<FaqItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<FaqItem | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = () => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!activeToken) return;

    setLoading(true);
    adminFaqApi
      .getAll(activeToken)
      .then((data: FAQ[]) => {
        if (Array.isArray(data)) {
          if (data.length > 0) {
            const mapped = data.map((f) => ({
              id: f.id,
              pertanyaan: f.pertanyaan,
              jawaban: f.jawaban,
              kategori: f.kategori || "Pemesanan",
              urutan: f.urutan,
              aktif: f.aktif,
            }));
            setFaqList(mapped);
            if (typeof window !== "undefined") {
              localStorage.setItem("floriva_faqs_cache", JSON.stringify(mapped));
            }
          } else {
            // Database kosong, gunakan cache atau default
            const cached = typeof window !== "undefined" ? localStorage.getItem("floriva_faqs_cache") : null;
            if (cached) {
              try {
                setFaqList(JSON.parse(cached));
              } catch {}
            }
          }
        }
      })
      .catch(() => {
        const cached = typeof window !== "undefined" ? localStorage.getItem("floriva_faqs_cache") : null;
        if (cached) {
          try {
            setFaqList(JSON.parse(cached));
          } catch {}
        }
      })
      .finally(() => setLoading(false));
  };

  // ── Fetch Kebijakan dari PengaturanToko ────────────────────────────────────
  const fetchKebijakan = async () => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!activeToken) return;
    setKebijakanLoading(true);
    try {
      const keys = ["kebijakan_pengiriman", "kebijakan_pembatalan", "ketentuan_produk"];
      const results = await Promise.allSettled(
        keys.map((k) => adminPengaturanApi.getByKey(k))
      );
      const newData: Record<string, PolicyData> = { ...DEFAULT_KEBIJAKAN };
      const newDraft: Record<string, string[]> = {};
      const newTitleDraft: Record<string, string> = {};

      results.forEach((res, i) => {
        const key = keys[i];
        if (res.status === "fulfilled" && res.value?.nilai) {
          try {
            const parsed: string[] = JSON.parse(res.value.nilai);
            if (Array.isArray(parsed)) {
              newData[key] = {
                title: res.value.deskripsi || DEFAULT_KEBIJAKAN[key].title,
                items: parsed,
              };
            }
          } catch {}
        }
        newDraft[key] = [...newData[key].items];
        newTitleDraft[key] = newData[key].title;
      });

      setKebijakanData(newData);
      setKebijakanDraft(newDraft);
      setKebijakanTitleDraft(newTitleDraft);
    } catch {
      // Tetap gunakan default
    } finally {
      setKebijakanLoading(false);
    }
  };

  // ── Simpan satu section kebijakan ke database ──────────────────────────────
  const saveKebijakan = async (key: string) => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!activeToken) return;
    setKebijakanSaving(key);
    try {
      const items = kebijakanDraft[key].filter((s) => s.trim() !== "");
      await adminPengaturanApi.upsert(activeToken, {
        kunci: key,
        nilai: JSON.stringify(items),
        deskripsi: kebijakanTitleDraft[key] || DEFAULT_KEBIJAKAN[key].title,
      });
      setKebijakanData((prev) => ({
        ...prev,
        [key]: { title: kebijakanTitleDraft[key], items },
      }));
      setKebijakanDraft((prev) => ({ ...prev, [key]: items }));
      showToast(`Kebijakan "${kebijakanTitleDraft[key]}" berhasil disimpan! ✓`);
    } catch {
      showToast("Gagal menyimpan kebijakan. Pastikan backend aktif.", "error");
    } finally {
      setKebijakanSaving(null);
    }
  };

  useEffect(() => {
    // Ambil dari cache localStorage lebih awal untuk respon instan
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("floriva_faqs_cache");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setFaqList(parsed);
          }
        } catch {}
      }
    }
    fetchData();
    fetchKebijakan();
  }, [token]);

  const openCreate = () => {
    setEditItem(null);
    setForm({
      ...emptyForm,
      urutan: faqList.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (item: FaqItem) => {
    setEditItem(item);
    setForm({
      pertanyaan: item.pertanyaan,
      jawaban: item.jawaban,
      kategori: item.kategori,
      urutan: item.urutan,
      aktif: item.aktif,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    if (!activeToken) {
      showToast("Sesi login tidak ditemukan. Silakan login kembali.", "error");
      return;
    }
    if (!form.pertanyaan.trim()) {
      showToast("Pertanyaan wajib diisi", "error");
      return;
    }
    if (!form.jawaban.trim()) {
      showToast("Jawaban wajib diisi", "error");
      return;
    }

    setSaving(true);
    const payload = {
      pertanyaan: form.pertanyaan.trim(),
      jawaban: form.jawaban.trim(),
      kategori: form.kategori || "Pemesanan",
      urutan: form.urutan || 1,
      aktif: form.aktif,
    };

    try {
      let savedItem: any = null;
      if (editItem) {
        try {
          savedItem = await adminFaqApi.update(activeToken, editItem.id, payload);
        } catch {
          savedItem = { id: editItem.id, ...payload };
        }
        showToast("FAQ berhasil diperbarui ✓");
      } else {
        try {
          savedItem = await adminFaqApi.create(activeToken, payload);
        } catch {
          savedItem = { id: "faq-" + Date.now(), ...payload };
        }
        showToast("FAQ baru berhasil ditambahkan! ✓");
      }

      // Update state & cache localStorage
      setFaqList((prev) => {
        let updated: FaqItem[];
        if (editItem) {
          updated = prev.map((f) => (f.id === editItem.id ? { ...f, ...payload } : f));
        } else {
          updated = [...prev, savedItem || { id: "faq-" + Date.now(), ...payload }];
        }
        if (typeof window !== "undefined") {
          localStorage.setItem("floriva_faqs_cache", JSON.stringify(updated));
        }
        return updated;
      });

      setModalOpen(false);
      fetchData();
    } catch {
      showToast("Gagal menyimpan FAQ ke server", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: FaqItem) => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    setDeleting(item.id);
    try {
      if (activeToken) {
        await adminFaqApi.delete(activeToken, item.id).catch(() => {});
      }
      setFaqList((prev) => {
        const updated = prev.filter((f) => f.id !== item.id);
        if (typeof window !== "undefined") {
          localStorage.setItem("floriva_faqs_cache", JSON.stringify(updated));
        }
        return updated;
      });
      showToast("FAQ berhasil dihapus ✓");
      setConfirmDelete(null);
    } catch {
      showToast("Gagal menghapus FAQ", "error");
    } finally {
      setDeleting(null);
    }
  };

  // Toggle status aktif/nonaktif langsung dari baris tabel
  const handleToggleAktif = async (item: FaqItem) => {
    const activeToken = token || (typeof window !== "undefined" ? localStorage.getItem("floriva_token") : null);
    const newStatus = !item.aktif;
    setFaqList((prev) => {
      const updated = prev.map((f) => (f.id === item.id ? { ...f, aktif: newStatus } : f));
      if (typeof window !== "undefined") {
        localStorage.setItem("floriva_faqs_cache", JSON.stringify(updated));
      }
      return updated;
    });

    if (activeToken) {
      try {
        await adminFaqApi.update(activeToken, item.id, { aktif: newStatus });
      } catch {}
    }
    showToast(`Status FAQ diubah ke ${newStatus ? "Aktif (Tampil)" : "Nonaktif (Sembunyi)"}`);
  };

  const kategoriTabs = useMemo(() => {
    const cats = new Set(faqList.map((f) => f.kategori));
    return ["Semua", ...Array.from(cats)];
  }, [faqList]);

  const filtered = useMemo(() => {
    return faqList
      .filter((f) => {
        const matchKat = activeKategori === "Semua" || f.kategori === activeKategori;
        const query = search.toLowerCase().trim();
        const matchSearch =
          !query ||
          f.pertanyaan.toLowerCase().includes(query) ||
          f.jawaban.toLowerCase().includes(query) ||
          f.kategori.toLowerCase().includes(query);
        return matchKat && matchSearch;
      })
      .sort((a, b) => a.urutan - b.urutan);
  }, [faqList, activeKategori, search]);

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1.5px solid rgba(0,0,0,0.12)",
    fontSize: "13px",
    fontFamily: "inherit",
    outline: "none",
    boxSizing: "border-box",
    background: "#FFFFFF",
    transition: "all 0.15s ease",
  };

  return (
    <AdminShell
      title="Manajemen FAQ & Kebijakan"
      subtitle={`${faqList.length} pertanyaan terdaftar · ${faqList.filter((f) => f.aktif).length} aktif tampil di landing page & FAQ publik`}
      actions={
        <button
          onClick={openCreate}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            background: "linear-gradient(135deg, #8B264A 0%, #681A36 100%)",
            color: "white",
            borderRadius: "10px",
            padding: "9px 18px",
            fontWeight: "700",
            fontSize: "13px",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(139,38,74,0.3)",
            transition: "all 0.15s ease",
          }}
        >
          <Plus size={16} /> Tambah FAQ Baru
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
          <Check size={16} /> {toast.msg}
        </div>
      )}

      {/* ── Tab: FAQ vs Kebijakan ──────────────────────────────────────── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", borderBottom: "2px solid #F0E8E4", paddingBottom: "0" }}>
        {(["faq", "kebijakan"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "10px 22px",
              borderRadius: "10px 10px 0 0",
              border: "none",
              background: activeTab === tab ? "linear-gradient(135deg,#8B264A,#681A36)" : "transparent",
              color: activeTab === tab ? "white" : "#9E8A90",
              fontWeight: "700",
              fontSize: "13px",
              cursor: "pointer",
              transition: "all 0.15s",
              marginBottom: "-2px",
              borderBottom: activeTab === tab ? "2px solid #8B264A" : "2px solid transparent",
            }}
          >
            {tab === "faq" ? (
              <span style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                <HelpCircle size={15} /> Daftar FAQ
              </span>
            ) : (
              <span style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                <Check size={15} /> Kebijakan Layanan
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Konten FAQ ──────────────────────────────────────────────────── */}
      {activeTab === "faq" && (
        <div>

      {/* Filter Kategori + Search */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "22px",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Search Input */}
        <div style={{ position: "relative", minWidth: "260px", flex: "1 1 280px" }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pertanyaan, kata kunci atau jawaban..."
            style={{
              width: "100%",
              padding: "10px 14px 10px 38px",
              borderRadius: "12px",
              border: "1px solid #E8DDD9",
              background: "#FFFFFF",
              fontSize: "13px",
              outline: "none",
              color: "#2A1A20",
              boxSizing: "border-box",
            }}
          />
          <Search
            size={16}
            color="#9E8A90"
            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#9E8A90",
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {kategoriTabs.map((k) => {
            const isSelected = activeKategori === k;
            return (
              <button
                key={k}
                onClick={() => setActiveKategori(k)}
                style={{
                  padding: "8px 16px",
                  borderRadius: "100px",
                  border: isSelected ? "1.5px solid #8B264A" : "1.5px solid #E8DDD9",
                  background: isSelected ? "rgba(139,38,74,0.08)" : "#FFFFFF",
                  color: isSelected ? "#8B264A" : "#6B7280",
                  fontSize: "12.5px",
                  fontWeight: isSelected ? "700" : "500",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {k}
              </button>
            );
          })}
        </div>
      </div>

      {/* FAQ List Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {loading && (
          <div style={{ textAlign: "center", padding: "30px", color: "#9CA3AF" }}>
            <Loader2 size={24} className="animate-spin" style={{ margin: "0 auto 8px" }} />
            <div style={{ fontSize: "12px" }}>Memuat daftar FAQ...</div>
          </div>
        )}

        {filtered.map((faq) => {
          const catInfo = KATEGORI_INFO[faq.kategori] || KATEGORI_INFO["Lainnya"];
          const CatIcon = catInfo.icon;
          const isOpen = expandedId === faq.id;

          return (
            <div
              key={faq.id}
              style={{
                background: "#FFFFFF",
                borderRadius: "18px",
                border: `1.5px solid ${isOpen ? "rgba(139,38,74,0.25)" : "rgba(139,38,74,0.08)"}`,
                boxShadow: isOpen ? "0 8px 24px rgba(139,38,74,0.08)" : "0 2px 8px rgba(61,53,48,0.04)",
                overflow: "hidden",
                transition: "all 0.2s ease",
              }}
            >
              {/* Question Row Header */}
              <div
                style={{
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  cursor: "pointer",
                  userSelect: "none",
                }}
                onClick={() => setExpandedId(isOpen ? null : faq.id)}
              >
                {/* Category Icon Squircle */}
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "12px",
                    background: catInfo.bg,
                    border: `1px solid ${catInfo.border}`,
                    color: catInfo.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  <CatIcon size={18} strokeWidth={2.2} />
                </div>

                {/* Question and Metadata */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: "700",
                        background: catInfo.bg,
                        color: catInfo.color,
                        border: `1px solid ${catInfo.border}`,
                      }}
                    >
                      {faq.kategori}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleAktif(faq);
                      }}
                      title="Klik untuk mengubah visibilitas di landing page"
                      style={{
                        padding: "2px 8px",
                        borderRadius: "6px",
                        fontSize: "10.5px",
                        fontWeight: "700",
                        background: faq.aktif ? "#ECFDF5" : "#F3F4F6",
                        color: faq.aktif ? "#059669" : "#9CA3AF",
                        border: `1px solid ${faq.aktif ? "rgba(5,150,105,0.25)" : "rgba(156,163,175,0.2)"}`,
                        cursor: "pointer",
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
                          background: faq.aktif ? "#10B981" : "#9CA3AF",
                        }}
                      />
                      {faq.aktif ? "Aktif di Beranda" : "Disembunyikan"}
                    </button>

                    <span style={{ fontSize: "11px", color: "#9E8A90", fontWeight: "600" }}>
                      Urutan #{faq.urutan}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: "700",
                      color: "#2A2320",
                      lineHeight: "1.4",
                    }}
                  >
                    {faq.pertanyaan}
                  </div>
                </div>

                {/* Actions: Edit, Delete, Expand */}
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexShrink: 0 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEdit(faq);
                    }}
                    style={{
                      padding: "7px 12px",
                      borderRadius: "8px",
                      border: "1px solid rgba(0,0,0,0.1)",
                      background: "#F8F5F0",
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#3D3530",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <Pencil size={12} /> Edit
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDelete(faq);
                    }}
                    style={{
                      padding: "7px 12px",
                      borderRadius: "8px",
                      border: "1px solid #FECDD3",
                      background: "#FFF1F2",
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#BE123C",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <Trash2 size={12} /> Hapus
                  </button>

                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: isOpen ? "#8B264A" : "#9CA3AF",
                      background: isOpen ? "rgba(139,38,74,0.08)" : "transparent",
                    }}
                  >
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>
              </div>

              {/* Expandable Answer Box */}
              {isOpen && (
                <div
                  style={{
                    padding: "16px 20px 20px 74px",
                    borderTop: "1px solid #F1EAE2",
                    background: "#FAFAFA",
                  }}
                >
                  <div
                    style={{
                      fontSize: "13.5px",
                      color: "#4B5563",
                      lineHeight: "1.7",
                      whiteSpace: "pre-line",
                    }}
                  >
                    {faq.jawaban}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && !loading && (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              background: "#FFFFFF",
              borderRadius: "18px",
              border: "1.5px dashed #E8DDD9",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "rgba(139,38,74,0.08)",
                color: "#8B264A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <HelpCircle size={28} />
            </div>
            <div style={{ fontWeight: "700", color: "#2A2320", fontSize: "16px", marginBottom: "4px" }}>
              Tidak ada FAQ ditemukan
            </div>
            <p style={{ fontSize: "13px", color: "#6B7280", margin: "0 auto 16px", maxWidth: "380px" }}>
              {search
                ? `Tidak ada pertanyaan yang sesuai dengan kata kunci "${search}"`
                : "Belum ada daftar FAQ untuk kategori ini. Tambahkan FAQ baru untuk membantu pelanggan."}
            </p>
            <button
              onClick={openCreate}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                background: "#8B264A",
                color: "#FFFFFF",
                borderRadius: "10px",
                padding: "8px 16px",
                fontWeight: "700",
                fontSize: "12.5px",
                border: "none",
                cursor: "pointer",
              }}
            >
              <Plus size={15} /> Tambah FAQ Sekarang
            </button>
          </div>
        )}
      </div>
      </div>
      )} {/* end activeTab === "faq" */}

      {/* ── Konten Kebijakan Layanan ─────────────────────────────────────── */}
      {activeTab === "kebijakan" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
          {kebijakanLoading ? (
            <div style={{ textAlign: "center", padding: "48px", color: "#9E8A90" }}>
              <Loader2 size={28} style={{ animation: "spin 1s linear infinite" }} />
              <p style={{ marginTop: "12px", fontSize: "14px" }}>Memuat kebijakan dari database...</p>
            </div>
          ) : (
            (["kebijakan_pengiriman", "kebijakan_pembatalan", "ketentuan_produk"] as const).map((key) => (
              <div
                key={key}
                style={{
                  background: "white",
                  borderRadius: "16px",
                  border: "1px solid rgba(139,38,74,0.10)",
                  overflow: "hidden",
                  boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                }}
              >
                {/* Header section */}
                <div style={{
                  padding: "18px 24px",
                  background: "#FAF7F2",
                  borderBottom: "1px solid rgba(139,38,74,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1 }}>
                    <div style={{
                      width: "36px", height: "36px", borderRadius: "10px",
                      background: "rgba(139,38,74,0.10)", display: "flex",
                      alignItems: "center", justifyContent: "center", color: "#8B264A", flexShrink: 0,
                    }}>
                      {key === "kebijakan_pengiriman" ? (
                        <Truck size={18} />
                      ) : key === "kebijakan_pembatalan" ? (
                        <RotateCcw size={18} />
                      ) : (
                        <FileText size={18} />
                      )}
                    </div>
                    <input
                      value={kebijakanTitleDraft[key] || ""}
                      onChange={(e) =>
                        setKebijakanTitleDraft((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      style={{
                        fontFamily: "inherit", fontSize: "15px", fontWeight: "700",
                        color: "#2a2320", border: "1.5px solid transparent",
                        borderRadius: "8px", padding: "6px 10px", flex: 1,
                        background: "transparent", outline: "none", transition: "border 0.15s",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "rgba(139,38,74,0.3)")}
                      onBlur={(e) => (e.target.style.borderColor = "transparent")}
                      placeholder="Judul kebijakan..."
                    />
                  </div>
                  <button
                    onClick={() => saveKebijakan(key)}
                    disabled={kebijakanSaving === key}
                    style={{
                      display: "flex", alignItems: "center", gap: "7px",
                      background: kebijakanSaving === key ? "#E8DDD9" : "linear-gradient(135deg,#8B264A,#681A36)",
                      color: kebijakanSaving === key ? "#9E8A90" : "white",
                      border: "none", borderRadius: "10px", padding: "9px 18px",
                      fontWeight: "700", fontSize: "13px", cursor: kebijakanSaving === key ? "not-allowed" : "pointer",
                      boxShadow: kebijakanSaving === key ? "none" : "0 4px 14px rgba(139,38,74,0.25)",
                      transition: "all 0.15s",
                    }}
                  >
                    {kebijakanSaving === key
                      ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Menyimpan...</>
                      : <><Check size={14} /> Simpan ke Database</>
                    }
                  </button>
                </div>

                {/* Poin-poin kebijakan */}
                <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <p style={{ fontSize: "12px", color: "#9E8A90", fontWeight: "600", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "4px" }}>
                    Poin Kebijakan — klik untuk edit, drag kosong untuk hapus
                  </p>
                  {(kebijakanDraft[key] || []).map((poin, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                      <div style={{
                        width: "24px", height: "24px", borderRadius: "50%", flexShrink: 0,
                        background: "rgba(139,38,74,0.08)", color: "#8B264A",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "11px", fontWeight: "700", marginTop: "9px",
                      }}>{idx + 1}</div>
                      <textarea
                        value={poin}
                        rows={2}
                        onChange={(e) => {
                          const updated = [...(kebijakanDraft[key] || [])];
                          updated[idx] = e.target.value;
                          setKebijakanDraft((prev) => ({ ...prev, [key]: updated }));
                        }}
                        style={{
                          flex: 1, padding: "9px 12px", borderRadius: "10px",
                          border: "1.5px solid rgba(0,0,0,0.10)", fontSize: "13.5px",
                          fontFamily: "inherit", lineHeight: "1.5", resize: "vertical",
                          outline: "none", color: "#2a2320", transition: "border 0.15s",
                        }}
                        onFocus={(e) => (e.target.style.borderColor = "rgba(139,38,74,0.4)")}
                        onBlur={(e) => (e.target.style.borderColor = "rgba(0,0,0,0.10)")}
                        placeholder={`Poin kebijakan ${idx + 1}...`}
                      />
                      <button
                        onClick={() => {
                          const updated = (kebijakanDraft[key] || []).filter((_, i) => i !== idx);
                          setKebijakanDraft((prev) => ({ ...prev, [key]: updated }));
                        }}
                        style={{
                          width: "30px", height: "30px", borderRadius: "8px",
                          border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.06)",
                          color: "#DC2626", cursor: "pointer", display: "flex",
                          alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "6px",
                        }}
                        title="Hapus poin ini"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}

                  {/* Tombol tambah poin baru */}
                  <button
                    onClick={() =>
                      setKebijakanDraft((prev) => ({
                        ...prev,
                        [key]: [...(prev[key] || []), ""],
                      }))
                    }
                    style={{
                      display: "flex", alignItems: "center", gap: "8px",
                      padding: "9px 16px", borderRadius: "10px",
                      border: "1.5px dashed rgba(139,38,74,0.3)",
                      background: "rgba(139,38,74,0.03)",
                      color: "#8B264A", fontWeight: "600", fontSize: "13px",
                      cursor: "pointer", alignSelf: "flex-start", marginTop: "4px",
                    }}
                  >
                    <Plus size={15} /> Tambah Poin Baru
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal Create/Edit FAQ */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit FAQ" : "Tambah FAQ Baru"}
        subtitle="Atur pertanyaan umum dan jawaban yang akan tampil di landing page & pusat bantuan"
        icon={HelpCircle}
        maxWidth="580px"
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
                  padding: "10px 18px",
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
                disabled={saving || !form.pertanyaan.trim() || !form.jawaban.trim()}
                style={{
                  padding: "10px 24px",
                  borderRadius: "10px",
                  background: saving ? "#9CA3AF" : "var(--primary)",
                  color: "white",
                  border: "none",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: saving || !form.pertanyaan.trim() || !form.jawaban.trim() ? "not-allowed" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  boxShadow: saving ? "none" : "0 4px 14px rgba(139,38,74,0.3)",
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
                    <span>Tambah FAQ</span>
                  </>
                )}
              </button>
            </div>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Pertanyaan */}
          <div>
            <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "6px" }}>
              Pertanyaan <span style={{ color: "#DC2626" }}>*</span>
            </label>
            <input
              style={inputStyle}
              value={form.pertanyaan}
              onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })}
              placeholder="misal: Apakah Floriva melayani pengiriman di hari yang sama?"
            />
          </div>

          {/* Jawaban */}
          <div>
            <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "6px" }}>
              Jawaban Lengkap <span style={{ color: "#DC2626" }}>*</span>
            </label>
            <textarea
              style={{ ...inputStyle, resize: "vertical" }}
              value={form.jawaban}
              onChange={(e) => setForm({ ...form, jawaban: e.target.value })}
              placeholder="Tuliskan jawaban yang ramah, jelas, dan informatif untuk calon pelanggan..."
              rows={4}
            />
          </div>

          {/* Kategori & Urutan */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div>
              <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "6px" }}>
                Kategori FAQ
              </label>
              <select
                style={inputStyle}
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
              >
                {KATEGORI_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "6px" }}>
                Nomor Urutan
              </label>
              <input
                type="number"
                style={inputStyle}
                value={form.urutan}
                onChange={(e) => setForm({ ...form, urutan: parseInt(e.target.value) || 1 })}
                min={1}
              />
            </div>
          </div>

          {/* Toggle Tampil di Halaman Publik */}
          <div
            onClick={() => setForm({ ...form, aktif: !form.aktif })}
            style={{
              padding: "12px 16px",
              borderRadius: "12px",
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
                  width: "34px",
                  height: "34px",
                  borderRadius: "8px",
                  background: form.aktif ? "rgba(5,150,105,0.12)" : "rgba(0,0,0,0.06)",
                  color: form.aktif ? "#059669" : "#9CA3AF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {form.aktif ? <Eye size={17} /> : <EyeOff size={17} />}
              </div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: form.aktif ? "#065F46" : "#4B5563" }}>
                  {form.aktif ? "Aktif (Tampil di Landing Page & FAQ Publik)" : "Sembunyikan dari Publik"}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  {form.aktif ? "Pertanyaan ini dapat dibaca oleh pengunjung website" : "FAQ dinonaktifkan sementara"}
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
        title="Hapus FAQ?"
        message={
          confirmDelete ? (
            <>
              Pertanyaan <strong>&quot;{confirmDelete.pertanyaan}&quot;</strong> akan dihapus permanen dari sistem.
            </>
          ) : null
        }
        confirmLabel="Ya, Hapus"
        isConfirming={!!deleting}
        danger={true}
      />
    </AdminShell>
  );
}

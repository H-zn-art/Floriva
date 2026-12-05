"use client";

import { useState, useEffect } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminModal, { AdminConfirmModal } from "@/components/admin/AdminModal";
import { Plus, Pencil, Trash2, Flower2, GraduationCap, Package, Building2, Heart, X, Check, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminKategoriApi, Kategori } from "@/lib/api";

type KatItem = { id: string; name: string; slug: string; icon: string; description: string; productCount: number };

function getCategoryIcon(slug: string, size = 24) {
  switch (slug) {
    case "hand-bouquet": return <Flower2 size={size} color="#8B264A" />;
    case "buket-wisuda": return <GraduationCap size={size} color="#D97706" />;
    case "flower-box": return <Package size={size} color="#2563EB" />;
    case "standing-flower": return <Building2 size={size} color="#5B755D" />;
    case "bloom-box": return <Heart size={size} color="#E11D48" />;
    default: return <Flower2 size={size} color="#8B264A" />;
  }
}

const emptyForm = { nama: '', slug: '', deskripsi: '', gambar: '', aktif: true };

export default function AdminKategoriPage() {
  const { token } = useAuth();
  const [kategoriList, setKategoriList] = useState<KatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<KatItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<KatItem | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = () => {
    if (!token) return;
    setLoading(true);
    adminKategoriApi.getAll(token).then((data: Kategori[]) => {
      if (Array.isArray(data) && data.length > 0) {
        setKategoriList(data.map((k) => ({ id: k.id, name: k.nama, slug: k.slug, icon: k.slug, description: k.deskripsi || '', productCount: k._count?.produk || 0 })));
      }
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [token]);

  const openCreate = () => { setEditItem(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (item: KatItem) => {
    setEditItem(item);
    setForm({ nama: item.name, slug: item.slug, deskripsi: item.description, gambar: '', aktif: true });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!token || !form.nama.trim()) return;
    setSaving(true);
    try {
      const payload = { nama: form.nama, slug: form.slug || form.nama.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''), deskripsi: form.deskripsi, aktif: form.aktif };
      if (editItem) {
        await adminKategoriApi.update(token, editItem.id, payload);
        showToast('Kategori berhasil diperbarui');
      } else {
        await adminKategoriApi.create(token, payload);
        showToast('Kategori berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      showToast('Gagal menyimpan kategori', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (item: KatItem) => {
    if (!token) return;
    setDeleting(item.id);
    try {
      await adminKategoriApi.delete(token, item.id);
      showToast('Kategori berhasil dihapus');
      setConfirmDelete(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus kategori (mungkin masih ada produk terkait)', 'error');
    } finally { setDeleting(null); }
  };

  const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.12)", fontSize: "13px", fontFamily: "inherit", outline: "none", boxSizing: "border-box" as const };

  return (
    <AdminShell
      title="Manajemen Kategori Bunga"
      subtitle={`${kategoriList.length} kategori rangkaian aktif terdaftar`}
      actions={
        <button onClick={openCreate} className="btn btn-primary btn-sm" id="tambah-kategori-btn" style={{ display: "inline-flex", alignItems: "center", gap: "6px", borderRadius: "10px", padding: "8px 16px", fontWeight: "700", boxShadow: "0 4px 12px rgba(139,38,74,0.25)" }}>
          <Plus size={15} /> Tambah Kategori Baru
        </button>
      }
    >
      {toast && (
        <div style={{ position: "fixed", top: "20px", right: "20px", zIndex: 9999, background: toast.type === 'success' ? "#059669" : "#DC2626", color: "white", padding: "12px 20px", borderRadius: "12px", fontWeight: "600", fontSize: "13px", boxShadow: "0 8px 24px rgba(0,0,0,0.15)", display: "flex", alignItems: "center", gap: "8px" }}>
          <Check size={16} /> {toast.msg}
        </div>
      )}

      {loading && <div style={{ textAlign: "center", padding: "30px", color: "#9CA3AF" }}><Loader2 size={24} /></div>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "20px" }}>
        {kategoriList.map((cat, i) => (
          <div key={cat.id} style={{ background: "white", borderRadius: "20px", border: "1px solid rgba(139,38,74,0.08)", overflow: "hidden", boxShadow: "0 6px 20px rgba(61,53,48,0.04)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <div style={{ background: i % 2 === 0 ? "radial-gradient(ellipse at 80% 20%, rgba(139,38,74,0.12) 0%, transparent 70%), var(--neutral)" : "radial-gradient(ellipse at 80% 20%, rgba(91,117,93,0.15) 0%, transparent 70%), var(--neutral)", padding: "22px 20px", display: "flex", alignItems: "center", gap: "14px", borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
                <div style={{ width: "50px", height: "50px", borderRadius: "14px", background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.06)", flexShrink: 0 }}>
                  {getCategoryIcon(cat.slug)}
                </div>
                <div>
                  <div style={{ fontSize: "17px", fontWeight: "800", color: "#3D3530", fontFamily: "var(--font-playfair), serif" }}>{cat.name}</div>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>{cat.productCount} koleksi produk</div>
                </div>
              </div>
              <div style={{ padding: "20px" }}>
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ fontSize: "11px", fontWeight: "700", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "4px" }}>Deskripsi</div>
                  <div style={{ fontSize: "13px", color: "#4B5563", lineHeight: "1.6" }}>{cat.description || '-'}</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", padding: "10px 14px", background: "var(--neutral)", borderRadius: "10px" }}>
                  <div>
                    <div style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: "700", textTransform: "uppercase" }}>Slug URL</div>
                    <div style={{ fontSize: "12px", fontFamily: "monospace", color: "var(--primary)", fontWeight: "700", marginTop: "2px" }}>/{cat.slug}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: "700", textTransform: "uppercase" }}>Katalog</div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#3D3530", fontFamily: "var(--font-playfair), serif" }}>{cat.productCount} Buket</div>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: "0 20px 20px", display: "flex", gap: "8px" }}>
              <button onClick={() => openEdit(cat)} style={{ flex: 1, padding: "9px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.1)", background: "var(--neutral)", fontSize: "12px", fontWeight: "700", color: "#3D3530", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }} id={`edit-cat-${cat.id}`}>
                <Pencil size={13} /> Edit
              </button>
              <button onClick={() => setConfirmDelete(cat)} style={{ flex: 1, padding: "9px", borderRadius: "10px", border: "1px solid #FECDD3", background: "#FFF1F2", fontSize: "12px", fontWeight: "700", color: "#BE123C", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }} id={`delete-cat-${cat.id}`}>
                <Trash2 size={13} /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Create/Edit */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Kategori" : "Tambah Kategori Baru"}
        subtitle="Atur klasifikasi rangkaian bunga untuk katalog dan navigasi toko"
        icon={Flower2}
        maxWidth="500px"
        isSaving={saving}
        footer={
          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", width: "100%" }}>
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
              disabled={saving || !form.nama.trim()}
              style={{
                padding: "10px 22px",
                borderRadius: "10px",
                background: "#8B264A",
                color: "white",
                border: "none",
                fontSize: "13px",
                fontWeight: "700",
                cursor: saving || !form.nama.trim() ? "not-allowed" : "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {saving ? "Menyimpan..." : editItem ? "Simpan Perubahan" : "Tambah Kategori"}
            </button>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "6px" }}>
              Nama Kategori <span style={{ color: "#DC2626" }}>*</span>
            </label>
            <input
              style={inputStyle}
              value={form.nama}
              onChange={(e) =>
                setForm({
                  ...form,
                  nama: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
                })
              }
              placeholder="misal: Hand Bouquet, Buket Wisuda..."
            />
          </div>
          <div>
            <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "6px" }}>
              Slug URL
            </label>
            <input
              style={{ ...inputStyle, fontFamily: "monospace", fontSize: "12.5px" }}
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="hand-bouquet"
            />
            <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "4px" }}>
              Digunakan untuk URL katalog: /katalog?kategori=<strong>{form.slug || "slug"}</strong>
            </div>
          </div>
          <div>
            <label style={{ fontSize: "12.5px", fontWeight: "700", color: "#374151", display: "block", marginBottom: "6px" }}>
              Deskripsi
            </label>
            <textarea
              style={{ ...inputStyle, resize: "vertical" }}
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Deskripsi singkat kategori bunga ini..."
              rows={3}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input
              type="checkbox"
              id="aktif-kat"
              checked={form.aktif}
              onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
              style={{ width: "16px", height: "16px", cursor: "pointer" }}
            />
            <label htmlFor="aktif-kat" style={{ fontSize: "13px", fontWeight: "600", color: "#374151", cursor: "pointer" }}>
              Aktif (tampil di katalog dan landing page)
            </label>
          </div>
        </div>
      </AdminModal>

      {/* Modal Konfirmasi Hapus */}
      <AdminConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Hapus Kategori?"
        message={
          confirmDelete ? (
            <>
              Kategori <strong>&quot;{confirmDelete.name}&quot;</strong> akan dihapus. Produk dalam kategori ini tidak akan terhapus tetapi tidak terkategori.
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

"use client";

import { useState, useEffect } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminModal, { AdminConfirmModal } from "@/components/admin/AdminModal";
import { Plus, Pencil, Trash2, X, Check, Loader2, Tag, Calendar, DollarSign, Percent, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminPromosiApi, Promosi } from "@/lib/api";

type TabType = "Semua" | "Aktif" | "Berakhir";

function formatRupiah(val: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val);
}

function formatDate(str: string) {
  if (!str) return '-';
  return new Date(str).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

const emptyForm = {
  nama: '',
  tipe: 'PERSEN' as 'PERSEN' | 'NOMINAL',
  nilai: 0,
  kodeVoucher: '',
  minPembelian: 0,
  maxDiskon: 0,
  batasPenggunaan: 0,
  tanggalMulai: '',
  tanggalSelesai: '',
  aktif: true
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

export default function AdminPromoPage() {
  const { token } = useAuth();
  const [promoList, setPromoList] = useState<Promosi[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("Semua");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Promosi | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<Promosi | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getActiveToken = () => {
    if (token) return token;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  };

  const fetchData = () => {
    const activeToken = getActiveToken();
    if (!activeToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    adminPromosiApi.getAll(activeToken).then((data: Promosi[]) => {
      if (Array.isArray(data)) setPromoList(data);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [token]);

  const openCreate = () => {
    setEditItem(null);
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setForm({ ...emptyForm, tanggalMulai: today, tanggalSelesai: nextMonth });
    setModalOpen(true);
  };

  const openEdit = (item: Promosi) => {
    setEditItem(item);
    setForm({
      nama: item.nama,
      tipe: item.tipe,
      nilai: item.nilai,
      kodeVoucher: item.kodeVoucher || '',
      minPembelian: item.minPembelian || 0,
      maxDiskon: item.maxDiskon || 0,
      batasPenggunaan: item.batasPenggunaan || 0,
      tanggalMulai: item.tanggalMulai?.split('T')[0] || '',
      tanggalSelesai: item.tanggalSelesai?.split('T')[0] || '',
      aktif: item.aktif,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const activeToken = getActiveToken();
    if (!activeToken) {
      showToast("Sesi login tidak ditemukan. Silakan login kembali.", "error");
      return;
    }
    if (!form.nama.trim()) {
      showToast("Nama promosi wajib diisi", "error");
      return;
    }
    if (!form.nilai || Number(form.nilai) <= 0) {
      showToast("Nilai diskon harus lebih dari 0", "error");
      return;
    }
    if (!form.tanggalMulai || !form.tanggalSelesai) {
      showToast("Tanggal mulai dan selesai wajib diisi", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        maxDiskon: form.tipe === 'PERSEN' ? (form.maxDiskon ? Number(form.maxDiskon) : undefined) : undefined,
        batasPenggunaan: form.batasPenggunaan ? Number(form.batasPenggunaan) : undefined,
      };

      if (editItem) {
        await adminPromosiApi.update(activeToken, editItem.id, payload);
        showToast('Promosi berhasil diperbarui ✓');
      } else {
        await adminPromosiApi.create(activeToken, payload);
        showToast('Promosi baru berhasil ditambahkan! 🌸');
      }
      setModalOpen(false);
      fetchData();
    } catch {
      showToast('Gagal menyimpan promosi', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Promosi) => {
    const activeToken = getActiveToken();
    if (!activeToken) return;
    setDeleting(item.id);
    try {
      await adminPromosiApi.delete(activeToken, item.id);
      showToast('Promosi berhasil dihapus');
      setConfirmDelete(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus promosi', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const tabs: TabType[] = ["Semua", "Aktif", "Berakhir"];
  const now = new Date();
  const filtered = promoList.filter((p) => {
    if (activeTab === "Aktif") return p.aktif && new Date(p.tanggalSelesai) >= now;
    if (activeTab === "Berakhir") return !p.aktif || new Date(p.tanggalSelesai) < now;
    return true;
  });

  return (
    <AdminShell
      title="Manajemen Promosi & Voucher"
      subtitle={`${promoList.length} promosi · ${promoList.filter(p => p.aktif).length} aktif siap digunakan`}
      actions={
        <button
          onClick={openCreate}
          className="btn btn-primary btn-sm"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            borderRadius: "10px",
            padding: "8px 16px",
            fontWeight: "700",
            boxShadow: "0 4px 14px rgba(139,38,74,0.3)",
            cursor: "pointer",
          }}
        >
          <Plus size={15} /> Tambah Promo Baru
        </button>
      }
    >
      {toast && (
        <div style={{ position: "fixed", top: "24px", right: "24px", zIndex: 99999, background: toast.type === 'success' ? "#059669" : "#DC2626", color: "white", padding: "12px 20px", borderRadius: "12px", fontWeight: "600", fontSize: "13px", boxShadow: "0 10px 28px rgba(0,0,0,0.22)", display: "flex", alignItems: "center", gap: "8px" }}>
          <span>{toast.type === 'success' ? '✓' : '✗'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "7px 18px",
              borderRadius: "100px",
              border: activeTab === tab ? "none" : "1.5px solid rgba(0,0,0,0.08)",
              background: activeTab === tab ? "var(--primary)" : "white",
              color: activeTab === tab ? "white" : "#4B5563",
              fontSize: "12.5px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: activeTab === tab ? "0 2px 8px rgba(139,38,74,0.3)" : "none",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Grid Promosi Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {filtered.map((promo) => {
          const isExpired = new Date(promo.tanggalSelesai) < now;
          const usagePercent = promo.batasPenggunaan ? Math.round(((promo.totalDigunakan || 0) / promo.batasPenggunaan) * 100) : 0;

          return (
            <div
              key={promo.id}
              style={{
                background: "white",
                borderRadius: "18px",
                border: "1px solid rgba(139,38,74,0.08)",
                padding: "20px 24px",
                display: "flex",
                gap: "20px",
                alignItems: "center",
                boxShadow: "0 4px 18px rgba(61,53,48,0.04)",
                flexWrap: "wrap",
              }}
            >
              {/* Icon Badge */}
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "16px",
                  background: promo.tipe === 'PERSEN' ? "rgba(139,38,74,0.08)" : "rgba(91,117,93,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Tag size={24} color={promo.tipe === 'PERSEN' ? "#8B264A" : "#5B755D"} />
              </div>

              {/* Info Detail */}
              <div style={{ flex: 1, minWidth: "260px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                  <div style={{ fontSize: "16px", fontWeight: "800", color: "#2a2320" }}>{promo.nama}</div>
                  <span style={{ padding: "3px 9px", borderRadius: "100px", fontSize: "10.5px", fontWeight: "700", background: promo.aktif && !isExpired ? "#ECFDF5" : "#FEF2F2", color: promo.aktif && !isExpired ? "#059669" : "#DC2626" }}>
                    {promo.aktif && !isExpired ? 'Aktif' : (isExpired ? 'Berakhir' : 'Nonaktif')}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" }}>
                  {promo.kodeVoucher && (
                    <div style={{ background: "#F8F5F0", border: "1.5px dashed rgba(139,38,74,0.35)", borderRadius: "8px", padding: "4px 12px", fontSize: "13px", fontFamily: "monospace", fontWeight: "800", color: "#8B264A" }}>
                      {promo.kodeVoucher}
                    </div>
                  )}
                  <div style={{ fontSize: "20px", fontWeight: "800", color: "#8B264A", fontFamily: "var(--font-playfair), serif" }}>
                    {promo.tipe === 'PERSEN' ? `${promo.nilai}% OFF` : `${formatRupiah(promo.nilai)} OFF`}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#6B7280", flexWrap: "wrap" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <Calendar size={13} color="#9CA3AF" /> {formatDate(promo.tanggalMulai)} – {formatDate(promo.tanggalSelesai)}
                  </span>
                  <span>Min. Belanja: <strong>{formatRupiah(promo.minPembelian)}</strong></span>
                  {promo.maxDiskon ? <span>Maks: <strong>{formatRupiah(promo.maxDiskon)}</strong></span> : null}
                  {promo.batasPenggunaan ? <span>Klaim: <strong>{promo.totalDigunakan || 0}/{promo.batasPenggunaan}</strong></span> : null}
                </div>

                {promo.batasPenggunaan ? (
                  <div style={{ marginTop: "10px", height: "6px", background: "#F3F4F6", borderRadius: "100px", overflow: "hidden", maxWidth: "320px" }}>
                    <div style={{ height: "100%", width: `${Math.min(usagePercent, 100)}%`, background: usagePercent >= 90 ? "#DC2626" : "var(--primary)", borderRadius: "100px" }} />
                  </div>
                ) : null}
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                <button onClick={() => openEdit(promo)} style={{ padding: "8px 14px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.1)", background: "#F8F5F0", fontSize: "12px", fontWeight: "700", color: "#3D3530", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
                  <Pencil size={13} /> Edit
                </button>
                <button onClick={() => setConfirmDelete(promo)} style={{ padding: "8px 14px", borderRadius: "10px", border: "1px solid #FECDD3", background: "#FFF1F2", fontSize: "12px", fontWeight: "700", color: "#BE123C", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
                  <Trash2 size={13} /> Hapus
                </button>
              </div>
            </div>
          );
        })}

        {loading && promoList.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <Loader2 size={32} className="animate-spin" style={{ color: "var(--primary)", margin: "0 auto 12px" }} />
            <div style={{ fontSize: "14px", color: "#6B7280", fontWeight: "600" }}>Memuat data promosi...</div>
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: "20px", border: "1px solid rgba(0,0,0,0.06)" }}>
            <Tag size={40} style={{ marginBottom: "12px", opacity: 0.25, color: "var(--primary)" }} />
            <div style={{ fontWeight: "700", color: "#6B7280", fontSize: "14px" }}>Tidak ada promosi di tab ini</div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════
          MODAL CREATE / EDIT PROMOSI (PORTAL RAPI & TERSTRUKTUR)
      ══════════════════════════════════════════════════════ */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Promosi & Voucher" : "Tambah Promosi Baru"}
        subtitle="Atur ketentuan diskon, voucher belanja, dan periode promo"
        icon={Tag}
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
                    <span>Tambah Promo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* 1. Info Voucher */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--primary)", marginBottom: "12px" }}>
              1. Informasi Voucher
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={labelStyle}>
                  Nama Promosi <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  style={inputStyle}
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="misal: Promo Gajian, Diskon Hari Valentine"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={labelStyle}>Kode Kupon / Voucher</label>
                  <input
                    style={{ ...inputStyle, fontFamily: "monospace", textTransform: "uppercase", fontWeight: "700", color: "var(--primary)" }}
                    value={form.kodeVoucher}
                    onChange={(e) => setForm({ ...form, kodeVoucher: e.target.value.toUpperCase().replace(/\s+/g, '') })}
                    placeholder="FLORIVA20 (Opsional)"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Tipe Diskon</label>
                  <select
                    style={inputStyle}
                    value={form.tipe}
                    onChange={(e) => setForm({ ...form, tipe: e.target.value as 'PERSEN' | 'NOMINAL' })}
                  >
                    <option value="PERSEN">Persentase (%)</option>
                    <option value="NOMINAL">Nominal Potongan (Rp)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Nilai & Ketentuan */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--primary)", marginBottom: "12px" }}>
              2. Nilai & Ketentuan Potongan
            </div>

            <div style={{ display: "grid", gridTemplateColumns: form.tipe === 'PERSEN' ? "1fr 1fr 1fr" : "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={labelStyle}>
                  Nilai {form.tipe === 'PERSEN' ? '(%)' : '(Rp)'} <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="number"
                  style={inputStyle}
                  value={form.nilai || ''}
                  onChange={(e) => setForm({ ...form, nilai: parseInt(e.target.value) || 0 })}
                  placeholder={form.tipe === 'PERSEN' ? '20' : '50000'}
                  min={0}
                />
              </div>

              <div>
                <label style={labelStyle}>Min. Pembelian (Rp)</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={form.minPembelian || ''}
                  onChange={(e) => setForm({ ...form, minPembelian: parseInt(e.target.value) || 0 })}
                  placeholder="200000"
                  min={0}
                />
              </div>

              {form.tipe === 'PERSEN' && (
                <div>
                  <label style={labelStyle}>Maks. Diskon (Rp)</label>
                  <input
                    type="number"
                    style={inputStyle}
                    value={form.maxDiskon || ''}
                    onChange={(e) => setForm({ ...form, maxDiskon: parseInt(e.target.value) || 0 })}
                    placeholder="100000"
                    min={0}
                  />
                </div>
              )}
            </div>

            <div style={{ marginTop: "12px" }}>
              <label style={labelStyle}>Batas Penggunaan Voucher</label>
              <input
                type="number"
                style={inputStyle}
                value={form.batasPenggunaan || ''}
                onChange={(e) => setForm({ ...form, batasPenggunaan: parseInt(e.target.value) || 0 })}
                placeholder="100 (kosongkan atau 0 untuk unlimited)"
                min={0}
              />
              <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                Batas berapa kali voucher ini dapat diklaim seluruh pembeli
              </div>
            </div>
          </div>

          {/* 3. Periode & Status */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--primary)", marginBottom: "12px" }}>
              3. Periode & Status Voucher
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "14px" }}>
              <div>
                <label style={labelStyle}>
                  Tanggal Mulai <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="date"
                  style={inputStyle}
                  value={form.tanggalMulai}
                  onChange={(e) => setForm({ ...form, tanggalMulai: e.target.value })}
                />
              </div>

              <div>
                <label style={labelStyle}>
                  Tanggal Berakhir <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="date"
                  style={inputStyle}
                  value={form.tanggalSelesai}
                  onChange={(e) => setForm({ ...form, tanggalSelesai: e.target.value })}
                />
              </div>
            </div>

            {/* Switch card status */}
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
                    {form.aktif ? "Voucher Aktif & Siap Digunakan" : "Voucher Dinonaktifkan"}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    {form.aktif ? "Pelanggan dapat memasukkan kode promo ini saat checkout" : "Voucher tidak dapat dipakai transaksi"}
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
        </div>
      </AdminModal>

      {/* Modal Konfirmasi Hapus */}
      <AdminConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Hapus Promosi?"
        message={
          confirmDelete ? (
            <>
              Promosi <strong>&quot;{confirmDelete.nama}&quot;</strong> akan dihapus permanen dan tidak bisa digunakan pelanggan lagi.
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

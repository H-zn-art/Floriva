"use client";

import { useState, useEffect } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminModal, { AdminConfirmModal } from "@/components/admin/AdminModal";
import { formatDate } from "@/lib/admin-data";
import { Users, CheckCircle2, ShieldCheck, UserPlus, Pencil, Lock, Phone, Calendar, ClipboardList, X, Check, Loader2, Eye, EyeOff, Trash2, Mail, Shield } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminStafApi, User } from "@/lib/api";

type StafItem = {
  id: string; name: string; email: string; phone: string;
  role: "ADMIN" | "STAFF"; avatar: string; ordersHandled: number;
  activeOrders: number; completedOrders: number; isActive: boolean; joinDate: string;
};

const toStafItem = (s: User): StafItem => ({
  id: s.id, name: s.nama, email: s.email, phone: s.telepon || '-',
  role: s.role === 'ADMIN' ? 'ADMIN' : 'STAFF',
  avatar: s.nama.charAt(0).toUpperCase(),
  ordersHandled: 0, activeOrders: 0, completedOrders: 0,
  isActive: s.aktif, joinDate: s.createdAt,
});

const emptyForm = { nama: '', email: '', password: '', telepon: '', role: 'STAF' as 'ADMIN' | 'STAF', aktif: true };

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

export default function AdminStafPage() {
  const { token, user: currentUser } = useAuth();
  const [stafList, setStafList] = useState<StafItem[]>([]);
  const [apiLoaded, setApiLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<StafItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<StafItem | null>(null);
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

  const fetchData = async () => {
    const activeToken = getActiveToken();
    if (!activeToken) return;
    setLoading(true);
    try {
      const data: User[] = await adminStafApi.getAll(activeToken);
      if (Array.isArray(data)) {
        setStafList(data.map(toStafItem));
        setApiLoaded(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat data staf';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData(); }, [token]);

  const getOrderCount = (_staffId: string) => 0;
  const getCompletedCount = (_staffId: string) => 0;

  const openCreate = () => { setEditItem(null); setForm(emptyForm); setShowPassword(false); setModalOpen(true); };
  const openEdit = (item: StafItem) => {
    setEditItem(item);
    setForm({ nama: item.name, email: item.email, password: '', telepon: item.phone === '-' ? '' : item.phone, role: item.role === 'ADMIN' ? 'ADMIN' : 'STAF', aktif: item.isActive });
    setShowPassword(false);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const activeToken = getActiveToken();
    if (!activeToken) {
      showToast("Sesi login tidak ditemukan. Silakan login kembali.", "error");
      return;
    }
    if (!form.nama.trim() || !form.email.trim()) {
      showToast("Nama dan email staf wajib diisi", "error");
      return;
    }
    if (!editItem && !form.password.trim()) {
      showToast('Password wajib diisi untuk staf baru', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editItem) {
        await adminStafApi.update(activeToken, editItem.id, {
          nama: form.nama.trim(),
          email: form.email.trim(),
          telepon: form.telepon.trim() || undefined,
          aktif: isSelfUser(editItem) ? true : form.aktif,
        });
        if (form.password.trim()) {
          await adminStafApi.resetPassword(activeToken, editItem.id, form.password.trim());
        }
        showToast('Data tim berhasil diperbarui ✓');
      } else {
        await adminStafApi.create(activeToken, {
          nama: form.nama.trim(),
          email: form.email.trim(),
          password: form.password.trim(),
          telepon: form.telepon.trim() || undefined,
          role: 'STAF',
        });
        showToast('Staf baru berhasil ditambahkan! 🌸');
      }
      setModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan data staf';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const isSelfUser = (target: { id: string; email: string }) =>
    Boolean(
      (currentUser?.id && target.id === currentUser.id) ||
        (currentUser?.email && target.email.toLowerCase() === currentUser.email.toLowerCase())
    );

  const handleDelete = async (item: StafItem) => {
    if (isSelfUser(item)) {
      showToast('Anda tidak dapat menghapus atau menonaktifkan akun Anda sendiri.', 'error');
      setConfirmDelete(null);
      return;
    }
    const activeToken = getActiveToken();
    if (!activeToken) return;
    setDeleting(item.id);
    try {
      await adminStafApi.update(activeToken, item.id, { aktif: false });
      showToast(`Staf ${item.name} dinonaktifkan`);
      setConfirmDelete(null);
      fetchData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menonaktifkan staf';
      showToast(msg, 'error');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <AdminShell
      title="Manajemen Staf & Hak Akses"
      subtitle={`${stafList.filter((s) => s.isActive).length} staf aktif mengelola operasional Floriva`}
      actions={
        <button
          onClick={openCreate}
          className="btn btn-primary btn-sm"
          id="tambah-staf-btn"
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
          <UserPlus size={15} /> <span>Tambah Staf Baru</span>
        </button>
      }
    >
      {toast && (
        <div style={{ position: "fixed", top: "24px", right: "24px", zIndex: 99999, background: toast.type === 'success' ? "#059669" : "#DC2626", color: "white", padding: "12px 20px", borderRadius: "12px", fontWeight: "600", fontSize: "13px", boxShadow: "0 10px 28px rgba(0,0,0,0.22)", display: "flex", alignItems: "center", gap: "8px" }}>
          <span>{toast.type === 'success' ? '✓' : '✗'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Summary Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "24px" }}>
        {[
          { label: "Total Anggota Tim", value: stafList.length, icon: Users, color: "var(--primary)", bg: "rgba(139,38,74,0.08)" },
          { label: "Staf Aktif Operasional", value: stafList.filter((s) => s.isActive).length, icon: CheckCircle2, color: "#059669", bg: "rgba(16,185,129,0.08)" },
          { label: "Hak Akses Admin", value: stafList.filter((s) => s.role === "ADMIN").length, icon: ShieldCheck, color: "#6D28D9", bg: "rgba(109,40,217,0.08)" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} style={{ background: "white", borderRadius: "18px", padding: "20px 24px", border: "1px solid rgba(139,38,74,0.08)", display: "flex", alignItems: "center", gap: "16px", boxShadow: "0 4px 18px rgba(61,53,48,0.03)" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: stat.bg, display: "flex", alignItems: "center", justifyContent: "center", color: stat.color, flexShrink: 0 }}>
                <Icon size={22} />
              </div>
              <div>
                <div style={{ fontSize: "22px", fontWeight: "800", color: "#2a2320", fontFamily: "var(--font-playfair), serif", lineHeight: 1.1 }}>{stat.value}</div>
                <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "3px", fontWeight: "500" }}>{stat.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid Kartu Staf */}
      {loading && stafList.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <Loader2 size={32} className="animate-spin" style={{ color: "var(--primary)", margin: "0 auto 12px" }} />
          <div style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: "600" }}>
            Memuat data anggota staf...
          </div>
        </div>
      ) : stafList.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: "20px", border: "1px dashed rgba(139,38,74,0.2)" }}>
          <Users size={40} style={{ color: "#D1D5DB", margin: "0 auto 12px" }} />
          <div style={{ fontSize: "16px", fontWeight: "700", color: "#374151" }}>Belum Ada Staf</div>
          <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
            Silakan tambah staf baru untuk mengelola operasional Floriva.
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "18px" }}>
          {stafList.map((staff) => {
            const orderCount = staff.ordersHandled || getOrderCount(staff.id);
            const completedCount = staff.completedOrders || getCompletedCount(staff.id);
            const isSelf = isSelfUser(staff);

            return (
              <div
                key={staff.id}
                style={{
                  background: "white",
                  borderRadius: "20px",
                  border: "1px solid rgba(139,38,74,0.08)",
                  padding: "24px",
                  boxShadow: "0 4px 18px rgba(61,53,48,0.04)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  {/* Header card staf */}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", marginBottom: "18px" }}>
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "14px",
                        background: staff.role === "ADMIN" ? "linear-gradient(135deg, #8B264A 0%, #681A36 100%)" : "linear-gradient(135deg, #2a2320 0%, #3D3530 100%)",
                        color: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "17px",
                        fontWeight: "800",
                        flexShrink: 0,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                      }}
                    >
                      {staff.avatar}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "15px", fontWeight: "800", color: "#2a2320" }}>{staff.name}</span>
                        {isSelf && (
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: "700",
                              padding: "2px 7px",
                              borderRadius: "100px",
                              background: "rgba(139,38,74,0.08)",
                              color: "var(--primary)",
                            }}
                          >
                            Akun Anda
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: "12px", color: "#6B7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{staff.email}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
                      <span style={{ fontSize: "10px", fontWeight: "700", padding: "3px 8px", borderRadius: "100px", background: staff.role === "ADMIN" ? "rgba(139,38,74,0.1)" : "rgba(91,117,93,0.12)", color: staff.role === "ADMIN" ? "var(--primary)" : "var(--secondary-dark)" }}>
                        {staff.role === "ADMIN" ? "Admin" : "Florist"}
                      </span>
                      <span style={{ fontSize: "10px", fontWeight: "700", color: staff.isActive ? "#059669" : "#9CA3AF" }}>
                        ● {staff.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                  </div>

                  {/* Detail mini info grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "18px" }}>
                    {[
                      { icon: Phone, value: staff.phone, label: "Telepon" },
                      { icon: Calendar, value: formatDate(staff.joinDate), label: "Bergabung" },
                      { icon: ClipboardList, value: `${orderCount} pesanan`, label: "Ditangani" },
                      { icon: CheckCircle2, value: `${completedCount} selesai`, label: "Completed" },
                    ].map((info) => {
                      const Icon = info.icon;
                      return (
                        <div key={info.label} style={{ background: "#F8F5F0", borderRadius: "10px", padding: "10px 12px", display: "flex", alignItems: "center", gap: "8px" }}>
                          <Icon size={14} color="#9CA3AF" />
                          <div>
                            <div style={{ fontSize: "10.5px", color: "#9CA3AF", fontWeight: "600" }}>{info.label}</div>
                            <div style={{ fontSize: "12px", color: "#3D3530", fontWeight: "700", marginTop: "1px" }}>{info.value}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => openEdit(staff)} style={{ flex: 1, padding: "9px", borderRadius: "10px", border: "1px solid rgba(0,0,0,0.1)", background: "#F8F5F0", fontSize: "12px", fontWeight: "700", color: "#3D3530", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                    <Pencil size={13} /> Edit Profil
                  </button>
                  {staff.isActive && !isSelf && (
                    <button onClick={() => setConfirmDelete(staff)} style={{ padding: "9px 12px", borderRadius: "10px", border: "1px solid #FECDD3", background: "#FFF1F2", fontSize: "12px", fontWeight: "700", color: "#BE123C", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }} title="Nonaktifkan Staf">
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          MODAL CREATE / EDIT STAF (PORTAL RAPI & TERSTRUKTUR)
      ══════════════════════════════════════════════════════ */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Data Anggota Staf" : "Tambah Anggota Staf Baru"}
        subtitle="Atur akun staf, hak akses, dan kredensial login operasional"
        icon={Users}
        maxWidth="600px"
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
                disabled={saving || !form.nama.trim() || !form.email.trim()}
                style={{
                  padding: "10px 24px",
                  borderRadius: "10px",
                  border: "none",
                  background: saving ? "#9CA3AF" : "var(--primary)",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: saving || !form.nama.trim() || !form.email.trim() ? "not-allowed" : "pointer",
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
                    <UserPlus size={16} />
                    <span>Tambah Staf</span>
                  </>
                )}
              </button>
            </div>
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* 1. Informasi Profil */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--primary)", marginBottom: "12px" }}>
              1. Informasi Profil & Kontak
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              <div>
                <label style={labelStyle}>
                  Nama Lengkap <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  style={inputStyle}
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="misal: Rina Kusuma"
                />
              </div>

              <div>
                <label style={labelStyle}>No. WhatsApp / Telepon</label>
                <input
                  style={inputStyle}
                  value={form.telepon}
                  onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                  placeholder="08123456789"
                />
              </div>

              <div>
                <label style={labelStyle}>
                  Alamat Email <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="email"
                  style={inputStyle}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="nama@floriva.id"
                />
              </div>

              <div>
                <label style={labelStyle}>Peran / Hak Akses</label>
                <div
                  style={{
                    ...inputStyle,
                    background: "#F8F5F0",
                    color: "#4B5563",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    {editItem?.role === "ADMIN" ? "Administrator" : "Staf / Florist"}
                  </span>
                  <span
                    style={{
                      fontSize: "10.5px",
                      fontWeight: "700",
                      padding: "2px 8px",
                      borderRadius: "100px",
                      background: editItem?.role === "ADMIN" ? "rgba(139,38,74,0.1)" : "rgba(91,117,93,0.12)",
                      color: editItem?.role === "ADMIN" ? "var(--primary)" : "var(--secondary-dark)",
                    }}
                  >
                    {editItem?.role === "ADMIN" ? "ADMIN" : "STAF"}
                  </span>
                </div>
                {!editItem && (
                  <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                    Penambahan akun baru hanya untuk peran Staf / Florist.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 2. Keamanan Akun */}
          <div>
            <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--primary)", marginBottom: "12px" }}>
              2. Kredensial Keamanan
            </div>

            <div>
              <label style={labelStyle}>
                {editItem ? "Ganti Kata Sandi (Kosongkan jika tidak diganti)" : "Kata Sandi Akun *"}
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  style={{ ...inputStyle, paddingRight: "44px" }}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editItem ? "Masukkan sandi baru jika ingin diubah" : "Minimal 6 karakter"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#9CA3AF",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                Gunakan kombinasi huruf dan angka agar akun staf tetap aman
              </div>
            </div>
          </div>

          {/* 3. Status Staf (Khusus Edit, terkunci untuk akun sendiri) */}
          {editItem && (
            <div>
              <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--primary)", marginBottom: "12px" }}>
                3. Status Akses
              </div>

              {isSelfUser(editItem) ? (
                <div
                  style={{
                    padding: "13px 16px",
                    borderRadius: "14px",
                    border: "1px solid rgba(139,38,74,0.18)",
                    background: "rgba(139,38,74,0.04)",
                    fontSize: "12.5px",
                    color: "#4B5563",
                    fontWeight: "600",
                  }}
                >
                  Akun Administrator yang sedang login tidak dapat dinonaktifkan atau dihapus sendiri.
                </div>
              ) : (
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
                      {form.aktif ? "Akun Staf Aktif" : "Akun Staf Dinonaktifkan"}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                      {form.aktif ? "Staf dapat login dan memproses pesanan" : "Staf diblokir sementara dari sistem"}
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
              )}
            </div>
          )}
        </div>
      </AdminModal>

      {/* Modal Konfirmasi Nonaktifkan */}
      <AdminConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Nonaktifkan Staf?"
        message={
          confirmDelete ? (
            <>
              <strong>{confirmDelete.name}</strong> tidak akan bisa login ke sistem. Data pesanan yang sudah ditangani tetap tersimpan aman.
            </>
          ) : null
        }
        confirmLabel="Ya, Nonaktifkan"
        isConfirming={!!deleting}
        danger={true}
      />
    </AdminShell>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { useAuth } from "@/lib/auth-context";
import { adminPengaturanApi } from "@/lib/api";
import {
  Store,
  MessageSquare,
  Clock,
  Save,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Info,
} from "lucide-react";

// ── Key konstanta pengaturan ──────────────────────────────────────────────────
const KEYS = {
  // Informasi Toko
  NAMA_TOKO: "nama_toko",
  TAGLINE: "tagline",
  EMAIL: "email_toko",
  WHATSAPP: "nomor_whatsapp",
  INSTAGRAM: "instagram",
  ALAMAT: "alamat_toko",
  DESKRIPSI: "deskripsi_toko",
  // Template WA
  WA_TEMPLATE: "wa_template_pesan",
  // Jam Operasional
  JAM_SENIN_JUMAT_BUKA: "jam_senin_jumat_buka",
  JAM_SENIN_JUMAT_TUTUP: "jam_senin_jumat_tutup",
  JAM_SABTU_BUKA: "jam_sabtu_buka",
  JAM_SABTU_TUTUP: "jam_sabtu_tutup",
  JAM_MINGGU_BUKA: "jam_minggu_buka",
  JAM_MINGGU_TUTUP: "jam_minggu_tutup",
  BUKA_SENIN_JUMAT: "buka_senin_jumat",
  BUKA_SABTU: "buka_sabtu",
  BUKA_MINGGU: "buka_minggu",
};

const DEFAULT: Record<string, string> = {
  [KEYS.NAMA_TOKO]: "Floriva",
  [KEYS.TAGLINE]: "Flowers for Every Feeling",
  [KEYS.EMAIL]: "hello@floriva.id",
  [KEYS.WHATSAPP]: "628123456789",
  [KEYS.INSTAGRAM]: "@floriva.official",
  [KEYS.ALAMAT]: "Jakarta, Indonesia",
  [KEYS.DESKRIPSI]:
    "Floriva adalah butik bunga dan hadiah online kurasi premium yang menghadirkan keindahan rangkaian bunga segar untuk setiap momen bermakna Anda.",
  [KEYS.WA_TEMPLATE]:
    "Halo Floriva!\n\nSaya ingin memesan rangkaian bunga:\n- Produk: {product_name}\n- Variasi: {variant_name}\n- Harga: {price}\n\nMohon info jadwal pengiriman dan ketersediaan stok.\nTerima kasih!",
  [KEYS.JAM_SENIN_JUMAT_BUKA]: "08:00",
  [KEYS.JAM_SENIN_JUMAT_TUTUP]: "20:00",
  [KEYS.JAM_SABTU_BUKA]: "08:00",
  [KEYS.JAM_SABTU_TUTUP]: "18:00",
  [KEYS.JAM_MINGGU_BUKA]: "09:00",
  [KEYS.JAM_MINGGU_TUTUP]: "17:00",
  [KEYS.BUKA_SENIN_JUMAT]: "true",
  [KEYS.BUKA_SABTU]: "true",
  [KEYS.BUKA_MINGGU]: "true",
};

type Tab = "toko" | "whatsapp" | "jadwal";

const TABS: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: "toko", icon: Store, label: "Informasi Toko" },
  { id: "whatsapp", icon: MessageSquare, label: "Template Pesan WhatsApp" },
  { id: "jadwal", icon: Clock, label: "Jadwal & Jam Operasional" },
];

export default function AdminPengaturanPage() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("toko");
  const [values, setValues] = useState<Record<string, string>>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // ── Load dari API ─────────────────────────────────────────────────────────
  const fetchSettings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await adminPengaturanApi.getAll(token);
      const merged = { ...DEFAULT };
      data.forEach((item) => {
        merged[item.kunci] = item.nilai;
      });
      setValues(merged);
    } catch {
      // Pakai default jika API belum punya data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // ── Helper ────────────────────────────────────────────────────────────────
  const set = (kunci: string, nilai: string) =>
    setValues((prev) => ({ ...prev, [kunci]: nilai }));

  // ── Simpan ke API ─────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const dtos = Object.entries(values).map(([kunci, nilai]) => ({ kunci, nilai }));
      await adminPengaturanApi.upsertMany(token, dtos);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err?.message || "Gagal menyimpan pengaturan.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => setValues(DEFAULT);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <AdminShell
      title="Pengaturan Toko & Preferensi"
      subtitle="Kelola profil Floriva, template komunikasi pelanggan, dan parameter operasional"
      actions={
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {saveSuccess && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                borderRadius: "10px",
                background: "rgba(5,150,105,0.1)",
                color: "#059669",
                fontSize: "13px",
                fontWeight: "700",
              }}
            >
              <CheckCircle2 size={15} />
              Tersimpan!
            </div>
          )}
          <button
            onClick={handleReset}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: "13px" }}
            disabled={saving}
          >
            Reset Default
          </button>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="btn btn-primary btn-sm"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 20px",
              fontWeight: "700",
            }}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      }
    >
      {/* Error banner */}
      {saveError && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 16px",
            borderRadius: "12px",
            background: "rgba(220,38,38,0.08)",
            border: "1px solid rgba(220,38,38,0.2)",
            color: "#DC2626",
            fontSize: "13px",
            marginBottom: "20px",
          }}
        >
          <AlertCircle size={16} />
          {saveError}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "24px" }}>
        {/* ── Sidebar nav ── */}
        <div
          style={{
            background: "white",
            borderRadius: "18px",
            border: "1px solid rgba(139,38,74,0.08)",
            padding: "10px",
            height: "fit-content",
            boxShadow: "0 2px 10px rgba(61,53,48,0.04)",
          }}
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "11px 14px",
                  borderRadius: "12px",
                  border: "none",
                  background: active ? "rgba(139,38,74,0.08)" : "transparent",
                  color: active ? "#8B264A" : "var(--text-secondary)",
                  fontSize: "13px",
                  fontWeight: active ? "700" : "500",
                  cursor: "pointer",
                  textAlign: "left",
                  marginBottom: "4px",
                  transition: "all 0.15s ease",
                }}
              >
                <Icon size={16} strokeWidth={active ? 2.5 : 2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Konten ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {loading ? (
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                padding: "60px",
                textAlign: "center",
                color: "var(--text-muted)",
                border: "1px solid rgba(139,38,74,0.08)",
              }}
            >
              <Loader2 size={32} className="animate-spin" style={{ margin: "0 auto 12px", display: "block", color: "#8B264A" }} />
              Memuat pengaturan...
            </div>
          ) : (
            <>
              {/* ══ TAB: Informasi Toko ══ */}
              {activeTab === "toko" && (
                <div
                  style={{
                    background: "white",
                    borderRadius: "20px",
                    border: "1px solid rgba(139,38,74,0.08)",
                    overflow: "hidden",
                    boxShadow: "0 4px 20px rgba(61,53,48,0.04)",
                  }}
                >
                  {/* Header */}
                  <div
                    style={{
                      padding: "20px 24px",
                      borderBottom: "1px solid rgba(139,38,74,0.08)",
                      background: "#FDFBF9",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        width: "36px", height: "36px", borderRadius: "10px",
                        background: "rgba(139,38,74,0.1)", color: "#8B264A",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Store size={18} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#3D3530", margin: 0 }}>
                        Informasi Toko
                      </h3>
                      <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "2px 0 0" }}>
                        Informasi dasar Floriva yang tampil di halaman storefront
                      </p>
                    </div>
                  </div>

                  <div style={{ padding: "24px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
                      {[
                        { label: "Nama Toko", kunci: KEYS.NAMA_TOKO, type: "text" },
                        { label: "Tagline", kunci: KEYS.TAGLINE, type: "text" },
                        { label: "Email Toko", kunci: KEYS.EMAIL, type: "email" },
                        { label: "No. WhatsApp Utama", kunci: KEYS.WHATSAPP, type: "text" },
                        { label: "Instagram", kunci: KEYS.INSTAGRAM, type: "text" },
                        { label: "Alamat Toko", kunci: KEYS.ALAMAT, type: "text" },
                      ].map((field) => (
                        <div key={field.kunci}>
                          <label
                            style={{
                              display: "block", fontSize: "12px", fontWeight: "700",
                              color: "#3D3530", marginBottom: "6px",
                            }}
                          >
                            {field.label}
                          </label>
                          <input
                            type={field.type}
                            value={values[field.kunci] ?? ""}
                            onChange={(e) => set(field.kunci, e.target.value)}
                            className="input-floriva"
                            style={{ fontSize: "13px" }}
                          />
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: "18px" }}>
                      <label
                        style={{
                          display: "block", fontSize: "12px", fontWeight: "700",
                          color: "#3D3530", marginBottom: "6px",
                        }}
                      >
                        Deskripsi Toko
                      </label>
                      <textarea
                        value={values[KEYS.DESKRIPSI] ?? ""}
                        onChange={(e) => set(KEYS.DESKRIPSI, e.target.value)}
                        className="input-floriva"
                        rows={3}
                        style={{ fontSize: "13px", resize: "vertical", minHeight: "80px", lineHeight: "1.5" }}
                      />
                    </div>

                    <div
                      style={{
                        marginTop: "16px",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        background: "rgba(139,38,74,0.05)",
                        border: "1px solid rgba(139,38,74,0.12)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "8px",
                        fontSize: "12px",
                        color: "#6B5660",
                      }}
                    >
                      <Info size={14} style={{ marginTop: "1px", flexShrink: 0 }} />
                      Nomor WhatsApp ditulis tanpa tanda + atau 0 di awal, contoh: <strong>628123456789</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* ══ TAB: Template WhatsApp ══ */}
              {activeTab === "whatsapp" && (
                <div
                  style={{
                    background: "white",
                    borderRadius: "20px",
                    border: "1px solid rgba(139,38,74,0.08)",
                    overflow: "hidden",
                    boxShadow: "0 4px 20px rgba(61,53,48,0.04)",
                  }}
                >
                  <div
                    style={{
                      padding: "20px 24px",
                      borderBottom: "1px solid rgba(139,38,74,0.08)",
                      background: "#FDFBF9",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        width: "36px", height: "36px", borderRadius: "10px",
                        background: "rgba(37,211,102,0.12)", color: "#25D366",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <MessageSquare size={18} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#3D3530", margin: 0 }}>
                        Template Pesan WhatsApp
                      </h3>
                      <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "2px 0 0" }}>
                        Pesan terstruktur otomatis saat pelanggan klik &ldquo;Pesan via WhatsApp&rdquo;
                      </p>
                    </div>
                  </div>

                  <div style={{ padding: "24px" }}>
                    <div style={{ marginBottom: "16px" }}>
                      <label
                        style={{
                          display: "block", fontSize: "12px", fontWeight: "700",
                          color: "#3D3530", marginBottom: "6px",
                        }}
                      >
                        Format Pesan Checkout Produk
                      </label>
                      <textarea
                        value={values[KEYS.WA_TEMPLATE] ?? ""}
                        onChange={(e) => set(KEYS.WA_TEMPLATE, e.target.value)}
                        className="input-floriva"
                        rows={10}
                        style={{
                          fontSize: "13px", fontFamily: "monospace",
                          resize: "vertical", lineHeight: "1.6",
                        }}
                      />
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "8px" }}>
                        Variabel dinamis:{" "}
                        {["{product_name}", "{variant_name}", "{price}", "{product_code}"].map((v) => (
                          <code
                            key={v}
                            style={{
                              background: "rgba(139,38,74,0.08)", padding: "1px 6px",
                              borderRadius: "4px", marginRight: "6px", fontSize: "11px",
                            }}
                          >
                            {v}
                          </code>
                        ))}
                      </div>
                    </div>

                    {/* Preview */}
                    <div style={{ marginTop: "20px" }}>
                      <div
                        style={{
                          fontSize: "12px", fontWeight: "700", color: "#3D3530", marginBottom: "10px",
                        }}
                      >
                        Preview Pesan
                      </div>
                      <div
                        style={{
                          padding: "16px",
                          borderRadius: "14px",
                          background: "#DCF8C6",
                          fontFamily: "monospace",
                          fontSize: "13px",
                          lineHeight: "1.6",
                          whiteSpace: "pre-wrap",
                          border: "1px solid rgba(37,211,102,0.3)",
                          color: "#1a1a1a",
                        }}
                      >
                        {(values[KEYS.WA_TEMPLATE] ?? "")
                          .replace("{product_name}", "Bunga Mawar Premium")
                          .replace("{variant_name}", "Standar")
                          .replace("{price}", "Rp 185.000")
                          .replace("{product_code}", "FLV-001")}
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: "16px",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        background: "rgba(37,211,102,0.08)",
                        border: "1px solid rgba(37,211,102,0.25)",
                        fontSize: "12px",
                        color: "#166534",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <CheckCircle2 size={15} color="#25D366" />
                      Template ini akan diisi secara realtime saat pelanggan memesan dan membuka dialog chat WhatsApp Floriva.
                    </div>
                  </div>
                </div>
              )}

              {/* ══ TAB: Jadwal & Jam Operasional ══ */}
              {activeTab === "jadwal" && (
                <div
                  style={{
                    background: "white",
                    borderRadius: "20px",
                    border: "1px solid rgba(139,38,74,0.08)",
                    overflow: "hidden",
                    boxShadow: "0 4px 20px rgba(61,53,48,0.04)",
                  }}
                >
                  <div
                    style={{
                      padding: "20px 24px",
                      borderBottom: "1px solid rgba(139,38,74,0.08)",
                      background: "#FDFBF9",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        width: "36px", height: "36px", borderRadius: "10px",
                        background: "rgba(91,117,93,0.12)", color: "#5B755D",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Clock size={18} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#3D3530", margin: 0 }}>
                        Jadwal & Jam Operasional
                      </h3>
                      <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "2px 0 0" }}>
                        Pengaturan jam buka toko dan waktu melayani pesanan
                      </p>
                    </div>
                  </div>

                  <div style={{ padding: "24px" }}>
                    {[
                      {
                        day: "Senin – Jumat",
                        bukaKey: KEYS.JAM_SENIN_JUMAT_BUKA,
                        tutupKey: KEYS.JAM_SENIN_JUMAT_TUTUP,
                        aktifKey: KEYS.BUKA_SENIN_JUMAT,
                      },
                      {
                        day: "Sabtu",
                        bukaKey: KEYS.JAM_SABTU_BUKA,
                        tutupKey: KEYS.JAM_SABTU_TUTUP,
                        aktifKey: KEYS.BUKA_SABTU,
                      },
                      {
                        day: "Minggu & Hari Libur",
                        bukaKey: KEYS.JAM_MINGGU_BUKA,
                        tutupKey: KEYS.JAM_MINGGU_TUTUP,
                        aktifKey: KEYS.BUKA_MINGGU,
                      },
                    ].map((item, i, arr) => {
                      const isOpen = values[item.aktifKey] !== "false";
                      return (
                        <div
                          key={item.day}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                            padding: "16px 0",
                            borderBottom: i < arr.length - 1 ? "1px solid rgba(139,38,74,0.06)" : "none",
                            flexWrap: "wrap",
                            opacity: isOpen ? 1 : 0.5,
                            transition: "opacity 0.2s",
                          }}
                        >
                          <div
                            style={{
                              width: "180px", fontSize: "13px", fontWeight: "700", color: "#3D3530",
                            }}
                          >
                            {item.day}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <input
                              type="time"
                              value={values[item.bukaKey] ?? "08:00"}
                              onChange={(e) => set(item.bukaKey, e.target.value)}
                              disabled={!isOpen}
                              className="input-floriva"
                              style={{ width: "110px", fontSize: "13px" }}
                            />
                            <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>–</span>
                            <input
                              type="time"
                              value={values[item.tutupKey] ?? "20:00"}
                              onChange={(e) => set(item.tutupKey, e.target.value)}
                              disabled={!isOpen}
                              className="input-floriva"
                              style={{ width: "110px", fontSize: "13px" }}
                            />
                          </div>
                          <label
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "12px",
                              fontWeight: "600",
                              color: isOpen ? "#059669" : "#9CA3AF",
                              cursor: "pointer",
                              marginLeft: "auto",
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isOpen}
                              onChange={(e) =>
                                set(item.aktifKey, e.target.checked ? "true" : "false")
                              }
                            />
                            {isOpen ? "Buka" : "Tutup"}
                          </label>
                        </div>
                      );
                    })}

                    <div
                      style={{
                        marginTop: "20px",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        background: "rgba(91,117,93,0.07)",
                        border: "1px solid rgba(91,117,93,0.2)",
                        fontSize: "12px",
                        color: "#3D5C3F",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "8px",
                      }}
                    >
                      <Info size={14} style={{ marginTop: "1px", flexShrink: 0 }} />
                      Jam operasional ini ditampilkan di halaman beranda sebagai panduan pelanggan untuk mengetahui kapan Floriva siap melayani pesanan.
                    </div>
                  </div>
                </div>
              )}

              {/* Footer aksi */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  paddingBottom: "20px",
                }}
              >
                <button
                  onClick={handleReset}
                  className="btn btn-ghost"
                  style={{ padding: "10px 20px" }}
                  disabled={saving}
                >
                  Reset Default
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || loading}
                  className="btn btn-primary"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 24px",
                  }}
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

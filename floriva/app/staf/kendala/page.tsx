"use client";

import StafShell from "@/components/staf/StafShell";
import { stafKendalaApi, stafPesananApi, Kendala, Pesanan } from "@/lib/api";
import { Plus, CheckCircle, AlertTriangle, RefreshCw, Loader2 } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

type FilterType = "Semua" | "Belum Selesai" | "Sudah Selesai";

function formatDateTime(isoStr: string) {
  const d = new Date(isoStr);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Modal laporkan kendala baru
function ModalLaporKendala({
  token,
  onClose,
  onSuccess,
}: {
  token: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [pesananId, setPesananId] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [myOrders, setMyOrders] = useState<Pesanan[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    stafPesananApi
      .getMyOrders(token)
      .then((data) => {
        if (Array.isArray(data)) {
          setMyOrders(data);
          if (data.length > 0) setPesananId(data[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pesananId.trim() || !deskripsi.trim()) {
      setError("Pilih pesanan dan tuliskan deskripsi kendala.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await stafPesananApi.laporKendala(token, pesananId.trim(), deskripsi.trim());
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal melaporkan kendala.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "white",
          borderRadius: "20px",
          padding: "32px",
          width: "100%",
          maxWidth: "480px",
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          style={{
            fontSize: "16px",
            fontWeight: "800",
            color: "#3D3530",
            marginBottom: "20px",
          }}
        >
          Laporkan Kendala Baru
        </h3>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "700", color: "#6B5660", display: "block", marginBottom: "6px" }}>
              Pilih Pesanan
            </label>
            {loadingOrders ? (
              <div style={{ fontSize: "13px", color: "#9CA3AF" }}>Memuat daftar pesanan Anda...</div>
            ) : myOrders.length > 0 ? (
              <select
                value={pesananId}
                onChange={(e) => setPesananId(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(91,117,93,0.25)",
                  fontSize: "13.5px",
                  outline: "none",
                  boxSizing: "border-box",
                  background: "white",
                }}
              >
                {myOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    #{o.nomorPesanan} - {o.namaPelanggan} ({o.statusPesanan})
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={pesananId}
                onChange={(e) => setPesananId(e.target.value)}
                placeholder="Masukkan ID Pesanan..."
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(91,117,93,0.25)",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            )}
          </div>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "700", color: "#6B5660", display: "block", marginBottom: "6px" }}>
              Deskripsi Kendala
            </label>
            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              rows={4}
              placeholder="Jelaskan kendala yang terjadi..."
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "10px",
                border: "1.5px solid rgba(91,117,93,0.25)",
                fontSize: "14px",
                outline: "none",
                resize: "vertical",
                boxSizing: "border-box",
              }}
            />
          </div>

          {error && (
            <div style={{ fontSize: "13px", color: "#DC2626", background: "#FEF2F2", borderRadius: "8px", padding: "8px 12px" }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "9px 18px",
                borderRadius: "10px",
                border: "1.5px solid rgba(91,117,93,0.25)",
                background: "transparent",
                fontSize: "13px",
                fontWeight: "700",
                color: "#6B5660",
                cursor: "pointer",
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "9px 18px",
                borderRadius: "10px",
                border: "none",
                background: "#5B755D",
                color: "white",
                fontSize: "13px",
                fontWeight: "700",
                cursor: saving ? "not-allowed" : "pointer",
                opacity: saving ? 0.7 : 1,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {saving && <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />}
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StafKendalaPage() {
  const { token: contextToken, isLoading: authLoading } = useAuth();
  const [activeFilter, setActiveFilter] = useState<FilterType>("Semua");
  const [kendalaList, setKendalaList] = useState<Kendala[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Pakai contextToken jika sudah ada, fallback ke localStorage
  const getToken = useCallback((): string | null => {
    if (contextToken) return contextToken;
    if (typeof window !== "undefined") return localStorage.getItem("floriva_token");
    return null;
  }, [contextToken]);

  const filters: FilterType[] = ["Semua", "Belum Selesai", "Sudah Selesai"];

  const fetchKendala = useCallback(async () => {
    const activeToken = getToken();
    if (!activeToken) return;
    setLoading(true);
    setError("");
    try {
      const data = await stafKendalaApi.getAll(activeToken);
      setKendalaList(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat data kendala.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  // Tunggu auth selesai load baru fetch
  useEffect(() => {
    if (authLoading) return;
    fetchKendala();
  }, [authLoading, fetchKendala]);

  async function handleTandaiSelesai(kendalaId: string) {
    const activeToken = getToken();
    if (!activeToken) return;
    setResolvingId(kendalaId);
    try {
      const updated = await stafKendalaApi.resolve(activeToken, kendalaId);
      setKendalaList((prev) =>
        prev.map((k) => (k.id === kendalaId ? { ...k, ...updated } : k))
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menandai selesai.");
    } finally {
      setResolvingId(null);
    }
  }

  const filtered = kendalaList.filter((k) => {
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Belum Selesai") return !k.statusSelesai;
    if (activeFilter === "Sudah Selesai") return k.statusSelesai;
    return true;
  });

  const belumSelesaiCount = kendalaList.filter((k) => !k.statusSelesai).length;

  return (
    <StafShell
      title="Laporan Kendala"
      subtitle="Catat dan pantau kendala operasional pesanan"
      actions={
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={fetchKendala}
            disabled={loading}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: "transparent",
              color: "#5B755D",
              borderRadius: "10px",
              padding: "8px 14px",
              fontWeight: "700",
              fontSize: "13px",
              border: "1.5px solid rgba(91,117,93,0.3)",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            <RefreshCw size={14} style={loading ? { animation: "spin 1s linear infinite" } : {}} />
            Refresh
          </button>
          <button
            onClick={() => setShowModal(true)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: "#5B755D",
              color: "white",
              borderRadius: "10px",
              padding: "8px 16px",
              fontWeight: "700",
              fontSize: "13px",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(91,117,93,0.30)",
            }}
          >
            <Plus size={15} /> Laporkan Kendala Baru
          </button>
        </div>
      }
    >
      {/* Modal */}
      {showModal && getToken() && (
        <ModalLaporKendala
          token={getToken()!}
          onClose={() => setShowModal(false)}
          onSuccess={fetchKendala}
        />
      )}

      {/* Loading State */}
      {loading && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            padding: "64px",
            color: "#9E8A90",
            fontSize: "14px",
          }}
        >
          <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
          Memuat data kendala...
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          style={{
            background: "#FEF2F2",
            border: "1px solid rgba(220,38,38,0.2)",
            borderRadius: "12px",
            padding: "16px 20px",
            color: "#DC2626",
            fontSize: "14px",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <span>
            {error.toLowerCase().includes("unauthorized") || error.toLowerCase().includes("401")
              ? "Sesi habis atau tidak memiliki akses. Silakan login ulang."
              : error}
          </span>
          <button
            onClick={fetchKendala}
            style={{
              flexShrink: 0,
              padding: "6px 14px",
              borderRadius: "8px",
              border: "1px solid rgba(220,38,38,0.3)",
              background: "transparent",
              color: "#DC2626",
              fontSize: "12px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Konten utama */}
      {!loading && !error && (
        <>
          {/* Summary strip */}
          {belumSelesaiCount > 0 && (
            <div
              style={{
                background: "rgba(249,115,22,0.08)",
                border: "1px solid rgba(249,115,22,0.25)",
                borderRadius: "12px",
                padding: "12px 16px",
                marginBottom: "24px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <AlertTriangle size={16} color="#C2410C" />
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#C2410C" }}>
                {belumSelesaiCount} kendala belum diselesaikan
              </span>
            </div>
          )}

          {/* Filter Tabs */}
          <div
            style={{
              display: "flex",
              gap: "6px",
              marginBottom: "20px",
              background: "white",
              borderRadius: "12px",
              padding: "6px",
              border: "1px solid rgba(91,117,93,0.12)",
              width: "fit-content",
              boxShadow: "0 2px 8px rgba(61,53,48,0.04)",
            }}
          >
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                style={{
                  padding: "7px 16px",
                  borderRadius: "8px",
                  border: "none",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: "pointer",
                  background: activeFilter === f ? "#5B755D" : "transparent",
                  color: activeFilter === f ? "white" : "#6B5660",
                  transition: "all 0.15s ease",
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Kendala List */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {filtered.map((kendala) => (
              <div
                key={kendala.id}
                style={{
                  background: "white",
                  borderRadius: "16px",
                  border: kendala.statusSelesai
                    ? "1px solid rgba(16,185,129,0.15)"
                    : "1px solid rgba(249,115,22,0.20)",
                  boxShadow: "0 4px 14px rgba(61,53,48,0.04)",
                  padding: "20px",
                  display: "flex",
                  gap: "16px",
                  alignItems: "flex-start",
                }}
              >
                {/* Status Icon */}
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "12px",
                    background: kendala.statusSelesai
                      ? "rgba(16,185,129,0.12)"
                      : "rgba(249,115,22,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {kendala.statusSelesai ? (
                    <CheckCircle size={20} color="#059669" />
                  ) : (
                    <AlertTriangle size={20} color="#EA580C" />
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                      marginBottom: "8px",
                    }}
                  >
                    <Link
                      href={`/staf/pesanan/${kendala.pesananId}`}
                      style={{
                        fontSize: "13px",
                        fontWeight: "800",
                        color: "#5B755D",
                        fontFamily: "monospace",
                        textDecoration: "none",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {kendala.pesanan?.nomorPesanan ?? kendala.pesananId}
                    </Link>

                    {kendala.pesanan?.namaPelanggan && (
                      <span style={{ fontSize: "12px", color: "#6B5660" }}>
                        — {kendala.pesanan.namaPelanggan}
                      </span>
                    )}

                    <span
                      style={{
                        background: kendala.statusSelesai
                          ? "rgba(16,185,129,0.12)"
                          : "rgba(249,115,22,0.12)",
                        border: `1px solid ${kendala.statusSelesai ? "rgba(16,185,129,0.35)" : "rgba(249,115,22,0.35)"}`,
                        color: kendala.statusSelesai ? "#065F46" : "#C2410C",
                        borderRadius: "100px",
                        padding: "2px 10px",
                        fontSize: "11px",
                        fontWeight: "700",
                      }}
                    >
                      {kendala.statusSelesai ? "Selesai" : "Belum Selesai"}
                    </span>

                    <span style={{ fontSize: "12px", color: "#9E8A90", marginLeft: "auto" }}>
                      {formatDateTime(kendala.createdAt)}
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: "14px",
                      color: "#3D3530",
                      lineHeight: "1.6",
                      margin: "0 0 14px",
                    }}
                  >
                    {kendala.deskripsi}
                  </p>

                  {!kendala.statusSelesai && (
                    <button
                      onClick={() => handleTandaiSelesai(kendala.id)}
                      disabled={resolvingId === kendala.id}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "10px",
                        border: "1px solid rgba(16,185,129,0.3)",
                        background: "rgba(16,185,129,0.1)",
                        fontSize: "12px",
                        fontWeight: "700",
                        color: "#059669",
                        cursor: resolvingId === kendala.id ? "not-allowed" : "pointer",
                        opacity: resolvingId === kendala.id ? 0.6 : 1,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        transition: "all 0.15s ease",
                      }}
                    >
                      {resolvingId === kendala.id ? (
                        <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                      ) : (
                        <CheckCircle size={13} />
                      )}
                      Tandai Selesai
                    </button>
                  )}
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div
                style={{
                  padding: "48px",
                  textAlign: "center",
                  color: "#9E8A90",
                  fontSize: "14px",
                  background: "white",
                  borderRadius: "16px",
                  border: "1px solid rgba(91,117,93,0.08)",
                }}
              >
                {activeFilter === "Semua"
                  ? "Belum ada kendala yang dilaporkan."
                  : `Tidak ada kendala dengan status "${activeFilter}".`}
              </div>
            )}
          </div>
        </>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </StafShell>
  );
}

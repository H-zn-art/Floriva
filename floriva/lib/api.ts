// ─── Floriva API Client ───────────────────────────────────────────────────────
// Sentralisasi semua komunikasi frontend → backend

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// ── Helper fetch dengan auth header ──────────────────────────────────────────
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Terjadi kesalahan' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

// ─── Upload ───────────────────────────────────────────────────────────────────
export const uploadApi = {
  uploadProduk: async (token: string, file: File): Promise<{ url: string; filename: string; size: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/upload/produk`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Upload gagal' }));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    return res.json();
  },
  uploadBanner: async (token: string, file: File): Promise<{ url: string; filename: string; size: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/upload/banner`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Upload banner gagal' }));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    return res.json();
  },
  uploadRangkaian: async (token: string, file: File): Promise<{ url: string; filename: string; size: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/upload/rangkaian`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Upload foto rangkaian gagal' }));
      throw new Error(err.message || `HTTP ${res.status}`);
    }
    return res.json();
  },
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ accessToken: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getProfile: (token: string) =>
    apiFetch<UserProfile>('/auth/profile', {}, token),
};

// ─── Produk (Public) ──────────────────────────────────────────────────────────
export const produkApi = {
  getAll: (params?: { kategori?: string; search?: string; featured?: string }) => {
    const cleanParams: Record<string, string> = {};
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '' && v !== 'all') {
          cleanParams[k] = String(v);
        }
      });
    }
    const query = new URLSearchParams(cleanParams).toString();
    return apiFetch<Produk[]>(`/produk${query ? `?${query}` : ''}`);
  },

  getBySlug: (slug: string) => apiFetch<Produk>(`/produk/${slug}`),
};

// ─── Pesanan (Public) ─────────────────────────────────────────────────────────
export const pesananApi = {
  create: (data: {
    namaPelanggan: string;
    telepon: string;
    alamatPengiriman?: string;
    catatan?: string;
    items: { produkId: string; namaProduk: string; harga: number; jumlah: number }[];
  }) =>
    apiFetch<Pesanan>('/pesanan', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  lacak: (nomorPesanan: string) => apiFetch<Pesanan>(`/pesanan/${nomorPesanan}/lacak`),
};

// ─── Kategori (Public) ────────────────────────────────────────────────────────
export const kategoriApi = {
  getAll: () => apiFetch<Kategori[]>('/kategori'),
};

// ─── Admin: Kategori ──────────────────────────────────────────────────────────
export const adminKategoriApi = {
  getAll: (token: string) => apiFetch<Kategori[]>('/admin/kategori', {}, token),
  getOne: (token: string, id: string) => apiFetch<Kategori>(`/admin/kategori/${id}`, {}, token),
  create: (token: string, data: Partial<Kategori>) =>
    apiFetch<Kategori>('/admin/kategori', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (token: string, id: string, data: Partial<Kategori>) =>
    apiFetch<Kategori>(`/admin/kategori/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (token: string, id: string) =>
    apiFetch(`/admin/kategori/${id}`, { method: 'DELETE' }, token),
};

// ─── Admin: Produk ────────────────────────────────────────────────────────────
export const adminProdukApi = {
  getAll: (token: string, params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch<Produk[]>(`/admin/produk${query ? `?${query}` : ''}`, {}, token);
  },
  getOne: (token: string, id: string) => apiFetch<Produk>(`/admin/produk/${id}`, {}, token),
  create: (token: string, data: Partial<Produk>) =>
    apiFetch<Produk>('/admin/produk', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (token: string, id: string, data: Partial<Produk>) =>
    apiFetch<Produk>(`/admin/produk/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (token: string, id: string) =>
    apiFetch(`/admin/produk/${id}`, { method: 'DELETE' }, token),
  updateStok: (token: string, id: string, perubahan: number, keterangan?: string) =>
    apiFetch(`/admin/produk/${id}/stok`, {
      method: 'PUT',
      body: JSON.stringify({ perubahan, keterangan }),
    }, token),
};

// ─── Admin: Pesanan ───────────────────────────────────────────────────────────
export const adminPesananApi = {
  getAll: (token: string, params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch<Pesanan[]>(`/admin/pesanan${query ? `?${query}` : ''}`, {}, token);
  },
  getOne: (token: string, id: string) => apiFetch<Pesanan>(`/admin/pesanan/${id}`, {}, token),
  getStatistik: (token: string) => apiFetch<PesananStatistik>('/admin/pesanan/statistik', {}, token),
  create: (token: string, data: CreatePesananPayload) =>
    apiFetch<Pesanan>('/admin/pesanan', { method: 'POST', body: JSON.stringify(data) }, token),
  updateStatus: (token: string, id: string, statusPesanan: string, assignedStafId?: string | null, catatan?: string) =>
    apiFetch<Pesanan>(`/admin/pesanan/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ statusPesanan, assignedStafId, catatan }),
    }, token),
};

// ─── Admin: Pembayaran ────────────────────────────────────────────────────────
export const adminPembayaranApi = {
  getAll: (token: string, params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch<Pembayaran[]>(`/admin/pembayaran${query ? `?${query}` : ''}`, {}, token);
  },
  getRingkasan: (token: string) => apiFetch<PembayaranRingkasan>('/admin/pembayaran/ringkasan', {}, token),
  update: (token: string, id: string, data: Partial<Pembayaran>) =>
    apiFetch<Pembayaran>(`/admin/pembayaran/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, token),
};

// ─── Admin: Staf ──────────────────────────────────────────────────────────────
export const adminStafApi = {
  getAll: (token: string) => apiFetch<User[]>('/admin/staf', {}, token),
  getOne: (token: string, id: string) => apiFetch<User>(`/admin/staf/${id}`, {}, token),
  create: (token: string, data: CreateStafPayload) =>
    apiFetch<User>('/admin/staf', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (token: string, id: string, data: Partial<User>) =>
    apiFetch<User>(`/admin/staf/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  resetPassword: (token: string, id: string, password: string) =>
    apiFetch(`/admin/staf/${id}/reset-password`, {
      method: 'PUT',
      body: JSON.stringify({ password }),
    }, token),
};

// ─── Admin: Laporan ───────────────────────────────────────────────────────────
export const adminLaporanApi = {
  getDashboard: (token: string) => apiFetch<DashboardSummary>('/admin/laporan/dashboard', {}, token),
  getBulanan: (token: string, tahun?: number) =>
    apiFetch<LaporanBulanan[]>(`/admin/laporan/bulanan${tahun ? `?tahun=${tahun}` : ''}`, {}, token),
  getProdukTerlaris: (token: string, limit?: number) =>
    apiFetch<ProdukTerlaris[]>(`/admin/laporan/produk-terlaris${limit ? `?limit=${limit}` : ''}`, {}, token),
};

// ─── Staf: Pesanan ────────────────────────────────────────────────────────────
export const stafPesananApi = {
  getMyOrders: (token: string, params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch<Pesanan[]>(`/staf/pesanan${query ? `?${query}` : ''}`, {}, token);
  },
  getOne: (token: string, id: string) => apiFetch<Pesanan>(`/staf/pesanan/${id}`, {}, token),
  updateStatus: (token: string, id: string, statusPesanan: string) =>
    apiFetch<Pesanan>(`/staf/pesanan/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ statusPesanan }),
    }, token),
  laporKendala: (token: string, pesananId: string, deskripsi: string) =>
    apiFetch(`/staf/pesanan/${pesananId}/kendala`, {
      method: 'POST',
      body: JSON.stringify({ deskripsi }),
    }, token),
};

// ─── Staf: Foto ───────────────────────────────────────────────────────────────
export const stafFotoApi = {
  upload: (token: string, pesananId: string, url: string, keterangan?: string) =>
    apiFetch('/staf/foto', {
      method: 'POST',
      body: JSON.stringify({ pesananId, url, keterangan }),
    }, token),
  getMyFotos: (token: string) => apiFetch('/staf/foto/saya', {}, token),
  getByPesanan: (token: string, pesananId: string) =>
    apiFetch(`/staf/foto/pesanan/${pesananId}`, {}, token),
  delete: (token: string, id: string) =>
    apiFetch(`/staf/foto/${id}`, { method: 'DELETE' }, token),
};

// ─── Staf: Kendala ────────────────────────────────────────────────────────────
export interface Kendala {
  id: string;
  pesananId: string;
  deskripsi: string;
  statusSelesai: boolean;
  createdAt: string;
  updatedAt?: string;
  pesanan?: {
    id?: string;
    nomorPesanan: string;
    namaPelanggan: string;
    telepon?: string;
    statusPesanan?: string;
    alamatPengiriman?: string;
    staf?: { id: string; nama: string };
  };
}

export const adminKendalaApi = {
  getAll: (token: string) => apiFetch<Kendala[]>('/admin/pesanan/kendala/semua', {}, token),
  resolve: (token: string, kendalaId: string) =>
    apiFetch<Kendala>(`/admin/pesanan/kendala/${kendalaId}/selesai`, { method: 'PUT' }, token),
};

export const stafKendalaApi = {
  getAll: (token: string) => apiFetch<Kendala[]>('/staf/pesanan/kendala/semua', {}, token),
  resolve: (token: string, kendalaId: string) =>
    apiFetch<Kendala>(`/staf/pesanan/kendala/${kendalaId}/selesai`, { method: 'PUT' }, token),
};

// ─── Types ────────────────────────────────────────────────────────────────────
export interface UserProfile {
  id: string;
  nama: string;
  email: string;
  role: 'ADMIN' | 'STAF';
  foto?: string;
}

export interface User extends UserProfile {
  telepon?: string;
  aktif: boolean;
  createdAt: string;
}

export interface Kategori {
  id: string;
  nama: string;
  slug: string;
  deskripsi?: string;
  gambar?: string;
  aktif: boolean;
  urutan: number;
  _count?: { produk: number };
}

export interface Produk {
  id: string;
  nama: string;
  slug: string;
  deskripsi?: string;
  harga: number;
  hargaCoret?: number;
  stok: number;
  gambar?: string;
  kategoriId: string;
  kategori?: Kategori;
  aktif: boolean;
  featured: boolean;
  createdAt: string;
}

export interface ItemPesanan {
  id: string;
  produkId: string;
  namaProduk: string;
  harga: number;
  jumlah: number;
  subtotal: number;
  produk?: { nama: string; gambar?: string };
}

export interface Pesanan {
  id: string;
  nomorPesanan: string;
  namaPelanggan: string;
  telepon: string;
  alamatPengiriman?: string;
  catatan?: string;
  totalHarga: number;
  statusPesanan: string;
  assignedStafId?: string;
  tanggalPesan: string;
  createdAt: string;
  updatedAt?: string;
  itemPesanan: ItemPesanan[];
  pembayaran?: Pembayaran;
  staf?: { id: string; nama: string };
  kendala?: Kendala[];
  fotoRangkaian?: Array<{
    id: string;
    url: string;
    keterangan?: string;
    createdAt?: string;
    staf?: { id: string; nama: string };
  }>;
}

export interface Pembayaran {
  id: string;
  pesananId: string;
  jumlahDP?: number;
  jumlahTotal: number;
  jumlahDibayar: number;
  status: 'BELUM_BAYAR' | 'DP' | 'LUNAS';
  metodePembayaran?: string;
  buktiBayar?: string;
  tanggalBayar?: string;
  createdAt?: string;
  updatedAt?: string;
  pesanan?: { nomorPesanan: string; namaPelanggan: string };
}

export interface PesananStatistik {
  total: number;
  menunggu: number;
  diproses: number;
  selesai: number;
  dibatalkan: number;
}

export interface PembayaranRingkasan {
  belumBayar: number;
  dp: number;
  lunas: number;
  totalPendapatan: number;
}

export interface DashboardSummary {
  pesanan: {
    total: number;
    bulanIni: number;
    menungguKonfirmasi?: number;
    dibatalkan?: number;
  };
  pendapatan: { total: number; bulanIni: number };
  produk: { total: number; stokRendah: number };
  staf: { total: number; aktif: number };
  pembayaran?: {
    lunas: number;
    dp: number;
    belumBayar: number;
  };
  pelanggan?: {
    total: number;
  };
}

export interface LaporanBulanan {
  bulan: number;
  namaBulan: string;
  pesanan: number;
  pendapatan: number;
}

export interface ProdukTerlaris {
  produkId: string;
  namaProduk: string;
  totalTerjual: number;
  totalPendapatan: number;
}

export interface CreatePesananPayload {
  namaPelanggan: string;
  telepon: string;
  alamatPengiriman?: string;
  catatan?: string;
  assignedStafId?: string;
  items: { produkId: string; namaProduk: string; harga: number; jumlah: number }[];
}

export interface CreateStafPayload {
  nama: string;
  email: string;
  password: string;
  telepon?: string;
  role?: 'ADMIN' | 'STAF';
}

// ─── Acara (Public) ───────────────────────────────────────────────────────────
export const acaraApi = {
  getAll: () => apiFetch<Acara[]>('/acara'),
  getBySlug: (slug: string) => apiFetch<AcaraDetail>(`/acara/${slug}`),
};

// ─── Admin: Acara ─────────────────────────────────────────────────────────────
export const adminAcaraApi = {
  getAll: (token: string) => apiFetch<Acara[]>('/admin/acara', {}, token),
  getOne: (token: string, id: string) => apiFetch<AcaraDetail>(`/admin/acara/${id}`, {}, token),
  create: (token: string, data: Partial<Acara>) =>
    apiFetch<Acara>('/admin/acara', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (token: string, id: string, data: Partial<Acara>) =>
    apiFetch<Acara>(`/admin/acara/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (token: string, id: string) =>
    apiFetch(`/admin/acara/${id}`, { method: 'DELETE' }, token),
  assignProduk: (token: string, acaraId: string, produkId: string) =>
    apiFetch(`/admin/acara/${acaraId}/produk`, { method: 'POST', body: JSON.stringify({ produkId }) }, token),
  unassignProduk: (token: string, acaraId: string, produkId: string) =>
    apiFetch(`/admin/acara/${acaraId}/produk/${produkId}`, { method: 'DELETE' }, token),
};

// ─── Banner (Public) ──────────────────────────────────────────────────────────
export const bannerApi = {
  getAktif: () => apiFetch<Banner[]>('/banner'),
};

// ─── Admin: Banner ────────────────────────────────────────────────────────────
export const adminBannerApi = {
  getAll: (token: string) => apiFetch<Banner[]>('/admin/banner', {}, token),
  create: (token: string, data: Partial<Banner>) =>
    apiFetch<Banner>('/admin/banner', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (token: string, id: string, data: Partial<Banner>) =>
    apiFetch<Banner>(`/admin/banner/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (token: string, id: string) =>
    apiFetch(`/admin/banner/${id}`, { method: 'DELETE' }, token),
};

// ─── Promosi ──────────────────────────────────────────────────────────────────
export const adminPromosiApi = {
  getAll: (token: string) => apiFetch<Promosi[]>('/admin/promosi', {}, token),
  create: (token: string, data: Partial<Promosi>) =>
    apiFetch<Promosi>('/admin/promosi', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (token: string, id: string, data: Partial<Promosi>) =>
    apiFetch<Promosi>(`/admin/promosi/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (token: string, id: string) =>
    apiFetch(`/admin/promosi/${id}`, { method: 'DELETE' }, token),
};

// ─── Voucher (Public) ────────────────────────────────────────────────────────
export const voucherApi = {
  validasi: (kodeVoucher: string, totalBelanja: number) =>
    apiFetch<{ valid: boolean; promosi: Promosi; nilaiDiskon: number; totalSetelahDiskon: number }>(
      '/promosi/validasi-voucher',
      { method: 'POST', body: JSON.stringify({ kodeVoucher, totalBelanja }) }
    ),
};

// ─── Promo Aktif (Public) ──────────────────────────────────────────────────────
export type PromoAktif = Pick<
  Promosi,
  'id' | 'nama' | 'kodeVoucher' | 'tipe' | 'nilai' | 'maxDiskon' | 'minPembelian' | 'tanggalSelesai' | 'deskripsi'
>;

export const promoApi = {
  /** Ambil semua promo/voucher yang sedang aktif & dalam periode berlaku */
  getAktif: () => apiFetch<PromoAktif[]>('/promosi/aktif'),
};

// ─── FAQ (Public) ─────────────────────────────────────────────────────────────
export const faqApi = {
  getAll: () => apiFetch<FAQ[]>('/faq'),
};

// ─── Admin: FAQ ───────────────────────────────────────────────────────────────
export const adminFaqApi = {
  getAll: (token: string) => apiFetch<FAQ[]>('/admin/faq', {}, token),
  create: (token: string, data: Partial<FAQ>) =>
    apiFetch<FAQ>('/admin/faq', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (token: string, id: string, data: Partial<FAQ>) =>
    apiFetch<FAQ>(`/admin/faq/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (token: string, id: string) =>
    apiFetch(`/admin/faq/${id}`, { method: 'DELETE' }, token),
};

// ─── Pengaturan ───────────────────────────────────────────────────────────────
export const adminPengaturanApi = {
  getAll: (token: string) => apiFetch<PengaturanToko[]>('/admin/pengaturan', {}, token),
  getByKey: (kunci: string) => apiFetch<PengaturanToko>(`/pengaturan/${kunci}`),
  upsert: (token: string, data: { kunci: string; nilai: string; deskripsi?: string }) =>
    apiFetch<PengaturanToko>('/admin/pengaturan', { method: 'POST', body: JSON.stringify(data) }, token),
  upsertMany: (token: string, dtos: { kunci: string; nilai: string; deskripsi?: string }[]) =>
    apiFetch<PengaturanToko[]>('/admin/pengaturan/bulk', { method: 'POST', body: JSON.stringify(dtos) }, token),
};

// ─── Types Tambahan ───────────────────────────────────────────────────────────
export interface Acara {
  id: string;
  nama: string;
  slug: string;
  deskripsi?: string;
  icon?: string;
  aktif: boolean;
  urutan: number;
  _count?: { produkAcara: number };
}

export interface AcaraDetail extends Acara {
  produkAcara: { produk: Produk }[];
}

export interface Banner {
  id: string;
  judul: string;
  subjudul?: string;
  gambar?: string;
  linkTujuan?: string;
  urutan: number;
  aktif: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Promosi {
  id: string;
  nama: string;
  deskripsi?: string;
  tipe: 'PERSEN' | 'NOMINAL';
  nilai: number;
  kodeVoucher?: string;
  minPembelian: number;
  maxDiskon?: number;
  batasPenggunaan?: number;
  totalDigunakan: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  aktif: boolean;
}

export interface FAQ {
  id: string;
  pertanyaan: string;
  jawaban: string;
  kategori?: string;
  urutan: number;
  aktif: boolean;
}

export interface PengaturanToko {
  id: string;
  kunci: string;
  nilai: string;
  deskripsi?: string;
}

// ─── Log Aktivitas ────────────────────────────────────────────────────────────
export interface LogAktivitas {
  id: string;
  userId: string;
  aksi: string;
  detail?: string;
  ip?: string;
  createdAt: string;
  user?: {
    id: string;
    nama: string;
    role: string;
  };
}

export interface AktivitasResponse {
  data: LogAktivitas[];
  total: number;
  limit: number;
  offset: number;
}

export const adminAktivitasApi = {
  getAll: (
    token: string,
    params?: { aksi?: string; limit?: number; offset?: number },
  ) => {
    const query = new URLSearchParams();
    if (params?.aksi) query.set('aksi', params.aksi);
    if (params?.limit !== undefined) query.set('limit', String(params.limit));
    if (params?.offset !== undefined) query.set('offset', String(params.offset));
    const qs = query.toString();
    return apiFetch<AktivitasResponse>(
      `/admin/aktivitas${qs ? `?${qs}` : ''}`,
      {},
      token,
    );
  },
};

// ─── Riwayat Status Pesanan ───────────────────────────────────────────────────
export interface RiwayatStatusPesanan {
  id: string;
  pesananId: string;
  statusLama?: string;
  statusBaru: string;
  catatan?: string;
  diubahOleh?: string;
  createdAt: string;
}

// ─── Notifikasi Dashboard ─────────────────────────────────────────────────────
export type NotifikasiPriority = 'high' | 'medium' | 'info';

export type NotifikasiCategory =
  | 'pengiriman'
  | 'pesanan'
  | 'pembayaran'
  | 'penugasan'
  | 'kendala'
  | 'stok'
  | 'produksi'
  | 'status'
  | 'aktivitas';

export interface NotifikasiItem {
  id: string;
  category: NotifikasiCategory;
  priority: NotifikasiPriority;
  title: string;
  message: string;
  href: string;
  actionLabel: string;
  createdAt: string;
}

export interface NotifikasiResponse {
  items: NotifikasiItem[];
  summary: {
    total: number;
    highPriority: number;
    mediumPriority: number;
  };
}

export const adminNotifikasiApi = {
  getAll: (token: string) =>
    apiFetch<NotifikasiResponse>('/admin/notifikasi', {}, token),
};

export const stafNotifikasiApi = {
  getAll: (token: string) =>
    apiFetch<NotifikasiResponse>('/staf/notifikasi', {}, token),
};


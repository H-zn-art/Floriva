// ============================================================
// FLORIVA — Admin Mock Data
// ============================================================

import { PRODUCTS, CATEGORIES } from "./data";

export type OrderStatus =
  | "MENUNGGU_KONFIRMASI"
  | "MENUNGGU_PEMBAYARAN"
  | "PEMBAYARAN_DIVERIFIKASI"
  | "DIPROSES"
  | "SEDANG_DIRANGKAI"
  | "MENUNGGU_PENGIRIMAN"
  | "DALAM_PENGIRIMAN"
  | "SELESAI"
  | "DIBATALKAN"
  | "DIKONFIRMASI"
  | "SEDANG_DIPROSES"
  | "SIAP_DIKIRIM";

export type PaymentStatus =
  | "MENUNGGU_KONFIRMASI"
  | "MENUNGGU_PEMBAYARAN"
  | "MENUNGGU_VERIFIKASI"
  | "TERVERIFIKASI"
  | "DITOLAK"
  | "DIKEMBALIKAN";

export type StaffMember = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "ADMIN" | "STAFF";
  isActive: boolean;
  joinDate: string;
  avatar: string;
};

export type OrderItem = {
  productId: string;
  productName: string;
  productCode: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  recipientName: string;
  recipientAddress: string;
  deliveryDate: string;
  deliveryTime: string;
  items: OrderItem[];
  greetingMessage: string;
  specialNotes: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  paymentDate: string | null;
  assignedStaffId: string | null;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
  cancelReason: string;
};

export type ProductStock = {
  productId: string;
  productName: string;
  category: string;
  stock: number;
  minStock: number;
  isLow: boolean;
};

// ============================================================
// STAFF DATA
// ============================================================
export const STAFF_MEMBERS: StaffMember[] = [
  {
    id: "staff-1",
    name: "Admin Floriva",
    email: "admin@floriva.id",
    phone: "081234567890",
    role: "ADMIN",
    isActive: true,
    joinDate: "2024-01-01",
    avatar: "AF",
  },
  {
    id: "staff-2",
    name: "Rina Kusuma",
    email: "rina@floriva.id",
    phone: "081234567891",
    role: "STAFF",
    isActive: true,
    joinDate: "2024-02-15",
    avatar: "RK",
  },
  {
    id: "staff-3",
    name: "Dian Pratiwi",
    email: "dian@floriva.id",
    phone: "081234567892",
    role: "STAFF",
    isActive: true,
    joinDate: "2024-03-10",
    avatar: "DP",
  },
  {
    id: "staff-4",
    name: "Budi Santoso",
    email: "budi@floriva.id",
    phone: "081234567893",
    role: "STAFF",
    isActive: false,
    joinDate: "2024-01-20",
    avatar: "BS",
  },
];

// ============================================================
// ORDERS DUMMY DATA
// ============================================================
export const ORDERS: Order[] = [
  {
    id: "ord-1",
    orderNumber: "FLV-2024-0001",
    customerName: "Sarah Amelia",
    customerPhone: "081298765432",
    recipientName: "Sarah Amelia",
    recipientAddress: "Jl. Melati No. 12, Kec. Menteng, Jakarta Pusat",
    deliveryDate: "2024-10-30",
    deliveryTime: "10:00 – 14:00",
    items: [
      {
        productId: "prod-1",
        productName: "Eternal Rose Bouquet",
        productCode: "FLV-HB001",
        variantName: "Medium (25 batang)",
        quantity: 1,
        unitPrice: 385000,
        subtotal: 385000,
      },
    ],
    greetingMessage: "Selamat ulang tahun, semoga selalu bahagia! 🎂",
    specialNotes: "Tolong dibungkus rapi ya, ini untuk kejutan",
    subtotal: 385000,
    discount: 0,
    shippingCost: 35000,
    total: 420000,
    status: "PEMBAYARAN_DIVERIFIKASI",
    paymentStatus: "TERVERIFIKASI",
    paymentMethod: "Transfer BCA",
    paymentDate: "2024-10-28",
    assignedStaffId: "staff-2",
    adminNotes: "Customer sudah transfer, sudah diverifikasi",
    createdAt: "2024-10-27T09:30:00",
    updatedAt: "2024-10-28T10:15:00",
    cancelReason: "",
  },
  {
    id: "ord-2",
    orderNumber: "FLV-2024-0002",
    customerName: "Budi Hartono",
    customerPhone: "081312345678",
    recipientName: "Dr. Siti Rahma",
    recipientAddress: "Jl. Sudirman No. 45, Kec. Tanah Abang, Jakarta Pusat",
    deliveryDate: "2024-10-31",
    deliveryTime: "08:00 – 12:00",
    items: [
      {
        productId: "prod-2",
        productName: "Graduation Glory",
        productCode: "FLV-WS001",
        variantName: "Deluxe (Bunga + Teddy Bear)",
        quantity: 1,
        unitPrice: 450000,
        subtotal: 450000,
      },
      {
        productId: "prod-5",
        productName: "Bohemian Pampas Set",
        productCode: "FLV-DF001",
        variantName: "Medium Bundle",
        quantity: 1,
        unitPrice: 265000,
        subtotal: 265000,
      },
    ],
    greetingMessage: "Selamat wisuda, semoga sukses selalu!",
    specialNotes: "",
    subtotal: 715000,
    discount: 50000,
    shippingCost: 40000,
    total: 705000,
    status: "MENUNGGU_PEMBAYARAN",
    paymentStatus: "MENUNGGU_PEMBAYARAN",
    paymentMethod: "",
    paymentDate: null,
    assignedStaffId: null,
    adminNotes: "Sudah konfirmasi ke customer, menunggu transfer",
    createdAt: "2024-10-27T14:00:00",
    updatedAt: "2024-10-27T15:30:00",
    cancelReason: "",
  },
  {
    id: "ord-3",
    orderNumber: "FLV-2024-0003",
    customerName: "Maya Sari",
    customerPhone: "081387654321",
    recipientName: "Maya Sari",
    recipientAddress: "Jl. Cempaka Putih Raya No. 8, Jakarta Pusat",
    deliveryDate: "2024-10-29",
    deliveryTime: "14:00 – 18:00",
    items: [
      {
        productId: "prod-3",
        productName: "Blush Garden Box",
        productCode: "FLV-FB001",
        variantName: "Premium Box (dengan parfum)",
        quantity: 1,
        unitPrice: 475000,
        subtotal: 475000,
      },
    ],
    greetingMessage: "Happy anniversary! ❤️",
    specialNotes: "Tambahkan kartu dengan nama pasangan",
    subtotal: 475000,
    discount: 0,
    shippingCost: 30000,
    total: 505000,
    status: "SEDANG_DIRANGKAI",
    paymentStatus: "TERVERIFIKASI",
    paymentMethod: "Transfer BNI",
    paymentDate: "2024-10-28",
    assignedStaffId: "staff-3",
    adminNotes: "Staf sudah memulai persiapan",
    createdAt: "2024-10-26T11:00:00",
    updatedAt: "2024-10-28T08:00:00",
    cancelReason: "",
  },
  {
    id: "ord-4",
    orderNumber: "FLV-2024-0004",
    customerName: "PT. Maju Bersama",
    customerPhone: "021-12345678",
    recipientName: "Kantor PT. Maju Bersama",
    recipientAddress: "Gedung Wisma 46, Lt. 10, Jl. Jend. Sudirman Kav. 22",
    deliveryDate: "2024-11-01",
    deliveryTime: "08:00 – 10:00",
    items: [
      {
        productId: "prod-4",
        productName: "Grand Opening Stand",
        productCode: "FLV-SF001",
        variantName: "Triple Tier (2.5m)",
        quantity: 2,
        unitPrice: 1100000,
        subtotal: 2200000,
      },
    ],
    greetingMessage: "Selamat Grand Opening!",
    specialNotes: "Perlu dirakit di lokasi, mohon datang lebih awal",
    subtotal: 2200000,
    discount: 200000,
    shippingCost: 150000,
    total: 2150000,
    status: "MENUNGGU_KONFIRMASI",
    paymentStatus: "MENUNGGU_KONFIRMASI",
    paymentMethod: "",
    paymentDate: null,
    assignedStaffId: null,
    adminNotes: "Pesanan besar, perlu konfirmasi stok terlebih dahulu",
    createdAt: "2024-10-28T09:00:00",
    updatedAt: "2024-10-28T09:00:00",
    cancelReason: "",
  },
  {
    id: "ord-5",
    orderNumber: "FLV-2024-0005",
    customerName: "Dewi Anggraeni",
    customerPhone: "081456789012",
    recipientName: "Dewi Anggraeni",
    recipientAddress: "Jl. Kebon Jeruk Raya No. 33, Jakarta Barat",
    deliveryDate: "2024-10-25",
    deliveryTime: "10:00 – 14:00",
    items: [
      {
        productId: "prod-7",
        productName: "Sunflower Happiness",
        productCode: "FLV-HB002",
        variantName: "Standard (15 batang)",
        quantity: 2,
        unitPrice: 245000,
        subtotal: 490000,
      },
    ],
    greetingMessage: "",
    specialNotes: "",
    subtotal: 490000,
    discount: 0,
    shippingCost: 35000,
    total: 525000,
    status: "SELESAI",
    paymentStatus: "TERVERIFIKASI",
    paymentMethod: "Transfer Mandiri",
    paymentDate: "2024-10-23",
    assignedStaffId: "staff-2",
    adminNotes: "",
    createdAt: "2024-10-22T16:00:00",
    updatedAt: "2024-10-25T15:00:00",
    cancelReason: "",
  },
  {
    id: "ord-6",
    orderNumber: "FLV-2024-0006",
    customerName: "Rizki Pratama",
    customerPhone: "081567890123",
    recipientName: "Ibu Sari",
    recipientAddress: "Jl. Kemanggisan Utama No. 7, Jakarta Barat",
    deliveryDate: "2024-10-27",
    deliveryTime: "14:00 – 18:00",
    items: [
      {
        productId: "prod-6",
        productName: "Floriva Luxury Hampers",
        productCode: "FLV-HG001",
        variantName: "Classic Hampers",
        quantity: 1,
        unitPrice: 650000,
        subtotal: 650000,
      },
    ],
    greetingMessage: "Semoga cepat sembuh ya, Bu!",
    specialNotes: "Customer minta tidak ada kunjungan, titip ke satpam saja",
    subtotal: 650000,
    discount: 0,
    shippingCost: 40000,
    total: 690000,
    status: "DIBATALKAN",
    paymentStatus: "DIKEMBALIKAN",
    paymentMethod: "Transfer BCA",
    paymentDate: "2024-10-26",
    assignedStaffId: null,
    adminNotes: "",
    createdAt: "2024-10-25T10:00:00",
    updatedAt: "2024-10-27T08:00:00",
    cancelReason: "Customer membatalkan karena ada perubahan rencana",
  },
  {
    id: "ord-7",
    orderNumber: "FLV-2024-0007",
    customerName: "Hendra Wijaya",
    customerPhone: "081678901234",
    recipientName: "Hendra Wijaya",
    recipientAddress: "Jl. Tebet Timur Dalam No. 15, Jakarta Selatan",
    deliveryDate: "2024-11-02",
    deliveryTime: "10:00 – 14:00",
    items: [
      {
        productId: "prod-1",
        productName: "Eternal Rose Bouquet",
        productCode: "FLV-HB001",
        variantName: "Large (40 batang)",
        quantity: 1,
        unitPrice: 525000,
        subtotal: 525000,
      },
    ],
    greetingMessage: "For my love, always. ❤️",
    specialNotes: "Tolong disiapkan pita merah",
    subtotal: 525000,
    discount: 0,
    shippingCost: 35000,
    total: 560000,
    status: "MENUNGGU_VERIFIKASI" as OrderStatus,
    paymentStatus: "MENUNGGU_VERIFIKASI",
    paymentMethod: "Transfer BCA",
    paymentDate: "2024-10-28",
    assignedStaffId: null,
    adminNotes: "Customer sudah kirim bukti transfer, perlu diverifikasi",
    createdAt: "2024-10-27T20:00:00",
    updatedAt: "2024-10-28T07:30:00",
    cancelReason: "",
  },
];

// ============================================================
// DASHBOARD STATS
// ============================================================
export function getDashboardStats() {
  const totalOrders = ORDERS.length;
  const pendingConfirmation = ORDERS.filter(
    (o) => o.status === "MENUNGGU_KONFIRMASI"
  ).length;
  const pendingPayment = ORDERS.filter(
    (o) => o.status === "MENUNGGU_PEMBAYARAN"
  ).length;
  const pendingVerification = ORDERS.filter(
    (o) => o.paymentStatus === "MENUNGGU_VERIFIKASI"
  ).length;
  const inProgress = ORDERS.filter((o) =>
    ["PEMBAYARAN_DIVERIFIKASI", "DIPROSES", "SEDANG_DIRANGKAI", "MENUNGGU_PENGIRIMAN", "DALAM_PENGIRIMAN"].includes(o.status)
  ).length;
  const completed = ORDERS.filter((o) => o.status === "SELESAI").length;
  const cancelled = ORDERS.filter((o) => o.status === "DIBATALKAN").length;

  const totalRevenue = ORDERS.filter(
    (o) => o.paymentStatus === "TERVERIFIKASI"
  ).reduce((sum, o) => sum + o.total, 0);

  const totalOrderValue = ORDERS.filter(
    (o) => o.status !== "DIBATALKAN"
  ).reduce((sum, o) => sum + o.total, 0);

  return {
    totalOrders,
    pendingConfirmation,
    pendingPayment,
    pendingVerification,
    inProgress,
    completed,
    cancelled,
    totalRevenue,
    totalOrderValue,
    activeProducts: PRODUCTS.filter((p) => p.isAvailable).length,
    totalProducts: PRODUCTS.length,
    totalCategories: CATEGORIES.length,
  };
}

// ============================================================
// ORDER STATUS HELPERS
// ============================================================
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  MENUNGGU_PEMBAYARAN: "Menunggu Pembayaran",
  PEMBAYARAN_DIVERIFIKASI: "Pembayaran Diverifikasi",
  DIPROSES: "Diproses",
  SEDANG_DIRANGKAI: "Sedang Dirangkai",
  MENUNGGU_PENGIRIMAN: "Menunggu Pengiriman",
  DALAM_PENGIRIMAN: "Dalam Pengiriman",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
  DIKONFIRMASI: "Pembayaran Diverifikasi",
  SEDANG_DIPROSES: "Sedang Dirangkai",
  SIAP_DIKIRIM: "Menunggu Pengiriman",
};

export const ORDER_STATUS_COLORS: Record<
  OrderStatus,
  { bg: string; text: string; border: string }
> = {
  MENUNGGU_KONFIRMASI: { bg: "#FFF7E6", text: "#B45309", border: "#FDE68A" },
  MENUNGGU_PEMBAYARAN: { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE" },
  PEMBAYARAN_DIVERIFIKASI: { bg: "#ECFDF5", text: "#047857", border: "#A7F3D0" },
  DIPROSES: { bg: "#F0FDF4", text: "#15803D", border: "#BBF7D0" },
  SEDANG_DIRANGKAI: { bg: "#FDF4FF", text: "#7E22CE", border: "#E9D5FF" },
  MENUNGGU_PENGIRIMAN: { bg: "#F0F9FF", text: "#0369A1", border: "#BAE6FD" },
  DALAM_PENGIRIMAN: { bg: "#EFF6FF", text: "#2563EB", border: "#BFDBFE" },
  SELESAI: { bg: "#F0FDF4", text: "#166534", border: "#BBF7D0" },
  DIBATALKAN: { bg: "#FFF1F2", text: "#BE123C", border: "#FECDD3" },
  DIKONFIRMASI: { bg: "#ECFDF5", text: "#047857", border: "#A7F3D0" },
  SEDANG_DIPROSES: { bg: "#FDF4FF", text: "#7E22CE", border: "#E9D5FF" },
  SIAP_DIKIRIM: { bg: "#F0F9FF", text: "#0369A1", border: "#BAE6FD" },
};

export function getOrderStatusColor(status?: string | null): { bg: string; text: string; border: string } {
  if (!status) {
    return { bg: "#FFF7E6", text: "#B45309", border: "#FDE68A" };
  }
  const normalized = status.toUpperCase().replace(/\s+/g, "_");
  if (normalized === "DIKONFIRMASI" || normalized === "PEMBAYARAN_DIVERIFIKASI" || normalized.includes("DIVERIFIKASI")) {
    return { bg: "#ECFDF5", text: "#047857", border: "#A7F3D0" };
  }
  if (normalized === "SEDANG_DIPROSES" || normalized === "SEDANG_DIRANGKAI" || normalized.includes("RANGKAI")) {
    return { bg: "#FDF4FF", text: "#7E22CE", border: "#E9D5FF" };
  }
  if (normalized === "SIAP_DIKIRIM" || normalized === "MENUNGGU_PENGIRIMAN" || normalized.includes("SIAP")) {
    return { bg: "#F0F9FF", text: "#0369A1", border: "#BAE6FD" };
  }
  if (normalized === "DALAM_PENGIRIMAN" || normalized.includes("KIRIM")) {
    return { bg: "#EFF6FF", text: "#2563EB", border: "#BFDBFE" };
  }
  if (normalized === "SELESAI") {
    return { bg: "#F0FDF4", text: "#166534", border: "#BBF7D0" };
  }
  if (normalized === "DIBATALKAN" || normalized.includes("BATAL")) {
    return { bg: "#FFF1F2", text: "#BE123C", border: "#FECDD3" };
  }
  if (normalized === "MENUNGGU_PEMBAYARAN" || normalized.includes("BAYAR")) {
    return { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE" };
  }
  const byKey = (ORDER_STATUS_COLORS as Record<string, { bg: string; text: string; border: string }>)[normalized] ||
                (ORDER_STATUS_COLORS as Record<string, { bg: string; text: string; border: string }>)[status];
  return byKey || { bg: "#FFF7E6", text: "#B45309", border: "#FDE68A" };
}

export function getOrderStatusLabel(status?: string | null): string {
  if (!status) return "Menunggu Konfirmasi";
  const normalized = status.toUpperCase().replace(/\s+/g, "_");
  if (normalized === "DIKONFIRMASI" || normalized === "PEMBAYARAN_DIVERIFIKASI") {
    return "Pembayaran Diverifikasi";
  }
  if (normalized === "SEDANG_DIPROSES" || normalized === "SEDANG_DIRANGKAI") {
    return "Sedang Dirangkai";
  }
  if (normalized === "SIAP_DIKIRIM" || normalized === "MENUNGGU_PENGIRIMAN") {
    return "Menunggu Pengiriman";
  }
  if (normalized === "DALAM_PENGIRIMAN") return "Dalam Pengiriman";
  if (normalized === "SELESAI") return "Selesai";
  if (normalized === "DIBATALKAN") return "Dibatalkan";
  if (normalized === "MENUNGGU_PEMBAYARAN") return "Menunggu Pembayaran";
  if (normalized === "MENUNGGU_KONFIRMASI") return "Menunggu Konfirmasi";
  return (ORDER_STATUS_LABELS as Record<string, string>)[normalized] || status;
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  MENUNGGU_PEMBAYARAN: "Menunggu Pembayaran",
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  TERVERIFIKASI: "Terverifikasi",
  DITOLAK: "Ditolak",
  DIKEMBALIKAN: "Dikembalikan",
};

export const PAYMENT_STATUS_COLORS: Record<
  PaymentStatus,
  { bg: string; text: string; border: string }
> = {
  MENUNGGU_KONFIRMASI: { bg: "#FFF7E6", text: "#B45309", border: "#FDE68A" },
  MENUNGGU_PEMBAYARAN: { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE" },
  MENUNGGU_VERIFIKASI: { bg: "#FFF7E6", text: "#D97706", border: "#FDE68A" },
  TERVERIFIKASI: { bg: "#ECFDF5", text: "#047857", border: "#A7F3D0" },
  DITOLAK: { bg: "#FFF1F2", text: "#BE123C", border: "#FECDD3" },
  DIKEMBALIKAN: { bg: "#F5F3FF", text: "#6D28D9", border: "#DDD6FE" },
};

export function formatDate(dateStr: string): string {
  if (!dateStr) return "–";
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return "–";
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const CANONICAL_ORDER_STATUS_MAP: Record<string, OrderStatus> = {
  MENUNGGU_KONFIRMASI: "MENUNGGU_KONFIRMASI",
  MENUNGGU_PEMBAYARAN: "MENUNGGU_PEMBAYARAN",
  PEMBAYARAN_DIVERIFIKASI: "DIKONFIRMASI",
  DIKONFIRMASI: "DIKONFIRMASI",
  DIPROSES: "SEDANG_DIPROSES",
  SEDANG_DIRANGKAI: "SEDANG_DIPROSES",
  SEDANG_DIPROSES: "SEDANG_DIPROSES",
  MENUNGGU_PENGIRIMAN: "SIAP_DIKIRIM",
  SIAP_DIKIRIM: "SIAP_DIKIRIM",
  DALAM_PENGIRIMAN: "DALAM_PENGIRIMAN",
  SELESAI: "SELESAI",
  DIBATALKAN: "DIBATALKAN",
  DITOLAK: "DIBATALKAN",
};

/**
 * Menormalkan status pesanan (termasuk alias lama frontend) ke enum canonical Prisma.
 */
export function normalizeOrderStatus(status?: string | null): OrderStatus {
  if (!status) return "MENUNGGU_KONFIRMASI";
  return CANONICAL_ORDER_STATUS_MAP[status] || (status as OrderStatus);
}

// Monthly revenue for chart (dummy)
export const MONTHLY_REVENUE = [
  { month: "Apr", revenue: 4200000, orders: 12 },
  { month: "Mei", revenue: 5800000, orders: 16 },
  { month: "Jun", revenue: 4900000, orders: 14 },
  { month: "Jul", revenue: 6200000, orders: 18 },
  { month: "Agt", revenue: 7100000, orders: 21 },
  { month: "Sep", revenue: 6800000, orders: 19 },
  { month: "Okt", revenue: 5250000, orders: 15 },
];

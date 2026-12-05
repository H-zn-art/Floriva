import { notFound } from "next/navigation";
import NotaPublicClient from "./NotaPublicClient";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

interface ApiOrderItem {
  namaProduk: string;
  catatan?: string | null;
  jumlah: number;
  harga: number;
  subtotal?: number;
}

interface ApiPesananDetail {
  nomorPesanan: string;
  tanggalPesan?: string;
  createdAt: string;
  statusPesanan: string;
  namaPelanggan: string;
  telepon: string;
  alamatPengiriman?: string | null;
  tanggalKirim?: string | null;
  waktuKirim?: string | null;
  catatan?: string | null;
  totalHarga: number;
  diskon?: number;
  ongkosKirim?: number;
  pembayaran?: {
    status?: string;
    metodePembayaran?: string;
    metode?: string;
  } | null;
  itemPesanan?: ApiOrderItem[];
}

async function fetchNota(nomorPesanan: string): Promise<ApiPesananDetail | null> {
  try {
    const res = await fetch(`${API_BASE}/pesanan/${nomorPesanan}/lacak`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function NotaPublikPage({
  params,
}: {
  params: Promise<{ nomorPesanan: string }>;
}) {
  const { nomorPesanan } = await params;
  const data = await fetchNota(nomorPesanan);
  if (!data) notFound();

  const items = (data.itemPesanan || []).map((item) => ({
    productName: item.namaProduk,
    variantName: item.catatan || "Standar",
    quantity: item.jumlah,
    unitPrice: item.harga,
    subtotal: item.subtotal || item.harga * item.jumlah,
  }));

  const itemsSubtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const rawPayStatus = data.pembayaran?.status || "BELUM_BAYAR";
  const mappedPaymentStatus =
    rawPayStatus === "LUNAS" || rawPayStatus === "DP"
      ? "TERVERIFIKASI"
      : data.statusPesanan === "MENUNGGU_PEMBAYARAN"
      ? "MENUNGGU_PEMBAYARAN"
      : rawPayStatus;

  // ── Map data API ke format nota ──────────────────────────────────────────
  const nota = {
    orderNumber: data.nomorPesanan,
    createdAt: data.tanggalPesan || data.createdAt,
    status: data.statusPesanan,
    paymentStatus: mappedPaymentStatus,
    customerName: data.namaPelanggan,
    customerPhone: data.telepon,
    recipientAddress: data.alamatPengiriman || "-",
    deliveryDate: data.tanggalKirim || data.tanggalPesan || data.createdAt,
    deliveryTime: data.waktuKirim || "10:00 - 15:00 WIB",
    greetingMessage: extractGreeting(data.catatan),
    specialNotes: data.catatan || undefined,
    paymentMethod:
      data.pembayaran?.metodePembayaran ||
      data.pembayaran?.metode ||
      "Transfer Bank",
    subtotal: itemsSubtotal > 0 ? itemsSubtotal : data.totalHarga,
    discount: data.diskon || 0,
    shippingCost: data.ongkosKirim || 0,
    total: data.totalHarga,
    items,
  };

  return <NotaPublicClient nota={nota} />;
}

function extractGreeting(catatan?: string | null): string | null {
  if (!catatan) return null;
  const match = catatan.match(/Kartu Ucapan:\s*"([^"]+)"/i);
  return match?.[1] ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nomorPesanan: string }>;
}) {
  const { nomorPesanan } = await params;
  return {
    title: `Nota Pesanan #${nomorPesanan} — Floriva`,
    description: "Lihat dan unduh nota pesanan Floriva Anda.",
  };
}

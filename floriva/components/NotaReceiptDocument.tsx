import React from "react";
import { formatPrice } from "@/lib/data";
import {
  formatDate,
  formatDateTime,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  OrderStatus,
  PaymentStatus,
} from "@/lib/admin-data";

export interface NotaReceiptItem {
  productName: string;
  variantName?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface NotaReceiptData {
  orderNumber: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  customerName: string;
  customerPhone: string;
  recipientAddress?: string;
  deliveryDate?: string | null;
  deliveryTime?: string;
  greetingMessage?: string | null;
  subtotal: number;
  discount?: number;
  shippingCost?: number;
  total: number;
  items: NotaReceiptItem[];
}

function ReceiptDivider() {
  return (
    <div
      style={{
        borderTop: "3px double #000000",
        margin: "16px 0",
      }}
    />
  );
}

/**
 * Tampilan isi nota pemesanan Floriva ringkas (font hitam, tanpa logo bunga & gambar rangkaian),
 * digunakan bersama untuk preview halaman nota publik, cetak, dan ekspor PDF.
 */
export default function NotaReceiptDocument({
  nota,
  width = "100%",
}: {
  nota: NotaReceiptData;
  width?: string;
}) {
  const statusLabel =
    ORDER_STATUS_LABELS[nota.status as OrderStatus] || nota.status.replace(/_/g, " ");
  const paymentLabel =
    PAYMENT_STATUS_LABELS[nota.paymentStatus as PaymentStatus] ||
    nota.paymentStatus.replace(/_/g, " ");
  const trimmedName = nota.customerName.trim();
  const formattedCustomerName = /^kak\s+/i.test(trimmedName)
    ? trimmedName
    : `Kak ${trimmedName}`;

  return (
    <div
      style={{
        background: "#ffffff",
        width,
        padding: "36px 40px",
        color: "#000000",
        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
        fontSize: "13.5px",
        lineHeight: "1.65",
        boxSizing: "border-box",
      }}
    >
      {/* ── Header ── */}
      <div style={{ marginBottom: "6px" }}>
        <div
          style={{
            fontSize: "20px",
            fontWeight: "800",
            color: "#000000",
            letterSpacing: "0.02em",
          }}
        >
          NOTA PEMESANAN FLORIVA
        </div>
        <div
          style={{
            fontSize: "13px",
            fontStyle: "italic",
            color: "#000000",
            marginTop: "2px",
          }}
        >
          Flowers for Every Feeling
        </div>
      </div>

      <ReceiptDivider />

      {/* ── Info Pesanan ── */}
      <div style={{ marginBottom: "14px", color: "#000000" }}>
        <div>
          <strong>No. Pesanan:</strong>{" "}
          <span style={{ fontFamily: "monospace", fontWeight: "700", color: "#000000" }}>
            #{nota.orderNumber}
          </span>
        </div>
        <div>
          <strong>Tanggal:</strong> {formatDateTime(nota.createdAt)}
        </div>
      </div>

      {/* ── Data Pelanggan ── */}
      <div style={{ color: "#000000" }}>
        <div
          style={{
            fontSize: "12.5px",
            fontWeight: "800",
            color: "#000000",
            letterSpacing: "0.04em",
            marginBottom: "4px",
          }}
        >
          DATA PELANGGAN:
        </div>
        <div style={{ paddingLeft: "4px" }}>
          <div>
            • <strong>Nama:</strong> {formattedCustomerName}
          </div>
          <div>
            • <strong>No. WhatsApp:</strong> {nota.customerPhone || "-"}
          </div>
          <div>
            • <strong>Alamat Kirim:</strong> {nota.recipientAddress || "-"}
          </div>
          {nota.deliveryDate && (
            <div>
              • <strong>Jadwal Kirim:</strong> {formatDate(nota.deliveryDate)} (
              {nota.deliveryTime || "10:00 - 15:00 WIB"})
            </div>
          )}
        </div>
      </div>

      <ReceiptDivider />

      {/* ── Rincian Item ── */}
      <div style={{ color: "#000000" }}>
        <div
          style={{
            fontSize: "12.5px",
            fontWeight: "800",
            color: "#000000",
            letterSpacing: "0.04em",
            marginBottom: "8px",
          }}
        >
          RINCIAN ITEM:
        </div>
        {nota.items.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {nota.items.map((item, idx) => (
              <div key={idx}>
                <div>
                  {idx + 1}.{" "}
                  <strong>
                    {item.productName} ({item.variantName || "Standar"})
                  </strong>{" "}
                  ({item.quantity}x)
                </div>
                <div style={{ paddingLeft: "16px", color: "#000000", fontSize: "13px" }}>
                  Harga: {formatPrice(item.unitPrice)} | Subtotal:{" "}
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>-</div>
        )}
      </div>

      <ReceiptDivider />

      {/* ── Ringkasan Pembayaran ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "3px", color: "#000000" }}>
        <div>
          <strong>Subtotal Produk:</strong> {formatPrice(nota.subtotal)}
        </div>
        {(nota.discount ?? 0) > 0 && (
          <div>
            <strong>Diskon Promo:</strong> -{formatPrice(nota.discount!)}
          </div>
        )}
        <div>
          <strong>Ongkos Kirim:</strong>{" "}
          {(nota.shippingCost ?? 0) > 0 ? formatPrice(nota.shippingCost!) : "Gratis Ongkir"}
        </div>
        <div style={{ fontSize: "15px", color: "#000000", marginTop: "2px" }}>
          <strong>TOTAL PEMBAYARAN:</strong> <strong>{formatPrice(nota.total)}</strong>
        </div>
      </div>

      <ReceiptDivider />

      {/* ── Status & Pesan Kartu Ucapan ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "3px", color: "#000000" }}>
        <div>
          <strong>Status Pesanan:</strong> {statusLabel}
        </div>
        <div>
          <strong>Status Pembayaran:</strong> {paymentLabel}
        </div>
      </div>

      {nota.greetingMessage && (
        <div style={{ marginTop: "14px", color: "#000000" }}>
          <div>
            <strong>Pesan Kartu Ucapan:</strong>
          </div>
          <div
            style={{
              marginTop: "4px",
              padding: "10px 14px",
              borderRadius: "8px",
              background: "#ffffff",
              border: "1px solid #000000",
              color: "#000000",
              fontStyle: "italic",
            }}
          >
            &ldquo;{nota.greetingMessage}&rdquo;
          </div>
        </div>
      )}

      {/* ── Closing Message ── */}
      <div
        style={{
          marginTop: "20px",
          paddingTop: "14px",
          borderTop: "1px dashed #000000",
          color: "#000000",
          fontSize: "13px",
        }}
      >
        Terima kasih atas pesanan Anda di Floriva! Silakan hubungi kami jika ada instruksi khusus
        atau pertanyaan lebih lanjut.
      </div>
    </div>
  );
}

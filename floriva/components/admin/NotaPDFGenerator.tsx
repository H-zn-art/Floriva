"use client";

/**
 * NotaPDFGenerator
 * ─────────────────────────────────────────────────────────────────
 * Komponen tombol yang menghasilkan PDF nota ringkas Floriva (tanpa foto rangkaian).
 * Menggunakan jspdf + html2canvas untuk render hidden div ke PDF.
 */

import React, { useRef, useState } from "react";
import { Loader2, FileDown } from "lucide-react";
import NotaReceiptDocument, { NotaReceiptItem } from "@/components/NotaReceiptDocument";

interface NotaFoto {
  url: string;
  keterangan?: string;
  createdAt?: string;
  staffName?: string;
}

interface NotaPDFGeneratorProps {
  order: {
    orderNumber: string;
    createdAt: string;
    status: string;
    paymentStatus: string;
    customerName: string;
    customerPhone: string;
    recipientAddress?: string;
    deliveryDate?: string;
    deliveryTime?: string;
    greetingMessage?: string | null;
    specialNotes?: string;
    subtotal: number;
    discount?: number;
    shippingCost?: number;
    total: number;
    paymentMethod?: string;
    items: NotaReceiptItem[];
    fotoRangkaian?: NotaFoto[];
    pengiriman?: {
      status?: string;
      catatan?: string;
    } | null;
  };
}

export default function NotaPDFGenerator({ order }: NotaPDFGeneratorProps) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);

  const handleGeneratePDF = async () => {
    if (!previewRef.current) return;
    setGenerating(true);

    try {
      const jspdf = await import("jspdf");
      const html2canvas = await import("html2canvas");
      const jsPDF = jspdf.default;

      const element = previewRef.current;

      element.style.display = "block";
      element.style.visibility = "visible";
      element.style.position = "fixed";
      element.style.top = "-9999px";
      element.style.left = "-9999px";
      element.style.width = "720px";

      const canvas = await html2canvas.default(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
        width: 720,
      });

      element.style.display = "none";
      element.style.visibility = "hidden";
      element.style.position = "absolute";
      element.style.top = "";
      element.style.left = "";
      element.style.width = "";

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();
      const imgH = (canvas.height * pdfW) / canvas.width;

      let yOffset = 0;
      let heightLeft = imgH;

      pdf.addImage(imgData, "JPEG", 0, yOffset, pdfW, imgH);
      heightLeft -= pdfH;

      while (heightLeft > 0) {
        yOffset -= pdfH;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, yOffset, pdfW, imgH);
        heightLeft -= pdfH;
      }

      pdf.save(`Nota-Floriva-${order.orderNumber}.pdf`);
    } catch (err) {
      console.error("Gagal generate PDF:", err);
      alert("Gagal membuat PDF. Pastikan koneksi internet aktif dan coba lagi.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleGeneratePDF}
        disabled={generating}
        className="btn btn-sm"
        id="unduh-nota-pdf-btn"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          borderRadius: "10px",
          background: generating ? "#c0637a" : "#8B264A",
          color: "white",
          fontWeight: "700",
          fontSize: "12.5px",
          padding: "8px 14px",
          boxShadow: "0 4px 12px rgba(139,38,74,0.25)",
          border: "none",
          cursor: generating ? "not-allowed" : "pointer",
          opacity: generating ? 0.8 : 1,
        }}
        title="Unduh Nota Pesanan sebagai PDF"
      >
        {generating ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
        <span>{generating ? "Membuat PDF..." : "Unduh Nota PDF"}</span>
      </button>

      {/* ── Hidden Preview yang di-render ke PDF (tanpa foto rangkaian) ── */}
      <div
        ref={previewRef}
        style={{
          display: "none",
          visibility: "hidden",
          position: "absolute",
          top: 0,
          left: 0,
          width: "720px",
        }}
      >
        <NotaReceiptDocument nota={order} width="720px" />
      </div>
    </>
  );
}

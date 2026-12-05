"use client";

import React, { useRef, useState } from "react";
import NotaReceiptDocument, { NotaReceiptData } from "@/components/NotaReceiptDocument";
import { FileDown, Loader2, Printer } from "lucide-react";
import Link from "next/link";

interface NotaData extends NotaReceiptData {
  specialNotes?: string;
  paymentMethod?: string;
}

export default function NotaPublicClient({ nota }: { nota: NotaData }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);

  const handleDownloadPDF = async () => {
    if (!previewRef.current) return;
    setGenerating(true);

    try {
      const jspdf = await import("jspdf");
      const html2canvas = await import("html2canvas");
      const jsPDF = jspdf.default;

      const element = previewRef.current;

      // Temporarily make visible for rendering
      const prevDisplay = element.style.display;
      element.style.display = "block";
      element.style.visibility = "visible";
      element.style.position = "fixed";
      element.style.top = "-99999px";
      element.style.left = "0px";
      element.style.width = "720px";
      element.style.zIndex = "-1";

      const canvas = await html2canvas.default(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
        width: 720,
      });

      // Restore hidden
      element.style.display = prevDisplay || "none";
      element.style.visibility = "hidden";
      element.style.position = "absolute";
      element.style.top = "";
      element.style.left = "";
      element.style.width = "";
      element.style.zIndex = "";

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

      pdf.save(`Nota-Floriva-${nota.orderNumber}.pdf`);
    } catch (err) {
      console.error("Gagal generate PDF:", err);
      alert("Gagal membuat PDF. Coba lagi.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F8F5F0",
        paddingTop: "32px",
        paddingBottom: "60px",
        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
      }}
    >
      {/* ── Top Bar ──────────────────────────────────────────────────────── */}
      <div
        className="nota-no-print"
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "0 20px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <Link
          href="/"
          style={{
            fontSize: "22px",
            fontWeight: "800",
            color: "#000000",
            textDecoration: "none",
            fontFamily: "Georgia, serif",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          Floriva
        </Link>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            onClick={() => window.print()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 18px",
              borderRadius: "10px",
              border: "1.5px solid rgba(139,38,74,0.25)",
              background: "white",
              color: "#8B264A",
              fontWeight: "700",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            <Printer size={15} />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={generating}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 20px",
              borderRadius: "10px",
              border: "none",
              background: generating ? "#c0637a" : "#8B264A",
              color: "white",
              fontWeight: "700",
              fontSize: "13px",
              cursor: generating ? "not-allowed" : "pointer",
              boxShadow: "0 4px 14px rgba(139,38,74,0.3)",
              opacity: generating ? 0.8 : 1,
            }}
          >
            {generating ? <Loader2 size={15} className="animate-spin" /> : <FileDown size={15} />}
            <span>{generating ? "Membuat PDF..." : "Unduh PDF"}</span>
          </button>
        </div>
      </div>

      {/* ── Nota Card (tampil di layar) ──────────────────────────────────── */}
      <div
        className="nota-print-container"
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "0 20px",
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow: "0 8px 40px rgba(61,53,48,0.10)",
            border: "1px solid rgba(139,38,74,0.08)",
          }}
        >
          <NotaReceiptDocument nota={nota} />
        </div>
      </div>

      {/* ── Hidden clone untuk PDF rendering ───────────────────────────── */}
      <div
        ref={previewRef}
        style={{
          display: "none",
          visibility: "hidden",
          position: "absolute",
          top: 0,
          left: 0,
          width: "720px",
          fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          background: "#ffffff",
          color: "#2A1A20",
        }}
      >
        <NotaReceiptDocument nota={nota} width="720px" />
      </div>

      <style>{`
        @media print {
          .nota-no-print {
            display: none !important;
          }
          body {
            background: #ffffff !important;
          }
          .nota-print-container {
            max-width: 100% !important;
            padding: 0 !important;
          }
          .nota-print-container > div {
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}

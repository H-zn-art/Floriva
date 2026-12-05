"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminKendalaRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/laporan?tab=kendala");
  }, [router]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#F8F5F0",
        fontFamily: "var(--font-plus-jakarta), sans-serif",
      }}
    >
      <div style={{ fontSize: "14px", color: "#6B5660" }}>
        Mengalihkan ke Laporan Kendala...
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import { Suspense } from "react";
import { resolveImageUrl, resolveOriginalPrice } from "@/lib/data";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ voucher?: string }>;
};

export async function generateStaticParams() {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const res = await fetch(`${API_BASE}/produk`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data.map((p: any) => ({ slug: p.slug }));
    }
  } catch {}
  return [];
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;

  // Coba dari API dulu
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const res = await fetch(`${API_BASE}/produk/${slug}`, { next: { revalidate: 60 } });
    if (res.ok) {
      const p = await res.json();
      return {
        title: `${p.nama} | Floriva`,
        description: p.deskripsiSingkat || p.deskripsi || "",
      };
    }
  } catch {}

  return {
    title: "Produk | Floriva",
    description: "Rangkaian bunga segar Floriva",
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { voucher: voucherFromUrl } = await searchParams;

  // Coba fetch dari API dulu secara realtime
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const [res, termsRes] = await Promise.all([
      fetch(`${API_BASE}/produk/${slug}`, { cache: "no-store" }),
      fetch(`${API_BASE}/pengaturan/ketentuan_produk`, { cache: "no-store" }).catch(() => null),
    ]);
    if (res.ok) {
      const p = await res.json();

      // Fetch informasi & ketentuan khusus produk bila sudah diatur oleh Admin
      let customPreparationTime = "1-2 hari";
      let customTerms: string[] = [];
      try {
        const prodInfoRes = await fetch(`${API_BASE}/pengaturan/produk_info_${p.id}`, {
          cache: "no-store",
        });
        if (prodInfoRes.ok) {
          const prodInfoData = await prodInfoRes.json();
          if (prodInfoData?.nilai) {
            const parsed = JSON.parse(prodInfoData.nilai);
            if (typeof parsed?.preparationTime === "string" && parsed.preparationTime.trim()) {
              customPreparationTime = parsed.preparationTime.trim();
            }
            if (Array.isArray(parsed?.customTerms)) {
              customTerms = parsed.customTerms.filter((t: unknown): t is string => typeof t === "string" && t.trim() !== "");
            }
          }
        }
      } catch {}

      let termsTitle = "Ketentuan Pemesanan & Pengiriman Floriva";
      let termsItems: string[] = [];
      if (termsRes && termsRes.ok) {
        try {
          const termsData = await termsRes.json();
          if (termsData?.deskripsi?.trim()) termsTitle = termsData.deskripsi.trim();
          if (termsData?.nilai) {
            const parsedTerms = JSON.parse(termsData.nilai);
            if (Array.isArray(parsedTerms)) {
              termsItems = parsedTerms.filter((t: unknown): t is string => typeof t === "string" && t.trim() !== "");
            }
          }
        } catch {}
      }

      // Map API response ke format Product
      const product = {
        id: p.id,
        code: p.kode || `FLV-${p.id.slice(-4).toUpperCase()}`,
        name: p.nama,
        slug: p.slug,
        shortDescription: p.deskripsiSingkat || p.deskripsi?.substring(0, 120) || "",
        description: p.deskripsi || "",
        price: p.harga,
        originalPrice: resolveOriginalPrice(p.harga, p.hargaCoret),
        images: p.gambar
          ? [resolveImageUrl(p.gambar)]
          : ["/images/black-rose-bouquet.jpg"],
        category: p.kategori?.nama || "",
        categoryId: p.kategoriId || "",
        tags: p.tags || [],
        occasions: Array.isArray(p.produkAcara)
          ? p.produkAcara
              .map((pa: { acara?: { slug?: string }; acaraId?: string }) => pa.acara?.slug || pa.acaraId)
              .filter(Boolean)
          : [],
        variants: p.varian && p.varian.length > 0
          ? p.varian.map((v: any) => ({
              id: v.id || v.nama,
              name: v.nama,
              price: v.harga || p.harga,
              inStock: (v.stok ?? 1) > 0,
              stock: v.stok ?? 10,
            }))
          : [{ id: "std", name: "Standar", price: p.harga, inStock: (p.stok ?? 1) > 0, stock: p.stok ?? 10 }],
        isAvailable: p.aktif ?? true,
        inStock: (p.stok ?? 1) > 0,
        isFeatured: p.featured || false,
        isNew: p.createdAt ? (Date.now() - new Date(p.createdAt).getTime()) < 14 * 24 * 60 * 60 * 1000 : true,
        preparationTime: customPreparationTime,
      };
      return (
        <Suspense fallback={null}>
          <ProductDetailClient
            product={product as any}
            voucherFromUrl={voucherFromUrl || ""}
            productInfo={{ termsTitle, termsItems, customTerms }}
          />
        </Suspense>
      );
    }
  } catch {
    // Produk tidak ditemukan atau API offline
  }

  // Produk tidak ada di API — tampilkan 404
  notFound();
}

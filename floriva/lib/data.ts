// ============================================================
// FLORIVA — Mock Data (Data Dummy untuk tampilan awal)
// ============================================================

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  productCount: number;
};

export type Occasion = {
  id: string;
  name: string;
  slug: string;
  emoji: string;
};

export type ProductVariant = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

export type Product = {
  id: string;
  code: string;
  name: string;
  slug: string;
  categoryId: string;
  category: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  images: string[];
  variants: ProductVariant[];
  occasions: string[];
  tags: string[];
  isAvailable: boolean;
  isFeatured: boolean;
  isNew: boolean;
  preparationTime: string;
};

export const CATEGORIES: Category[] = [
  {
    id: "cat-1",
    name: "Hand Bouquet",
    slug: "hand-bouquet",
    icon: "💐",
    description: "Rangkaian bunga tangan yang elegan untuk berbagai kesempatan",
    productCount: 24,
  },
  {
    id: "cat-2",
    name: "Buket Wisuda",
    slug: "buket-wisuda",
    icon: "🎓",
    description: "Buket spesial untuk hari kelulusan yang membanggakan",
    productCount: 18,
  },
  {
    id: "cat-3",
    name: "Standing Flower",
    slug: "standing-flower",
    icon: "🌸",
    description: "Rangkaian bunga berdiri untuk dekorasi dan hadiah istimewa",
    productCount: 12,
  },
  {
    id: "cat-4",
    name: "Flower Box",
    slug: "flower-box",
    icon: "🎁",
    description: "Bunga dalam kotak cantik yang eksklusif dan modern",
    productCount: 16,
  },
  {
    id: "cat-5",
    name: "Dried Flower",
    slug: "dried-flower",
    icon: "🌾",
    description: "Bunga kering artistik yang tahan lama dan bernilai seni",
    productCount: 10,
  },
  {
    id: "cat-6",
    name: "Hampers & Gift",
    slug: "hampers-gift",
    icon: "🎀",
    description: "Paket hadiah spesial dengan bunga dan berbagai item menarik",
    productCount: 8,
  },
];

export const OCCASIONS: Occasion[] = [
  { id: "occ-1", name: "Wisuda", slug: "wisuda", emoji: "🎓" },
  { id: "occ-2", name: "Ulang Tahun", slug: "ulang-tahun", emoji: "🎂" },
  { id: "occ-3", name: "Pernikahan", slug: "pernikahan", emoji: "💍" },
  { id: "occ-4", name: "Anniversary", slug: "anniversary", emoji: "💑" },
  { id: "occ-5", name: "Grand Opening", slug: "grand-opening", emoji: "🎊" },
  { id: "occ-6", name: "Hari Ibu", slug: "hari-ibu", emoji: "🌺" },
  { id: "occ-7", name: "Valentine", slug: "valentine", emoji: "❤️" },
  { id: "occ-8", name: "Belasungkawa", slug: "belasungkawa", emoji: "🕊️" },
];

export const BUDGET_RANGES = [
  { label: "Di bawah Rp100.000", min: 0, max: 100000, slug: "under-100k" },
  { label: "Rp100.000 – Rp250.000", min: 100000, max: 250000, slug: "100k-250k" },
  { label: "Rp250.000 – Rp500.000", min: 250000, max: 500000, slug: "250k-500k" },
  { label: "Di atas Rp500.000", min: 500000, max: Infinity, slug: "above-500k" },
];

// Placeholder image colors for each product (used as CSS gradients since no real images yet)
export const PRODUCT_COLORS = [
  "from-[#F3D2D9] to-[#E8B4BE]",
  "from-[#EDF2ED] to-[#C8D8C9]",
  "from-[#F7E8ED] to-[#F3D2D9]",
  "from-[#E8DDD9] to-[#D4C5BE]",
  "from-[#F3D2D9] to-[#B8527A]",
  "from-[#EDF2ED] to-[#5B755D]",
  "from-[#FAF7F2] to-[#F3D2D9]",
  "from-[#F7E8ED] to-[#8B264A]",
];

export const PRODUCTS: Product[] = [
  {
    id: "prod-1",
    code: "FLV-HB001",
    name: "Eternal Rose Bouquet",
    slug: "eternal-rose-bouquet",
    categoryId: "cat-1",
    category: "Hand Bouquet",
    description:
      "Rangkaian bunga mawar merah premium yang disusun dengan penuh kasih, dihiasi baby breath putih dan ribbon elegan. Sempurna untuk mengungkapkan rasa cinta dan penghargaan kepada orang-orang terkasih.",
    shortDescription: "Rangkaian mawar merah premium dengan baby breath dan ribbon elegan",
    price: 285000,
    images: ["/images/black-rose-bouquet.jpg"],
    variants: [
      { id: "var-1a", name: "Small (15 batang)", price: 285000, stock: 10 },
      { id: "var-1b", name: "Medium (25 batang)", price: 385000, stock: 8 },
      { id: "var-1c", name: "Large (40 batang)", price: 525000, stock: 5 },
    ],
    occasions: ["valentine", "anniversary", "ulang-tahun"],
    tags: ["mawar", "romantis", "premium"],
    isAvailable: true,
    isFeatured: true,
    isNew: false,
    preparationTime: "1-2 hari kerja",
  },
  {
    id: "prod-2",
    code: "FLV-WS001",
    name: "Graduation Glory",
    slug: "graduation-glory",
    categoryId: "cat-2",
    category: "Buket Wisuda",
    description:
      "Buket wisuda yang memukau dengan kombinasi bunga pastel, ribbon gold, dan aksen daun hijau segar. Dilengkapi dengan ucapan selamat di kartu eksklusif Floriva.",
    shortDescription: "Buket wisuda pastel dengan ribbon gold dan kartu ucapan eksklusif",
    price: 195000,
    images: ["/images/hero-bouquet.jpg"],
    variants: [
      { id: "var-2a", name: "Mini (Snack + Bunga)", price: 195000, stock: 15 },
      { id: "var-2b", name: "Standard (Bunga Premium)", price: 295000, stock: 10 },
      { id: "var-2c", name: "Deluxe (Bunga + Teddy Bear)", price: 450000, stock: 5 },
    ],
    occasions: ["wisuda"],
    tags: ["wisuda", "pastel", "gold"],
    isAvailable: true,
    isFeatured: true,
    isNew: true,
    preparationTime: "1-2 hari kerja",
  },
  {
    id: "prod-3",
    code: "FLV-FB001",
    name: "Blush Garden Box",
    slug: "blush-garden-box",
    categoryId: "cat-4",
    category: "Flower Box",
    description:
      "Koleksi bunga blush pink dan putih yang tersusun apik dalam kotak hitam mewah. Menghadirkan keanggunan dan kelembutan yang sempurna sebagai hadiah spesial.",
    shortDescription: "Bunga blush pink dan putih dalam kotak hitam mewah",
    price: 325000,
    images: ["/images/flower-shop.jpg"],
    variants: [
      { id: "var-3a", name: "Regular Box", price: 325000, stock: 8 },
      { id: "var-3b", name: "Premium Box (dengan parfum)", price: 475000, stock: 4 },
    ],
    occasions: ["anniversary", "ulang-tahun", "hari-ibu"],
    tags: ["box", "blush", "mewah", "hadiah"],
    isAvailable: true,
    isFeatured: true,
    isNew: false,
    preparationTime: "1-2 hari kerja",
  },
  {
    id: "prod-4",
    code: "FLV-SF001",
    name: "Grand Opening Stand",
    slug: "grand-opening-stand",
    categoryId: "cat-3",
    category: "Standing Flower",
    description:
      "Standing flower dua tier yang megah untuk perayaan grand opening. Menggunakan bunga-bunga segar pilihan dengan warna-warna cerah yang membawa keberuntungan.",
    shortDescription: "Standing flower 2 tier untuk grand opening dengan bunga segar pilihan",
    price: 750000,
    images: ["/images/hero-bouquet.jpg"],
    variants: [
      { id: "var-4a", name: "Single Tier (1.5m)", price: 450000, stock: 5 },
      { id: "var-4b", name: "Double Tier (2m)", price: 750000, stock: 3 },
      { id: "var-4c", name: "Triple Tier (2.5m)", price: 1100000, stock: 2 },
    ],
    occasions: ["grand-opening"],
    tags: ["standing", "grand opening", "besar", "dekorasi"],
    isAvailable: true,
    isFeatured: false,
    isNew: false,
    preparationTime: "2-3 hari kerja",
  },
  {
    id: "prod-5",
    code: "FLV-DF001",
    name: "Bohemian Pampas Set",
    slug: "bohemian-pampas-set",
    categoryId: "cat-5",
    category: "Dried Flower",
    description:
      "Set bunga kering pampas grass dan bunny tail yang artistik dengan sentuhan bohemian. Cocok untuk dekorasi rumah atau sebagai hadiah yang tahan lama dan bernilai seni tinggi.",
    shortDescription: "Set pampas grass dan bunny tail artistik bertema bohemian",
    price: 185000,
    images: ["/images/black-rose-bouquet.jpg"],
    variants: [
      { id: "var-5a", name: "Small Bundle", price: 185000, stock: 12 },
      { id: "var-5b", name: "Medium Bundle", price: 265000, stock: 8 },
      { id: "var-5c", name: "Large Bundle (dalam vas)", price: 395000, stock: 5 },
    ],
    occasions: ["ulang-tahun", "anniversary"],
    tags: ["dried", "pampas", "bohemian", "dekorasi"],
    isAvailable: true,
    isFeatured: true,
    isNew: true,
    preparationTime: "1 hari kerja",
  },
  {
    id: "prod-6",
    code: "FLV-HG001",
    name: "Floriva Luxury Hampers",
    slug: "floriva-luxury-hampers",
    categoryId: "cat-6",
    category: "Hampers & Gift",
    description:
      "Paket hampers mewah dengan rangkaian bunga segar, scented candle, cokelat premium, dan kartu ucapan personal dalam basket rotan eksklusif. Hadiah sempurna untuk momen-momen penting.",
    shortDescription: "Hampers mewah: bunga segar, scented candle, cokelat, dalam basket rotan",
    price: 650000,
    images: ["/images/hero-bouquet.jpg"],
    variants: [
      { id: "var-6a", name: "Classic Hampers", price: 650000, stock: 6 },
      { id: "var-6b", name: "Premium Hampers", price: 950000, stock: 3 },
    ],
    occasions: ["ulang-tahun", "anniversary", "hari-ibu", "pernikahan"],
    tags: ["hampers", "mewah", "premium", "gift"],
    isAvailable: true,
    isFeatured: true,
    isNew: false,
    preparationTime: "2-3 hari kerja",
  },
  {
    id: "prod-7",
    code: "FLV-HB002",
    name: "Sunflower Happiness",
    slug: "sunflower-happiness",
    categoryId: "cat-1",
    category: "Hand Bouquet",
    description:
      "Buket penuh semangat dengan bunga matahari cerah yang dikombinasikan dengan bunga daisy dan dedaunan hijau. Membawa keceriaan dan kebahagiaan di setiap kesempatan.",
    shortDescription: "Buket bunga matahari cerah dengan daisy dan dedaunan hijau",
    price: 165000,
    images: ["/images/flower-shop.jpg"],
    variants: [
      { id: "var-7a", name: "Mini (8 batang)", price: 165000, stock: 12 },
      { id: "var-7b", name: "Standard (15 batang)", price: 245000, stock: 8 },
    ],
    occasions: ["ulang-tahun", "wisuda"],
    tags: ["sunflower", "cerah", "ceria"],
    isAvailable: true,
    isFeatured: false,
    isNew: false,
    preparationTime: "1 hari kerja",
  },
  {
    id: "prod-8",
    code: "FLV-WS002",
    name: "Lily Dreams",
    slug: "lily-dreams",
    categoryId: "cat-2",
    category: "Buket Wisuda",
    description:
      "Rangkaian bunga lily putih dan pink yang anggun, disertai tulisan ucapan di banner khusus. Cocok untuk hari wisuda yang tak terlupakan.",
    shortDescription: "Rangkaian lily putih dan pink anggun dengan banner ucapan",
    price: 225000,
    images: ["/images/black-rose-bouquet.jpg"],
    variants: [
      { id: "var-8a", name: "Standard", price: 225000, stock: 10 },
      { id: "var-8b", name: "Premium (+ Boneka)", price: 350000, stock: 6 },
    ],
    occasions: ["wisuda"],
    tags: ["lily", "anggun", "wisuda"],
    isAvailable: true,
    isFeatured: false,
    isNew: false,
    preparationTime: "1-2 hari kerja",
  },
];

export const FLORIVA_WHATSAPP = "6281234567890"; // Replace with actual WA number

/** Normalisasi nomor WA ke format internasional tanpa + (62xxxxxxx) */
export function normalizeWaNumber(raw: string): string {
  let nomor = String(raw).replace(/\D/g, ""); // hapus semua non-angka
  if (nomor.startsWith("0")) nomor = "62" + nomor.slice(1); // 08xxx → 628xxx
  if (!nomor.startsWith("62")) nomor = "62" + nomor;        // tambah kode negara jika belum ada
  return nomor;
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function getProductsByCategory(slug: string): Product[] {
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return [];
  return PRODUCTS.filter((p) => p.categoryId === category.id);
}

export function getProductsByOccasion(slug: string): Product[] {
  return PRODUCTS.filter((p) => p.occasions.includes(slug));
}

export function getProductsByBudget(min: number, max: number): Product[] {
  return PRODUCTS.filter((p) => p.price >= min && p.price <= max);
}

export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((p) => p.isFeatured && p.isAvailable);
}

export function buildWhatsAppMessage(product: Product, variant?: ProductVariant): string {
  const variantText = variant ? `\nVariasi: ${variant.name}` : "";
  const priceText = variant ? formatPrice(variant.price) : formatPrice(product.price);

  const message = `Halo Floriva, saya ingin bertanya dan melakukan pemesanan produk berikut.

Nama Produk: ${product.name}
Kode Produk: ${product.code}${variantText}
Harga: ${priceText}
Jumlah: [Jumlah yang diinginkan]
Tanggal Pengiriman: [Tanggal yang diinginkan]
Alamat atau Wilayah Tujuan: [Alamat atau Wilayah]
Pesan Ucapan: [Pesan Ucapan jika ada]
Catatan Tambahan: [Catatan]

Mohon informasi mengenai ketersediaan produk, harga akhir, ongkos kirim, dan instruksi pemesanan. Terima kasih.`;

  return encodeURIComponent(message);
}

export function buildWhatsAppUrl(product: Product, variant?: ProductVariant): string {
  const message = buildWhatsAppMessage(product, variant);
  return `https://wa.me/${normalizeWaNumber(FLORIVA_WHATSAPP)}?text=${message}`;
}

export function buildWhatsAppContactUrl(waNumber?: string): string {
  const number = normalizeWaNumber(waNumber || FLORIVA_WHATSAPP);
  const message = encodeURIComponent(
    "Halo Floriva, saya ingin bertanya mengenai produk dan layanan Floriva. Bisa dibantu? Terima kasih."
  );
  return `https://wa.me/${number}?text=${message}`;
}

export function resolveImageUrl(gambar?: string | null): string {
  if (!gambar) return "";
  if (
    gambar.startsWith("http://") ||
    gambar.startsWith("https://") ||
    gambar.startsWith("blob:") ||
    gambar.startsWith("data:")
  ) {
    return gambar;
  }
  // Jika aset statis berada di folder public frontend (misal: /images/...)
  if (gambar.startsWith("/images/") || gambar.startsWith("/icons/")) {
    return gambar;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
  const backendHost = apiBase.replace(/\/api\/?$/, "");
  return `${backendHost}${gambar.startsWith("/") ? "" : "/"}${gambar}`;
}

/** Bangun link WhatsApp untuk mengirim tautan Nota PDF pesanan ke pelanggan */
export function buildNotaShareWaUrl(params: {
  customerName: string;
  customerPhone: string;
  orderNumber: string;
  total: number;
  items?: Array<{ productName: string; quantity: number }>;
}): string {
  if (!params.customerPhone?.trim()) return "#";
  const cleanPhone = normalizeWaNumber(params.customerPhone);
  if (!cleanPhone) return "#";

  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const notaLink = `${appUrl}/nota/${params.orderNumber}`;
  const totalFmt = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(params.total);
  const itemNames = (params.items || [])
    .map((it) => `• ${it.productName} (${it.quantity}x)`)
    .join("\n");

  const text = `Halo Kak ${params.customerName} 🌸

Terima kasih sudah memesan di *Floriva* — Flowers for Every Feeling!

📋 *Nomor Pesanan:* #${params.orderNumber}
${itemNames ? `🌸 *Produk:*\n${itemNames}\n` : ""}💰 *Total Pembayaran:* ${totalFmt}

📄 Silakan lihat & unduh nota pesanan PDF Anda di link berikut:
👉 ${notaLink}

Terima kasih telah mempercayakan momen spesial Anda kepada kami. 🌷
Hubungi kami jika ada pertanyaan ya Kak!`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

/** Hitung harga coret dan persentase hemat bila harga coret lebih tinggi dari harga jual */
export function getDiscountInfo(price: number, originalPrice?: number | null) {
  if (!originalPrice || originalPrice <= price || price < 0) return null;
  const percent = Math.round(((originalPrice - price) / originalPrice) * 100);
  return {
    originalPrice,
    percent: percent > 0 ? percent : null,
  };
}

/** Normalisasi hargaCoret dari API agar hanya aktif jika lebih besar dari harga jual */
export function resolveOriginalPrice(price: number, hargaCoret?: number | null): number | undefined {
  return typeof hargaCoret === "number" && hargaCoret > price ? hargaCoret : undefined;
}

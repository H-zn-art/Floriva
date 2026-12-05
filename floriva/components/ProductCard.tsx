import Link from "next/link";
import Image from "next/image";
import { Product, formatPrice, resolveImageUrl, getDiscountInfo } from "@/lib/data";
import { Flower2, Star, Sparkles, Clock, ArrowRight } from "lucide-react";

type ProductCardProps = {
  product: Product;
  index?: number;
  voucherCode?: string;
};

export default function ProductCard({ product, index = 0, voucherCode }: ProductCardProps) {
  const prices =
    product.variants && product.variants.length > 0
      ? product.variants.map((v) => v.price)
      : [product.price || 0];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const hasVariants = (product.variants?.length ?? 0) > 1;
  const discount = getDiscountInfo(minPrice, product.originalPrice);

  return (
    <div
      className="card card-product"
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Badges */}
      <div
        style={{
          position: "absolute",
          top: "12px",
          left: "12px",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >
        {product.isNew && (
          <span className="card-badge badge-secondary" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <Sparkles size={11} /> Baru
          </span>
        )}
        {product.isFeatured && !product.isNew && (
          <span className="card-badge badge-primary" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <Star size={11} fill="currentColor" /> Pilihan
          </span>
        )}
      </div>

      {/* Image / Placeholder */}
      <Link href={`/produk/${product.slug}${voucherCode ? `?voucher=${encodeURIComponent(voucherCode)}` : ""}`} style={{ display: "block" }}>
        <div
          className="card-image"
          style={{ aspectRatio: "1", position: "relative", overflow: "hidden", background: "#F5EFEB" }}
        >
          {product.images?.[0] ? (
            <Image
              src={resolveImageUrl(product.images[0])}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              style={{
                objectFit: "cover",
                transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              className="card-product-img"
              unoptimized
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "100%",
                background: `linear-gradient(135deg, ${getGradientColors(index)})`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "transform 0.45s cubic-bezier(0.4,0,0.2,1)",
              }}
            >
              <span style={{ color: "var(--primary)", opacity: 0.65, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Flower2 size={48} strokeWidth={1.5} />
              </span>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "rgba(0,0,0,0.35)",
                }}
              >
                {product.code}
              </span>
            </div>
          )}

          {/* Hover overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(0,0,0,0.22) 0%, transparent 55%)",
              opacity: 0,
              transition: "opacity 0.3s ease",
              pointerEvents: "none",
            }}
            className="card-overlay"
          />
        </div>
      </Link>

      {/* Body */}
      <div
        className="card-body"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Category */}
        <div style={{ marginBottom: "6px" }}>
          <span
            style={{
              fontSize: "11px",
              fontWeight: "600",
              color: "var(--secondary)",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            {product.category}
          </span>
        </div>

        {/* Name */}
        <Link href={`/produk/${product.slug}${voucherCode ? `?voucher=${encodeURIComponent(voucherCode)}` : ""}`}>
          <h3
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "16px",
              fontWeight: "700",
              color: "var(--text-primary)",
              marginBottom: "8px",
              lineHeight: "1.35",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "43px",
            }}
          >
            {product.name}
          </h3>
        </Link>

        {/* Short desc */}
        <p
          style={{
            fontSize: "13px",
            color: "var(--text-muted)",
            marginBottom: "12px",
            lineHeight: "1.5",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: "39px",
          }}
        >
          {product.shortDescription || "Rangkaian bunga segar berkualitas Floriva."}
        </p>

        {/* Prep time */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "5px",
            marginBottom: "14px",
            color: "var(--text-muted)",
            fontSize: "12px",
          }}
        >
          <Clock size={13} strokeWidth={2} />
          Persiapan {product.preparationTime}
        </div>

        {/* Divider + Price + CTA pinned evenly to bottom */}
        <div style={{ marginTop: "auto" }}>
          <div style={{ height: "1px", background: "var(--border-light)", marginBottom: "12px" }} />

          <div style={{ marginBottom: "12px" }}>
            <div
              style={{
                fontSize: "11px",
                color: "var(--text-muted)",
                marginBottom: "2px",
              }}
            >
              {hasVariants ? "Mulai dari" : "Harga"}
            </div>
            {discount && (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px", flexWrap: "wrap" }}>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#9E8A90",
                    textDecoration: "line-through",
                    fontWeight: "500",
                  }}
                >
                  {formatPrice(discount.originalPrice)}
                </span>
                {discount.percent && (
                  <span
                    style={{
                      fontSize: "10px",
                      fontWeight: "800",
                      color: "#DC2626",
                      background: "#FEE2E2",
                      padding: "1px 6px",
                      borderRadius: "6px",
                    }}
                  >
                    -{discount.percent}%
                  </span>
                )}
              </div>
            )}
            <div
              style={{
                fontFamily: "var(--font-playfair), serif",
                fontSize: "17px",
                fontWeight: "800",
                color: "var(--primary)",
                lineHeight: 1.2,
              }}
            >
              {formatPrice(minPrice)}
              {hasVariants && maxPrice !== minPrice && (
                <span style={{ fontSize: "12px", fontWeight: "400", color: "var(--text-muted)" }}>
                  {" "}– {formatPrice(maxPrice)}
                </span>
              )}
            </div>
          </div>

          <Link
            href={`/produk/${product.slug}${voucherCode ? `?voucher=${encodeURIComponent(voucherCode)}` : ""}`}
            className="card-detail-cta"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              width: "100%",
              padding: "10px 14px",
              borderRadius: "10px",
              background: "var(--primary)",
              color: "white",
              fontSize: "12.5px",
              fontWeight: "600",
              textDecoration: "none",
              boxShadow: "0 4px 12px rgba(139,38,74,0.2)",
              transition: "all 0.2s ease",
              whiteSpace: "nowrap",
              boxSizing: "border-box",
            }}
          >
            <span>Lihat Detail</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      <style>{`
        .card-product:hover .card-overlay {
          opacity: 1 !important;
        }
        .card-product:hover .card-product-img {
          transform: scale(1.06) !important;
        }
        .card-detail-cta:hover {
          background: #731d3c !important;
        }
      `}</style>
    </div>
  );
}

function getGradientColors(index: number): string {
  const gradients = [
    "#F3D2D9, #E8B4BE",
    "#EDF2ED, #C8D8C9",
    "#F7E8ED, #F3D2D9",
    "#FAF7F2, #E8DDD9",
    "#F3D2D9, #D4848A",
    "#EDF2ED, #82A085",
    "#FAF7F2, #F3D2D9",
    "#F7E8ED, #C87A90",
  ];
  return gradients[index % gradients.length];
}

"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product, formatPrice, resolveImageUrl, getDiscountInfo } from "@/lib/data";
import { ChevronLeft, ChevronRight, Flower2, ArrowRight, Sparkles } from "lucide-react";

interface CatalogSliderProps {
  products: Product[];
}

export default function CatalogSlider({ products }: CatalogSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Mouse Drag State untuk interaksi geser di desktop PC
  const isMouseDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  // Update status scroll dan active index secara real-time
  const updateScrollStatus = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 15);

    // Hitung active index berdasarkan jarak scroll terhadap lebar kartu + gap
    const firstChild = el.firstElementChild as HTMLElement | null;
    if (firstChild) {
      const cardWidth = firstChild.offsetWidth;
      const gap = 24; // gap 24px
      const step = cardWidth + gap;
      const currentIdx = Math.round(scrollLeft / step);
      setActiveIndex(Math.max(0, Math.min(currentIdx, products.length - 1)));
    }
  }, [products.length]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    updateScrollStatus();
    el.addEventListener("scroll", updateScrollStatus, { passive: true });
    window.addEventListener("resize", updateScrollStatus);

    return () => {
      el.removeEventListener("scroll", updateScrollStatus);
      window.removeEventListener("resize", updateScrollStatus);
    };
  }, [updateScrollStatus]);

  // Fungsi navigasi geser panah kiri / kanan
  const scrollByDirection = (direction: "left" | "right") => {
    const el = sliderRef.current;
    if (!el) return;

    const firstChild = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstChild ? firstChild.offsetWidth : 300;
    const gap = 24;
    const scrollAmount = (cardWidth + gap) * (direction === "left" ? -1 : 1);

    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  // Fungsi loncat ke kartu tertentu via klik pagination dot
  const scrollToIndex = (index: number) => {
    const el = sliderRef.current;
    if (!el) return;

    const firstChild = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstChild ? firstChild.offsetWidth : 300;
    const gap = 24;
    const targetScroll = index * (cardWidth + gap);

    el.scrollTo({ left: targetScroll, behavior: "smooth" });
  };

  // Mouse Drag Handlers (memungkinkan klik & geser dengan mouse di desktop)
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = sliderRef.current;
    if (!el) return;

    isMouseDownRef.current = true;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDownRef.current) return;
    const el = sliderRef.current;
    if (!el) return;

    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.35; // multiplier kecepatan geser
    if (Math.abs(walk) > 8) {
      setIsDragging(true);
    }
    el.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isMouseDownRef.current = false;
    setTimeout(() => {
      setIsDragging(false);
    }, 80);
  };

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full py-2">
      {/* Tombol Panah Kiri (Prev) */}
      <button
        type="button"
        onClick={() => scrollByDirection("left")}
        disabled={!canScrollLeft}
        aria-label="Geser katalog ke kiri / sebelumnya"
        className={`absolute -left-2 sm:-left-4 md:-left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
          canScrollLeft
            ? "bg-white text-[#8B264A] hover:bg-[#8B264A] hover:text-white hover:scale-110 active:scale-95 cursor-pointer border border-[#8B264A]/20"
            : "bg-white/20 text-white/30 border border-white/10 cursor-not-allowed pointer-events-none opacity-40"
        }`}
        style={{
          boxShadow: canScrollLeft ? "0 8px 26px rgba(0,0,0,0.35)" : "none",
          backdropFilter: "blur(8px)",
        }}
      >
        <ChevronLeft size={24} strokeWidth={2.5} />
      </button>

      {/* Tombol Panah Kanan (Next) */}
      <button
        type="button"
        onClick={() => scrollByDirection("right")}
        disabled={!canScrollRight}
        aria-label="Geser katalog ke kanan / berikutnya"
        className={`absolute -right-2 sm:-right-4 md:-right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
          canScrollRight
            ? "bg-white text-[#8B264A] hover:bg-[#8B264A] hover:text-white hover:scale-110 active:scale-95 cursor-pointer border border-[#8B264A]/20"
            : "bg-white/20 text-white/30 border border-white/10 cursor-not-allowed pointer-events-none opacity-40"
        }`}
        style={{
          boxShadow: canScrollRight ? "0 8px 26px rgba(0,0,0,0.35)" : "none",
          backdropFilter: "blur(8px)",
        }}
      >
        <ChevronRight size={24} strokeWidth={2.5} />
      </button>

      {/* Slider Scrollable Container */}
      <div
        ref={sliderRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="flex gap-6 overflow-x-auto select-none py-6 px-1"
        style={{
          scrollSnapType: isDragging ? "none" : "x mandatory",
          scrollBehavior: isDragging ? "auto" : "smooth",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
          cursor: isDragging ? "grabbing" : "grab",
        }}
      >
        {products.map((product, i) => {
          // Kartu aktif atau tengah mendapatkan highlight estetis
          const isHighlighted = i === activeIndex;
          const discount = getDiscountInfo(product.price, product.originalPrice);

          return (
            <div
              key={product.id || `${product.slug}-${i}`}
              className="flex-shrink-0 snap-start transition-all duration-300"
              style={{
                width: "295px",
                scrollSnapAlign: "start",
                scrollSnapStop: "always",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                className="group transition-all duration-300"
                style={{
                  background: "white",
                  borderRadius: "20px",
                  overflow: "hidden",
                  border: isHighlighted
                    ? "2px solid #8B264A"
                    : "1px solid rgba(255,255,255,0.15)",
                  transform: isHighlighted ? "translateY(-8px)" : "none",
                  boxShadow: isHighlighted
                    ? "0 22px 55px rgba(0,0,0,0.38), 0 0 0 1px rgba(139,38,74,0.3)"
                    : "0 10px 28px rgba(0,0,0,0.2)",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                {/* Image — link ke detail */}
                <Link
                  href={`/produk/${product.slug}`}
                  onClick={(e) => {
                    if (isDragging) e.preventDefault();
                  }}
                  style={{
                    height: "230px",
                    position: "relative",
                    display: "block",
                    background: "#F5EFEB",
                    overflow: "hidden",
                    textDecoration: "none",
                  }}
                >
                  {product.images?.[0] ? (
                    <Image
                      src={resolveImageUrl(product.images[0])}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 80vw, 300px"
                      style={{ objectFit: "cover" }}
                      className="group-hover:scale-105 transition-transform duration-500 ease-out"
                      unoptimized
                    />
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        height: "100%",
                        color: "var(--primary)",
                        opacity: 0.5,
                      }}
                    >
                      <Flower2 size={64} />
                    </div>
                  )}

                  {/* Badge NEW */}
                  {product.isNew && (
                    <div
                      style={{
                        position: "absolute",
                        top: "12px",
                        left: "12px",
                        background: "#8B264A",
                        color: "white",
                        fontSize: "10px",
                        fontWeight: "700",
                        padding: "3px 10px",
                        borderRadius: "100px",
                        letterSpacing: "0.05em",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
                      }}
                    >
                      NEW
                    </div>
                  )}

                  {/* Badge UNGGULAN / FAVORIT */}
                  {(product.isFeatured || isHighlighted) && (
                    <div
                      style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        background: product.isFeatured ? "#8B264A" : "#5B755D",
                        color: "white",
                        fontSize: "10px",
                        fontWeight: "700",
                        padding: "3px 10px",
                        borderRadius: "100px",
                        letterSpacing: "0.05em",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
                      }}
                    >
                      {product.isFeatured ? "UNGGULAN" : "FAVORIT"}
                    </div>
                  )}
                </Link>

                {/* Info Card */}
                <div
                  style={{
                    padding: "18px",
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "600",
                      color: "#5B755D",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    {product.category || "Rangkaian Bunga"}
                  </div>

                  <Link
                    href={`/produk/${product.slug}`}
                    onClick={(e) => {
                      if (isDragging) e.preventDefault();
                    }}
                    style={{ textDecoration: "none" }}
                  >
                    <div
                      style={{
                        fontSize: "15px",
                        fontWeight: "700",
                        color: "#2a2320",
                        marginBottom: "8px",
                        fontFamily: "var(--font-playfair), serif",
                        lineHeight: 1.3,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        minHeight: "40px",
                      }}
                      title={product.name}
                    >
                      {product.name}
                    </div>
                  </Link>

                  <div
                    style={{
                      marginTop: "auto",
                      marginBottom: "14px",
                    }}
                  >
                    {discount && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          marginBottom: "2px",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "12.5px",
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
                        color: "#8B264A",
                      }}
                    >
                      {formatPrice(product.price)}
                    </div>
                  </div>

                  {/* Tombol Aksi */}
                  <div>
                    <Link
                      href={`/produk/${product.slug}`}
                      onClick={(e) => {
                        if (isDragging) e.preventDefault();
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        width: "100%",
                        textAlign: "center",
                        padding: "9px 12px",
                        borderRadius: "10px",
                        background: isHighlighted ? "#8B264A" : "#2a2320",
                        color: "white",
                        fontSize: "12px",
                        fontWeight: "600",
                        textDecoration: "none",
                        transition: "background 0.2s, transform 0.2s",
                      }}
                      className="hover:opacity-90 active:scale-95"
                    >
                      <span>Lihat Detail</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Dots yang Interaktif & Realtime */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px",
          marginTop: "28px",
        }}
      >
        {products.map((_, dotIndex) => {
          const isActive = dotIndex === activeIndex;
          return (
            <button
              key={dotIndex}
              type="button"
              onClick={() => scrollToIndex(dotIndex)}
              aria-label={`Pindah ke slide ${dotIndex + 1}`}
              style={{
                width: isActive ? "28px" : "8px",
                height: "8px",
                borderRadius: "100px",
                background: isActive ? "#F3D2D9" : "rgba(255,255,255,0.25)",
                transition: "all 0.3s ease",
                border: "none",
                padding: 0,
                cursor: "pointer",
                outline: "none",
              }}
              className="hover:bg-[#F3D2D9]/80 focus:ring-2 focus:ring-[#F3D2D9]/40"
            />
          );
        })}
      </div>
    </div>
  );
}

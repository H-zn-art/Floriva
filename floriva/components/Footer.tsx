import Link from "next/link";
import { buildWhatsAppContactUrl, CATEGORIES } from "@/lib/data";
import { Flower2 } from "lucide-react";

export default function Footer({ waContactUrl }: { waContactUrl?: string }) {
  // Hardcode year atau gunakan konstanta agar tidak blocking prerender
  const currentYear = 2026;

  // Gunakan waContactUrl dari prop (di-fetch oleh Server Component induk) atau fallback
  const waUrl = waContactUrl || buildWhatsAppContactUrl();

  return (
    <footer
      style={{
        background: "var(--text-primary)",
        color: "var(--neutral)",
        marginTop: "auto",
      }}
    >
      {/* CTA Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, var(--primary) 0%, #6B1C38 50%, #8B264A 100%)",
          padding: "64px 0",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative circles */}
        <div
          style={{
            position: "absolute",
            top: "-60px",
            right: "-60px",
            width: "240px",
            height: "240px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.05)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-40px",
            left: "-40px",
            width: "160px",
            height: "160px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
          }}
        />

        <div className="container-floriva" style={{ position: "relative", textAlign: "center" }}>
          <div
            style={{
              fontSize: "12px",
              fontWeight: "700",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "var(--tertiary)",
              marginBottom: "12px",
            }}
          >
            ✦ Siap Membantu Anda
          </div>
          <h2
            style={{
              fontFamily: "var(--font-playfair), serif",
              color: "white",
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              marginBottom: "16px",
              fontWeight: "700",
            }}
          >
            Ada yang ingin Anda pesan?
          </h2>
          <p
            style={{
              color: "rgba(255,255,255,0.8)",
              fontSize: "16px",
              marginBottom: "32px",
              maxWidth: "480px",
              margin: "0 auto 32px",
            }}
          >
            Hubungi kami langsung melalui WhatsApp dan kami siap membantu memilihkan
            rangkaian bunga terbaik untuk momen spesial Anda.
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              padding: "16px 36px",
              background: "white",
              color: "var(--primary)",
              borderRadius: "var(--radius-full)",
              fontWeight: "700",
              fontSize: "15px",
              textDecoration: "none",
              transition: "var(--transition)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Chat via WhatsApp
          </a>
        </div>
      </div>

      {/* Main Footer */}
      <div style={{ padding: "64px 0 40px" }}>
        <div className="container-floriva">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr",
              gap: "48px",
              marginBottom: "48px",
            }}
          >
            {/* Brand */}
            <div>
              <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    background: "var(--primary)",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Flower2 size={20} color="white" strokeWidth={1.8} />
                </div>
                <span
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "24px",
                    fontWeight: "700",
                    color: "white",
                  }}
                >
                  Floriva
                </span>
              </Link>
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", lineHeight: "1.7", marginBottom: "24px" }}>
                Toko bunga dan hadiah online dengan rangkaian indah untuk setiap momen spesial. Kami menghadirkan
                keindahan bunga segar langsung ke tangan Anda.
              </p>
              <div style={{ display: "flex", gap: "12px" }}>
                {/* Instagram */}
                <a
                  href="#"
                  style={{
                    width: "36px", height: "36px", borderRadius: "50%",
                    background: "rgba(255,255,255,0.08)", display: "flex",
                    alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.7)",
                    transition: "var(--transition)",
                  }}
                  aria-label="Instagram Floriva"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                {/* WhatsApp */}
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: "36px", height: "36px", borderRadius: "50%",
                    background: "rgba(37, 211, 102, 0.2)", display: "flex",
                    alignItems: "center", justifyContent: "center", color: "#25D366",
                    transition: "var(--transition)",
                  }}
                  aria-label="WhatsApp Floriva"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Katalog */}
            <div>
              <h5 style={{ color: "white", fontWeight: "600", marginBottom: "20px", fontSize: "14px", letterSpacing: "0.02em" }}>
                Katalog
              </h5>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                {CATEGORIES.slice(0, 5).map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/katalog?kategori=${cat.slug}`}
                      style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", transition: "var(--transition)" }}
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Acara */}
            <div>
              <h5 style={{ color: "white", fontWeight: "600", marginBottom: "20px", fontSize: "14px" }}>
                Untuk Acara
              </h5>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                {["Wisuda", "Ulang Tahun", "Pernikahan", "Anniversary", "Grand Opening"].map((occ) => (
                  <li key={occ}>
                    <Link
                      href={`/katalog?acara=${occ.toLowerCase().replace(" ", "-")}`}
                      style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", transition: "var(--transition)" }}
                    >
                      {occ}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Informasi */}
            <div>
              <h5 style={{ color: "white", fontWeight: "600", marginBottom: "20px", fontSize: "14px" }}>
                Informasi
              </h5>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                {[
                  { label: "FAQ", href: "/faq" },
                  { label: "Kebijakan Pengiriman", href: "/faq#pengiriman" },
                  { label: "Kebijakan Pembatalan", href: "/faq#pembatalan" },
                  { label: "Tentang Floriva", href: "/kontak#tentang" },
                  { label: "Hubungi Kami", href: "/kontak" },
                  { label: "Portal Staf & Admin", href: "/login" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", transition: "var(--transition)" }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              borderTop: "1px solid rgba(255,255,255,0.1)",
              paddingTop: "24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>
              © {currentYear} Floriva. Semua hak dilindungi.{" "}
              <span style={{ color: "rgba(255,255,255,0.25)" }}>· Flowers for Every Feeling.</span>
            </p>
            <div style={{ display: "flex", gap: "24px" }}>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "rgba(255,255,255,0.4)",
                  fontSize: "13px",
                }}
              >
                <span style={{ color: "#25D366" }}>●</span>
                Layanan aktif via WhatsApp
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          footer .container-floriva > div > div:first-child {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 640px) {
          footer .container-floriva > div > div:first-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, UserCog, ArrowLeft, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Portal Masuk | Floriva',
  description: 'Pilih portal masuk untuk Admin atau Staff Floriva.',
};

// Delicate 3-Petal Lotus / Flower Emblem from reference
function PetalEmblem({ size = 32, color = '#8B264A' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={(size * 28) / 34}
      viewBox="0 0 34 28"
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 2 C13 8, 13 16, 17 22 C21 16, 21 8, 17 2 Z" />
      <path d="M14 21 C8 20, 3 14, 5 9 C8 12, 12 17, 14 21 Z" />
      <path d="M20 21 C26 20, 31 14, 29 9 C26 12, 22 17, 20 21 Z" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
        background: 'linear-gradient(135deg, #241B1E 0%, #3D3530 45%, #1F171A 100%)',
        overflow: 'hidden',
        fontFamily: 'var(--font-plus-jakarta), -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {/* ── Background Photographic & Landing Page Radial Ambient Glows ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
        }}
      >
        <Image
          src="/images/hero-bouquet.jpg"
          alt="Floriva Botanical Backdrop"
          fill
          priority
          sizes="100vw"
          style={{
            objectFit: 'cover',
            opacity: 0.22,
            filter: 'blur(10px) saturate(1.2)',
            transform: 'scale(1.06)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 80% 20%, rgba(139, 38, 74, 0.45) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(91, 117, 93, 0.35) 0%, transparent 55%), radial-gradient(circle at 50% 50%, rgba(61, 53, 48, 0.4) 0%, rgba(26, 15, 19, 0.8) 100%)',
          }}
        />
      </div>

      {/* ── Top Header Navigation Bar ── */}
      <header
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '28px 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
        className="floriva-portal-header"
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none',
          }}
        >
          <PetalEmblem size={26} color="#F3D2D9" />
          <div>
            <div
              style={{
                fontFamily: 'var(--font-playfair), serif',
                fontSize: '17px',
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '0.08em',
                lineHeight: 1.1,
              }}
            >
              FLORIVA
            </div>
            <div
              style={{
                fontSize: '9px',
                fontWeight: 700,
                color: '#F3D2D9',
                opacity: 0.8,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                marginTop: '2px',
              }}
            >
              Akses Portal Terpadu
            </div>
          </div>
        </Link>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '13px',
            fontWeight: 500,
            color: '#F3D2D9',
            letterSpacing: '0.02em',
          }}
          className="floriva-portal-tagline"
        >
          <span>Flowers for Every Feeling</span>
          <span style={{ width: '28px', height: '1.5px', background: '#8B264A', display: 'inline-block' }} />
        </div>
      </header>

      {/* ── Center Frosted Glassmorphism Card ── */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(255, 255, 255, 0.90)',
          backdropFilter: 'blur(28px) saturate(180%)',
          WebkitBackdropFilter: 'blur(28px) saturate(180%)',
          borderRadius: '32px',
          border: '1px solid rgba(255, 255, 255, 0.95)',
          boxShadow:
            '0 30px 80px rgba(0, 0, 0, 0.38), 0 10px 25px rgba(139, 38, 74, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          padding: '42px 36px 36px',
          margin: 'auto 0',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '14px',
          }}
        >
          <PetalEmblem size={32} color="#8B264A" />
        </div>

        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-playfair), serif',
              fontSize: '32px',
              fontWeight: 700,
              color: '#3D3530',
              margin: '0 0 6px 0',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            Portal Floriva
          </h1>
          <p
            style={{
              fontSize: '13px',
              color: '#6B5660',
              margin: 0,
            }}
          >
            Pilih portal masuk sesuai peran Anda
          </p>
        </div>

        {/* Portal Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '26px' }}>
          {/* Admin Portal Card */}
          <Link
            href="/admin/login"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '16px 20px',
              borderRadius: '16px',
              background: '#FFFFFF',
              border: '1px solid #E8DDD9',
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
              transition: 'all 0.18s ease',
            }}
            className="portal-link-admin"
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #8B264A 0%, #6B1C38 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(139, 38, 74, 0.3)',
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#3D3530' }}>
                Admin Portal
              </div>
              <div style={{ fontSize: '12px', color: '#6B5660', marginTop: '2px' }}>
                Manajemen toko, stok, verifikasi & laporan
              </div>
            </div>
            <ArrowRight size={16} color="#8B264A" />
          </Link>

          {/* Staff Portal Card */}
          <Link
            href="/staf/login"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '16px 20px',
              borderRadius: '16px',
              background: '#FFFFFF',
              border: '1px solid #E8DDD9',
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
              transition: 'all 0.18s ease',
            }}
            className="portal-link-staff"
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #5B755D 0%, #3E5240 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(91, 117, 93, 0.3)',
              }}
            >
              <UserCog size={22} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#3D3530' }}>
                Staff Portal
              </div>
              <div style={{ fontSize: '12px', color: '#6B5660', marginTop: '2px' }}>
                Perangkaian buket, status pesanan & pengiriman
              </div>
            </div>
            <ArrowRight size={16} color="#5B755D" />
          </Link>
        </div>

        {/* Back Link */}
        <div style={{ textAlign: 'center' }}>
          <Link
            href="/"
            className="back-home-link"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12.5px',
              color: '#6B5660',
              textDecoration: 'none',
              fontWeight: 600,
              transition: 'color 0.15s ease',
            }}
          >
            <ArrowLeft size={13} />
            <span>Kembali ke Beranda Floriva</span>
          </Link>
        </div>
      </div>

      <style>{`
        .portal-link-admin:hover {
          transform: translateY(-2px);
          border-color: #8B264A !important;
          box-shadow: 0 8px 24px rgba(139, 38, 74, 0.18) !important;
        }
        .portal-link-staff:hover {
          transform: translateY(-2px);
          border-color: #5B755D !important;
          box-shadow: 0 8px 24px rgba(91, 117, 93, 0.18) !important;
        }
        .back-home-link:hover {
          color: #8B264A !important;
        }
        @media (max-width: 640px) {
          .floriva-portal-header {
            padding: 18px 20px !important;
          }
          .floriva-portal-tagline {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

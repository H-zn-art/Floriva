'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/lib/auth-context';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from 'lucide-react';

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
      {/* Center upright petal */}
      <path d="M17 2 C13 8, 13 16, 17 22 C21 16, 21 8, 17 2 Z" />
      {/* Left petal */}
      <path d="M14 21 C8 20, 3 14, 5 9 C8 12, 12 17, 14 21 Z" />
      {/* Right petal */}
      <path d="M20 21 C26 20, 31 14, 29 9 C26 12, 22 17, 20 21 Z" />
    </svg>
  );
}

// Google G Icon
function GoogleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

// Apple Icon
function AppleIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 170 170" fill="#2A1A20" style={{ flexShrink: 0 }}>
      <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.03-7.61-7.77-11.73-14.21-5.77-8.99-10.34-19.46-13.71-31.42-3.37-11.96-5.06-23.2-5.06-33.73 0-14.24 3.4-26.04 10.2-35.39 6.8-9.36 15.58-14.15 26.35-14.38 4.7 0 10.15 1.34 16.34 4.02 6.19 2.68 10.19 4.07 12 4.17 1.35 0 5.46-1.4 12.33-4.17 6.87-2.77 12.63-4.01 17.27-3.73 13.06.66 23.47 5.72 31.23 15.19-11.66 7.07-17.37 16.82-17.13 29.24.24 9.68 4.02 17.81 11.35 24.39 5.3 4.8 11.39 8.08 18.27 9.85-2.43 7.25-5.37 14.5-8.81 21.75zM119.22 33.15c0-7.23 2.66-14.07 7.98-20.52 5.32-6.45 11.78-10.42 19.38-11.91.46 2.01.69 3.9.69 5.68 0 7.23-2.73 14.15-8.19 20.76-5.46 6.61-12.06 10.59-19.81 11.94-.03-2-.05-3.98-.05-5.95z" />
    </svg>
  );
}

export default function AdminLoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@floriva.id');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('floriva_remember_admin');
    if (saved) {
      setEmail(saved);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (rememberMe) {
      localStorage.setItem('floriva_remember_admin', email);
    } else {
      localStorage.removeItem('floriva_remember_admin');
    }

    try {
      await login(email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login gagal. Periksa email dan password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = (role: 'admin' | 'staf') => {
    if (role === 'admin') {
      setEmail('admin@floriva.id');
      setPassword('admin123');
      setToastMessage('Akun demo Admin terisi: admin@floriva.id / admin123');
    } else {
      setEmail('rina@floriva.id');
      setPassword('staf123');
      setToastMessage('Akun demo Staf terisi: rina@floriva.id / staf123');
    }
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    alert('Untuk keamanan portal internal Floriva, silakan hubungi tim IT / Super Admin untuk mereset kata sandi Anda.');
  };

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
      {/* ── Background Photographic & Landing Page Radial Glow Layers ── */}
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

        {/* Floriva Landing Page Signature Ambient Glows (Burgundy + Sage) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 80% 20%, rgba(139, 38, 74, 0.45) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(91, 117, 93, 0.35) 0%, transparent 55%), radial-gradient(circle at 50% 50%, rgba(61, 53, 48, 0.4) 0%, rgba(26, 15, 19, 0.8) 100%)',
          }}
        />
      </div>

      {/* ── Top Header Navigation Bar (Landing Page Colors) ── */}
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
        className="floriva-login-header"
      >
        {/* Brand Left: Petal Icon + FLORIVA + Subtitle */}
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
              Portal Manajemen Admin
            </div>
          </div>
        </Link>

        {/* Tagline Right: "Flowers for Every Feeling —" */}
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
          className="floriva-login-tagline"
        >
          <span>Flowers for Every Feeling</span>
          <span style={{ width: '28px', height: '1.5px', background: '#8B264A', display: 'inline-block' }} />
        </div>
      </header>

      {/* ── Center Frosted Glassmorphism Card (Landing Page Palette) ── */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: '430px',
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
        {/* Top Petal Emblem */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '14px',
          }}
        >
          <PetalEmblem size={32} color="#8B264A" />
        </div>

        {/* Title & Subtitle */}
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-playfair), serif',
              fontSize: '34px',
              fontWeight: 700,
              color: '#3D3530',
              margin: '0 0 6px 0',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            Welcome
          </h1>
          <p
            style={{
              fontSize: '13px',
              color: '#6B5660',
              margin: 0,
              letterSpacing: '0.01em',
            }}
          >
            Masuk ke portal manajemen Floriva
          </p>
        </div>

        {/* Toast / Notification */}
        {toastMessage && (
          <div
            style={{
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              borderRadius: '12px',
              padding: '10px 14px',
              marginBottom: '16px',
              color: '#065F46',
              fontSize: '12px',
              fontWeight: 600,
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.15)',
            }}
          >
            {toastMessage}
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div
            style={{
              background: '#FFF1F2',
              border: '1px solid #FECDD3',
              borderRadius: '14px',
              padding: '11px 14px',
              marginBottom: '18px',
              color: '#BE123C',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              lineHeight: 1.4,
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Email Address Input */}
          <div style={{ position: 'relative' }}>
            <Mail
              size={17}
              style={{
                position: 'absolute',
                left: '18px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#8B264A',
                opacity: 0.75,
                pointerEvents: 'none',
              }}
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Email Address"
              style={{
                width: '100%',
                height: '50px',
                padding: '0 18px 0 48px',
                borderRadius: '14px',
                border: '1px solid #E8DDD9',
                background: '#FFFFFF',
                fontSize: '13.5px',
                color: '#2A1A20',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'all 0.15s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#8B264A';
                e.target.style.boxShadow = '0 0 0 3px rgba(139, 38, 74, 0.12)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#E8DDD9';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Password Input with Show/Hide toggle */}
          <div style={{ position: 'relative' }}>
            <Lock
              size={17}
              style={{
                position: 'absolute',
                left: '18px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#8B264A',
                opacity: 0.75,
                pointerEvents: 'none',
              }}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Password"
              style={{
                width: '100%',
                height: '50px',
                padding: '0 48px 0 48px',
                borderRadius: '14px',
                border: '1px solid #E8DDD9',
                background: '#FFFFFF',
                fontSize: '13.5px',
                color: '#2A1A20',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'all 0.15s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#8B264A';
                e.target.style.boxShadow = '0 0 0 3px rgba(139, 38, 74, 0.12)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#E8DDD9';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: '#9E8A90',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
              }}
              title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12.5px',
              marginTop: '2px',
              marginBottom: '6px',
            }}
          >
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                color: '#3D3530',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{
                  width: '16px',
                  height: '16px',
                  accentColor: '#8B264A',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              />
              <span>Remember Me</span>
            </label>

            <a
              href="#forgot"
              onClick={handleForgotPassword}
              style={{
                color: '#8B264A',
                textDecoration: 'none',
                fontWeight: 600,
                transition: 'opacity 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
              onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
            >
              Forgot Password?
            </a>
          </div>

          {/* Primary Submit Button: Log In → in Floriva Velvet Burgundy */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              height: '50px',
              borderRadius: '999px',
              background: isLoading
                ? '#9E8A90'
                : 'linear-gradient(135deg, #8B264A 0%, #6B1C38 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '14.5px',
              border: 'none',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 8px 24px rgba(139, 38, 74, 0.35)',
              transition: 'all 0.18s ease',
            }}
            className="floriva-btn-primary"
          >
            {isLoading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <span>Log In</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* ── Divider: "OR" matching Reference ── */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '22px 0 16px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              height: '1px',
              background: '#E8DDD9',
            }}
          />
          <span
            style={{
              position: 'relative',
              background: 'rgba(255, 255, 255, 0.95)',
              padding: '0 12px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#6B5660',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              borderRadius: '100px',
            }}
          >
            OR
          </span>
        </div>

        {/* ── Social / Quick Demo Pills (Google & Apple) ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '22px',
          }}
        >
          {/* Continue with Google */}
          <button
            type="button"
            onClick={() => handleQuickDemo('admin')}
            style={{
              height: '42px',
              borderRadius: '12px',
              background: '#FFFFFF',
              border: '1px solid #E8DDD9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#3D3530',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              whiteSpace: 'nowrap',
            }}
            className="floriva-pill-btn"
            title="Klik untuk mengisi akun demo Admin otomatis"
          >
            <GoogleIcon size={15} />
            <span>Continue with Google</span>
          </button>

          {/* Continue with Apple */}
          <button
            type="button"
            onClick={() => handleQuickDemo('admin')}
            style={{
              height: '42px',
              borderRadius: '12px',
              background: '#FFFFFF',
              border: '1px solid #E8DDD9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#3D3530',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              whiteSpace: 'nowrap',
            }}
            className="floriva-pill-btn"
            title="Klik untuk mengisi akun demo Admin otomatis"
          >
            <AppleIcon size={15} />
            <span>Continue with Apple</span>
          </button>
        </div>

        {/* ── Footer Link: "Don't have an account? Sign Up" ── */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12.5px', color: '#6B5660' }}>
            <span>Bukan Admin? </span>
            <Link
              href="/staf/login"
              style={{
                color: '#8B264A',
                fontWeight: 700,
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
              onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
            >
              Masuk sebagai Staf
            </Link>
          </div>

          <div style={{ marginTop: '10px' }}>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '12px',
                color: '#6B5660',
                textDecoration: 'none',
                fontWeight: 600,
                transition: 'color 0.15s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#8B264A')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#6B5660')}
            >
              <ArrowLeft size={13} />
              <span>Kembali ke Beranda Floriva</span>
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .floriva-btn-primary:hover:not(:disabled) {
          transform: translateY(-1.5px);
          box-shadow: 0 10px 28px rgba(139, 38, 74, 0.45) !important;
        }
        .floriva-pill-btn:hover {
          background: #FAF7F2 !important;
          border-color: #8B264A !important;
        }
        @media (max-width: 640px) {
          .floriva-login-header {
            padding: 18px 20px !important;
          }
          .floriva-login-tagline {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

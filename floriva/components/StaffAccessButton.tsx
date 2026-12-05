'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, UserCog, X, Sparkles } from 'lucide-react';

export default function StaffAccessButton() {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999 }}>
      {/* Popup menu */}
      {open && (
        <div
          style={{
            position: 'absolute',
            bottom: '56px',
            right: '0',
            background: 'white',
            borderRadius: '18px',
            boxShadow: '0 12px 36px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.06)',
            padding: '8px',
            minWidth: '200px',
            border: '1px solid rgba(139, 38, 74, 0.1)',
            overflow: 'hidden',
          }}
        >
          <p
            style={{
              fontSize: '10px',
              color: 'var(--text-muted)',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              padding: '8px 12px 6px',
            }}
          >
            Portal Internal Floriva
          </p>
          <Link
            href="/admin/login"
            onClick={() => setOpen(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 12px',
              borderRadius: '12px',
              textDecoration: 'none',
              color: '#3D3530',
              fontSize: '13px',
              fontWeight: 600,
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(139, 38, 74, 0.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(139, 38, 74, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#8B264A',
              }}
            >
              <ShieldCheck size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Login Admin</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>Dashboard Pengelola</div>
            </div>
          </Link>
          <Link
            href="/staf/login"
            onClick={() => setOpen(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 12px',
              borderRadius: '12px',
              textDecoration: 'none',
              color: '#3D3530',
              fontSize: '13px',
              fontWeight: 600,
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(91, 117, 93, 0.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(91, 117, 93, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#5B755D',
              }}
            >
              <UserCog size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Portal Staf</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}>Florist & Kurir</div>
            </div>
          </Link>
        </div>
      )}

      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(!open)}
        title="Portal Internal Floriva"
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          background: open ? '#8B264A' : '#FFFFFF',
          border: '1.5px solid rgba(139, 38, 74, 0.25)',
          color: open ? '#FFFFFF' : '#8B264A',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 18px rgba(0, 0, 0, 0.12)',
        }}
      >
        {open ? <X size={18} strokeWidth={2.5} /> : <Sparkles size={18} strokeWidth={2.2} />}
      </button>
    </div>
  );
}

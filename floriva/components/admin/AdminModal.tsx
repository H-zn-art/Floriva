"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface AdminModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
  maxWidth?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  isSaving?: boolean;
}

export default function AdminModal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  maxWidth = "640px",
  children,
  footer,
  isSaving = false,
}: AdminModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock background scroll when modal is open
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose && !isSaving) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, isSaving]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(18, 14, 16, 0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 16px",
        overflow: "hidden",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose && !isSaving) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        style={{
          width: "100%",
          maxWidth,
          maxHeight: "min(90vh, 840px)",
          background: "#FFFFFF",
          borderRadius: "20px",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 70px -15px rgba(0, 0, 0, 0.45)",
          overflow: "hidden",
          position: "relative",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          animation: "modalFadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Modal Header (Pinned at Top) ── */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #F1ECE8",
            background: "linear-gradient(180deg, #FFFFFF 0%, #FAF7F5 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            {Icon && (
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "12px",
                  background: "rgba(139, 38, 74, 0.09)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#8B264A",
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>
            )}
            <div>
              <h3
                style={{
                  fontSize: "17px",
                  fontWeight: "800",
                  color: "#2A1A20",
                  margin: 0,
                  lineHeight: "1.25",
                  letterSpacing: "-0.01em",
                }}
              >
                {title}
              </h3>
              {subtitle && (
                <p
                  style={{
                    fontSize: "12px",
                    color: "#6B5660",
                    margin: "3px 0 0",
                    lineHeight: "1.3",
                  }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                border: "1px solid #E8DDD9",
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: isSaving ? "not-allowed" : "pointer",
                color: "#6B5660",
                transition: "all 0.15s ease",
                flexShrink: 0,
              }}
              aria-label="Tutup modal"
              title="Tutup (Esc)"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* ── Modal Body (Smooth Scrollable Content) ── */}
        <div
          style={{
            flex: "1 1 auto",
            minHeight: 0,
            overflowY: "auto",
            padding: "24px 28px",
          }}
          className="admin-modal-body"
        >
          {children}
        </div>

        {/* ── Modal Footer (Pinned at Bottom) ── */}
        {footer && (
          <div
            style={{
              padding: "16px 24px",
              borderTop: "1px solid #F1ECE8",
              background: "#FAF7F5",
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: "12px",
              flexShrink: 0,
            }}
          >
            {footer}
          </div>
        )}
      </div>

      <style>{`
        @keyframes modalFadeIn {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .admin-modal-body::-webkit-scrollbar {
          width: 6px;
        }
        .admin-modal-body::-webkit-scrollbar-track {
          background: #FAF7F5;
        }
        .admin-modal-body::-webkit-scrollbar-thumb {
          background: #E8DDD9;
          border-radius: 100px;
        }
        .admin-modal-body::-webkit-scrollbar-thumb:hover {
          background: #8B264A;
        }
      `}</style>
    </div>,
    document.body
  );
}

export interface AdminConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isConfirming?: boolean;
  danger?: boolean;
}

export function AdminConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Ya, Lanjutkan",
  cancelLabel = "Batal",
  isConfirming = false,
  danger = true,
}: AdminConfirmModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isConfirming) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, isConfirming]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(18, 14, 16, 0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isConfirming) onClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#FFFFFF",
          borderRadius: "20px",
          padding: "28px 24px",
          textAlign: "center",
          boxShadow: "0 25px 70px -15px rgba(0, 0, 0, 0.45)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          animation: "modalFadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "16px",
            background: danger ? "#FEF2F2" : "rgba(139, 38, 74, 0.08)",
            color: danger ? "#DC2626" : "#8B264A",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
            fontSize: "24px",
          }}
        >
          {danger ? "⚠️" : "ℹ️"}
        </div>
        <h3
          style={{
            margin: "0 0 8px",
            fontSize: "18px",
            fontWeight: "800",
            color: "#2A1A20",
          }}
        >
          {title}
        </h3>
        <div
          style={{
            fontSize: "13px",
            color: "#6B5660",
            lineHeight: "1.5",
            marginBottom: "24px",
          }}
        >
          {message}
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            onClick={onClose}
            disabled={isConfirming}
            style={{
              flex: 1,
              padding: "10px 16px",
              borderRadius: "10px",
              border: "1.5px solid #E8DDD9",
              background: "#FFFFFF",
              color: "#374151",
              fontSize: "13px",
              fontWeight: "700",
              cursor: isConfirming ? "not-allowed" : "pointer",
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isConfirming}
            style={{
              flex: 1,
              padding: "10px 16px",
              borderRadius: "10px",
              border: "none",
              background: danger ? "#DC2626" : "#8B264A",
              color: "#FFFFFF",
              fontSize: "13px",
              fontWeight: "700",
              cursor: isConfirming ? "not-allowed" : "pointer",
              boxShadow: danger
                ? "0 4px 12px rgba(220, 38, 38, 0.25)"
                : "0 4px 12px rgba(139, 38, 74, 0.25)",
              opacity: isConfirming ? 0.7 : 1,
            }}
          >
            {isConfirming ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


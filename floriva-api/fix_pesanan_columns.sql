-- ============================================================
-- FIX: Tambah kolom diskon dan kode_voucher ke tabel pesanans
-- Jalankan script ini di MySQL client / phpMyAdmin / HeidiSQL
-- ============================================================

USE floriva_db;

-- Cek dan tambah kolom diskon (default 0, bukan nullable)
ALTER TABLE pesanans
  ADD COLUMN IF NOT EXISTS diskon INT NOT NULL DEFAULT 0 AFTER total_harga,
  ADD COLUMN IF NOT EXISTS kode_voucher VARCHAR(191) NULL AFTER diskon;

-- Verifikasi hasilnya
DESCRIBE pesanans;

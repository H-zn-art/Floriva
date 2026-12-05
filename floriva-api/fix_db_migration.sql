-- ============================================================
-- Floriva DB Migration Script
-- Jalankan script ini di MySQL client / phpMyAdmin / HeidiSQL
-- ============================================================

USE floriva_db;

-- 1. Tambah kolom diskon jika belum ada
ALTER TABLE pesanans
  ADD COLUMN IF NOT EXISTS diskon INT NOT NULL DEFAULT 0;

-- 2. Tambah kolom kode_voucher jika belum ada
ALTER TABLE pesanans
  ADD COLUMN IF NOT EXISTS kode_voucher VARCHAR(191) NULL;

-- 3. Update enum StatusPesanan untuk menambah MENUNGGU_PEMBAYARAN
-- (Hati-hati: MySQL enum perlu ALTER TABLE untuk tambah nilai baru)
ALTER TABLE pesanans
  MODIFY COLUMN status_pesanan ENUM(
    'MENUNGGU_KONFIRMASI',
    'MENUNGGU_PEMBAYARAN',
    'DIKONFIRMASI',
    'SEDANG_DIPROSES',
    'SIAP_DIKIRIM',
    'DALAM_PENGIRIMAN',
    'SELESAI',
    'DIBATALKAN'
  ) NOT NULL DEFAULT 'MENUNGGU_KONFIRMASI';

-- Verifikasi perubahan
DESCRIBE pesanans;

-- ============================================
-- Migration: Buat tabel users (MySQL/phpMyAdmin)
-- ============================================
-- Jalankan manual di phpMyAdmin jika perlu,
-- atau biarkan server auto-create via db.js
-- ============================================

CREATE DATABASE IF NOT EXISTS `sts_apk1`;
USE `sts_apk1`;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  saldo_uang    INT NOT NULL DEFAULT 10000,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

// ============================================
// db.js — Koneksi & Inisialisasi Database MySQL
// ============================================
// Menggunakan mysql2/promise untuk async/await
// Database: sts_apk1 (XAMPP/phpMyAdmin)
// ============================================

const mysql = require('mysql2/promise');
require('dotenv').config();

// ------------------------------------------
// 1. Konfigurasi koneksi dari .env
// ------------------------------------------
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sts_apk1',
};

// ------------------------------------------
// 2. Connection Pool (lebih efisien dari single connection)
// ------------------------------------------
const db = mysql.createPool({
  host: dbConfig.host,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ------------------------------------------
// 3. Inisialisasi: buat DB & tabel jika belum ada
// ------------------------------------------
async function initDB() {
  try {
    // Langkah 1: Buat database jika belum ada
    const tempConn = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
    });

    await tempConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``
    );
    await tempConn.end();

    // Langkah 2: Buat tabel users
    const conn = await db.getConnection();

    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            INT AUTO_INCREMENT PRIMARY KEY,
        username      VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        saldo_uang    INT NOT NULL DEFAULT 10000,
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    conn.release();
    console.log('✅ Database & tabel berhasil diinisialisasi (MySQL)');
  } catch (err) {
    console.error('❌ Gagal inisialisasi database:', err.message);
    throw err;
  }
}

module.exports = { db, initDB };

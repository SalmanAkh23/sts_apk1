// ============================================
// index.js — Server Utama Backend STS App
// ============================================
// Framework : Express.js
// Database  : MySQL (XAMPP/phpMyAdmin)
// Auth      : JWT (JSON Web Token)
// Endpoints :
//   POST /register  → Daftar akun baru
//   POST /login     → Masuk & dapat token
//   GET  /me        → Verifikasi token (auto-login)
//   GET  /users     → Lihat semua user (untuk debug/Postman)
// ============================================

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db, initDB } = require('./db');
require('dotenv').config();

const app = express();

// ------------------------------------------
// Middleware
// ------------------------------------------
app.use(cors());
app.use(express.json());

// ------------------------------------------
// Konfigurasi
// ------------------------------------------
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';
const JWT_EXPIRES_IN = '7d'; // Token berlaku 7 hari
const DEFAULT_SALDO = 10000; // Saldo awal 10.000 koin
const SALT_ROUNDS = 10;      // Bcrypt hash rounds

// ==========================================
// ENDPOINT 1: POST /register
// ==========================================
// Body: { username, password }
// Response: { token, user: { id, username, saldo_uang } }
// ==========================================
app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  // Validasi input
  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi' });
  }

  if (username.length < 3) {
    return res.status(400).json({ error: 'Username minimal 3 karakter' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password minimal 6 karakter' });
  }

  try {
    // Hash password dengan bcrypt
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Simpan ke database
    const [result] = await db.query(
      'INSERT INTO users (username, password_hash, saldo_uang) VALUES (?, ?, ?)',
      [username, passwordHash, DEFAULT_SALDO]
    );

    // Data user untuk response (tanpa password)
    const user = {
      id: result.insertId,
      username: username,
      saldo_uang: DEFAULT_SALDO,
    };

    // Buat JWT token otomatis setelah register
    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    console.log(`✅ User baru terdaftar: ${username} (ID: ${result.insertId})`);
    res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username sudah digunakan' });
    }
    console.error('❌ Error register:', err.message);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
});

// ==========================================
// ENDPOINT 2: POST /login
// ==========================================
// Body: { username, password }
// Response: { token, user: { id, username, saldo_uang } }
// ==========================================
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // Validasi input
  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi' });
  }

  try {
    // Cari user di database
    const [rows] = await db.query(
      'SELECT id, username, password_hash, saldo_uang FROM users WHERE username = ?',
      [username]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    // Bandingkan password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }

    // Buat JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    console.log(`✅ User login: ${username}`);
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        saldo_uang: user.saldo_uang,
      },
    });
  } catch (err) {
    console.error('❌ Error login:', err.message);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
});

// ==========================================
// ENDPOINT 3: GET /me
// ==========================================
// Header: Authorization: Bearer <token>
// Response: { user: { id, username, saldo_uang } }
// → Digunakan untuk auto-login (cek token masih valid)
// ==========================================
app.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Token tidak ditemukan' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Format token tidak valid' });
  }

  const token = parts[1];
  try {
    // Verifikasi token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Ambil data terbaru dari DB (saldo bisa berubah)
    const [rows] = await db.query(
      'SELECT id, username, saldo_uang FROM users WHERE id = ?',
      [decoded.id]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'User tidak ditemukan' });
    }

    res.json({ user });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token sudah kadaluarsa' });
    }
    return res.status(401).json({ error: 'Token tidak valid' });
  }
});

// ==========================================
// ENDPOINT 4: GET /users (Debug / Postman)
// ==========================================
// Response: { users: [ { id, username, saldo_uang, created_at } ] }
// ==========================================
app.get('/users', async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, username, saldo_uang, created_at FROM users ORDER BY id ASC'
    );
    res.json({ users, total: users.length });
  } catch (err) {
    console.error('❌ Error fetch users:', err.message);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
});

// ==========================================
// HEALTH CHECK
// ==========================================
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    name: 'STS Auth API',
    version: '1.0.0',
    endpoints: [
      'POST /register',
      'POST /login',
      'GET  /me',
      'GET  /users',
    ],
  });
});

// ==========================================
// Start Server
// ==========================================
const PORT = process.env.PORT || 4000;

initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log('');
      console.log('🚀 ================================');
      console.log(`🚀 STS Auth API berjalan di port ${PORT}`);
      console.log(`🚀 http://localhost:${PORT}`);
      console.log('🚀 ================================');
      console.log('');
    });
  })
  .catch((err) => {
    console.error('❌ Gagal memulai server:', err.message);
    process.exit(1);
  });

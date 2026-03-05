# Backend STS App - Authentication API

Server backend untuk autentikasi aplikasi STS menggunakan **Express.js** + **MySQL** + **JWT**.

## Prasyarat

- **Node.js** v18+ terinstall
- **XAMPP** aktif (Apache + MySQL)
- Database `sts_apk1` (akan dibuat otomatis saat server start)

## Setup

1. **Install dependencies:**
   ```bash
   cd backend-auth
   npm install
   ```

2. **Konfigurasi environment:**
   ```bash
   # Copy file contoh
   cp .env.example .env
   
   # Edit .env sesuai kebutuhan (biasanya default XAMPP sudah cukup)
   ```

3. **Jalankan server:**
   ```bash
   # Mode development (auto-restart)
   npm run dev
   
   # Mode production
   npm start
   ```

4. **Cek data user:**
   ```bash
   npm run check-users
   ```

## API Endpoints

| Method | Endpoint    | Deskripsi                           | Auth |
|--------|-------------|-------------------------------------|------|
| GET    | `/`         | Health check                        | ❌   |
| POST   | `/register` | Daftar akun baru                    | ❌   |
| POST   | `/login`    | Login & dapat JWT token             | ❌   |
| GET    | `/me`       | Verifikasi token (auto-login check) | ✅   |
| GET    | `/users`    | Lihat semua user (debug)            | ❌   |

### POST /register
```json
// Request Body
{ "username": "user1", "password": "pass123" }

// Response 201
{ "token": "eyJ...", "user": { "id": 1, "username": "user1", "saldo_uang": 10000 } }
```

### POST /login
```json
// Request Body
{ "username": "user1", "password": "pass123" }

// Response 200
{ "token": "eyJ...", "user": { "id": 1, "username": "user1", "saldo_uang": 10000 } }
```

### GET /me
```
// Header
Authorization: Bearer eyJ...

// Response 200
{ "user": { "id": 1, "username": "user1", "saldo_uang": 10000 } }
```

## Skema Database

```sql
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  saldo_uang    INT NOT NULL DEFAULT 10000,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Tech Stack
- **Express.js** — Web framework
- **mysql2** — MySQL driver (async/await)
- **bcrypt** — Password hashing
- **jsonwebtoken** — JWT token
- **cors** — Cross-Origin Resource Sharing
- **dotenv** — Environment variables
- **nodemon** — Dev auto-restart

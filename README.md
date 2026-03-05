Project Run Instructions — Flutter app and Backend (separate)

This repository contains two independent parts:

- `backend-auth` — Node/Express auth server (Postgres + JWT)
- Flutter app (root Flutter project)

Run Backend (separate process)

1. Ensure you have PostgreSQL running and create a database, for example `sts_auth`.
2. Copy `.env.example` to `.env` inside `backend-auth` and set `DATABASE_URL` and `JWT_SECRET`.
3. Install and start server:

```powershell
cd backend-auth
npm install
npm start
```

The server listens on port defined in `.env` (default `4000`).

Quick backend test (PowerShell script provided):

```powershell
cd backend-auth
.\test_auth.ps1
```

Run Flutter app (separate process)

1. Ensure Flutter SDK is installed.
2. The Flutter app uses an API base URL defaulting to `http://10.0.2.2:4000` (Android emulator).
   - For real device or different host, run with `--dart-define`.

Examples:

```bash
# Emulator (uses default)
flutter run

# If backend is on host machine reachable at 192.168.1.10:
flutter run --dart-define=API_BASE_URL=http://192.168.1.10:4000
```

Notes
- Keep backend and Flutter running as separate processes. The Flutter app stores the JWT token securely using `flutter_secure_storage`.
- If using Android emulator, `10.0.2.2` maps to host machine localhost.
# sts_apk1

A new Flutter project.

## Getting Started

This project is a starting point for a Flutter application.

A few resources to get you started if this is your first Flutter project:

- [Lab: Write your first Flutter app](https://docs.flutter.dev/get-started/codelab)
- [Cookbook: Useful Flutter samples](https://docs.flutter.dev/cookbook)

For help getting started with Flutter development, view the
[online documentation](https://docs.flutter.dev/), which offers tutorials,
samples, guidance on mobile development, and a full API reference.

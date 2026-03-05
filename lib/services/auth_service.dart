// ============================================
// auth_service.dart — Service Autentikasi
// ============================================
// Menangani semua komunikasi dengan Backend API:
//   - Register (POST /register)
//   - Login (POST /login)
//   - Verifikasi token (GET /me)
//   - Simpan/baca/hapus token & data user lokal
// ============================================

import 'dart:convert';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

class AuthService {
  // ------------------------------------------
  // Secure Storage (token & user data lokal)
  // ------------------------------------------
  static final _storage = FlutterSecureStorage();
  static const _tokenKey = 'auth_token';
  static const _userKey = 'user_data';

  // ------------------------------------------
  // Base URL Backend
  // ------------------------------------------
  // Sesuaikan dengan platform:
  // - Web/Desktop : http://localhost:4000
  // - Android Emulator : http://10.0.2.2:4000
  // - Device fisik : http://<IP_KOMPUTER>:4000
  // ------------------------------------------
  static String get _baseUrl {
    // Cek apakah ada environment variable
    const String envUrl = String.fromEnvironment('API_BASE_URL');
    if (envUrl.isNotEmpty) return envUrl;

    // Default: localhost untuk web & desktop
    if (kIsWeb) return 'http://localhost:4000';

    // Untuk Android emulator, gunakan 10.0.2.2
    // Untuk device fisik, ganti dengan IP komputer Anda
    return 'http://10.0.2.2:4000';
  }

  // ==========================================
  // API: POST /register
  // ==========================================
  static Future<Map<String, dynamic>> register(
    String username,
    String password,
  ) async {
    final res = await http.post(
      Uri.parse('$_baseUrl/register'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'username': username, 'password': password}),
    );
    return _handleResponse(res);
  }

  // ==========================================
  // API: POST /login
  // ==========================================
  static Future<Map<String, dynamic>> login(
    String username,
    String password,
  ) async {
    final res = await http.post(
      Uri.parse('$_baseUrl/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'username': username, 'password': password}),
    );
    return _handleResponse(res);
  }

  // ==========================================
  // API: GET /me — Verifikasi token valid
  // ==========================================
  // Return: data user terbaru dari DB, atau null jika token invalid
  static Future<Map<String, dynamic>?> getMe(String token) async {
    try {
      final res = await http.get(
        Uri.parse('$_baseUrl/me'),
        headers: {'Authorization': 'Bearer $token'},
      );
      if (res.statusCode >= 200 && res.statusCode < 300) {
        final body = jsonDecode(res.body);
        return body['user'] as Map<String, dynamic>?;
      }
    } catch (_) {
      // Jika server tidak bisa dihubungi, return null
    }
    return null;
  }

  // ==========================================
  // LOCAL STORAGE: Token
  // ==========================================
  static Future<void> saveToken(String token) =>
      _storage.write(key: _tokenKey, value: token);

  static Future<String?> readToken() => _storage.read(key: _tokenKey);

  static Future<void> deleteToken() => _storage.delete(key: _tokenKey);

  // ==========================================
  // LOCAL STORAGE: User Data (username, saldo)
  // ==========================================
  static Future<void> saveUserData(Map<String, dynamic> user) =>
      _storage.write(key: _userKey, value: jsonEncode(user));

  static Future<Map<String, dynamic>?> readUserData() async {
    final data = await _storage.read(key: _userKey);
    if (data != null) return jsonDecode(data) as Map<String, dynamic>;
    return null;
  }

  static Future<void> deleteUserData() => _storage.delete(key: _userKey);

  // ==========================================
  // LOGOUT — Hapus semua data lokal
  // ==========================================
  static Future<void> logout() async {
    await deleteToken();
    await deleteUserData();
  }

  // ==========================================
  // Helper: Handle HTTP Response
  // ==========================================
  static Map<String, dynamic> _handleResponse(http.Response res) {
    final body = res.body.isNotEmpty
        ? jsonDecode(res.body) as Map<String, dynamic>
        : {};

    if (res.statusCode >= 200 && res.statusCode < 300) {
      return body;
    }

    // Throw error message dari backend
    throw Exception(body['error'] ?? 'Terjadi kesalahan');
  }
}

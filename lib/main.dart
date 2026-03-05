// ============================================
// main.dart — Entry Point Aplikasi STS
// ============================================
// State Management : setState (bawaan Flutter)
// Routing          : go_router
// Tema             : Dark mode dengan Material 3
// ============================================

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'screens/splash_screen.dart';
import 'screens/login_screen.dart';
import 'screens/register_screen.dart';
import 'screens/home_screen.dart';

void main() {
  runApp(const MyApp());
}

// ------------------------------------------
// Konfigurasi Routing (go_router)
// ------------------------------------------
final _router = GoRouter(
  initialLocation: '/',
  routes: [
    GoRoute(path: '/', builder: (context, state) => const SplashScreen()),
    GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
    GoRoute(
      path: '/register',
      builder: (context, state) => const RegisterScreen(),
    ),
    GoRoute(path: '/home', builder: (context, state) => const HomeScreen()),
  ],
);

// ------------------------------------------
// Root Widget Aplikasi
// ------------------------------------------
class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'STS App',
      debugShowCheckedModeBanner: false,

      // Tema Terang (tidak dipakai, tapi tersedia)
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF6C63FF),
        brightness: Brightness.light,
        fontFamily: 'Roboto',
      ),

      // Tema Gelap (aktif)
      darkTheme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF6C63FF),
        brightness: Brightness.dark,
        fontFamily: 'Roboto',
      ),

      // Gunakan dark mode
      themeMode: ThemeMode.dark,

      // Router config
      routerConfig: _router,
    );
  }
}

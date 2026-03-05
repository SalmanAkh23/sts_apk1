// ============================================
// check_users.js — Cek data user di Database
// ============================================
// Jalankan: node check_users.js
//       atau: npm run check-users
// ============================================

const { db } = require('./db');

async function checkUsers() {
    try {
        const [users] = await db.query(
            'SELECT id, username, saldo_uang, created_at FROM users ORDER BY id ASC'
        );

        console.log('');
        console.log('╔══════════════════════════════════════╗');
        console.log('║    DATA USER - DATABASE STS_APK1     ║');
        console.log('╚══════════════════════════════════════╝');
        console.log('');

        if (users.length === 0) {
            console.log('📭 Belum ada user yang terdaftar.');
        } else {
            console.table(users);
            console.log(`\n📊 Total user: ${users.length}`);
        }

        console.log('');
    } catch (error) {
        console.error('❌ Gagal membaca database:', error.message);
    } finally {
        process.exit();
    }
}

checkUsers();

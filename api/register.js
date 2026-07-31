// api/register.js
// POST /api/register
// Mendaftarkan pengguna baru ke database

const bcrypt = require('bcryptjs');
const pool   = require('../lib/db');
const { setCorsHeaders } = require('../lib/auth');

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  // Handle preflight CORS request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
  }

  try {
    const { nama, email, password, role } = req.body;

    // --- Validasi Input ---
    if (!nama || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password minimal 8 karakter' });
    }

    // --- Cek Email Duplikat ---
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase().trim()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar, silakan gunakan email lain' });
    }

    // --- Hash Password (salt rounds: 10) ---
    const password_hash = await bcrypt.hash(password, 10);

    // --- Insert ke Database ---
    const validRoles = ['siswa', 'guru', 'ortu'];
    const userRole   = validRoles.includes(role) ? role : 'siswa';

    await pool.query(
      'INSERT INTO users (nama, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [nama.trim(), email.toLowerCase().trim(), password_hash, userRole]
    );

    return res.status(201).json({
      success: true,
      message: 'Akun berhasil dibuat! Silakan masuk menggunakan akun baru Anda.'
    });

  } catch (error) {
    console.error('[register] Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server, coba lagi nanti' });
  }
};

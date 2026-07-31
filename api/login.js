// api/login.js
// POST /api/login
// Memverifikasi kredensial dan mengembalikan JWT token

const bcrypt = require('bcryptjs');
const pool   = require('../lib/db');
const { createToken, setCorsHeaders } = require('../lib/auth');

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
  }

  try {
    const { email, password } = req.body;

    // --- Validasi Input ---
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email dan password wajib diisi' });
    }

    // --- Cari User berdasarkan Email ---
    const [rows] = await pool.query(
      'SELECT id, nama, email, password_hash, role, xp, badges FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase().trim()]
    );

    if (rows.length === 0) {
      // Pesan generik agar tidak membocorkan apakah email terdaftar atau tidak
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    const user = rows[0];

    // --- Verifikasi Password ---
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    // --- Buat JWT Token ---
    const token = createToken({ id: user.id, nama: user.nama, email: user.email });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id:     user.id,
        nama:   user.nama,
        email:  user.email,
        role:   user.role,
        xp:     user.xp,
        badges: user.badges
      }
    });

  } catch (error) {
    console.error('[login] Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server, coba lagi nanti' });
  }
};

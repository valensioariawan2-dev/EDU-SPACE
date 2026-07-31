// api/profile.js
// GET /api/profile
// Mengembalikan profil lengkap user yang sedang login

const pool = require('../lib/db');
const { verifyToken, setCorsHeaders } = require('../lib/auth');

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
  }

  try {
    // --- Verifikasi Token ---
    const decoded = verifyToken(req);

    // --- Ambil Data Profil Lengkap ---
    const [rows] = await pool.query(
      'SELECT id, nama, email, role, xp, badges, created_at FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    const user = rows[0];

    // --- Hitung Peringkat User Saat Ini ---
    const [rankRows] = await pool.query(
      'SELECT COUNT(*) AS better_count FROM users WHERE xp > ?',
      [user.xp]
    );
    const rank = rankRows[0].better_count + 1;

    return res.status(200).json({
      success:    true,
      id:         user.id,
      nama:       user.nama,
      email:      user.email,
      role:       user.role,
      xp:         user.xp,
      badges:     user.badges,
      rank,
      created_at: user.created_at
    });

  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ success: false, message: error.message });
    }
    console.error('[profile] Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};

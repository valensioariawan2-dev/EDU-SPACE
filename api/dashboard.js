// api/dashboard.js
// GET /api/dashboard
// Mengembalikan data statistik user yang sedang login (XP, badge, misi selesai)

const pool = require('../lib/db');
const { verifyToken, setCorsHeaders } = require('../lib/auth');

const TOTAL_MISSIONS = 3;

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

    // --- Ambil Data User Terkini dari Database ---
    const [userRows] = await pool.query(
      'SELECT id, nama, email, role, xp, badges FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    const user = userRows[0];

    // --- Ambil Daftar Misi yang Sudah Diselesaikan ---
    const [completedRows] = await pool.query(
      `SELECT m.mission_key, m.judul, m.kategori, um.completed_at
       FROM user_missions um
       JOIN missions m ON um.mission_id = m.id
       WHERE um.user_id = ?
       ORDER BY um.completed_at DESC`,
      [decoded.id]
    );

    const completedCount   = completedRows.length;
    const progressPercent  = Math.round((completedCount / TOTAL_MISSIONS) * 100);

    return res.status(200).json({
      success:          true,
      xp:               user.xp,
      badges:           user.badges,
      nama:             user.nama,
      role:             user.role,
      completedCount,
      totalMissions:    TOTAL_MISSIONS,
      progressPercent,
      completedMissions: completedRows
    });

  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ success: false, message: error.message });
    }
    console.error('[dashboard] Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};

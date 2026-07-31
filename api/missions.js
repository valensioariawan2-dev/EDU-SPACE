// api/missions.js
// GET /api/missions
// Mengembalikan daftar semua misi beserta status selesai/belum untuk user saat ini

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

    // --- Ambil semua misi + status apakah sudah diselesaikan user ini ---
    const [missions] = await pool.query(
      `SELECT
         m.id,
         m.mission_key,
         m.judul,
         m.kategori,
         m.deskripsi,
         m.reward_xp,
         CASE WHEN um.id IS NOT NULL THEN 1 ELSE 0 END AS is_completed
       FROM missions m
       LEFT JOIN user_missions um
         ON m.id = um.mission_id AND um.user_id = ?
       ORDER BY m.id ASC`,
      [decoded.id]
    );

    return res.status(200).json({
      success:  true,
      missions: missions.map(m => ({
        id:           m.id,
        mission_key:  m.mission_key,
        judul:        m.judul,
        kategori:     m.kategori,
        deskripsi:    m.deskripsi,
        reward_xp:    m.reward_xp,
        is_completed: m.is_completed === 1
      }))
    });

  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ success: false, message: error.message });
    }
    console.error('[missions] Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};

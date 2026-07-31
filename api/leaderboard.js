// api/leaderboard.js
// GET /api/leaderboard
// Mengembalikan top-10 pemain berdasarkan XP tertinggi,
// dengan penanda isCurrentUser untuk user yang sedang login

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

    // --- Ambil Top 10 User Berdasarkan XP ---
    const [players] = await pool.query(
      `SELECT id, nama, xp, badges
       FROM users
       ORDER BY xp DESC, badges DESC
       LIMIT 10`
    );

    // --- Tandai User yang Sedang Login ---
    const result = players.map((player, index) => ({
      rank:          index + 1,
      nama:          player.nama,
      xp:            player.xp,
      badges:        player.badges,
      isCurrentUser: player.id === decoded.id
    }));

    // --- Pastikan User Saat Ini Muncul (meski tidak masuk Top 10) ---
    const userInTop10 = result.some(p => p.isCurrentUser);
    if (!userInTop10) {
      const [myRankRows] = await pool.query(
        `SELECT COUNT(*) AS rank_pos FROM users WHERE xp > (SELECT xp FROM users WHERE id = ?)`,
        [decoded.id]
      );
      const [myData] = await pool.query(
        'SELECT nama, xp, badges FROM users WHERE id = ? LIMIT 1',
        [decoded.id]
      );
      if (myData.length > 0) {
        result.push({
          rank:          myRankRows[0].rank_pos + 1,
          nama:          myData[0].nama,
          xp:            myData[0].xp,
          badges:        myData[0].badges,
          isCurrentUser: true,
          outsideTop10:  true
        });
      }
    }

    return res.status(200).json(result);

  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ success: false, message: error.message });
    }
    console.error('[leaderboard] Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};

// api/mission.js
// POST /api/mission
// Memvalidasi jawaban game, menyimpan progres, dan menambah XP + badge ke user

const pool = require('../lib/db');
const { verifyToken, setCorsHeaders } = require('../lib/auth');

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
  }

  try {
    // --- Verifikasi Token ---
    const decoded = verifyToken(req);

    const { mission_key, jawaban } = req.body;

    if (!mission_key || jawaban === undefined || jawaban === null || jawaban === '') {
      return res.status(400).json({ success: false, message: 'mission_key dan jawaban wajib diisi' });
    }

    // --- Ambil Data Misi dari Database ---
    const [misiRows] = await pool.query(
      'SELECT id, judul, reward_xp, kunci_jawaban FROM missions WHERE mission_key = ? LIMIT 1',
      [mission_key]
    );

    if (misiRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Misi tidak ditemukan' });
    }

    const misi = misiRows[0];

    // --- Cek Apakah Misi Sudah Pernah Diselesaikan ---
    const [existing] = await pool.query(
      'SELECT id FROM user_missions WHERE user_id = ? AND mission_id = ? LIMIT 1',
      [decoded.id, misi.id]
    );

    if (existing.length > 0) {
      return res.status(200).json({
        success:   false,
        already_completed: true,
        message:   'Kamu sudah pernah menyelesaikan misi ini sebelumnya. XP tetap aman!'
      });
    }

    // --- Validasi Jawaban (case-insensitive, trim whitespace) ---
    const jawabanUser    = String(jawaban).toLowerCase().trim();
    const jawabanBenar   = misi.kunci_jawaban.toLowerCase().trim();

    if (jawabanUser !== jawabanBenar) {
      return res.status(200).json({
        success:  false,
        message:  'Jawaban salah, coba lagi!'
      });
    }

    // --- Jawaban Benar: Simpan Progres & Update XP ---
    // Gunakan transaksi agar konsisten jika salah satu query gagal
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
      // Catat misi selesai
      await conn.query(
        'INSERT INTO user_missions (user_id, mission_id) VALUES (?, ?)',
        [decoded.id, misi.id]
      );

      // Tambah XP dan badge ke user
      await conn.query(
        'UPDATE users SET xp = xp + ?, badges = badges + 1 WHERE id = ?',
        [misi.reward_xp, decoded.id]
      );

      await conn.commit();
      conn.release();
    } catch (txError) {
      await conn.rollback();
      conn.release();
      throw txError;
    }

    // --- Ambil Total XP Terbaru ---
    const [updatedUser] = await pool.query(
      'SELECT xp, badges FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );

    return res.status(200).json({
      success:     true,
      message:     'Selamat! Misi berhasil diselesaikan!',
      xp_gained:   misi.reward_xp,
      new_xp:      updatedUser[0].xp,
      new_badges:  updatedUser[0].badges,
      misi_judul:  misi.judul
    });

  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({ success: false, message: error.message });
    }
    console.error('[mission] Error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server' });
  }
};

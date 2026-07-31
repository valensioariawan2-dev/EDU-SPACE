// lib/auth.js
// Helper untuk membuat dan memverifikasi JWT
// Digunakan di setiap endpoint private

const jwt = require('jsonwebtoken');

/**
 * Membuat JWT token dari payload user
 * @param {object} payload - { id, nama, email }
 * @returns {string} JWT token
 */
function createToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Memverifikasi JWT dari header Authorization request
 * Melempar error jika token tidak valid atau tidak ada
 * @param {object} req - Vercel request object
 * @returns {object} decoded payload { id, nama, email }
 */
function verifyToken(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const err = new Error('Token tidak ditemukan atau format salah');
    err.statusCode = 401;
    throw err;
  }
  const token = authHeader.split(' ')[1];
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    const err = new Error('Token tidak valid atau sudah kadaluarsa');
    err.statusCode = 401;
    throw err;
  }
}

/**
 * Helper CORS headers — diperlukan agar fetch dari HTML bisa bekerja
 */
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

module.exports = { createToken, verifyToken, setCorsHeaders };

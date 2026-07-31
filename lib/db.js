// lib/db.js
// Pool koneksi MySQL ke filess.io
// Digunakan bersama oleh semua Vercel Serverless Functions

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit:    5,
  queueLimit:         0,
  connectTimeout:     10000,
  // SSL wajib untuk koneksi remote ke filess.io
  ssl: { rejectUnauthorized: false }
});

module.exports = pool;

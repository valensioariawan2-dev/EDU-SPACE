# EduSpace 🎮

> Platform belajar berbasis game interaktif untuk siswa SD dan SMP.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/EDU-SPACE)

---

## 🌐 Demo Live

**[https://edu-space.vercel.app](https://edu-space.vercel.app)** ← Ganti dengan URL deploy Anda

---

## 📸 Screenshot Fitur

| Halaman | Deskripsi |
|---|---|
| Landing Page | Hero section + fitur unggulan |
| Sign Up | Registrasi akun baru |
| Sign In | Login dengan email & password |
| Dashboard | Statistik XP, badge, dan progres misi |
| Misi Belajar | 3 game interaktif (Koding, Sains, Matematika) |
| Papan Skor | Leaderboard global real-time dari database |
| About | Profil tim pengembang |
| Contact | Formulir kontak |

---

## 🛠️ Teknologi

| Layer | Teknologi |
|---|---|
| Frontend | HTML5, CSS3, Bootstrap 5, Vanilla JavaScript |
| Backend | Vercel Serverless Functions (Node.js) |
| Database | MySQL via [filess.io](https://filess.io) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Hosting | Vercel |

---

## 📁 Struktur Project

```
EDU-SPACE/
├── api/                  # Vercel Serverless Functions
│   ├── register.js       # POST /api/register
│   ├── login.js          # POST /api/login
│   ├── dashboard.js      # GET  /api/dashboard
│   ├── missions.js       # GET  /api/missions
│   ├── mission.js        # POST /api/mission
│   ├── leaderboard.js    # GET  /api/leaderboard
│   └── profile.js        # GET  /api/profile
├── lib/
│   ├── db.js             # Pool koneksi MySQL
│   └── auth.js           # Helper JWT
├── index.html            # Landing Page
├── home.html             # Beranda
├── about.html            # Tentang Kami
├── contact.html          # Kontak
├── courses.html          # Katalog Kursus
├── signin.html           # Login
├── signup.html           # Register
├── dashboard.html        # Dashboard Pengguna
├── misi.html             # Game Misi Belajar
├── skor.html             # Leaderboard
├── database.sql          # Schema + seed data
├── package.json          # Dependencies
├── vercel.json           # Konfigurasi Vercel
└── .env.example          # Template env variables
```

---

## 🗄️ Database (MySQL - filess.io)

### Tabel

```
users          → Data pengguna (id, nama, email, xp, badges)
missions       → Daftar misi game (mission_key, reward_xp, kunci_jawaban)
user_missions  → Relasi progres user per misi (user_id, mission_id)
```

### Import Database

1. Login ke [filess.io](https://filess.io) → buka phpMyAdmin
2. Pilih database Anda → tab **Import**
3. Upload file `database.sql` → klik **Go**

---

## ⚙️ Environment Variables

Buat file `.env` berdasarkan `.env.example`:

```env
DB_HOST=your-host.filess.io
DB_PORT=3306
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=your_db_name
JWT_SECRET=random-string-minimum-32-characters
```

---

## 🚀 Deployment ke Vercel

### 1. Push ke GitHub
```bash
git add .
git commit -m "feat: full stack implementation"
git push origin main
```

### 2. Import ke Vercel
- Buka [vercel.com/new](https://vercel.com/new)
- Connect GitHub → pilih repository `EDU-SPACE`
- **Framework Preset:** pilih `Other`
- Klik **Deploy**

### 3. Setting Environment Variables
- Buka **Project Settings → Environment Variables**
- Tambahkan semua variabel dari `.env.example`
- Klik **Redeploy**

### 4. Import Database
- Login filess.io → phpMyAdmin → Import `database.sql`

---

## 🧪 API Endpoints

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| POST | `/api/register` | ❌ | Daftar akun baru |
| POST | `/api/login` | ❌ | Login, dapatkan JWT |
| GET | `/api/dashboard` | ✅ | Statistik user |
| GET | `/api/missions` | ✅ | Daftar misi |
| POST | `/api/mission` | ✅ | Submit jawaban misi |
| GET | `/api/leaderboard` | ✅ | Top 10 pemain |
| GET | `/api/profile` | ✅ | Profil user |

---

## 👥 Tim Pengembang & Kontribusi

| Nama | Role | Kontribusi |
|---|---|---|
| **Valensio Ariawan** | Lead IT Developer | Arsitektur sistem, backend API, integrasi database, frontend JavaScript |
| **Diva Anindita** | Instructional Designer | Desain konten game, UI/UX, materi pembelajaran, dokumentasi |

---

## 🤖 AI Usage Report

Dokumentasi penggunaan AI dalam pengembangan project ini:

| Tool | Penggunaan |
|---|---|
| Google Gemini / Antigravity | Analisis arsitektur, generasi kode backend, review implementasi |
| Prompt Engineering | Digunakan untuk menghasilkan struktur database, API endpoints, dan integrasi frontend |

> Detail prompt dan output AI tersedia di dokumen laporan terpisah.

---

## 📝 Cara Menjalankan Secara Lokal

```bash
# Install dependencies
npm install

# Buat file .env dari template
cp .env.example .env
# Edit .env dengan kredensial filess.io Anda

# Jalankan dengan Vercel CLI
npx vercel dev
```

---

© 2026 EduSpace. Dibuat untuk Final Project Mata Kuliah Pemrograman Web.

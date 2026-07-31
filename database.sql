-- =============================================
-- EduSpace - Database Schema & Seed Data
-- Platform Belajar Berbasis Game
-- Import file ini ke MySQL via phpMyAdmin (filess.io)
-- =============================================

SET NAMES utf8mb4;
SET time_zone = '+07:00';

-- =============================================
-- Tabel 1: users
-- Menyimpan data seluruh pengguna terdaftar
-- =============================================
CREATE TABLE IF NOT EXISTS `users` (
  `id`            INT           NOT NULL AUTO_INCREMENT,
  `nama`          VARCHAR(100)  NOT NULL,
  `email`         VARCHAR(150)  NOT NULL,
  `password_hash` VARCHAR(255)  NOT NULL,
  `role`          ENUM('siswa','guru','ortu') NOT NULL DEFAULT 'siswa',
  `xp`            INT           NOT NULL DEFAULT 0,
  `badges`        INT           NOT NULL DEFAULT 0,
  `created_at`    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Tabel 2: missions
-- Menyimpan daftar misi/game yang tersedia
-- =============================================
CREATE TABLE IF NOT EXISTS `missions` (
  `id`              INT           NOT NULL AUTO_INCREMENT,
  `mission_key`     VARCHAR(50)   NOT NULL,
  `judul`           VARCHAR(150)  NOT NULL,
  `kategori`        ENUM('koding','sains','matematika') NOT NULL,
  `deskripsi`       TEXT,
  `reward_xp`       INT           NOT NULL DEFAULT 0,
  `kunci_jawaban`   VARCHAR(100)  NOT NULL,
  `created_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_mission_key` (`mission_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Tabel 3: user_missions
-- Relasi many-to-many: misi yang sudah diselesaikan user
-- UNIQUE KEY mencegah klaim XP ganda untuk misi yang sama
-- =============================================
CREATE TABLE IF NOT EXISTS `user_missions` (
  `id`           INT       NOT NULL AUTO_INCREMENT,
  `user_id`      INT       NOT NULL,
  `mission_id`   INT       NOT NULL,
  `completed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_mission` (`user_id`, `mission_id`),
  CONSTRAINT `fk_um_user`    FOREIGN KEY (`user_id`)    REFERENCES `users`    (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_um_mission` FOREIGN KEY (`mission_id`) REFERENCES `missions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =============================================
-- SEED DATA: Misi Game
-- Catatan: kunci_jawaban untuk misi koding = "4",
--          untuk sains = "merkurius,venus",
--          untuk matematika = "5"
-- =============================================
INSERT INTO `missions` (`mission_key`, `judul`, `kategori`, `deskripsi`, `reward_xp`, `kunci_jawaban`) VALUES
(
  'misi_koding',
  'Misi Robot: Perulangan Loop',
  'koding',
  'Bantu Robot Edu mencapai kotak harta karun dengan menyusun kode perulangan yang efisien!',
  500,
  '4'
),
(
  'misi_sains',
  'Penjelajah Orbit Tata Surya',
  'sains',
  'Urutkan susunan posisi planet terdekat dari Matahari untuk menyeimbangkan gravitasi galaksi.',
  350,
  'merkurius,venus'
),
(
  'misi_matematika',
  'Misteri Kode Gerbang Kuil',
  'matematika',
  'Pecahkan nilai variabel rahasia X pada persamaan linear kuno untuk membuka pintu masuk kuil angka.',
  400,
  '5'
);

-- =============================================
-- SEED DATA: Kompetitor Fiktif (Leaderboard Awal)
-- Password hash di bawah = bcrypt("Password123!")
-- GANTI hash ini setelah generate sendiri jika perlu
-- =============================================
INSERT INTO `users` (`nama`, `email`, `password_hash`, `role`, `xp`, `badges`) VALUES
('Arif Budiman',   'arif@example.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhy2', 'siswa', 2100, 6),
('Siti Rahma',     'siti@example.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhy2', 'siswa', 1850, 5),
('Budi Santoso',   'budi@example.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhy2', 'siswa', 1400, 4),
('Dewi Lestari',   'dewi@example.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhy2', 'siswa', 1100, 2);

-- Password untuk akun demo di atas: Password123!

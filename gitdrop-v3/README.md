<div align="center">

<img src="https://github.com/Anmol-Baranwal/Cool-GIFs-For-GitHub/assets/74038190/80728820-e06b-4f96-9c9e-9df46f0cc0a5" width="600" alt="GitDrop"/>

# GitDrop

**Commit & push ke GitHub dari browser. Tanpa git CLI, tanpa install.**

<p>
  <img src="https://img.shields.io/badge/runs%20in-browser-3978ff?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Browser"/>
  <img src="https://img.shields.io/badge/no-git%20CLI-ff3b3b?style=for-the-badge&logo=git&logoColor=white" alt="No CLI"/>
  <img src="https://img.shields.io/badge/backend-none-21c78a?style=for-the-badge" alt="No backend"/>
  <img src="https://img.shields.io/badge/GitHub-REST%20API-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub API"/>
  <img src="https://img.shields.io/badge/license-proprietary-1f2937?style=for-the-badge" alt="License"/>
</p>

</div>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 📖 Tentang / About

<p align="center"><img src="https://user-images.githubusercontent.com/74038190/212749447-bfb7e725-6987-49d9-ae85-2015e3e7cc41.gif" width="320" alt="coding"/></p>

**GitDrop** adalah uploader GitHub berbasis web, satu file `index.html`. Pilih file, folder, atau ZIP, tulis pesan commit, lalu **Commit & Push** dari browser. Semua request dikirim langsung ke GitHub API, tanpa server perantara.

*GitDrop is a single-file, browser-based GitHub uploader. Pick files, folders or a ZIP, write a commit message, and push, straight from your browser to the GitHub API. No server in between.*

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 🤔 Kenapa GitDrop? / Why GitDrop?

| | git CLI | Upload manual di github.com | **GitDrop** |
|---|:---:|:---:|:---:|
| Perlu install & setup | ✅ Ya | ❌ Tidak | ❌ **Tidak** |
| Bisa dari HP | 😖 Ribet (Termux) | ✅ | ✅ **Mulus** |
| Upload ZIP langsung | ❌ | ❌ | ✅ **Ya** |
| Banyak file sekaligus | ✅ | ⚠️ Maks. 100 file | ✅ **Antrean** |
| File besar per file | ✅ | ⚠️ Maks. 25 MB | ✅ **Via API** |
| Buat repo + commit sekali jalan | ⚠️ Beberapa perintah | ❌ | ✅ **Satu halaman** |
| Pesan commit & pilih branch | ✅ | ⚠️ Terbatas | ✅ |
| Hapus file / lihat riwayat | ✅ | ⚠️ Satu-satu | ✅ **Repo Tools** |

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## ✨ Fitur / Features

**🔑 Token Manager**
- Simpan banyak Personal Access Token dengan label, verifikasi otomatis
- Opsi "ingat di browser ini", cek semua / hapus semua sekali klik

**📦 Repository**
- Buat repo baru (public / private) lengkap dengan README otomatis
- Atau pilih repo yang sudah ada, lalu pilih **branch**

**⬆️ Upload & Commit**
- Mode **file biasa** atau **Compress ZIP** (file dibungkus jadi 1 ZIP sebelum di-push)
- Tambah file, tambah folder, dan buat folder kosong
- Folder tujuan di repo bisa diatur (kosong = root)
- Antrean upload yang bisa dikosongkan sebelum commit
- Pesan commit custom, lalu **COMMIT & PUSH**

**🧰 Repo Tools**
- Riwayat commit
- Daftar file di repo
- Hapus file terpilih

**📡 Activity Log**
- Log real-time setiap aksi, termasuk error jaringan, VPN, atau ad-blocker

**✨ Splash & Ticker**
- Animasi pembuka singkat (~2 detik) saat web pertama dibuka, lalu hilang otomatis
- Teks berjalan (marquee) di paling atas halaman berisi info singkat + credit pembuat
- Menghormati `prefers-reduced-motion` (animasi dimatikan otomatis kalau pengguna mengaktifkan setelan "kurangi animasi" di OS/browser)

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 🚀 v3: GitHub Manager Mini

Selain upload, GitDrop v3 punya tab-tab ringkas (bar tab scroll horizontal di atas):

| Tab | Isi |
|---|---|
| **BERANDA** | Dashboard: sapaan, akses cepat, statistik, repo pin, heatmap aktivitas, riwayat aksi |
| **PROFIL** | Profil ala GitHub (bio, sosmed, pin repo, catatan & snippet) |
| **UPLOAD** | Upload & commit (ZIP / banyak file) seperti sebelumnya |
| **REPOS** | List + filter, buat, edit, hapus (2 langkah), transfer, statistik, download ZIP, clone URL |
| **FILES** | Browse, buat, edit, rename, hapus, drag & drop |
| **BRANCH / COMMITS** | Buat, hapus, set default; riwayat + detail file berubah |
| **ISSUES / PR** | Buat, filter, komentar, close; buat PR, merge, close |
| **RELEASE / TEAM / HOOKS** | Release, collaborator, webhook |
| **GIST / TOOLS** | Gist; generator README/LICENSE/.gitignore, template commit, bulk action, cari cepat |

**Notif sticky** di atas menunjukkan progres step (token ✓, repo ✓, antrean) dan pesan terbaru, jadi nggak perlu scroll ke Activity Log.

**Database (opsional, 1 DB untuk semua pengunjung, diatur developer):** jalankan `supabase/schema.sql`, lalu isi `CFG.SUPA_URL` + `CFG.SUPA_KEY` (anon key, **bukan** service_role) langsung di `ext/db.js` **sebelum deploy**. Tidak ada form pengaturan di UI — pengunjung situs tidak bisa mengganti atau menunjuk ke Supabase project lain, semua memakai satu database yang sama milik pemilik situs, dipisah per baris lewat `gh_id` tiap akun GitHub. Tanpa diisi, data otomatis disimpan lokal per akun di browser masing-masing. Token GitHub **tidak pernah** dikirim ke Supabase dan hanya disimpan di `sessionStorage`.

**Cek izin token:** Step 01 & Token Manager sekarang menampilkan status izin token secara otomatis — untuk token **classic**, scope yang belum diset (`repo`, `delete_repo`, `gist` = wajib; `read:user`, `user:email` = disarankan/opsional) ditandai ⚠/✕ beserta fitur yang akan gagal; untuk token **fine-grained**, karena GitHub tidak mengizinkan app membaca izin granularnya lewat API, ditampilkan aturan default yang perlu diset manual (Contents, Administration, Issues, Pull requests, Webhooks: Read and write; Metadata: Read-only; Gists (Account permissions): Read and write).

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 🧱 Blueprint

```
gitdrop/
├── index.html      # UI + logika inti
├── ext/            # modul v3 (core, kit, repos, files, branches, issues, manage, tools, db, profile) + ext.css
├── supabase/       # schema.sql
├── README.md
└── LICENSE
```

**Alur / Flow**

```
Browser (index.html)
   │
   ├── JSZip (CDN)        → bungkus file jadi ZIP
   ├── localStorage       → simpan token (hanya kalau kamu centang)
   │
   └── fetch() ──► api.github.com ──► repo kamu
                    (token tidak lewat server lain)
```

**Dependency:** [JSZip](https://stuk.github.io/jszip/) via CDN, plus Google Fonts (Space Grotesk, IBM Plex Mono). Tanpa build step, tanpa `npm install`.

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 🚀 Cara Pakai / Quick Start

<p align="center"><img src="https://user-images.githubusercontent.com/74038190/212749168-86d6c7ab-98da-409b-998f-c5b74721badd.gif" width="320" alt="typing"/></p>

### 1. Buat Personal Access Token
GitHub → **Settings → Developer settings → Personal access tokens**

| Jenis | Izin yang dibutuhkan |
|---|---|
| **Fine-grained** (disarankan) | `Contents`, `Administration`, `Issues`, `Pull requests`, `Webhooks`: Read and write. `Metadata`: Read-only (otomatis). `Gists` (Account permissions): Read and write kalau mau pakai tab GIST |
| **Classic** | scope `repo` + `delete_repo` (wajib untuk hapus repo) + `gist` (wajib untuk tab GIST). `read:user`/`user:email` opsional |

App ini sekarang **mengecek sendiri** izin token kamu di Step 01 (lihat bagian "Cek izin token" di atas) — kalau ada yang kurang, langsung ditandai beserta fitur mana yang akan gagal.

### 2. Buka GitDrop
- **Online:** [manzaDevloper2.github.io/gitdrop](https://manzaDevloper2.github.io/gitdrop/)
- **Lokal:** download `index.html`, lalu buka di browser

### 3. Push
1. **Step 01**: tempel token, lalu **SIMPAN & VERIFIKASI**
2. **Step 02**: buat repo baru atau muat repo yang sudah ada, lalu pilih branch
3. **Step 03**: tambah file / folder / ZIP ke antrean, tulis pesan commit, tekan **COMMIT & PUSH**
4. **Step 04**: kelola riwayat dan file lewat **Repo Tools**

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 🌐 Hosting Sendiri / Self-host

<p align="center"><img src="https://user-images.githubusercontent.com/74038190/219923809-b86dc415-a0c2-4a38-bc88-ad6cf06395a8.gif" width="320" alt="stack"/></p>

Karena cuma satu file statis, bisa di-host gratis di mana saja.

**GitHub Pages**
1. Repo → **Settings → Pages**
2. Source: branch `main`, folder `/ (root)`
3. Tunggu 1–2 menit, lalu buka `https://USERNAME.github.io/gitdrop/`

**Vercel / Netlify:** import repo, tanpa build command, output di root.

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 🔒 Keamanan / Security

- Token **hanya dikirim ke `api.github.com`**. Tidak ada backend, tidak ada analytics.
- Token disimpan di `localStorage` browser **hanya jika** kamu mencentang "Ingat token di browser ini".
- Pakai **fine-grained token** dengan akses ke repo yang dibutuhkan saja, dan beri masa berlaku.
- **Jangan** centang "ingat token" di perangkat umum atau bersama. Selesai pakai, tekan **HAPUS SEMUA**.
- Kalau token pernah bocor, **revoke** di GitHub lalu buat yang baru.
- Satu file GitHub maksimal **100 MB**. File lebih besar akan ditolak GitHub.

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## ❓ FAQ

**Apakah GitDrop resmi dari GitHub?**
Bukan. Ini tool independen dan tidak berafiliasi dengan GitHub.

**Kenapa gagal terhubung ke GitHub?**
Cek koneksi internet, matikan VPN, dan nonaktifkan ad-blocker untuk halaman ini. Detail error ada di Activity Log.

**Bisa dipakai di HP?**
Bisa, tampilannya dibuat responsif untuk layar kecil.

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

## 👤 Author

**MΛNZΛ_DΞV** · dev Indonesia 🇮🇩 · ship dulu, rapihin belakangan 🛠️

| | |
|---|---|
| 🌐 Semua link | [manzabioku.vercel.app](https://manzabioku.vercel.app) |
| 💻 GitHub | [@manzaDevloper2](https://github.com/manzaDevloper2) |
| ✈️ Telegram | [@MANZADEVVIP](https://t.me/MANZADEVVIP) |
| 🎵 TikTok | [@its_manzadev](https://www.tiktok.com/@its_manzadev) |
| 📸 Instagram | [@komang_pradny](https://www.instagram.com/komang_pradny) |

<a href="https://manzabioku.vercel.app/bayar.html?b=1"><img src="https://img.shields.io/badge/Support%20via%20QRIS-00e5a0?style=for-the-badge&logoColor=black" alt="Support"/></a>

## 📜 License

Proprietary. © 2026 MΛNZΛ_DΞV, all rights reserved. Bebas dipakai untuk personal, dilarang dijual/diklaim jadi karya sendiri, dan credit author wajib tetap ada. Lihat teks lengkapnya di [LICENSE](LICENSE).

<div align="center">

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="">

</div>

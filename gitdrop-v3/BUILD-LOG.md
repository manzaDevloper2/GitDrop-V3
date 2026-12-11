# BUILD LOG · GitDrop v3 (upgrade penuh)

> Dokumen ini supaya pekerjaan bisa **dilanjutkan tanpa kehilangan konteks**. Ketik `lanjut` untuk fase berikutnya.

## 1. Tujuan
Upgrade `index.html` (tema merah/hitam, mobile-first, kartu `.card`) jadi GitHub manager mini: semua fitur di prompt (14 bagian) + banyak tools ringkas + profil ala GitHub (simpel) dengan database **Supabase**. **Tampilan lama tidak diubah.**

## 2. Keputusan
| Topik | Keputusan |
|---|---|
| Struktur | Dipecah: `index.html` (lama + 2 baris tag) + modul di `ext/*.js` (1 modul = 1 file, dimuat setelah script bawaan) |
| CSS | CSS lama utuh. Komponen baru ada di `ext/ext.css`, hanya pakai variabel tema (`--red`, `--panel`, `--mono`, dst) |
| Token | **sessionStorage** (bukan localStorage). Sisa token lama di localStorage dihapus saat load. Checkbox "Ingat" sekarang berarti "selama tab terbuka" |
| Token vs Supabase | Token GitHub **tidak pernah** dikirim/disimpan ke Supabase |
| Identitas profil | Opsi simpel: `gh_id` dari `GET /user` (belum Supabase Auth). Upgrade ke Auth dicatat di Risiko |
| Navigasi | Bar tab horizontal (`Nav`). Section lama = tab UPLOAD. Modul baru = tab sendiri, lazy-mount |
| Notif atas | `Hud` sticky: chip step + pesan terbaru. Activity Log di bawah tetap ada sebagai arsip |
| Namespace | `Util`, `UI`, `Api`, `Nav`, `Auth` (sudah ada). Berikut: `Repos`, `Files`, `Branches`, `Issues`, `Pulls`, `Commits`, `Releases`, `Team`, `Hooks`, `Gists`, `Tools`, `Db`, `Profile` |
| Script lama | Tidak ditulis ulang. Logika upload/commit/tree lama tetap jalan |

## 3. Peta file
```
gitdrop-v3/
├── index.html            # HTML+CSS+JS lama (tampilan tidak diubah) + tag <link>/<script> sebelum </body>
├── ext/ext.css           # ✅ nav, hud, toast, modal, list, chip, spinner, bar bahasa
├── ext/core.js           # ✅ Util, UI, Api, Nav, Hud (notif sticky), Auth
├── ext/kit.js            # ✅ Kit: form, row, sheet, toggle, tab berbasis repo
├── ext/repos.js          # ✅ REPOS: CRUD, filter, statistik, ZIP, clone, transfer
├── ext/files.js          # ✅ FILES: browse, edit, hapus, rename, drag&drop
├── ext/branches.js       # ✅ BRANCH + COMMITS
├── ext/issues.js         # ✅ ISSUES + PR
├── ext/manage.js         # ✅ RELEASE + TEAM + HOOKS
├── ext/tools.js          # ✅ GIST + TOOLS (generator, template commit, bulk, cari cepat)
├── ext/db.js             # ✅ Supabase REST + cadangan lokal
├── ext/profile.js        # ✅ BERANDA (dashboard) + PROFIL
├── supabase/schema.sql   # ✅ profiles, pins, activity, notes + RLS
├── BUILD-LOG.md
└── README.md
```
Urutan script: core → kit → repos → files → branches → issues → manage → tools → db → profile. `profile.js` harus terakhir (mengatur urutan tab & membuka BERANDA).

## 4. Kontrak untuk modul berikutnya
Global dari script lama yang boleh dipakai: `$`, `S`, `repo` (`{owner,name,full,defaultBranch,url}`), `repos`, `active()`, `rp()` (= `/repos/owner/name`), `enc()`, `b64()`, `fmt()`, `log()`, `fail()`, `st()`, `busy()`, `setRepo(r)`, `loadRepos()`, `GHError`, `explain()`.

```js
// Daftarkan tab (mount dipanggil sekali, refresh tiap tab dibuka lagi)
Nav.reg('repos','REPOS',{mount(pane){...},refresh(){...}});
// Request GitHub (auth otomatis, error jelas, rate limit di footer)
await Api.get('/user/repos?per_page=100'); Api.post|put|patch|del(path,body);
await Api.call('GET',url,null,{raw:true}) // Response mentah (zipball)
// UI
UI.toast(msg,'ok|err|warn'); UI.err(e); UI.run(btn,async()=>{...});
UI.modal({title,message,requireInput,checkbox,confirmText,danger,onConfirm});
const {card,body}=UI.card('JUDUL','STEP'); pane.append(card);
// Util
Act(action,target) // catat aksi → event 'gh:action'
UI.modal({field:'LABEL'}) // input bebas → onConfirm(value)
Util.esc, Util.toB64, Util.fromB64, Util.ago, Util.el(tag,cls,text), Util.copy, Util.download
// Event
document.addEventListener('gh:user',e=>e.detail) // dipicu setelah token terverifikasi
```
Aturan: output user pakai `textContent`/`Util.esc`; jangan log token; setelah aksi sukses panggil `refresh()` list terkait; hapus = `UI.modal` dengan `requireInput`.

## 5. Checklist fitur
**STATUS: SEMUA FASE (1–9) SELESAI.** Hanya sisa pengujian manual di akun GitHub asli.

**Fase 1 (SELESAI)**
- [x] Auth: validasi `/user`, avatar+username di header, sessionStorage, auto-reconnect, logout, panel scopes, error 401/403 jadi toast
- [x] Rate limit sisa di footer (`X-RateLimit-Remaining`)
- [x] Helper: `Api`, base64 Unicode, toast, modal konfirmasi universal, loading state, escape HTML
- [x] Schema Supabase

**Fase 2 · Repos (SELESAI)** — list + search real-time, filter All/Public/Private/Fork/Archived, create (gitignore+license template), edit metadata (name, desc, homepage, private, archived, issues/wiki/projects/downloads), delete (checkbox + ketik nama; handle 403 `delete_repo`), transfer, panel statistik + bar bahasa, Download ZIP, Copy Clone URL
**Fase 3 · Files (SELESAI)** — browse + breadcrumb, tambah, edit (GET sha → PUT), hapus (ketik nama), rename (PUT baru + DELETE lama), drag&drop multi-file, handle 422/409
**Fase 4 · Branches + Commits (SELESAI)** — list/create/delete (blok default)/set default; commits 30 + detail file & stats
**Fase 5 · Issues + PR (SELESAI)** — list+filter, create (labels), close, comment; PR list/create (draft)/merge/close
**Fase 6 · Releases + Team + Hooks (SELESAI)** — create/delete release; collaborators add/remove (pull/push/admin); webhooks list/create/delete
**Fase 7 · Gists + Tools (SELESAI)** — gist list/create/delete; tools: generator README/LICENSE/.gitignore, template pesan commit, bulk action repo (arsip/visibilitas/hapus), pencarian cepat, catatan & snippet
**Fase 8 · Supabase + Profil (SELESAI)** — `db.js` (REST ke Supabase, URL + anon key di satu konstanta), profil (avatar, bio, link sosmed, repo pin, statistik, riwayat aktivitas), sinkron notes/snippets
**Fase 9 · Final (SELESAI)** — QA, label versi `WEB · V3.0`, update README, cek semua modal hapus

## 6. Setup Supabase (dibutuhkan fase 8)
1. Buat project di supabase.com → SQL Editor → jalankan `supabase/schema.sql`
2. Ambil **Project URL** dan **anon public key** (Settings → API)
3. Isi di `ext/db.js` (`SUPA_URL`, `SUPA_KEY`). Belum punya? Dipasang placeholder, fitur profil jalan lokal dulu

## 7. Risiko & batasan (jujur)
- **Supabase tanpa Auth:** `CFG.SUPA_URL`/`CFG.SUPA_KEY` ada di source `ext/db.js` (fetch dari browser), jadi anon key tetap bisa dilihat siapa pun yang buka DevTools, dan RLS tidak bisa tahu siapa pemiliknya. Karena 1 DB dipakai bareng semua pengunjung situs (dipisah per `gh_id`), siapa pun secara teori bisa baca/ubah baris akun lain lewat anon key itu kalau mereka mau. **Simpan hanya data non-sensitif** (bio, pin, snippet). Upgrade nanti: Supabase Auth (GitHub OAuth) + policy `auth.uid()`.
- **Download ZIP:** `zipball` redirect ke codeload; browser membuang header Authorization saat redirect lintas origin. Biasanya jalan, tapi untuk repo private bisa gagal karena CORS. Rencana cadangan: bangun ZIP sendiri via JSZip dari git tree.
- **Scope:** `delete_repo`, webhook, collaborator butuh izin token (fine-grained: Administration). 403 akan muncul sebagai toast.
- **Pengujian:** smoke test di Chromium headless (viewport HP 390×844) dengan API GitHub di-mock: semua 14 tab terbuka tanpa error JS, modal hapus terkunci sampai centang + ketik nama, logout membersihkan token, judul issue berisi HTML tampil sebagai teks (anti-XSS). **Belum diuji ke akun GitHub & Supabase asli**, jadi cek manual aksi tulis (create/merge/delete) di repo uji dulu.
- **Event aktivitas publik GitHub** (heatmap) hanya mencakup ±90 hari / 100 event terakhir, bukan grafik kontribusi resmi.
- Setelah update ini token lama di localStorage dihapus, jadi tambahkan token sekali lagi.

## 8. Log perubahan
| Fase | Perubahan |
|---|---|
| 12 | **Tab DEPLOY (GitHub Pages, manual) + banner error.** `ext/deploy.js` (baru): `Deploy.detectIndex()` cek `index.html` di root & `/docs` via `GET contents` (pakai `Promise.allSettled`, 404 dianggap normal bukan error), `Deploy.getPages()` baca `GET /repos/{o}/{r}/pages` (404→belum aktif). Kalau belum aktif → pilih folder sumber lalu tombol **AKTIFKAN GITHUB PAGES** (`POST .../pages`, `build_type:'legacy'`) — **selalu manual**, sesuai keputusan user, tidak pernah auto-trigger abis commit. Kalau sudah aktif → link live, chip status build, **REQUEST BUILD ULANG** (`POST .../pages/builds`), **NONAKTIFKAN** (`DELETE .../pages` + modal konfirmasi). Terdaftar sebagai tab baru lewat `Nav.reg('deploy','DEPLOY',Deploy)`. `index.html`: tambah permission `Pages` ke `FG_RULES` (cek izin token fine-grained), perjelas pesan error 403 soal izin Pages. **ErrBanner** (baru, `ext/core.js`): banner merah di atas `.hero` yang NEMPEL sampai ditutup manual (tombol ✕ TUTUP tiap baris, dedupe pesan sama, maks 5 baris) — beda dari `.toast` yang auto-hilang 3 detik. `UI.err()`/`fail()` sekarang ikut dorong ke `ErrBanner`, plus `window.onerror` & `unhandledrejection` global listener biar error JS yang kebuang diam-diam ikut kelihatan. CSS `.ebanner/.ebrow/.ebx` ditambah |
| 11 | **Splash screen + ticker + LICENSE.** `index.html`: tambah `#splash` (overlay fullscreen 2 detik saat load: logo pop-in, nama "GitDrop", "BY MΛNZΛ_DΞV", progress bar, lalu fade-out & dihapus dari DOM via `setTimeout`), tambah `.ticker` (marquee di paling atas, teks digandakan 2x + `translateX(-50%)` biar loop mulus, isi: tagline + credit MΛNZΛ_DΞV + link GitHub + link donasi), keduanya hormat `prefers-reduced-motion`. Footer `.foot` ditambah baris "Dibuat oleh MΛNZΛ_DΞV" (link ke manzabioku.vercel.app). Dibuat **`LICENSE`** (proprietary, sebelumnya cuma dirujuk di README tapi filenya belum ada) — izin pakai personal, dilarang jual/klaim ulang, wajib credit tetap ada. README: tambah bullet fitur "Splash & Ticker", perjelas ringkasan License |
| 10 | **Supabase jadi 1 DB tetap (bukan per-pengunjung):** hapus kartu "SUPABASE" + form URL/anon key di tab PROFIL (`Profile.c5`, `Profile.supa()`, `Profile.isService()`), hapus fallback `localStorage.getItem('gd.supa.url'/'gd.supa.key')` di `ext/db.js`. Sekarang `CFG.SUPA_URL`/`CFG.SUPA_KEY` di `ext/db.js` **hanya diisi developer langsung di kode saat deploy**; tidak ada input dari pengguna, semua pengunjung memakai 1 project Supabase yang sama (dipisah per baris lewat `gh_id`). Tanpa diisi → otomatis mode lokal per akun seperti biasa. **Fitur cek izin token** (baru): `index.html` — `SCOPE_RULES` (scope classic wajib/disarankan/opsional: `repo`,`delete_repo`,`gist` wajib; `read:user`,`user:email` disarankan/opsional), `FG_RULES` (tabel default izin fine-grained karena GitHub tidak expose cara baca izin granular fine-grained lewat API), `scopeStatus()`, `renderScopePanel()` (tanpa dependensi `Util` biar aman dipanggil sebelum `core.js` termuat). `ghUser()` menambah `gh()` versi yang ikut membaca header `x-oauth-scopes`; `addTok()`/`checkOne()` menyimpan `t.scopes` per token. `renderTok()` menampilkan chip ringkas per token (✓ izin lengkap / ⚠ N scope wajib hilang / FINE-GRAINED) yang bisa diklik untuk buka rincian. `ext/core.js` `Auth.check()` memakai `renderScopePanel()` untuk panel lengkap token aktif di Step 01, menggantikan teks statis sebelumnya. **Fitur ekstrak ZIP** (sebelumnya): tombol "+ ZIP (EKSTRAK)" di Step 03 — baca `.zip` lewat JSZip yang sudah ada, tiap entri (termasuk folder kosong via `.gitkeep`) masuk ke antrean satu-satu dengan struktur folder ikut terbawa, path divalidasi lewat `bad()` (anti zip-slip), batas 2000 entri |
| 4–9 | Semua modul sisa dibuat sekaligus: `kit.js` (blok bangunan), `branches.js`, `issues.js`, `manage.js`, `tools.js`, `db.js`, `profile.js`. Beranda: sapaan + bio, akses cepat, statistik (repo/stars/followers/following/gist/sejak), repo pin, heatmap 12 minggu dari event publik, riwayat aksi. Profil: kartu publik, edit (nama/bio/lokasi/website/telegram/instagram/tiktok), pin maks 6, catatan & snippet, aktivitas, setelan Supabase (URL + anon key; menolak service_role key). Tanpa Supabase → otomatis simpan lokal per akun. Label versi `WEB · V3.0`. `Auth.logout` kini juga menulis log |
| 3 | `ext/files.js` (tab FILES). `core.js`: **Hud** (notif sticky di atas: chip step 1 TOKEN / 2 REPO / 3 ANTREAN hijau=beres merah=belum, pesan log terbaru sementara 7–12 dtk lalu kembali ke petunjuk, ketuk untuk 6 riwayat terakhir). `log()` dibungkus supaya semua log lama + baru ikut tampil. Batasan: folder tidak bisa dihapus langsung (GitHub tidak punya endpoint), hapus isinya lewat tab UPLOAD → HAPUS FILE TERPILIH; upload FILES melewati file >50 MB dan yang namanya sudah ada |
| 2 | `ext/repos.js` (tab REPOS). `core.js`: `UI.modal` dapat param `field` (input bebas, nilainya dikirim ke `onConfirm(value)`), ditambah `Act(action,target)` yang memicu event `gh:action` (dipakai riwayat aktivitas fase 8). Download ZIP punya mode cadangan JSZip (maks 300 file) |
| 1 | Pecah struktur; `ext/core.js` + `ext/ext.css`; `index.html`: `localStorage`→`sessionStorage` (4 tempat), 2 teks diubah (label "Ingat…", footer), 2 tag ditambah sebelum `</body>`; `supabase/schema.sql`; log ini |

## 11. Upgrade: DB terisi + web lebih halus (tanpa mengubah tema/inti)
- `ext/db.js`: `CFG` terisi (Project URL + publishable key). Header `Authorization` hanya dikirim untuk key JWT lama (`eyJ…`).
- **Halus:** transisi tab (fade+geser), daftar muncul bertahap (stagger), modal/lembar pop-in, toast masuk & keluar, pesan HUD berkedip halus, shimmer pada placeholder "Memuat…", tombol terasa tertekan, scroll halus + tab aktif otomatis ke tengah bar. Semua animasi dimatikan otomatis untuk pengguna `prefers-reduced-motion`.
- **Tanpa kedip:** tab berbasis repo (BRANCH, COMMITS, ISSUES, PR, dst.) kini memuat di belakang layar lalu menukar isi sekaligus, dan hasil lama yang telat tiba diabaikan (anti-balapan saat pindah tab cepat).
- Diuji di Chromium headless (HP 390×844, API di-mock): 15 tab termasuk DEPLOY tanpa error, animasi aktif, toast keluar bersih.
- **Belum dilakukan:** menjalankan `supabase/schema.sql` (harus manual di SQL Editor Supabase) dan uji ke Supabase/GitHub asli.

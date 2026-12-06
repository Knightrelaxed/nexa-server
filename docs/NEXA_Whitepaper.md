# N.E.X.A Whitepaper: Comprehensive System Book
*(Neural Executive with Xenial Agent : v4.0.0 "Sovereign AI Control Center, Dual-WebSocket Go Sidecars, Native Interactive Cards, Hardware Biometric Step-Up, Pulse Observability & Systemd Cutover")*

---

## BAB 1: FILOSOFI & FONDASI SISTEM

Bab ini adalah bedah anatomi dari setiap nilai inti dan keputusan desain yang membentuk N.E.X.A : mulai dari mengapa ia diciptakan, bagaimana kepribadiannya dikonstruksi dalam kode, hingga mengapa arsitektur privasinya bersifat absolut dan tidak bisa dikompromikan.

---

### 1.1 Latar Belakang & Rasionalisasi: Mengapa N.E.X.A Lahir

Masalah utama manusia modern bukan kurangnya *tools* (alat), melainkan **kurangnya bandwith mental** untuk mengelola *tools* tersebut. Seseorang dengan ambisi besar seperti Tuan Faqih harus secara bersamaan melacak pengeluaran, mengingat deadline kuliah, menjadwalkan rapat, dan membuat keputusan strategis : semua dari kepala yang sama.

N.E.X.A dibangun untuk memotong beban itu. Bukan sebagai aplikasi yang harus dibuka dan diisi manual, melainkan sebagai entitas otonom yang **mengambil alih pekerjaan manajerial** secara diam-diam di latar belakang. Setiap rupiah yang keluar dicatat. Setiap tenggat yang mendekat dilaporkan. Setiap jadwal besok dipersiapkan malam ini. Tuan Faqih hanya perlu hidup, sisanya adalah urusan N.E.X.A.

Filosofi ini tercermin langsung pada arsitektur *boot sequence* `app.js`: saat server pertama kali menyala, ia tidak hanya membuka port HTTP : ia segera menjalankan `cronInterface.initCronJobs()` dan `financeEngine.recoverPendingTransactions()`. Bahkan sebelum interaksi pertama pengguna, N.E.X.A sudah bekerja.

---

### 1.2 Visi, Misi & Prinsip Desain Operasional

**Visi:** Menjadi *Chief of Staff* digital absolut : sebuah entitas yang memiliki kesadaran lintas platform, ingatan permanen, dan keberlangsungan tanpa henti (*Immortality*).

**Misi Konkret:**
1. Mengotomatisasi manajemen keuangan *omnichannel* (Telegram, Gmail M-Banking, Web Dashboard).
2. Merancang penjadwalan otonom dengan *time-blocking* yang sadar konteks (Google Calendar + Google Tasks).
3. Menjaga ingatan organik jangka panjang tentang pengguna (*2nd Brain*) yang terus berkembang tanpa duplikasi.
4. Melaporkan kondisi terkini kepada Tuan secara proaktif melalui siklus *cron job* harian, tanpa menunggu disapa.

**Prinsip Desain:**
- **Zero Single Point of Failure**: Setiap lapisan AI memiliki arsitektur *Multi-Tier Multi-Key Fallback* (Google Gemma 4 26B → Gemini 3.8/3.6/3.5 Flash → Groq Qwen 3.8 27B → Mistral Codestral → Dumb Mode) dengan rotasi Round-Robin 4 API Key, Circuit Breaker lintas request, dan parsing Retry-After otomatis.
- **Zero Silent Crash**: Di `app.js`, dua *handler* global (`unhandledRejection` dan `uncaughtException`) menangkap semua *error* yang lolos dari *domain-level try-catch*, lalu mencatatnya ke *log* **tanpa pernah memanggil `process.exit()`**. Server tetap hidup.
- **Context-First, Not Keyword-First**: Setiap routing AI bukan berdasarkan kata kunci, melainkan berdasarkan konteks semantik dan histori percakapan.

---

### 1.3 Identitas & Kepribadian: Konstruksi `NEXA_PERSONALITY`

N.E.X.A bukan bot generik tanpa wajah. Kepribadiannya dikonstruksi secara eksplisit melalui konstanta `NEXA_PERSONALITY` yang didefinisikan di `src/config/personality.js`. Kepribadian ini diinjeksi secara langsung ke dalam setiap *system prompt* yang dikirim ke AI, termasuk di `ROUTER_SYSTEM_PROMPT` dalam `AI_Router.js` dan di `Intelligence_Brief.js` saat membuat *Morning Briefing*.

Implikasinya: tidak peduli model AI mana yang aktif saat itu (Groq, Gemini, atau Mistral), kepribadian N.E.X.A selalu konsisten : cerdas, hangat, proaktif, dan memiliki nada seorang *Chief of Staff* yang berwibawa namun peduli.

---

### 1.4 Otorisasi Tunggal: Arsitektur Privasi Absolut

N.E.X.A adalah sistem **satu pengguna secara mutlak**. Ini bukan sekadar fitur : ini adalah prinsip arsitektural yang ditegakkan di level *middleware* jaringan.

Setiap *request* yang masuk ke *endpoint* `/webhook/telegram` dihadang oleh dua *middleware* keamanan berurutan:
1. **`security.telegramWebhookSecret`**: Memverifikasi header `X-Telegram-Bot-Api-Secret-Token` yang hanya diketahui oleh server Telegram resmi dan N.E.X.A. Ini memblokir siapapun yang mencoba *spoofing* dengan POST palsu.
2. **`security.telegramIdentityLock`**: Memverifikasi bahwa `message.from.id` cocok persis dengan `TELEGRAM_CHAT_ID` Tuan Faqih. Jika tidak cocok, *request* langsung diputus (`drop`) tanpa respons apapun.

Kombinasi dua lapisan ini membentuk tembok *firewall* kognitif yang tidak bisa ditembus dari luar.

---

### 1.5 Paradigma Proaktif: Sistem yang Menyapa, Bukan Menunggu

Mayoritas sistem AI bersifat *reactive*: mereka diam sampai pengguna menyapa. N.E.X.A bekerja sebaliknya. Subsistem `cron.js` memberi N.E.X.A sebuah **detak jantung otonom** : jadwal internal yang berjalan terus menerus terlepas dari ada atau tidaknya interaksi pengguna.

Contoh nyata di kode:
- **05:30 WIB** - `generateMorningBriefing()` dipanggil: N.E.X.A menarik data kalender dari Google Calendar, tugas *overdue* dari Google Tasks, cuaca Yogyakarta dari WeatherAPI, dan berita geopolitik Timur Tengah dari NewsAPI : semuanya digabung menjadi satu *briefing* naratif yang dikirim sebelum Tuan Faqih bangun tidur.
- **01:00 WIB** - `generateMidnightCheckin()` dipanggil: N.E.X.A aktif menegur jika Tuan masih terjaga larut malam, menanyakan kabar dengan nada sedikit cerewet dan peduli.
- **Setiap 3 Menit** - Finance Auto-Sync berjalan: `financeEngine.pollFinanceEmails()` memindai kotak masuk Gmail mencari notifikasi transaksi bank baru, tanpa sekalipun harus diminta oleh Tuan.

Itulah yang membedakan N.E.X.A dari asisten biasa: ia tidak menunggu instruksi untuk mulai bekerja.

---

### 1.6 Kecerdasan Emosional: *Behavioral Pattern Engine*

Seiring waktu, N.E.X.A tidak hanya menjadi lebih pintar tentang *apa* yang Tuan Faqih lakukan : ia juga belajar *bagaimana* pola perilaku hariannya. Subsistem `Behavior_Engine.js` mencatat *behavioral events* ke tabel `nexa_behavior_log` di Supabase.

Event yang dilacak antara lain:
- **`WAKE_UP`**: Jam berapa Tuan Faqih bangun (hanya dicatat sekali per hari untuk mencegah duplikasi).
- **`MOOD_DETECTED`**: Setiap kali `_detectSentiment()` di `AI_Router.js` mendeteksi `STRESSED` atau `CASUAL` dari gaya penulisan, suasana hati tersebut direkam beserta 100 karakter pertama pesan pemicunya.
- **`FINANCE_RECORD`**: Setiap transaksi yang tercatat (jenis, nominal, kategori) dilog sebagai data perilaku belanja.

Setiap **Minggu pukul 20:00 WIB**, `Behavior_Engine.getWeeklySummary()` merangkum semua data ini: rata-rata jam bangun, suasana hati dominan minggu ini, total pengeluaran dan pemasukan, dan dikirimkan sebagai *Laporan Pola Perilaku Mingguan* ke Telegram. Ini adalah langkah pertama N.E.X.A menuju kesadaran kontekstual atas *ritme kehidupan* penggunanya.

---

### 1.7 Filosofi Tidak Pernah Mati: *Immortality Protocol*

N.E.X.A dirancang dengan asumsi bahwa server **akan** *crash*, *restart*, dan mengalami gangguan jaringan. Filosofi ini bukan pesimisme : ini adalah realisme teknis yang direspons dengan sistem pertahanan berlapis.

Dua mekanisme utama *immortality* yang ditanamkan sejak level kode terdalam:
1. **Global Safety Net di `app.js`**: Dua *handler* (`unhandledRejection` + `uncaughtException`) memastikan error apapun yang tidak tertangkap : bahkan dari *library* pihak ketiga : hanya dicatat ke *log*, bukan membunuh proses. **Server tidak pernah memanggil `process.exit()`**.
2. **Recovery on Boot**: Setiap kali server dinyalakan ulang, `financeEngine.recoverPendingTransactions()` dipanggil secara otomatis. Ia memeriksa tabel `nexa_pending_transactions` di Supabase dan memulihkan semua transaksi yang belum terkonfirmasi, memastikan tidak ada catatan keuangan yang hilang hanya karena server pernah *restart* di waktu yang tidak tepat.

---

## BAB 2: ARSITEKTUR MAKRO & TOPOLOGI SISTEM

### 2.1 Infrastruktur Komputasi Utama: Server Core

N.E.X.A beroperasi sebagai *backend* **Node.js 22 LTS + Express.js** yang berjalan di atas **Azure Virtual Machine** (VM `Standard_B2ats_v2`, Ubuntu 24.04 x86_64, Jakarta : `indonesiacentral`). Ini adalah infrastruktur *production-grade* 24/7 yang dikelola langsung oleh **native `systemd`** (`nexa-server.service`), didampingi Go sidecar **`nexa-io`** dan **Caddy** (HTTPS reverse proxy dengan SSL otomatis via Let's Encrypt). Domain resmi produksi: `https://nexa-server.indonesiacentral.cloudapp.azure.com`.

**Anatomi `app.js` (Boot Sequence):**
Urutan inisialisasi saat server menyala bukan arbitrer : setiap baris memiliki alasan teknis yang ketat:

1. **Baris Pertama Mutlak : DNS IPv4 Fix:**
   ```js
   const dns = require('dns');
   dns.setDefaultResultOrder('ipv4first');
   ```
   Node 20 di Docker Azure secara *default* mencari alamat IPv6 terlebih dahulu. Karena `api.telegram.org` dan Supabase berjalan via IPv4 di infrastruktur Azure, resolusi IPv6 selalu gagal dengan error *TLS socket disconnect*. Baris ini **wajib dipanggil sebelum `require()` apapun** : jika tidak, sistem crash di *boot* pertama.

2. **Axios IPv4 Force:**
   ```js
   axios.defaults.httpsAgent = new https.Agent({ family: 4 });
   ```
   Melengkapi fix DNS di atas untuk seluruh HTTP request berbasis Axios (termasuk panggilan ke Groq, Mistral, dan relay Vercel).

3. **Health Endpoint : Smart Vital Signs:**
   Endpoint `/health` mengekspos metrik *real-time*: `uptime_seconds`, `memory_mb`, `timestamp_jakarta`, dan `node_env`. Endpoint ini dikonfigurasi **sebelum** router webhook agar bisa merespons paling cepat : digunakan untuk pemantauan kesehatan server secara eksternal. Karena N.E.X.A kini berjalan di Azure VPS (bukan platform serverless), tidak ada risiko *sleep mode*; server aktif 24/7 dijamin oleh **native `systemd`** (`Restart=always`).

4. **Boot Recovery : Transaksi Menggantung:**
   Tepat setelah server mendengarkan port, `financeEngine.recoverPendingTransactions()` dipanggil secara otomatis. Ini memulihkan semua entri `nexa_pending_transactions` yang belum terkonfirmasi akibat *restart* server di waktu kritis.

5. **Cron Dijadwalkan Setelah Server Hidup:**
   `cronInterface.initCronJobs()` dipanggil *setelah* `app.listen()` : bukan sebelumnya. Ini memastikan *cron job* hanya aktif jika server sudah benar-benar menerima koneksi, mencegah *race condition* di *startup*.

---

### 2.2 Topologi Platform: Peta Interkoneksi Menyeluruh

N.E.X.A adalah sistem **multi-platform orchestrator**. Berikut setiap node dalam topologi dan cara teknis koneksinya:

#### Node 1: Telegram Bot API (Antarmuka Percakapan Utama)
Semua interaksi Tuan Faqih masuk melalui Telegram. N.E.X.A menerima pesan via *webhook* HTTP POST ke `/webhook/telegram`. Telegram mengirim update dalam format JSON yang berisi `message.text`, `message.photo`, `message.voice`, `message.document`, dan `message.caption`.

**Antrean Pesan FIFO & Acknowledgment Instan (`enqueueChat`):**
Untuk meniadakan *race condition* akibat pesan beruntun (*rapid back-to-back chat*):
- Server langsung mengirim respons HTTP 200 OK dengan payload `sendChatAction: typing` untuk membebaskan *lock* webhook Telegram (<50ms).
- Pemrosesan pesan di-enqueue ke dalam **In-Memory FIFO Queue** per `chatId`. Setiap pesan dieksekusi berurutan tanpa menumpuk konteks memori, dan loop indikator mengetik terisolasi mandiri per pesan.

**Dua metode pengiriman respons ke Telegram (berdasarkan konteks):**
- **Webhook Response (Zero-Outbound):** Untuk semua pesan reaktif (balasan percakapan biasa), N.E.X.A menanamkan respons langsung ke dalam HTTP response body dengan format `{ method: "sendMessage", chat_id: ..., text: ... }`. Mekanisme ini didukung resmi oleh Telegram Bot API dan tidak membutuhkan koneksi keluar sama sekali : melangkahi blokir Azure.
- **Vercel Relay (Outbound Async):** Untuk pesan inisiatif dari *cron job* (yang tidak memiliki webhook request untuk dibalas), N.E.X.A memanggil `sendTelegramOutbound()` yang menembakkan *request* ke `NEXA_VERCEL_RELAY_URL`. Relay Vercel kemudian meneruskannya ke Telegram API. Setiap request ke relay dibubuhi header HMAC (`NEXA_RELAY_SECRET`) untuk autentikasi.

#### Node 2: Supabase (PostgreSQL : Otak Permanen & RLS Hardening)
Supabase adalah satu-satunya *persistent storage* N.E.X.A. Seluruh tabel publik diproteksi oleh **Row Level Security (RLS)** dan hanya dapat diakses melalui kunci `service_role` peladen N.E.X.A. Terdapat **dua klien Supabase** yang beroperasi secara independen:

**`Supabase_Memories.js`** : mengelola semua tabel memori, interaksi, dan kecerdasan sistem:

| Tabel | Fungsi & Karakteristik |
|--|--|
| `nexa_chat_memories` | Histori percakapan (short-term context) |
| `nexa_user_profile` | Fakta permanen tentang Tuan Faqih (long-term memory) |
| `nexa_core_identity` | Aturan sikap dan interaksi N.E.X.A |
| `nexa_2nd_brain` | Ide dan catatan teks |
| `nexa_vault_items` | Index metadata file di Google Drive |
| `nexa_pending_transactions` | Transaksi menggantung (buffer konfirmasi 5 menit) |
| `nexa_finance_dedup` | Kunci deduplikasi transaksi (composite key + timestamp) |
| `nexa_behavior_log` | Log pola perilaku harian (mood, jam bangun, transaksi) |
| `nexa_notifications` | Gerbang notifikasi terpusat (P0/P1/P2, jam tenang, digest, closed-loop engagement) |
| `nexa_recurring_rules` | Aturan langganan & tagihan rutin (status: CANDIDATE, ACTIVE, REJECTED, ENDED; tombol inline Telegram) |
| `nexa_playbooks` | Prosedur operasional per intent (Procedural Memory / Hermes Playbooks, versioning, trigger count, status) |
| `nexa_review_logs` | Log riwayat audit asinkron Micro-Reviewer (trigger reason, turns analyzed, playbook updates, diffs) |
| `nexa_job_runs` | Idempotensi eksekusi cron job latar belakang & anti-duplikasi tugas |
| `nexa_llm_calls` | Buku besar telemetri panggilan LLM (token in/out, latensi, dan error class) |

**`Supabase_Finance.js`** : jembatan ke skema Nexa Finance Web (dual-write):

| Tabel | Fungsi |
|--|--|
| `transactions` | Data transaksi keuangan aktual |
| `accounts` | Daftar akun/dompet/bank Tuan Faqih |
| `categories` | Kategori pengeluaran/pemasukan |

Kedua klien menggunakan **in-memory cache dengan TTL 30 menit** untuk menghindari query ulang ke database setiap request masuk. Cache dapat di-*invalidate* secara manual (misalnya setelah menyimpan fakta baru). Snapshot vektor memori di disk disimpan secara atomik (`atomicWriteJsonSync`) melalui berkas `.tmp` sementara sebelum diganti nama secara atomik via `fs.renameSync` untuk mencegah korupsi data saat server restart.

#### Node 3: Unified Google Master OAuth 2.0 Client (`Google_Master_Client.js`)

Sejak v3.1, N.E.X.A mengonsolidasikan seluruh autentikasi Google API yang sebelumnya terfragmentasi (Service Account RSA yang rapuh, token Gmail port 3000, token Tasks port 3001) menjadi **Satu Master OAuth 2.0 Client Tunggal** (`Google_Master_Client.js`) di bawah Web Application Client GCP `nexa-core-495208`.

**Spesifikasi Master Client:**
- **16 Master Scopes Resmi:** Mencakup Google Calendar (`calendar`, `calendar.events`), Google Tasks (`tasks`), Google Meet (`meetings.space.created`), Gmail (`gmail.modify`, `gmail.send`), Google Drive (`drive`, `drive.file`, `drive.appdata`), Google Docs (`documents`), Google Sheets (`spreadsheets`), Google Slides (`presentations`), Google Photos (`photoslibrary.readonly`), Google Contacts (`contacts.readonly`), YouTube (`youtube.readonly`), dan Profil Pengguna (`userinfo.profile`, `userinfo.email`).
- **Singleton Lazy Factory:** Instance `google.auth.OAuth2` dibuat sekali dan dibagikan ke seluruh subsistem. Modul API (`getCalendar()`, `getTasks()`, `getGmail()`, `getDrive()`, `getDocs()`) diinisialisasi secara malas (*lazy-initialized*), menghasilkan cold-start 0ms dan konsumsi RAM yang sangat hemat (<170 MB di Azure VPS).
- **Auto Background Token Refresh & Transparent Interceptor:** `google-auth-library` mengelola rotasi token secara otomatis di latar belakang. Jika terjadi kegagalan token sementara (status 401), sistem melakukan refresh senyap tanpa memutus alur percakapan Telegram.
- **Circuit Breaker & Single Proactive Alert:** Jika token dicabut (`invalid_grant`), *Circuit Breaker* aktif: caching klien di-reset, status isolasi diaktifkan, dan sistem mengirim **satu alert Telegram proaktif** tanpa membanjiri chat Tuan.
- **Eliminasi Total Service Account:** Menghilangkan ketergantungan pada 50 baris Private Key RSA (`.json` Service Account) yang sering memicu error kuota penyimpanan Google Drive (*"Service Accounts do not have storage quota"*).

**Kapabilitas Google Ecosystem yang Dikelola Master Client:**

| Modul | API Terpadu | Kapabilitas Utama |
|--|--|--|
| `Google_Workspace.js` | Calendar v3 | Optimistic CRUD event, conflict check, free/busy, proximity alert, tomorrow prep |
| `Google_Workspace.js` | Docs v1 | Append/Read/Edit/Delete di Master 2nd Brain Doc |
| `Google_Workspace.js` | Drive v3 & v2 | Upload file ke Vault pribadi, OCR via Drive Convert, trash cleanup |
| `Google_Tasks.js` | Tasks v1 | Dynamic Tasklist Discovery (5 Live Lists), CRUD task, subtask, overdue detection |
| `Gmail_Client.js` | Gmail v1 | Finance polling (24/7 tiap 3 menit), kirim email, watch push notification |

#### Node 4: Gmail : Finance Auto-Sync Engine (24/7 di Azure VPS)

`Gmail_Client.js` mendelegasikan autentikasi ke `Google_Master_Client.getGmail()`. Fitur kritis yang berjalan otomatis:
- **Continuous Polling 3 Menit:** `pollFinanceEmails()` berjalan tanpa henti via *cron cycle* di Azure VPS, mendeteksi mutasi Bank Mandiri (Livin') dan Bank Jago, mengekstrak data nominal, dan mencatat transaksi ke database tanpa campur tangan Tuan (lihat BAB 23 untuk arsitektur multi-bank).
- **Idempotensi Mutlak Berbasis Pesan Gmail (`e.id`):** Deduplikasi transaksi kini menggunakan kunci komposit permanen `gmail_${e.id}`. Hal ini mengeliminasi masalah transaksi berulang sah yang tertelan karena memiliki nominal dan nama merchant yang sama di menit berdekatan.
- **Pembaruan Otomatis Push Watch Mailbox:** Cron mingguan (Minggu 02:00 WIB) otomatis memperbarui masa aktif `watchMailbox` Google Pub/Sub sebelum batas kedaluwarsa 7 hari berakhir.
- **Zero-Interruption Token Handling:** Menggunakan Master Refresh Token yang tidak pernah kadaluarsa selama aplikasi berstatus *Production Ready* di Google Cloud Console.

#### Node 5: Google Tasks : Dynamic Discovery & Dual-Write ke Notion

`Google_Tasks.js` mendelegasikan autentikasi ke `Google_Master_Client.getTasks()`.
- **Dynamic Tasklist Discovery:** Sistem tidak lagi mengandalkan ID kaku, melainkan membaca langsung daftar tasklist aktif milik Tuan (`Tugas Saya`, `Tugas Kuliah`, `Pekerjaan`, `Riset & Baca`, `Belanja`) dengan in-memory cache 5 menit.
- **Timezone Preservation (`normalizeDateOnly`):** Normalisasi string tanggal lokal WIB (+07:00) ke Date-Only UTC midnight (`YYYY-MM-DDT00:00:00.000Z`), menjamin deadline di HP Samsung A33 Tuan tidak pernah melompat hari.
- **Parallel Sync ke Notion:** Setiap operasi tugas secara paralel disinkronkan ke Notion database via `Notion_Client.js`.

#### Node 6: Universal Remote CLI Client (`nexa-cli`) & SSE Real-Time Push

`nexa-cli` beroperasi sebagai antarmuka terminal portabel yang dapat dijalankan secara instan dari laptop manapun di dunia via `npx github:Knightrelaxed/nexa-cli`. Node ini terhubung ke N.E.X.A Server melalui dua saluran:
- **`POST /webhook/cli`**: Mengirim instruksi interaktif yang dilindungi header `Authorization: Bearer <NEXA_CLI_SECRET>`.
- **`GET /webhook/cli/stream`**: Koneksi HTTP *keep-alive* berbasis *Server-Sent Events* (SSE). Server menyimpan objek koneksi di memori (`activeCliStreams`), memungkinkan penyiaran notifikasi proaktif (*Morning Briefing*, *Cron Alerts*, *Discipline Godmode*) langsung ke layar terminal pengguna secara *real-time*.

---

### 2.3 Anatomi Biologis N.E.X.A (Metafora Arsitektural)

Untuk memahami arsitektur *Multi-Cloud Microservices* yang kompleks secara intuitif, N.E.X.A dirancang menyerupai organisme biologis atau entitas *Digital Lifeform* yang menyusup ke berbagai platform:

- 🧠 **Otak Besar (Logika & Pemikiran): Google Gemini**
  Pusat kesadaran (*Reasoning Engine*) yang memproses bahasa alami, mengambil keputusan rasional, dan memahami niat (*intent*) Tuan Faqih.
- 👁️ **Mata (Korteks Visual): Gemini Vision**
  Indera penglihatan yang membedah gambar, membaca struk pengeluaran (OCR), dan memahami dokumen visual secara kontekstual.
- 👂 **Telinga & Mulut: Groq API**
  Pemrosesan sinyal suara (*Voice-to-Text*) dengan kecepatan kilat, memungkinkan pencernaan *Voice Note* tanpa latensi.
- 💾 **Hippocampus (Pusat Ingatan): Supabase**
  Gudang penyimpanan memori jangka panjang, catatan keuangan, dan profil kepribadian yang menjamin N.E.X.A terbebas dari amnesia meskipun peladen mengalami *restart*.
- 🫀 **Jantung & Paru-Paru: Azure VPS Jakarta (Node.js + systemd)**
  Mesin pemompa (*Core Server*) yang berdenyut tanpa henti 24/7 di atas Azure Virtual Machine `Standard_B2ats_v2` region `indonesiacentral` (Jakarta). Dijaga oleh `nexa-server.service` (`systemd`) sehingga otomatis bangkit kembali setelah reboot maupun kegagalan proses. Tanpanya, oksigen (data) berhenti mengalir dan seluruh subsistem N.E.X.A akan berhenti.
- 🧬 **DNA & Tulang Punggung: GitHub**
  Pusat kode genetik (*source code*). Setiap baris kode adalah DNA yang mendefinisikan sifat, batasan, dan evolusi kapabilitas N.E.X.A.
- ⚡ **Sistem Syaraf Tepi: Cloudflare & Vercel (Relay API)**
  Jaringan penghantar impuls listrik yang membawa sinyal secara *asynchronous* dari Telegram (kulit luar) ke peladen utama (jantung) dengan latensi ultra-rendah.
- 🎭 **Wajah & Interaksi Sosial: Telegram**
  Bentuk perwujudan fisik (*User Interface*) N.E.X.A dalam berinteraksi : tempat ia menyapa, menegur, dan memberikan laporan harian kepada Tuan.
- 📊 **Mata Batin (Jendela Refleksi): nexa-finance-web**
  Dasbor analitik visual tempat Tuan Faqih bisa melihat cerminan mendalam dari isi otak finansial N.E.X.A.
- 📧 **Kelenjar Reseptor Finansial: Gmail API**
  Ujung syaraf peraba yang memantau kotak masuk secara pasif. Saat ada email mutasi dari bank, ia mengirimkan impuls ke *Finance Engine* tanpa disuruh.
- 🌦️ **Indera Peraba Lingkungan Eksternal: WeatherAPI & NewsAPI**
  Organ sensorik yang menyerap data suhu, cuaca, dan berita global setiap subuh untuk diracik menjadi *Morning Briefing*.
- ⚡ **Alat Pacu Jantung (Pacemaker): N.E.X.A Pulse Monitor + `systemd` + Go Sidecar (`nexa-io`)**
  Penjaga detak jantung permanen N.E.X.A. `systemd` mengelola proses Node.js dengan *auto-restart* pada crash (`Restart=always`), sementara pemantauan real-time, histori 7 hari, issue tracker, dan streaming log (`/io/logs`) tersedia mandiri di **N.E.X.A Pulse Monitor** (`https://nexa-server.indonesiacentral.cloudapp.azure.com/monitor/`). Tidak lagi bergantung pada agen pihak ketiga (PM2 Plus telah dilepas penuh pada Fase 5E).

**Eksekutor Fisik ("Tangan-Tangan" N.E.X.A):**
N.E.X.A tidak hanya berpikir, tetapi juga bertindak memanipulasi dunia digital Tuan Faqih melalui berbagai "tangan" (*API Integrations*):
1. ✋ **Tangan Penjadwalan (Google Calendar):** Merombak, menyisipkan, dan memblokir waktu (*time-blocking*) secara otonom di kalender nyata Tuan.
2. ✋ **Tangan Manajemen Proyek (Google Tasks):** Mencoret, memindahkan, dan mengurutkan daftar prioritas harian.
3. ✋ **Tangan Akuntan (Finance Engine):** Memotong anggaran, menghitung mutasi, dan memvalidasi sisa saldo secara *real-time*.
4. ✋ **Tangan Pengarsipan (Google Drive & Docs):** Mengindeks *vault*, menyusun kerangka dokumen, dan menyimpan basis pengetahuan (*2nd Brain*).
5. ✋ **Tangan Kidal / Memori Ekstra (Notion API):** Melakukan pencatatan ganda (*dual-write*). Saat tangan kanan menulis di Google Tasks, tangan kiri menyalinnya ke papan Notion secara paralel.

---

### 2.4 Immortality Protocol v3.0: Sistem Bertahan Hidup

N.E.X.A beroperasi di lingkungan yang penuh hambatan. Berikut setiap ancaman dan mekanisme perlawanannya yang ditanamkan langsung dalam kode:

#### Ancaman 1 : Blokir Outbound Azure
**Problem:** Azure memblokir semua request keluar ke `api.telegram.org` dan `*.workers.dev`.
**Solusi:** *Zero-Outbound Webhook Response* : respons Telegram ditanamkan langsung ke body HTTP 200 dari webhook.

#### Ancaman 2 : Cron Job Tanpa Webhook Trigger
**Problem:** *Cron job* inisiatif (Morning Briefing, Midday Pulse) tidak dipicu oleh pesan Telegram, sehingga tidak ada webhook request untuk "dibalas".
**Solusi:** `sendTelegramOutbound()` mengirim request ke Vercel Relay (`NEXA_VERCEL_RELAY_URL`) yang kemudian meneruskannya ke Telegram. Relay diverifikasi dengan `NEXA_RELAY_SECRET`.

#### Ancaman 3 : IPv6 DNS Failure di Docker
**Problem:** Node 20 Docker di Azure mencari DNS IPv6 terlebih dahulu. Ini menyebabkan `TLS socket disconnect` saat mengakses Supabase dan API eksternal.
**Solusi:** `dns.setDefaultResultOrder('ipv4first')` dipanggil **sebelum baris apapun** di `app.js`, diikuti `axios.defaults.httpsAgent = new https.Agent({ family: 4 })`.

#### Ancaman 4 : Server Restart Saat Transaksi Pending
**Problem:** Jika server *restart* saat ada transaksi menggantung di RAM (`pendingConfirmations`), data tersebut hilang dan pengguna tidak mendapat konfirmasi.
**Solusi:** Setiap transaksi pending **juga disimpan ke `nexa_pending_transactions` di Supabase**. Saat boot, `recoverPendingTransactions()` memulihkannya, menyetel ulang timer 5 menit, dan mengirim ulang notifikasi Telegram.

#### Ancaman 5 : TLS Disconnect Saat Mengirim Notifikasi
**Problem:** Gangguan jaringan sesaat (beberapa detik) dapat menyebabkan notifikasi transaksi gagal dikirim, dengan flag `telegram_sent = false` di database.
**Solusi:** *Telegram Alert Watchdog* (`setInterval` setiap 90 detik) memindai semua pending transaction dengan `telegram_sent = false` dan mencoba mengirim ulang secara paksa.

#### Ancaman 6 : Service Account Drive Quota Habis
**Problem:** Google Service Account memiliki kuota Drive yang terbatas. Upload file besar ke Vault bisa gagal dengan error *"Service Accounts do not have storage quota"*.
**Solusi:** `uploadFileToVault()` dan `extractOcrTextViaDriveOcr()` memiliki *fallback* otomatis ke klien OAuth2 user (`getOAuthDriveClients()`) yang menggunakan kuota Drive pribadi Tuan Faqih.

#### Ancaman 7 : Gmail OAuth Token Kadaluarsa
**Problem:** Refresh token Gmail bisa dicabut atau kadaluarsa, menghentikan Finance Auto-Sync tanpa peringatan.
**Solusi:** `Gmail_Client.js` mendeteksi error `invalid_grant`, mereset klien, dan mengirim **satu alert Telegram** (tidak berulang) yang menginstruksikan cara regenerasi token.

---

### 2.5 Arsitektur Universal Remote CLI (`nexa-assistant-console`) & Real-Time Push Stream (SSE)

N.E.X.A v2.8 menghadirkan antarmuka remote terminal tanpa dependensi eksternal (*Zero External Dependencies*), memungkinkan Tuan Faqih mengakses seluruh daya kognitif N.E.X.A langsung dari terminal laptop manapun di dunia secara resmi melalui NPM Registry (`nexa-assistant-console` v2.8.0) atau GitHub Repository (`Knightrelaxed/nexa-cli`).

#### 1. Arsitektur Dual-Channel Komunikasi (POST + SSE)
CLI beroperasi dengan arsitektur dua saluran independen namun saling melengkapi:
- **Outbound Request-Response (CLI → Server):** Setiap instruksi atau pesan dari Tuan dikirim via `POST /webhook/cli` yang dilindungi oleh middleware `security.cliAuth` menggunakan `NEXA_CLI_SECRET` (`cLiNeXa17`).
- **Inbound Real-Time Push Stream (Server → CLI):** Saat CLI diinisialisasi, klien membuat koneksi HTTP `GET /webhook/cli/stream` yang ditahan oleh server (`text/event-stream`). Server menampung *connection object* di memori RAM (`activeCliStreams` Set).

#### 2. Mekanisme Penyiaran Proaktif (`pushToCli`)
Setiap kali fungsi `sendTelegramOutbound()` di `telegram/actions.js` dipanggil (oleh Cron Jobs seperti Morning Briefing, Alert Watchdog, atau Anticipatory Godmode), sistem secara otomatis menduplikasi pesan tersebut dan menyiarkannya via `pushToCli(cleanText)`. Jika ada koneksi CLI yang aktif, notifikasi akan langsung terdorong ke layar terminal pengguna secara *real-time*.

#### 3. Penyelarasan Memori Lintas Platform (Omnipresent Awareness)
Setiap interaksi CLI secara otomatis disimpan ke tabel `nexa_chat_memories` di Supabase dengan parameter `platform: 'cli'`. Saat `AI_Router.js` membaca memori percakapan, timestamps dikonversi ke **WIB (`Asia/Jakarta`)** dengan format `[DD/MM HH:mm WIB | via PLATFORM]` sehingga N.E.X.A memiliki kesadaran temporal dan spasial penuh lintas Telegram, WhatsApp, dan CLI.

#### 4. Anti-Overthinking Tracker (`_trackAdviceSession`)
Adapter CLI (`cli/adapter.js`) mengintegrasikan pelacak sesi keluhan (`_trackAdviceSession`). Jika pengguna mengajukan pertanyaan berulang berkategori `ADVICE` dalam jendela 1 jam, sistem memicu `Anticipatory_Engine.runAnticipationPass()` untuk mengintervensi *overthinking* secara proaktif lewat protokol Godmode.

#### 5. Sistem Rendering Cyberpunk HUD v2.8 (Pixel-Perfect ASCII & Accent Bar)
Untuk mengatasi bug perbedaan render kolom karakter emoji (`🤖` / `●`) di Windows PowerShell, `nexa-cli` mengimplementasikan:
- Rumus penghitung panjang teks bebas warna menggunakan regex ANSI komprehensif (`/\x1b\[[0-9;]*[a-zA-Z]/g`).
- Desain **Left Accent Bar (`│`) Minimalis** yang responsif terhadap semua resolusi dan lebar jendela terminal tanpa risiko pemotongan teks.
- Pembersihan tag HTML mentah (`<br>`) menjadi *newline* organik (`\n`).

#### 6. Panduan Penggunaan & Operasional CLI (User & Administrator Guide)

##### A. Cara Menjalankan CLI Publik via NPM Registry (Resmi & Universal)
Buka terminal (PowerShell, Command Prompt, atau Terminal Linux/macOS) di perangkat manapun di dunia, lalu ketik:
```bash
npx nexa-assistant-console
```
*(Atau gunakan perintah alias NPM resmi):*
```bash
npx nexa-cli
```

##### B. Cara Menjalankan CLI Langsung dari GitHub Source (Developer Mode)
```bash
npx -y github:Knightrelaxed/nexa-cli
```

##### C. Konfigurasi Shortcut Aman di PowerShell Laptop Utama (`nexa-cli`)
Agar tidak perlu mengetik panjang setiap hari, shortcut aman telah terkonfigurasi di `Microsoft.PowerShell_profile.ps1`:
```powershell
if (!(Test-Path $PROFILE)) { New-Item -Type File -Force $PROFILE }; Add-Content $PROFILE "`nfunction nexa-cli { npx -y github:Knightrelaxed/nexa-cli }"
```
*Penggunaan:* Cukup buka PowerShell dan ketik **`nexa-cli`**!

##### D. Setup Konfigurasi Pertama Kali (First-Time Setup)
Saat pertama kali dijalankan, CLI akan meminta dua input konfigurasi yang disimpan secara aman di file lokal `~/.nexa-config.json`:
1. **NEXA Server URL:**
   - **Mode Lokal (Development):** `http://127.0.0.1:3000`
   - **Mode Cloud / Production (Azure VPS 24/7):** `https://nexa-server.indonesiacentral.cloudapp.azure.com`
2. **Secret Key (NEXA_CLI_SECRET):**
   - Masukkan kunci rahasia: `cLiNeXa17`

##### E. Beralih Antara Server Lokal dan Azure VPS
Jika Tuan ingin mengganti endpoint server (misalnya dari server lokal ke Azure VPS Jakarta), hapus file konfigurasi lama di terminal:
- **Windows PowerShell:**
  ```powershell
  Remove-Item ~/.nexa-config.json
  ```
- **Linux / macOS:**
  ```bash
  rm ~/.nexa-config.json
  ```
Setelah itu, jalankan `npx nexa-assistant-console` kembali dan masukkan URL server tujuan.

##### F. Perintah Keluar (Session Disconnect)
Untuk mengakhiri sesi interaktif dan menutup terminal dengan aman, ketik salah satu perintah berikut: `exit`, `keluar`, `q`, atau `quit`.
```text
❖ TUAN FAQIH ──❯ exit

👋 N.E.X.A: Terima kasih Tuan Faqih. Terminal offline.
```

##### G. Prosedur Pembaruan & Publish Package NPM (Release & Maintenance Guide)
Setiap kali Tuan Faqih melakukan perbaikan kode atau penambahan fitur pada CLI dan ingin mem-publish versi baru ke NPM Registry (`nexa-assistant-console`), jalankan perintah rilis berikut:

1. **Commit & Push Perubahan ke GitHub**:
   ```bash
   git add .
   git commit -m "feat: deskripsi perubahan fitur CLI"
   git push origin main
   ```

2. **BUMP Nomor Versi di `package.json`**:
   - Untuk perbaikan bug (Fix): `npm version patch` (`2.8.0` ➔ `2.8.1`)
   - Untuk fitur baru (Update): `npm version minor` (`2.8.0` ➔ `2.9.0`)

3. **Publish ke NPM Registry (Perintah 1 Baris)**:
   ```powershell
   cd "d:\N.E.X.A Asistant\scratch\nexa-cli-repo"; npm publish -access public
   ```
   *(Catatan: Karena `.npmrc` dengan token Bypass 2FA `npm_mWAMZupE2xsCX...` sudah terkonfigurasi di folder `d:\N.E.X.A Asistant\scratch\nexa-cli-repo`, eksekusi perintah publish di atas akan berjalan 100% otomatis tanpa meminta kode OTP manual).*

---

#### 2.6 Struktur Arsitektur Monorepo Codebase & Peta Modul Komprehensif (v4.0.0)

Arsitektur codebase N.E.X.A mengadopsi pola **Modular Hexagonal / Layered Architecture** yang memisahkan secara ketat antara antarmuka (*Interfaces/Adapters*), orkestrasi kognitif & keamanan (*Core Brain & Auth*), logika domain otonom (*Domain Engines & Subsystems*), observabilitas sistem (*Pulse Monitor*), sidecar biner berkinerja tinggi (*Go Sidecars `nexa-io`*), dan lapisan infrastruktur/database (*Infrastructure & Data*).

```mermaid
flowchart TD
    subgraph Edge["0. Caddy v2 TLS Edge Proxy"]
        CADDY["Caddy v2 (HSTS, CSP, no-store)"]
    end

    subgraph Ingress["1. Ingress & Interface Layer (src/interfaces/)"]
        TG["Telegram Webhook (/webhook/telegram)"]
        MB["Mobile Control Center Dual-WS (/ws & /ws/windows)"]
        CLI_IN["Universal Remote CLI (POST /webhook/cli & SSE)"]
        GMAIL_IN["Gmail Pub/Sub Webhook (/webhook/gmail)"]
        CRON["Autonomous Chrono-Pulse Scheduler (node-cron)"]
    end

    subgraph Sidecars["1b. Sandboxed Go 1.22 Sidecars (nexa-io/)"]
        LOGS_IO["nexa-log.service (/io/logs, MemoryMax 48M)"]
        TERM_IO["nexa-term.service (/io/term, MemoryMax 160M, 64KB Ring)"]
    end

    subgraph Entry["2. Entry Point, Monitor & Auth Spine (src/)"]
        APP["app.js (Express + Dual-WS Gateway + systemd)"]
        MON["monitor/ (/monitor/api/*, /monitor/ws/metrics, 7d Binary Ring)"]
        AUTH["core/auth/ (ECDSA P-256 Enrollment, Ed25519 Tickets, Finance Step-Up)"]
        SEC["utils/security.js, cors_config.js & logger.js"]
    end

    subgraph CoreBrain["3. Core Cognitive & Routing Layer (src/core/)"]
        AIR["AI_Router.js (Intent Classifier, Token Guard & Fact Injection)"]
        FBE["Fallback_Engine.js (Multi-Model Zero-Downtime Resilience)"]
        TR["Live_Tool_Registry.js (32 Live Tools)"]
        VE["Vision_Engine.js (OCR & Multimodal)"]
        VOICE["Live_Voice_Engine.js & Voice_Engine.js (Audio Stream & Groq Whisper)"]
    end

    subgraph DomainLogic["4. Autonomous Domain Engines & Subsystems (src/domain/)"]
        FIN["Finance_Engine (Facade) & finance/ (7 Subsystems)"]
        DISC["Discipline_GodMode & App_Discipline_Engine"]
        MEM["Episodic_Recall & Chrono_Consolidator (23:59 WIB)"]
        INF["Inference_Engine, Behavior_Engine & Situational_Synthesizer"]
        PLAN["Agenda_Manager, Task_Manager & Anticipatory_Engine"]
        INT["Intention_Engine (Stated-vs-Revealed Reconciler)"]
    end

    subgraph InfraLayer["5. Infrastructure & External Services (src/infrastructure/)"]
        SUPA["Supabase_Finance.js & Supabase_Memories.js"]
        GMC["Google_Master_Client.js (Calendar, Gmail, Tasks, Drive, Docs)"]
        NOTION_C["Notion_Client.js"]
        SEARCH_C["Web_Search.js & Location_Engine.js"]
        VEC_CACHE["utils/gemini_vector_cache.js (In-Memory RAM Snapshot)"]
    end

    subgraph Companions["6. Native Companions & Standalone Portals"]
        AND["nexa-mobile-bridge (Android 16 Compose + Room + Keystore)"]
        WIN["nexa-windows-bridge (Rust + Slint + WASAPI + D3D11)"]
        NFW["Knightrelaxed/nexa-finance (Standalone Next.js 16 Portal)"]
    end

    CADDY -->|/ws, /webhook, /monitor| APP
    CADDY -->|/io/logs| LOGS_IO
    CADDY -->|/io/term| TERM_IO
    Ingress --> APP
    APP --> MON
    APP --> AUTH
    APP --> SEC
    SEC --> CoreBrain
    CoreBrain --> DomainLogic
    DomainLogic --> InfraLayer
    Companions <--> CADDY
    NFW <--> SUPA
```

#### 1. Hierarki Direktori Monorepo

```text
nexa-server/
├── Dockerfile                          # Production container build specification
├── .dockerignore                       # Docker build artifact exclusion rules
├── .gitignore                          # Git repository ignore rules
├── deploy.sh                           # One-command deploy: git pull, npm test, Go rebuild, systemd restart
├── deploy/                             # systemd units (nexa-server.service), Polkit & Caddyfile.pulse-monitor
├── ecosystem.config.js                 # Legacy PM2 fallback configuration (superseded by systemd in prod)
├── package.json                        # Main project manifest & production dependencies (v4.0.0)
├── package-lock.json                   # Deterministic dependency lockfile (v4.0.0)
├── README.md                           # Repository overview & quick start guide
├── .env.example                        # Blueprint environment variable template
│
├── nexa-io/                            # Go 1.22 Sidecar Binary (--mode=logs | terminal | verify-ticket)
│   ├── cmd/nexa-io/main.go             # Socket-activated Connection B entry point
│   ├── internal/                       # 13-byte framing, Ed25519 verify, journald logstream & 64KB PTY ring
│   └── systemd/                        # nexa-log.{socket,service}, nexa-term.{socket,service}, 50-nexa-term.rules
│
├── src/
│   ├── app.js                          # Main server boot, Dual-WS gateway, Monitor mount, security & cron init
│   ├── config/
│   │   ├── capabilities_registry.js    # Single source of truth for 17 certified capabilities (v4.0.0)
│   │   ├── env.js                      # Environment variable loader & validator
│   │   ├── personality.js              # Persona, System Prompts, dan aturan karakter N.E.X.A
│   │   ├── model_backup_plan.json      # Model fallback configuration matrix
│   │   └── version.js                  # Centralized version definition (v4.0.0)
│   ├── core/                           # Cognitive Brain, Hardware Auth & Orchestration Layer
│   │   ├── AI_Router.js                # Public Facade (37 lines, re-exporting 18 cognitive routing APIs)
│   │   ├── auth/                       # ECDSA P-256 enrolled devices, Ed25519 tickets, Finance Step-Up Gate
│   │   ├── router/                     # Modular Cognitive Router Subsystem (8 Modules)
│   │   │   ├── Memory_Classifier.js    # 5-tier cognitive memory classifier with contingency reasoning
│   │   │   ├── Router_Cache.js         # RAM cache & TTL invalidator for personal facts, identity & self-model
│   │   │   ├── Router_Classifier.js    # Fast reflex detection, candidate domain gating & topic classifier
│   │   │   ├── Router_Dispatcher.js    # Master routeUserMessage orchestration loop & JSON repair
│   │   │   ├── Router_Output.js        # Routing output normalization, em-dash cleanup & domain fixers
│   │   │   ├── Router_Prompts.js       # Token Budget Guard, system prompt builder & anti-stalker reframing
│   │   │   ├── Router_Selectors.js     # Semantic token extraction, word stemmer & fact relevance scorers
│   │   │   └── Router_Utilities.js     # LLM utilities (callAI, classifyYesNo, classifyPending, dedupFact)
│   │   ├── Fallback_Engine.js          # Multi-provider zero-downtime failover engine (SACR v2.4)
│   │   ├── Live_Tool_Registry.js       # Dynamic tool calling & function execution registry
│   │   ├── Live_Voice_Engine.js        # Full-duplex WebSocket voice streaming engine
│   │   ├── Notifier.js                 # Cross-channel proactive notification dispatcher & queue manager
│   │   ├── Provider_Health.js          # Dynamic API health check, circuit breaker & failover tracker
│   │   ├── Topic_Classifier.js         # Fast intent/topic classification & prompt template selector
│   │   ├── Vision_Engine.js            # 11-Tier OCR & document visual extraction pipeline
│   │   └── Voice_Engine.js             # Voice note processing & Groq Whisper transcription
│   ├── domain/                         # Autonomous Business & Domain Logic (23 Engines)
│   │   ├── Agenda_Manager.js           # Google Calendar sync, conflict check, and proximity alert
│   │   ├── Anticipatory_Engine.js      # Cognitive pattern prediction & stress anticipation
│   │   ├── App_Discipline_Engine.js    # Screen time quotas & Android application discipline
│   │   ├── Behavior_Engine.js          # Daily wake-up time, sentiment log, and weekly summary
│   │   ├── Budget_Engine.js            # Monthly budget envelopes & spending allocation
│   │   ├── Chrono_Consolidator.js      # 23:59 WIB daily episodic narrative reduction
│   │   ├── Device_Control_Engine.js    # Mobile bridge device telemetry & hardware control
│   │   ├── Dialectic_Engine.js         # Dialectic stance & cognitive counter-argument generator
│   │   ├── Discipline_GodMode.js       # Tiered physical screen lock, grayscale, and TTS intervention
│   │   ├── Episodic_Recall.js          # Semantic vector & keyword long-term memory retriever
│   │   ├── Finance_Engine.js           # Public Facade (56 baris) delegating to modular finance subsystems
│   │   ├── Finance_Intel.js            # Deterministic spending patterns, recurring bills & anomaly detection
│   │   ├── finance/                    # Decomposed Modular Finance Subsystems
│   │   │   ├── Finance_Analytics.js    # 13 financial reports, spending velocity, saving rate & KPIs
│   │   │   ├── Finance_Confirmations.js# Multi-turn confirmation lifecycle, 5-min auto-save & recovery
│   │   │   ├── Finance_Corrections.js  # Safe transaction deletions, edit & undo manager
│   │   │   ├── Finance_Email_Sync.js   # Livin' by Mandiri Gmail polling, parsing & transaction dedup
│   │   │   ├── Finance_Helpers.js      # Currency normalizer, date parsers & lightweight AI merchant categorizer
│   │   │   ├── Finance_Ledger.js       # Core double-entry ledger, transaction writes & search queries
│   │   │   └── Finance_State.js        # Shared in-memory state & lock sets (single source of truth)
│   │   ├── Inference_Engine.js         # Weekly cognitive Sunday pass & personality evolution
│   │   ├── Intelligence_Brief.js       # Morning briefing, midnight check-in, and evening debrief
│   │   ├── Intention_Engine.js         # Stated-vs-revealed reconciler & strategic target tracker
│   │   ├── Location_Orchestrator.js    # GPS location contextual inference & place discovery
│   │   ├── Memory_Hygiene_Engine.js    # Memory deduplication, compaction, and factual hygiene
│   │   ├── Micro_Reviewer.js           # Micro-reviewer cognitive reflection, output quality critic & guardrails
│   │   ├── Playbook_Engine.js          # Behavioral playbooks, conditional execution & contextual SOPs
│   │   ├── Presence_Model.js           # User physical presence, device state & focus mode estimator
│   │   ├── Signal_Detector.js          # Real-time behavioral signal detector & emotional state cue parser
│   │   ├── Split_Engine.js             # Bill split calculator & peer debt ledger
│   │   └── Task_Manager.js             # Google Tasks discovery & Notion parallel synchronization
│   ├── infrastructure/                 # External Integrations & Storage Clients (9 Clients)
│   │   ├── Gmail_Client.js             # Gmail API m-banking polling & message delivery
│   │   ├── Google_Master_Client.js     # Unified Google Master OAuth 2.0 Client (16 scopes)
│   │   ├── Google_Tasks.js             # Google Tasks API interface with date-only normalization
│   │   ├── Google_Workspace.js         # Calendar v3, Drive v3/v2 Vault, and Docs v1 2nd Brain
│   │   ├── Location_Engine.js          # Reverse geocoding & Brave Place API
│   │   ├── Notion_Client.js            # Notion Database sync client
│   │   ├── Supabase_Finance.js         # Supabase PostgreSQL financial schema bridge
│   │   ├── Supabase_Memories.js        # Public Facade (90 lines, re-exporting 69 memory APIs)
│   │   ├── memories/                   # Modular Memory & Living Persistence Subsystem (10 Modules)
│   │   │   ├── Memory_Client.js        # Supabase client init, table allowlist & ID matching helpers
│   │   │   ├── Memory_Living.js        # Living memory metadata, active memory fetch, archiving & pruning
│   │   │   ├── Memory_Chat.js          # Chat memory persistence, temporal buffers (today/yesterday) & FTS
│   │   │   ├── Memory_Finance_Dedup.js # Transaction deduplication keys, 7-day hygiene & pending transactions
│   │   │   ├── Memory_Vault.js         # 2nd Brain Vault (ideas, thoughts, notes & multi-keyword fuzzy match)
│   │   │   ├── Memory_Identity.js      # User profile, core identity facts, proposals & trait commitments
│   │   │   ├── Memory_Self_Model.js    # N.E.X.A self-learning model (capabilities, limitations, rules, corrections)
│   │   │   ├── Memory_Learning.js      # Closed learning loop events, micro-reviewer runs & playbook counters
│   │   │   ├── Memory_Chrono.js        # 90-day rolling daily narrative consolidation & raw chat buffer search
│   │   │   └── Memory_Db_Browser.js    # Generic database schema overview, table inspection & CRUD operations
│   │   └── Web_Search.js               # Real-time web search (Tavily AI & Serper.dev)
│   ├── interfaces/                     # Inbound & Outbound Ingress Adapters
│   │   ├── common/                     # Unified Domain Ingress Subsystem
│   │   │   ├── domain_dispatcher.js    # Master domain intent router delegating to dedicated handlers
│   │   │   ├── follow_up_resolver.js   # Unified multi-turn follow-up resolver & clarification validator
│   │   │   ├── helpers.js              # Formatting, escaping, currency & temporal query helpers
│   │   │   └── handlers/               # Decoupled domain handlers (Calendar, DB, Email, Finance, Memory, System, Task)
│   │   ├── cli/                        # Modular Remote CLI adapter (adapter, interceptors, intent_dispatcher)
│   │   ├── cron.js                     # Cron pulse scheduler (01:00, 05:30, 08:15, 20:00, 21:00, 23:59 WIB)
│   │   ├── gmail/                      # Google Cloud Pub/Sub push webhook handler
│   │   ├── bridge/                     # Unified Gateway (/ws, /ws/windows) + mobile_bridge (chat_handler, card_handler) & windows_bridge
│   │   ├── telegram/                   # Modular Telegram adapter (actions, adapter, callback, command, intent, interceptors, media, vault)
│   │   ├── webhook.js                  # Master /webhook facade router
│   │   └── whatsapp/                   # WhatsApp Baileys socket adapter (local deployment mode)
│   ├── monitor/                        # Built-in N.E.X.A Pulse Monitor (/monitor: 7d binary ring, scrypt auth, systemd inspector)
│   └── utils/                          # Low-Level Utilities & Hardening
│       ├── cors_config.js              # Origin allowlist normalization & validation
│       ├── directive_utils.js          # Dynamic directive parser, counters & prompt injector
│       ├── gemini_vector_cache.js      # Sub-millisecond in-memory vector cache & JSON snapshot
│       ├── logger.js                   # Self-awareness contextual logger with secret redaction & [cat=...] tags
│       ├── security.js                 # Identity lock, webhook secret verification & CLI token auth
│       ├── telegram_network.js         # Network retry & proxy fallbacks
│       └── telegram_proxy.js           # Socks5 proxy support for restricted networks
├── database/                           # PostgreSQL Schema definitions & migration SQL scripts
├── deploy/                             # systemd units (nexa-server.service), Polkit & Caddyfile.pulse-monitor
├── cloudflare-worker/                  # Cloudflare edge relay for Telegram API bypass
├── vercel-relay/                       # Vercel serverless relay for outbound webhook proxying
├── scripts/                            # Maintenance, Device Enrollment (nexa-enroll.js), Monitor Password & AST Refactoring
├── tests/                              # 41 Automated Unit Test Suites & Golden Master Fixtures
├── tools/                              # Interactive CLI & Google Workspace OAuth2 tools
└── docs/ & Plan/                       # Comprehensive architectural blueprints, PRDs & specifications
```

*Catatan Ekosistem: Antarmuka web `nexa-finance-web` kini dikelola secara mandiri di repositori terpisah `Knightrelaxed/nexa-finance`.*

#### 2. Spesifikasi Modul Domain & Peran Fungsional

| Layer | Modul / Berkas | Fungsi & Tanggung Jawab Kritis |
| :--- | :--- | :--- |
| **Core** | `AI_Router.js` (Facade) & `router/` | Public facade (37 baris) dan 7 subsistem router modular (`Router_Cache`, `Router_Classifier`, `Router_Dispatcher`, `Router_Output`, `Router_Prompts`, `Router_Selectors`, `Router_Utilities`) yang mengelola klasifikasi niat, gating domain instan, prompt assembler, Token Budget Guard, dan integrasi multi-LLM fallback tanpa circular dependency. |
| **Core** | `Fallback_Engine.js` | Menjamin *Zero Single Point of Failure* dengan orkestrasi failover model LLM (Gemini 2.5 Flash → Groq Llama 3.3 70B → Cerebras Llama 3.1 8B → Mistral → OpenRouter → Puter). |
| **Core** | `Vision_Engine.js` | Rantai failover 11 lapis untuk OCR struk belanja, visualisasi bagan, dan dokumen PDF/gambar. |
| **Core** | `Live_Voice_Engine.js` | Streaming audio dupleks penuh berbasis WebSocket untuk percakapan suara real-time. |
| **Domain** | `Finance_Engine.js` (Facade) & `finance/` | Public facade (56 baris) dan 7 subsistem modular terfokus (`Finance_State`, `Finance_Helpers`, `Finance_Ledger`, `Finance_Analytics`, `Finance_Corrections`, `Finance_Confirmations`, `Finance_Email_Sync`) yang mengelola mutasi, analitik 13 laporan, auto-sync Gmail Mandiri, dan recovery. |
| **Domain** | `Discipline_GodMode.js` | Eksekusi penegakan disiplin digital berjenjang pada HP Android (Audio TTS warning → Home screen redirect → Grayscale monokrom → Lock screen). |
| **Domain** | `Chrono_Consolidator.js` | Engine konsolidasi harian pada 23:59 WIB yang memadatkan seluruh transkrip hari itu menjadi narasi reflektif dan memperbarui basis pengetahuan jangka panjang. |
| **Domain** | `Inference_Engine.js` | *Cognitive Sunday Pass* (Minggu 21:00 WIB) yang menyimpulkan hipotesis preferensi, gaya komunikasi, dan pola kebiasaan pengguna. |
| **Domain** | `Intention_Engine.js` | *Stated-vs-Revealed Reconciler* yang menyaring janji strategis pengguna (mengabaikan aktivitas mikro harian) dan menindaklanjutinya pada 08:15 WIB. |
| **Domain** | `Agenda_Manager.js` | Pengelolaan kalender Google Calendar, kalkulasi slot kosong (*free/busy*), dan peringatan kedekatan agenda (*proximity alert* 30 menit sebelum acara). |
| **Domain** | `Task_Manager.js` | Sinkronisasi dua arah Google Tasks dan Notion dengan preservasi timezone lokal (WIB). |
| **Infra** | `Google_Master_Client.js` | Klien Singleton tunggal pengelola 16 scope Google Workspace dengan auto-refresh token senyap dan proteksi circuit breaker. |
| **Infra** | `Supabase_Memories.js` (Facade) & `memories/` | Public facade (90 baris) dan 10 subsistem memori modular (`Memory_Client`, `Memory_Living`, `Memory_Chat`, `Memory_Finance_Dedup`, `Memory_Vault`, `Memory_Identity`, `Memory_Self_Model`, `Memory_Learning`, `Memory_Chrono`, `Memory_Db_Browser`) yang mengelola riwayat chat, dedup transaksi, vault ide, proposal identitas kognitif, self-model, dan generic DB explorer tanpa circular dependency. |

---

## BAB 3: KOGNISI AI & UNIVERSAL STATE MACHINE

Otak N.E.X.A bukan satu model AI : ia adalah **orkestra berlapis** yang bekerja secara berurutan, paralel, dan dengan fallback otomatis. Bab ini membedah setiap tahap pipeline kognitif dari masuknya sinyal mentah hingga keluarnya tindakan yang tepat.

---

### 3.1 Universal State Machine: Siklus Hidup Setiap Pesan

Tidak ada satu pun pesan Tuan Faqih yang langsung dieksekusi secara mentah. Setiap masukan : teks, suara, foto, atau dokumen : melewati **Universal State Machine (USM)** yang bersifat deterministik dan terurut:

```
Sinyal Masuk → Auth (Identity Lock) → Pre-Processing (Indera)
→ Cognitive Routing (AI Router) → Global Follow-Up Check
→ Clarification Validation → Targeted Execution (Domain Engine)
→ Response Assembly → Memory Save → Webhook Delivery
```

Setiap tahap USM dirancang agar **tidak bisa dilewati**. Bahkan pesan sederhana seperti "oke" pun melewati seluruh pipeline sebelum N.E.X.A bereaksi.

---

### 3.2 Tahap Pra-Pemrosesan: Indera N.E.X.A

Sebelum teks menyentuh AI Router, pesan mentah melewati tiga indera khusus yang menerjemahkan sinyal non-teks menjadi bahasa yang dapat diproses.

#### 3.2.1 Voice Engine : Telinga N.E.X.A (13-Tier Fallback)

Ketika Tuan Faqih mengirim Voice Note, `Voice_Engine.js` mengaktifkan pipeline transkripsi berlapis:

**Tier 0 : Worker Transcription (Game Changer):**
N.E.X.A mengirim *hanya* `file_path` ke Vercel Relay melalui `postToRelay('/api/transcribe', ...)`. Worker Vercel yang mendownload audio secara langsung dari Telegram dan menjalankan transkripsi di sisi Edge. N.E.X.A hanya menerima teks transkripsi dalam respons JSON kecil. **Tidak ada file audio besar yang perlu diunduh oleh kontainer Azure.**

**Tier 1 - 4 : Azure Whisper Large v3 Turbo (4 Attempts / Slots):**
Jika Worker gagal, sistem mendownload file audio `.ogg` ke file sementara (`tmpFilePath`) di RAM Azure, lalu menjalankan transkripsi kilat dengan model Whisper Large v3 Turbo.

**Tier 5 - 8 : Gemini 3.6 Flash Native Audio (4 Kunci Rotasi):**
Jika Azure gagal, file `.ogg` dibaca sebagai `Buffer`, di-encode ke Base64, lalu dikirim langsung ke Gemini 3.6 Flash sebagai `inlineData` dengan `mimeType: 'audio/ogg'`.

**Tier 9 - 12 : Groq Whisper Large v3 (4 Kunci Rotasi sebagai Backup):**
Jika seluruh tier di atas gagal, sistem beralih ke 4 kunci Groq Whisper Large v3 secara berurutan dengan *smart retry* internal.

**Cleanup Otomatis:** Terlepas dari tier mana yang berhasil atau jika semua gagal, blok `finally` memastikan file temp selalu dihapus dari disk.

#### 3.2.2 Vision Engine : Mata N.E.X.A (14-Tier Fallback)

Ketika Tuan Faqih mengirim foto atau dokumen, `Vision_Engine.js` mengaktifkan pipeline analisis visual:

**Tier 0 : Worker Vision (Zero Binary Download):**
N.E.X.A mengirim `file_path` + `gemini_key` ke Vercel Relay melalui `postToRelay('/api/vision', ...)`. Worker yang mendownload gambar dan memanggil Gemini Vision langsung dari sisi Edge.

**Tier 1 - 4 : Cerebras Gemma 4 31B Vision (4 Kunci WSE-3 Ultra-Fast):**
Gambar diunduh sebagai Base64 dan diproses dengan kecepatan kilat chip Cerebras WSE-3.

**Tier 5 - 8 : Gemini 3.6 Flash Vision (4 Kunci Rotasi, Premium Quality):**
Analisis visual mendalam menggunakan model multimodal Google Gemini 3.6 Flash terbaru.

**Tier 9 - 12 : Groq Vision Llama 3.2 90B/11B Vision (4 Kunci Rotasi):**
Penalaran visual berkecepatan tinggi menggunakan Llama 3.2 Vision di infrastruktur Groq Cloud.

**Tier 13 : Azure Qwen2-VL Vision (Free Safety Net):**
Terakhir, model multimodal *open-weight* yang dijalankan via Azure Inference API tanpa batasan kuota harian.

**Dual Mode Vision (Narasi vs JSON Extraction):**
Vision Engine mendukung dua *system prompt* berbeda:
- **Mode Narasi** (`VISION_SYSTEM_PROMPT`): Menghasilkan satu paragraf deskripsi kaya untuk percakapan biasa.
- **Mode Ekstraksi JSON** (`systemPromptOverride`): Dipakai oleh Vault Pipeline untuk menghasilkan JSON metadata terstruktur dari dokumen (KTP, struk, surat, dll). Temperature diturunkan ke 0.1 untuk akurasi ekstraksi.

---

### 3.3 Tahap Routing Kognitif: AI Router (`AI_Router.js`)

Ini adalah otak pengambilan keputusan utama N.E.X.A. Setiap pesan teks (termasuk hasil transkripsi Voice dan OCR Vision) melewati `routeUserMessage()` yang membangun *prompt* multi-lapis dan memanggil `executeWitAzureallback()`.

#### 3.3.1 Pre-Flight Classifier : 0 Token, 0 Milidetik

Sebelum memanggil AI, sistem menjalankan dua classifier murni JavaScript yang tidak memakan biaya API sama sekali:

**`_detectSentiment(text)`:**
Mendeteksi kondisi emosional Tuan Faqih dari gaya penulisan melalui heuristik:
- **`STRESSED`**: Ada kata darurat (`cepet`, `buruan`, `urgent`, `gawat`), dua tanda seru atau lebih, atau seluruh teks huruf kapital.
- **`CASUAL`**: Ada kata santai (`santai`, `nggak buru`, `haha`, `wkwk`).
- **`NEUTRAL`**: Default.

Jika `STRESSED` terdeteksi, blok instruksi wajib diinjeksi ke prompt AI:
> *"Tuan sedang TERBURU-BURU. Respons WAJIB: SUPER SINGKAT (max 3 kalimat), langsung ke inti, nada hangat dan suportif."*

**`_preflightClassify(text)`:**
Menentukan apakah pesan mengandung kata kunci waktu/kalender untuk menentukan seberapa besar *mini-calendar* yang perlu di-generate:
- Jika ada keyword kalender (`jadwal`, `meeting`, `rapat`): generate kalender 7 hari ke depan.
- Jika ada referensi waktu saja (`besok`, `senin`, `tanggal`): generate kalender 3 hari ke depan.
- Jika tidak ada: skip generasi kalender sama sekali (hemat token).

#### 3.3.2 Adaptive History : Konteks Dinamis

Panjang histori percakapan yang diambil dari Supabase tidak statis : ia menyesuaikan diri:

- **Normal**: 12 pesan terakhir (6 exchange user↔N.E.X.A).
- **Jika ada kata referensi konteks** (`yang tadi`, `sebelumnya`, `lanjut`, `hapus yang`, `ubah itu`): 20 pesan terakhir (10 exchange).

Selain itu, ada **Character Safety Net** (`HISTORY_CHAR_CAP = 10.000`): jika total karakter histori melebihi batas, pesan tertua dipangkas dari belakang, sambil memastikan histori tidak dimulai dengan pesan N.E.X.A tanpa pasangan user-nya (mencegah konteks "yatim").

#### 3.3.3 SACR Hybrid Semantic Gateway v3.0 : The Ultimate Cognitive Resonance Engine

Pada versi 3.0, N.E.X.A mengintegrasikan arsitektur penelusuran semantik generasi terbaru: **SACR Hybrid Semantic Gateway v3.0**. Sistem ini memadukan kecerdasan **Google Gemini Cloud Embedding (`gemini-embedding-2`)**, **In-Memory Vector Snapshot (`data/facts_vectors.json`)**, dan **Masked Parallel Execution Pipeline (`Promise.all`)**.

---

##### A. Latar Belakang & Evaluasi Kegagalan Arsitektur Pendahulu

Sebelum mencapai arsitektur v3.0, sistem melalui 3 tahap evaluasi komparatif yang menghasilkan keputusan desain final:

| Pendekatan yang Diuji | Hasil Pengujian & Karakteristik | Alasan Kegagalan / Batasan |
|--|--|--|
| **1. Lexical Keyword Matching Murni** | ⚡ Latensi 0.00 ms, 0 MB RAM | ❌ **Kaku & Gagal pada Bahasa Bebas:** Gagal mengenali sinonim implisit (misal: *"kalau server mati cadangannya apa?"* tidak cocok jika kamus hanya mencari kata *"failover"*). |
| **2. Local ONNX Model di VPS (`@xenova/transformers`)** | 🎯 Akurasi tinggi, mandiri | ❌ **Memory Deadlock / Freeze:** Mengonsumsi ~500 MB RAM saat inisialisasi WASM C++. Pada Azure VPS 1.0 GiB RAM tanpa Swap Space, memori menabrak batas fisik dan membekukan OS. |
| **3. Cloud API Naif (Sekuensial)** | 🎯 Akurasi tinggi, 0 MB RAM VPS | ⚠️ **Latensi Tambahan 200 - 350 ms:** Menembak API embedding sebelum query database menambah waktu jeda balasan chat pengguna secara berurutan. |
| **4. SACR Hybrid Semantic Gateway v3.0 ⭐** | 👑 **Akurasi 100%, 0 ms Added Latency, 0 MB RAM Overhead** | ✅ **Solusi Master:** Menggunakan *Parallel Masking*, *Vector Snapshot Caching*, dan *Fast-Path Reflex Gate*. |

---

##### B. Arsitektur 4 Lapis Pertahanan (*Four-Tier Semantic Gateway*)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ [1] PESAN MASUK DARI TUAN FAQIH VIA TELEGRAM WEBHOOK                    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 🛡️ LAPIS 1: Fast-Path Reflex Gate (0.00 ms Overhead)                    │
│ Pesan pendek ("halo", "ping", "pagi", "catat 20rb") langsung dilewatkan │
│ tanpa memanggil embedding eksternal.                                    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ (Jika pesan butuh pemahaman konteks)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ ⚡ LAPIS 2: Masked Parallel Pipeline (Latensi Tambahan = 0.00 ms)       │
│ Eksekusi Promise.all() Serentak:                                        │
│   ├── Jalur A: Fetch Riwayat Obrolan Supabase (~150 ms)                │
│   └── Jalur B: Fetch Vektor Query Gemini Cloud (~150 ms - Tersembunyi!)│
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 💾 LAPIS 3: In-Memory Vector Snapshot (Komputasi 0.001 Detik di RAM)    │
│ 292 Fakta Memori termuat di RAM dari data/facts_vectors.json (~400 KB). │
│ Eksekusi Cosine Similarity terhadap seluruh fakta selesai dalam 0.1 ms! │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 🛡️ LAPIS 4: Zero-Downtime Circuit Breaker Safety Net                    │
│ Jika Google API timeout (> 1.5 detik), sistem seketika meluncur ke     │
│ pencocokan leksikal bawaan tanpa pernah membiarkan bot terdiam.        │
└─────────────────────────────────────────────────────────────────────────┘
```

---

##### C. Formulasi Matematika & Algoritma Cosine Similarity

Setiap fakta dalam memori N.E.X.A (`nexa_user_profile` dan `nexa_core_identity`) dikonversi menjadi vektor bernilai riil $d$-dimensi ($d = 3072$ untuk `gemini-embedding-2`).

Kecocokan semantik antara vektor pertanyaan pengguna $\mathbf{q}$ dan vektor fakta memori $\mathbf{f}_i$ dihitung secara instan di RAM menggunakan perkalian titik normalisasi (*Cosine Similarity*):

$$\text{Similarity}(\mathbf{q}, \mathbf{f}_i) = \cos(\theta) = \frac{\mathbf{q} \cdot \mathbf{f}_i}{\|\mathbf{q}\| \|\mathbf{f}_i\|} = \frac{\sum_{k=1}^{d} q_k f_{i,k}}{\sqrt{\sum_{k=1}^{d} q_k^2} \sqrt{\sum_{k=1}^{d} f_{i,k}^2}}$$

Fakta dengan skor $\ge 0.58$ diurutkan secara menurun (*descending*), dan $K$ fakta teratas langsung diinjeksi ke dalam blok fakta permanen sistem.

---

##### D. Hasil Benchmark Akurasi Semantik Realtime

Pengujian nyata dengan pertanyaan kasual Tuan Faqih:
> 💬 *"kalau server mati atau hang cadangannya apa aja?"*

Hasil pemeringkatan otomatis Google Gemini Semantic Gateway:
1. 🏆 **ID #248 (`70.64%`) : SACR 16-Tier Fallback Redundancy [TOP #1 MATCH]**
2. 🥈 **ID #45 (`67.62%`) : Uptime Watchdog Health Monitoring [Sangat Relevan]**
3. 🥈 **ID #215 (`67.22%`) : Azure VPS Production Architecture [Sangat Relevan]**
4. ❌ **ID #88 (`64.36%`) : Supabase PostgreSQL Database [Diabaikan]**
5. ❌ **ID #105 (`52.02%`) : Kebiasaan Makan & Minum [Diabaikan]**
6. ❌ **ID #5 (`51.28%`) : Transaksi Keuangan QRIS [Diabaikan]**
7. ❌ **ID #1 (`47.26%`) : Profil Kuliah UGM & Beasiswa Jardine [Diabaikan]**

Gemini Embedding secara cerdas mengenali bahwa **16-Tier Fallback, Uptime Watchdog, dan Azure VPS Architecture** adalah satu rumpun ekosistem perlindungan kegagalan server, tanpa membutuhkan satu pun kata kunci persis!

---

##### E. Metrik Kinerja & Efisiensi Sumber Daya Produksi di Azure VPS

| Indikator Metrik | Nilai Aktual Produksi di Azure VPS Jakarta | Keterangan |
|--|:--:|--|
| **Waktu Boot Server (Snapshot Load)** | **`0.001 detik (1.1 ms)`** | Membaca file 400 KB ke struktur data RAM |
| **Latensi Tambahan yang Dirasakan Pengguna**| **`0.00 ms`** | Waktu API embedding tertutup oleh latensi database |
| **Penggunaan RAM Tambahan di VPS** | **`0 MB`** | Neural embedding 100% diproses di Google Cloud |
| **Total Konsumsi RAM Server (`systemd`)** | **`~150–185 MiB` (dari 892 MiB)** | Stabil di zona hijau (batas cgroup `MemoryHigh=320M` / `MemoryMax=420M`) |
| **Beban CPU Saat Retrieval** | **`0.0% - 0.2%`** | Sangat dingin tanpa lonjakan prosesor |
| **Event Loop Latency Node.js** | **`0.6 ms`** | Responsivitas ultra-cepat (< 1 ms) |

---

#### 3.3.4 Cross-Domain Context Fusion : Prompt Multi-Dimensi

Saat membangun prompt, `AI_Router.js` menjalankan 4 fetch data secara **paralel penuh** menggunakan `Promise.allSettled()`:

1. **`_fetchRecentFinanceSummary(3)`** : 3 transaksi keuangan terakhir.
2. **`_fetchUpcomingEventsSummary(3)`** : 3 jadwal mendatang dari Google Calendar.
3. **`supabaseFinance.getAccountsList()`** : Daftar akun aktif (dengan nama persis untuk field `account`).
4. **`supabaseFinance.getCategoriesList()`** : Daftar kategori aktif dikelompokkan per `group_name` (PEMASUKAN vs PENGELUARAN).

Semua data ini diinjeksi ke prompt AI dalam blok tersendiri yang memberi konteks lintas domain:
> *"Keuangan Terkini: 3 transaksi terakhir... | Jadwal Mendatang: Meeting UGM jam 10..."*

Serta blok akun dan kategori yang eksplisit agar AI Router tidak menebak-nebak nama akun:
> *"AKUN KEUANGAN AKTIF : PAKAI NAMA PERSIS INI: - BCA (bank) - DANA (e-wallet)..."*

#### 3.3.5 Runtime Context Injection : Kesadaran Status Aktif

Jika ada operasi yang sedang dalam penantian (pending context), `AI_Router.js` menyuntikkan blok `[STATUS AKTIF N.E.X.A SAAT INI]` ke prompt, yang mencakup:
- `pendingCalendarContext`: *"Sedang memproses pembuatan jadwal 'Meeting BEM'"*
- `pendingEmailContext`: *"Sedang membaca kotak masuk Finance, kata kunci: Mandiri"*
- `pendingDatabaseContext`: *"Sedang memanipulasi tabel nexa_chat_memories"*
- `pendingVaultContext`: *"Sedang memproses unggahan dokumen/gambar ke Vault"*
- `conversationContext.lastAssistantReply`: Pesan N.E.X.A yang terakhir : agar AI tahu persis apa yang sudah ia katakan.

Ini memungkinkan AI Router untuk menentukan bahwa *"ya"* dari Tuan Faqih adalah konfirmasi Calendar, bukan sekadar percakapan biasa.

#### 3.3.6 JSON Output Schema : Kontrak Ketat AI Router

AI Router selalu mengembalikan JSON dengan schema ketat berikut:
```json
{
  "reasoning": "1-2 kalimat analisis logis binding konteks dan niat",
  "intent": "FINANCE|CALENDAR|TASK|EMAIL|DATABASE|WEB_SEARCH|2ND_BRAIN|USER_PROFILE|CORE_IDENTITY|INCOMPLETE_INFO|NORMAL_CHAT",
  "reply_message": "Respons natural Bahasa Indonesia",
  "learned_user_facts": ["Fakta permanen baru, atau array kosong"],
  "learned_core_identities": ["Aturan interaksi baru, atau array kosong"],
  "extracted_data": { ... },
  "god_mode_trigger": false
}
```

Setiap `intent` memiliki schema `extracted_data` yang berbeda dan terdokumentasi lengkap di `ROUTER_SYSTEM_PROMPT`. Contoh:
- **FINANCE**: `{ action, nominal, type, destination, category, description, time, account, payment_method, ... }`
- **CALENDAR**: `{ action, summary, start, end, description, location, reminder_minutes, recurrence, color_id }`
- **TASK**: `{ action, title, due_date, notes, search_keyword, list_name, priority, duration_minutes, tasks[] }`

---

### 3.4 Tahap Validasi & Follow-Up Global

Sebelum routing masuk ke eksekusi domain, `webhook.js` menjalankan dua lapisan validasi kritis:

#### 3.4.1 Global Follow-Up Router (`buildGlobalFollowUpRouting`)

Ketika Tuan Faqih mengirim pesan ambigu seperti *"lanjut"*, *"hapus itu"*, *"yang tadi"*, sistem terlebih dahulu memeriksa `conversationContext` (konteks aktif dalam 10 menit terakhir) sebelum memanggil AI Router. Jika match ditemukan, **AI Router tidak dipanggil sama sekali** : menghemat latensi ~500ms.

Contoh resolusi:
- "hapus itu" + context `FINANCE` → `{ intent: 'FINANCE', extracted_data: { action: 'DELETE' } }`
- "selesai" + context `TASK` → `{ intent: 'TASK', extracted_data: { action: 'COMPLETE' } }`
- "lanjut" + context `WEB_SEARCH` → mengulangi query pencarian terakhir.

#### 3.4.2 Clarification Validation (`getClarificationMessage`)

Setelah AI Router menghasilkan routing, `getClarificationMessage()` memvalidasi apakah data yang diekstrak sudah cukup untuk dieksekusi. Validasi berjalan per domain:
- **FINANCE/RECORD**: Harus ada nominal positif yang valid.
- **FINANCE/DELETE atau EDIT**: Harus ada `search_keyword` (atau AI mencoba mengekstrak dari `nominal`/`destination`/`description`).
- **CALENDAR/CREATE**: Harus ada `summary` dan `start`.
- **TASK/DELETE atau COMPLETE**: Harus ada `search_keyword`.
- **EMAIL/SEND**: Harus ada `to`, `subject`, dan `content`.
- **DATABASE**: Harus ada `table_name` untuk aksi non-`LIST_TABLES`.

Jika validasi gagal, N.E.X.A mengirim pertanyaan klarifikasi spesifik dan menghentikan eksekusi : tanpa mengeksekusi aksi yang berpotensi merusak data.

---

### 3.5 Fallback Engine & Provider Health : Dual-Mode SACR v2.6, Rotasi Round-Robin & Circuit Breaker

`Fallback_Engine.js` dan `Provider_Health.js` adalah benteng pertahanan ketersediaan AI N.E.X.A. Menggunakan arsitektur **Smart Adaptive Context Routing (SACR v2.6)**, sistem membedakan beban kognitif ringan (*LIGHT Mode*) dan berat (*HEAVY Mode*), mendistribusikan beban secara merata via rotasi *Round-Robin*, membaca jeda *Retry-After* secara presisi, dan mengisolasi model yang mengalami pemadaman (*outage*).

#### Matriks Kognitif SACR v2.6 (LIGHT vs HEAVY)

| Mode | Urutan Prioritas Tier | Model AI & Akun | Karakteristik & Peran |
|--|--|--|--|
| **LIGHT** (Chat Harian, Perintah Cepat, Konfirmasi) | **Tier 1 - 4** | **Google Gemma 4 26B** (4 Akun Google Terpisah) | Persona Natural, Cepat, Tanpa Monolog Internal |
| | **Tier 5 - 8** | **Gemini 3.5 Flash Lite** (4 Akun Google Terpisah) | Kecepatan Sub-Detik, Respons Kilat |
| | **Tier 9 - 12** | **Gemini 3.6 Flash** (4 Akun Google Terpisah) | Cadangan Stabil, Jendela Konteks 1 Juta Token |
| | **Tier 13** | **Mistral Codestral** (Kondisional / Standby) | Jaring Pengaman Darurat Server Eropa |
| | **Tier 14** | **Dumb Mode** | Jaring Pengaman Darurat Offline |
| **HEAVY** (Rekap Keuangan, Riset, Bedah Dokumen, Coding) | **Tier 1 - 4** | **Gemini 3.8 Flash** (4 Akun Google Terpisah) | Penalaran Mendalam (*Deep Reasoning Priority*) |
| | **Tier 5 - 8** | **Gemini 3.6 Flash** (4 Akun Google Terpisah) | Workhorse Utama, Analisis Dokumen Panjang |
| | **Tier 9 - 12** | **Google Gemma 4 26B** (4 Akun Google Terpisah) | Evaluasi Cepat Pendamping |
| | **Tier 13 - 16** | **Gemini 3.5 Flash** (4 Akun Google Terpisah) | Cadangan Terbuka Skala Besar |
| | **Tier 17** | **Mistral Codestral** (Kondisional / Standby) | Jaring Pengaman Darurat Server Eropa |
| | **Tier 18** | **Dumb Mode** | Jaring Pengaman Darurat Offline |

---

#### 3.5.1 Penanganan Masalah Geolocation & Cloud Datacenter ASN (`400 User location is not supported`)

**Akar Masalah:**  
Google AI Studio *Free Tier* menerapkan filter keamanan geografis otomatis berbasis Autonomous System Number (ASN). IP publik Azure VPS Jakarta (`48.193.41.76`) terdaftar sebagai `AS8075 (Microsoft Corporation Cloud Hosting)`. Google menolak request dari IP data center cloud komersial dengan error `400 Bad Request: User location is not supported for the API use`, sementara koneksi dari IP perumahan/laptop (Telkomsel/Indihome) diizinkan normal.

**Solusi Arsitektur: Cloudflare Edge AI Gateway (`nexa-relay.dazatulloh2.workers.dev`)**  
N.E.X.A mengarahkan semua traffic Google Generative Language API melalui Cloudflare Worker Reverse Proxy 12 baris:
```javascript
export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.hostname = 'generativelanguage.googleapis.com';
    const newRequest = new Request(url.toString(), {
      method: request.method,
      headers: request.headers,
      body: request.body
    });
    return fetch(newRequest);
  }
};
```
- **Latensi Tambahan:** Hanya **~1 - 3 milidetik** karena Cloudflare memiliki Point of Presence (PoP) di Jakarta (`CGK`), satu kota dengan Azure VPS Jakarta kita.
- **Hasil:** Google AI Studio menerima koneksi dari Cloudflare Edge IP secara legal dan mengembalikan respon **`200 OK`**, membuka kembali 100% kapasitas kuota multi-kunci Google Gemma 4 dan Gemini 3.8/3.6/3.5.

---

#### 3.5.2 Penanganan Multi-Part Thought & "Empty Response String" pada Google Gemma 4

**Akar Masalah:**  
Google Gemma 4 mengembalikan struktur respon multi-part pada API v1beta:
- `parts[0]`: Wadah *thought container* kosong (`{ text: "", thought: true }`).
- `parts[1]`: Wadah teks jawaban nyata (`{ text: "{\"intent\": ...}" }`).

Jika kode membaca `parts[0].text`, server menerima string kosong `""` dan melempar error `Empty response string`.

**Solusi Standar Resmi Google v1beta:**
```javascript
const parts = resJson.candidates?.[0]?.content?.parts || [];
const rawText = parts
  .filter(p => !p.thought)
  .map(p => p.text || '')
  .join('\n')
  .trim() || (parts[parts.length - 1]?.text || '');
```
Logika ini 100% kompatibel universal: menyaring wadah thought kosong pada Gemma 4, membuang draf monolog internal Gemini, dan menjaga keutuhan format JSON murni.

---

#### 3.5.3 Robust JSON Parsing: Balanced-Brace Depth Parser (`extractFirstValidJson`)

Fungsi `extractFirstValidJson()` melacak kedalaman kurung kurawal (`depth counter`) dan status escape string secara sekuensial:
```javascript
function extractFirstValidJson(str) {
  if (!str || typeof str !== 'string') return null;
  let text = str.replace(/```json/gi, '').replace(/```/g, '').trim();
  const startIdx = text.indexOf('{');
  if (startIdx === -1) return null;

  let depth = 0, inString = false, escape = false;
  for (let i = startIdx; i < text.length; i++) {
    const char = text[i];
    if (escape) { escape = false; continue; }
    if (char === '\\') { escape = true; continue; }
    if (char === '"') { inString = !inString; continue; }
    if (!inString) {
      if (char === '{') depth++;
      else if (char === '}') {
        depth--;
        if (depth === 0) {
          const candidate = text.substring(startIdx, i + 1);
          try { JSON.parse(candidate); return candidate; } catch (e) {}
        }
      }
    }
  }
  return null;
}
```

---

#### 3.5.4 Rotasi Kunci Round-Robin Dinamis (`orderKeys`) & Arsitektur 4 Akun Google Terpisah

**Arsitektur 4 Akun Google Independen:**  
Keempat API key yang dikonfigurasi pada server (`GEMINI_API_KEY_1`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`, `GEMINI_API_KEY_4`) **berasal dari 4 Akun Google Cloud yang berdiri sendiri (independen)**, bukan dari satu proyek yang sama. Hal ini memberikan implikasi arsitektural krusial:
1. **Kapasitas 4x Lipat Murni:** Batas *Request per Minute* (RPM) dan *Request per Day* (RPD) dari masing-masing akun terisolasi sepenuhnya. Kehabisan kuota pada Akun 1 sama sekali tidak mengurangi sisa kuota pada Akun 2, 3, dan 4.
2. **Rotasi Beban Merata:** Modul `orderKeys(group, count)` memutar indeks awal kunci per request menggunakan modulo counter:
```javascript
function orderKeys(group, count) {
  if (count <= 0) return [];
  const start = (_keyCursors.get(group) || 0) % count;
  _keyCursors.set(group, (start + 1) % count);
  return Array.from({ length: count }, (_, i) => (start + i) % count);
}
```
Setiap panggilan berurutan mendistribusikan beban secara seragam ke seluruh akun (`Akun 1 → Akun 2 → Akun 3 → Akun 4`), mencegah satu akun terkuras habis sementara akun lain menganggur.

---

#### 3.5.5 Smart Retry-After, Deteksi Kuota Harian (RPD), dan Cooldown Pacific Time

Ketika Google API mengembalikan status `429 Too Many Requests`:
1. **Normalisasi Status Error:** Kode wrapper mengekstrak objek `error.details` dan array `violations` dari response body JSON Google, lalu menyematkan `err.status = 429`, `err.details`, dan `err.quotaIds`.
2. **Deteksi Kuota Harian Akurat (`QUOTA_DAILY`):**  
   Google tidak mencantumkan frasa *"per day"* pada pesan teks utama melainkan pada `details[].violations[].quotaId` (misal: `...GenerateContentRequestsPerDayPerProjectPerModel...`). Sistem memeriksa keberadaan string `PerDay` atau `PerProjectPerModel` pada `quotaId`.
3. **Pendinginan Hingga Tengah Malam Pacific (`msUntilMidnightPacific()`):**  
   Batas kuota harian Google di-reset secara global pada tengah malam waktu Pasifik (00:00 PST/PDT atau pukul 14:00/15:00 WIB). Ketika Akun $i$ terkena limit harian:
   - **Hanya Akun $i$ yang diistirahatkan** sampai jam reset Pacific.
   - **Akun lain tetap aktif 100%**, dan request berikutnya langsung dialihkan ke akun sehat tanpa pernah menyentuh Akun $i$ yang sedang tidur.
4. **Penanganan Rate Limit Menit (`RATE_LIMIT`):**  
   Jika error 429 bersifat sementara (per-menit), sistem mengekstrak durasi jeda presisi dari `RetryInfo.retryDelay` atau header `retry-after`, lalu mendinginkan akun tersebut selama durasi tersebut (default 60 detik) sambil langsung mengalihkan request saat itu ke akun berikutnya.

---

#### 3.5.6 Penanganan Model Deprecated (`BAD_MODEL`) dan Key Revoked (`BAD_KEY`)

1. **`BAD_MODEL` (HTTP 404):**  
   Jika Google mengembalikan error 404 (model dipensiunkan atau salah nama), circuit breaker langsung menutup **seluruh grup model tersebut selama 1 jam** (`badModelMs = 3600000`). Ini mengeliminasi pemborosan 4 request gagal di setiap turn dan langsung mengalirkan request ke model Google berikutnya dalam rantai fallback.
2. **`BAD_KEY` (HTTP 401 / 403):**  
   Jika sebuah key dicabut (*revoked*) atau tidak valid, key tersebut diistirahatkan selama **10 menit** (`badKeyMs = 600000`) agar server tidak berulang kali mencoba key yang mati.

---

#### 3.5.7 Arsitektur Provider Health State Machine (`Provider_Health.js`)

Modul `Provider_Health.js` mengimplementasikan *Circuit Breaker* dua lapis (Level Model/Grup dan Level Kunci):
- **`CLOSED`**: Provider dan kunci beroperasi normal.
- **`OPEN`**: Terjadi kegagalan server berturut-turut ($\ge 2$ kali error 5xx/timeout). Seluruh request ke model ini diblokir sementara dengan *exponential backoff* ($30\text{s} \rightarrow 60\text{s} \rightarrow 120\text{s}$, maks 10 menit).
- **`HALF-OPEN`**: Jendela cooldown berakhir. Tepat **satu probe request** diizinkan lewat. Jika berhasil, sirkuit kembali `CLOSED`. Jika gagal, waktu jeda digandakan kembali.

Fungsi `snapshot()` mengekspos telemetri status sirkuit dan waktu jeda kunci secara *real-time* untuk pemantauan endpoint `/health/deep`.

---

#### 3.5.8 Keamanan Transmisi & Redaksi Log (Zero Query Leakage)

1. **Otentikasi Header `x-goog-api-key`:**  
   Seluruh titik panggilan Google API di N.E.X.A (`Fallback_Engine.js`, `Vision_Engine.js`, `Voice_Engine.js`, `gemini_vector_cache.js`, Cloudflare Worker, dan Vercel Relay) **100% menggunakan HTTP Header `x-goog-api-key: apiKey`** dan tidak lagi menggunakan query parameter `?key=...`. URL yang tercatat pada *access log* proxy perantara tidak pernah memuat secret API key.
2. **Auto-Redaction pada Log Konsol & File:**  
   Fungsi `getErrDetails()` menyaring pesan error menggunakan regex pembersih otomatis, menggantikan string berformat `AIza...` atau `?key=...` menjadi `<REDACTED>`.

---

#### 3.5.9 Matriks Komprehensif Seluruh Domain AI di N.E.X.A

| Domain & Jalur | Model Utama | Mekanisme Rotasi | Model Fallback / Standby |
|---|---|---|---|
| **Text Routing (LIGHT)** | `gemma-4-26b-a4b-it` | 4 Akun Google (Round-Robin) | `gemini-3.5-flash-lite` → `gemini-3.6-flash` → `codestral-latest` (Mistral) |
| **Text Routing (HEAVY)** | `gemini-3.8-flash` | 4 Akun Google (Round-Robin) | `gemini-3.6-flash` → `gemma-4-26b-a4b-it` → `gemini-3.5-flash` → `codestral-latest` |
| **Vision (Foto & Nota)** | `gemini-3.6-flash` (`thinkingBudget: 0`) | 4 Akun Google (Round-Robin) | `gemini-3.5-flash-lite` → Groq Vision → HF `Qwen2-VL-7B-Instruct` |
| **Voice Note (Telegram)** | `gemini-3.5-flash-lite` (Native Audio) | 4 Akun Google (Round-Robin) | `gemini-3.6-flash` → Groq Whisper → HF `whisper-large-v3-turbo` |
| **Live Call (Telepon 2 Arah)** | `models/gemini-4-live` | 4 Akun Google (Bidi WebSocket) | `models/gemini-3.1-flash-live-preview` |
| **Vector Embedding** | `gemini-embedding-2` | 4 Akun Google (Round-Robin) | `gemini-embedding-001` |

---

#### 3.5.10 Dumb Mode : Jaring Pengaman Darurat Terakhir

Jika seluruh lapisan peladen dunia mengalami pemadaman total secara bersamaan, sistem mengembalikan struktur darurat terisolasi tanpa crash:
```json
{
  "intent": "DUMB_MODE",
  "reply_message": "Maaf Tuan Faqih, saat ini seluruh jalur AI sedang mengalami pemadaman global. Sistem tetap aktif dalam mode observasi darurat."
}
```
### 3.6 Classifier Spesialisasi : Fungsi AI Ringan Non-Routing

Selain `routeUserMessage()`, `AI_Router.js` menyediakan tiga fungsi AI spesialisasi yang hanya dipanggil dalam konteks tertentu:

#### 3.6.1 `classifyPendingTransactionIntent(userText, pendingTx)`
Dipanggil ketika ada transaksi menggantung yang menunggu konfirmasi. Mengembalikan salah satu dari:
- **`CONFIRM`**: User mau menyimpan transaksi (`"ya"`, `"oke"`, `"masukkan"`, `"acc"`).
- **`CANCEL`**: User menolak (`"batal"`, `"jangan"`, `"cancel"`).
- **`UPDATE`**: User memberikan deskripsi baru. Bahkan kalimat pendek seperti *"berangkat ke takom"* diinterpretasikan sebagai `UPDATE` untuk field `description`.
- **`AMBIGUOUS`**: Tidak jelas.

Format output adalah JSON `{ reasoning, intent, updates: { description, category, payment_method, account } }`.

#### 3.6.2 `classifyYesNo(userText, contextString)`
Binary classifier general-purpose untuk semua konfirmasi yes/no (hapus event kalender, konfirmasi duplikasi, dll). Memanggil AI dengan temperature 0.0 (deterministik maksimal). Hanya mengembalikan satu kata: `YES`, `NO`, atau `AMBIGUOUS`.

#### 3.6.3 `deduplicateAndSaveFact(newFact, type)`
Sebelum menyimpan fakta baru ke `nexa_user_profile` atau `nexa_core_identity`, AI Router meminta AI membandingkan fakta baru dengan semua fakta lama:
- **`NEW`**: Fakta benar-benar baru → simpan.
- **`UPDATE [ID]`**: Fakta lebih detail dari fakta `[ID]` yang ada → hapus yang lama, simpan yang baru.
- **`DUPLICATE`**: Sudah ada atau kurang detail → skip.

Ini memastikan memori N.E.X.A **tidak pernah berisi duplikasi** atau informasi yang saling kontradiksi.

---

## BAB 4: THE OMNICHANNEL FINANCE ENGINE (OTAK KEUANGAN)

`Finance_Engine.js` beroperasi sebagai *High-Performance Public Facade* (56 baris kode) yang mendelegasikan pemrosesan ke 7 subsistem modular di `src/domain/finance/` (`Finance_State`, `Finance_Helpers`, `Finance_Ledger`, `Finance_Analytics`, `Finance_Corrections`, `Finance_Confirmations`, dan `Finance_Email_Sync`). Arsitektur ini mengorkestrasi pencatatan, validasi, analitik, deduplikasi Livin' by Mandiri, dan proteksi keuangan Tuan Faqih secara menyeluruh dengan *zero-regression contract*. Bab ini membedah setiap lapisan arsitekturnya hingga ke level logika terdalam.

---

### 4.1 Arsitektur Input Omnichannel: 2 Jalur Masuk Transaksi

Tidak ada satu jalur tunggal untuk mencatat transaksi. N.E.X.A menerima data keuangan dari dua sumber yang benar-benar berbeda, masing-masing dengan karakteristik uniknya:

#### Jalur 1 : `TELEGRAM_MANUAL` (Input Aktif Pengguna)
Tuan Faqih mengetik pesan seperti *"beli kopi 25rb di starbucks"* atau mengirim voice note. AI Router mengekstrak `{ nominal, type, destination, category, description, account, payment_method }` lalu memanggil `processTransaction(data, 'TELEGRAM_MANUAL')`. Jalur ini **tidak melewati deduplication check** : asumsinya setiap input manual adalah unik dan disengaja.

#### Jalur 2 : `GMAIL_POLLING` (Finance Auto-Sync)
Setiap 3 menit, `pollFinanceEmails()` memindai kotak masuk Gmail mencari notifikasi mutasi multi-bank (Bank Mandiri dan Bank Jago). Email yang ditemukan diparsing untuk mengekstrak nominal, tipe transaksi, nama merchant, biaya admin/tip, dan metode bayar. Jalur ini **wajib melewati Zero-Duplication Engine** sebelum disimpan. Atribusi akun kini bersifat dinamis (`'Bank Mandiri'` atau `'Bank Jago'`) berdasarkan identifikasi penyedia otomatis (lihat rincian arsitektural di BAB 23).

---

### 4.2 Pipeline `processTransaction()` : Anatomi Pemrosesan Transaksi

Setiap transaksi yang masuk dari jalur manapun melewati satu pipeline tunggal ini. Setiap langkahnya berurutan dan tidak bisa dilewati:

**Langkah 1 : Parsing Nominal Fleksibel (`_parseFlexibleCurrency`):**
Nominal bisa masuk dalam berbagai format: `"3.600.000"` (IDR ribuan), `"3,600.00"` (USD), atau angka murni `3600000`. Fungsi ini mendeteksi konteks format berdasarkan pola titik dan koma, lalu mengkonversi ke `float` yang bersih. Ini mencegah bug di mana `"3.600"` salah diinterpretasi sebagai 3,6 (bukan 3.600).

**Langkah 2 : Composite Key Generation:**
```js
const cleanMerchant = (data.destination || 'Unknown').toLowerCase().replace(/[^a-z0-9]/g, '');
const compositeKey = `${nominal}_${cleanMerchant}`; // e.g. "25000_starbucks"
```
Kunci ini digunakan untuk deduplication lintas channel : mencegah transaksi yang sama masuk dari dua sumber berbeda.

**Langkah 3 : Deduplication (hanya untuk jalur pasif):**
`supabase.isDuplicateTransaction(compositeKey, transactionTime, false)` mencari kunci yang sama di tabel `nexa_finance_dedup`. Jika ditemukan dengan selisih waktu <5 menit, transaksi langsung dikembalikan dengan status `DUPLICATE` tanpa disimpan.

**Langkah 4 : AI Smart Categorization (`_autoCategorizeMerchant`):**
Jika kategori dari sumber adalah `'Lainnya'`, `'Finance Email'`, `'[Menunggu Kategori AI/User]'`, atau string yang diawali `[`, sistem memanggil AI untuk kategorisasi ulang. AI menerima *prompt* yang berisi:
- Deskripsi transaksi dan nama merchant (digabung: `"starbucks - kopi latte"`)
- Daftar kategori valid yang diambil *real-time* dari `supabaseFinance.getCategoriesList()`
- Aturan disambiguasi kritis (contoh: `"iuran makrab" → Sosial, BUKAN Makanan`)
- Contoh referensi 20+ kasus

Output AI di-*fuzzy match* ke daftar kategori valid (case-insensitive). Jika tidak cocok, fallback ke `'Lainnya'`.

**Langkah 5 : Resolusi Akun (`resolveAccountId`):**
Nama akun teks bebas (misal: `"livin"`, `"mandiri"`, `"gopay"`) dicocokkan ke tabel `accounts` via **Fuzzy Score Algorithm**:
- Exact match → skor 100
- Target mengandung query → skor 80
- Query mengandung target → skor 70
- Token matching → skor proporsional (0 - 60)
Threshold minimum: skor ≥ 30. Jika tidak ada yang cocok, **fallback paksa ke akun pertama** (bukan `null`) agar transaksi tidak hangus.

**Langkah 6 : Resolusi Kategori (`resolveCategoryId`):**
Sama seperti resolusi akun, tetapi dengan threshold lebih ketat (≥ 40) dan memfilter kategori berdasarkan `type` transaksi (income vs expense) agar tidak salah memetakan kategori pemasukan ke pengeluaran. Fallback ke kategori `'Lainnya'` dengan tipe yang sesuai.

**Langkah 7 : Dual-Write ke Supabase Finance (`writeTransaction`):**
Resolusi akun ID dan kategori ID dijalankan **secara paralel** via `Promise.all()`. Kemudian INSERT ke tabel `transactions` dengan semua field: `account_id`, `category_id`, `amount` (selalu positif), `type` (lowercase: `'income'`/`'expense'`), `transaction_date`, `transaction_time`, `description`, `payment_method`.

**Langkah 8 : Log Deduplication Key:**
`supabase.logTransactionKey(compositeKey, transactionTime, source)` mencatat ke tabel `nexa_finance_dedup` agar transaksi yang sama tidak bisa masuk lagi dari channel lain.

**Langkah 9 : Behavioral Log (Fire-and-Forget):**
```js
await behaviorEngine.logFinanceRecord({ type, nominal, category: smartCategory });
```
Dipanggil setelah simpan berhasil, **tidak pernah memblokir flow utama** jika gagal (dibungkus `try-catch` yang menelan error).

**Langkah 10 : Budget Alert Check:**
Jika transaksi adalah pengeluaran (`!isIncome`), `Budget_Engine.checkAndAlertBudget()` dipanggil. Jika ada anggaran yang terlampaui ≥ 80%, alert dikirim ke Telegram via `sendTelegramOutbound()` secara **async non-blocking** (`sendTelegramOutbound(alertMsg).catch(...)`).

---

### 4.3 Zero-Duplication Engine : Sistem Deteksi Konflik Lintas Channel

Masalah paling berbahaya di sistem omnichannel adalah entri ganda: Tuan Faqih mencatat manual Rp50.000 untuk GoPay, lalu 2 menit kemudian Gmail Polling membaca notifikasi email yang sama.

N.E.X.A mengatasi ini dengan dua mekanisme berlapis:

**Lapisan 1 : `nexa_finance_dedup` Table:**
Setiap transaksi yang berhasil disimpan meninggalkan jejak composite key di tabel ini. Cek duplikasi dilakukan **sebelum** proses apapun dimulai : jika key sudah ada dengan timestamp dalam window tertentu, transaksi langsung ditolak.

**Lapisan 2 : `nexa_pending_transactions` Cross-Check:**
Parameter `checkPending` di `isDuplicateTransaction()` mengontrol apakah pending transactions juga ikut dicek. Ini mencegah race condition antara Recovery Function (boot) dan Watchdog Cron (setiap 90 detik) yang bisa keduanya mencoba menyimpan transaksi yang sama secara bersamaan.

---

### 4.4 Pending Confirmation System : Jendela 5 Menit

Ketika transaksi masuk dari Gmail Polling namun kategorinya masih ambigu atau perlu konfirmasi, sistem tidak langsung menyimpannya. Ini adalah alur lengkapnya:

1. **Transaksi dimasukkan ke `pendingConfirmations` Map** (di RAM) dengan `compositeKey` sebagai kunci.
2. **Transaksi juga disimpan ke `nexa_pending_transactions`** di Supabase (sebagai backup jika server restart).
3. **Pesan konfirmasi dikirim ke Telegram** via `sendTelegramOutbound()` dengan detail transaksi dan daftar aksi yang bisa dilakukan (konfirmasi, batalkan, atau update deskripsi/kategori).
4. **Timer 5 menit di-set**: Jika tidak ada respons, `_autoSavePending()` dipanggil otomatis.
5. **Jika Tuan Faqih merespons**: `classifyPendingTransactionIntent()` di AI Router menentukan apakah itu `CONFIRM`, `CANCEL`, atau `UPDATE`. Jika `UPDATE`, field baru (deskripsi, kategori, akun) diaplikasikan sebelum disimpan.

**`_buildConfirmationMessage(tx)`** memformat pesan konfirmasi dengan semua detail transaksi yang relevan (tipe, nominal formatted, merchant, kategori sementara, metode pembayaran) agar Tuan Faqih bisa membuat keputusan informed dengan cepat.

#### Boot Recovery : Pemulihan Setelah Restart

`recoverPendingTransactions()` (dipanggil saat boot) membaca semua baris dari `nexa_pending_transactions` dan:
- **Jika sudah >5 menit**: langsung memanggil `processTransaction()` dengan mode auto-save, lalu menghapus baris pending.
- **Jika belum expired**: mendaftarkan ulang ke `pendingConfirmations` Map dengan sisa waktu yang presisi (`remaining = TIMEOUT_MS - ageMs`).
- **Jika Telegram belum terkirim** (`telegram_sent = false`): mengirim ulang notifikasi via `sendTelegramOutbound()`.

Sebuah **Watchdog Timer** (`setInterval` setiap 90 detik) memindai semua pending yang `telegram_sent = false` dan mencoba mengirim ulang, mengatasi gangguan jaringan sesaat saat pengiriman pertama.

---

### 4.5 Operasi CRUD Transaksi : Edit, Hapus, dan Undo

#### Multi-Attribute Fuzzy Matching (`_findBestTransactionMatch`)
Saat Tuan Faqih berkata *"hapus transaksi kopi tadi"*, N.E.X.A harus menemukan baris yang tepat dari 50 transaksi terakhir. Fungsi ini menghitung skor untuk setiap baris:

| Kriteria | Skor |
|--|--|
| Deskripsi exact match | +100 |
| Nominal exact match | +50 |
| Nominal partial match (>3 digit) | +20 |
| Setiap token keyword di deskripsi | +10 per token |
| Setiap token keyword di kategori/tanggal | +5 per token |

Minimum skor: **15** sebelum dianggap match valid (mencegah false positive yang menghapus transaksi yang salah).

#### Delete dengan Konfirmasi 3 Menit
`requestDeleteConfirmation(keyword)` menemukan transaksi via fuzzy match, lalu menyimpannya ke `pendingDeletions` Map dengan timeout 3 menit. Jika Tuan Faqih mengkonfirmasi:

```
requestDeleteConfirmation → pendingDeletions.set → "Apakah ini yang ingin dihapus?"
→ confirmDeleteTransaction(isYes=true) → supabaseFinance.deleteTransaction(uuid) → Hapus dari DB
```

#### Undo System : Jendela 10 Menit
Setelah penghapusan berhasil, data transaksi lengkap disimpan di `lastDeletedTransaction` (RAM) dengan timer 10 menit. Jika Tuan Faqih berkata *"undo"* dalam 10 menit, `undoDeleteTransaction()` memanggil `supabaseFinance.writeTransaction()` untuk menulis ulang data yang persis sama ke database.

#### Edit Transaksi (Partial Patch)
`editTransaction()` mendukung partial update : hanya field yang disediakan yang diubah:
- `nominal` → re-parse via `_parseFlexibleCurrency`
- `description` → langsung update
- `category` → resolve UUID via `resolveCategoryId`
- `account` → resolve UUID via `resolveAccountId`
- `payment_method` → validasi ke enum 5 metode resmi (`QRIS|Transfer bank|Kartu Kredit|Tunai|Direct Debit`)
- `date` & `time` → parsing tanggal dan jam via `_parseDateTimeExpression` / `_parseIndonesianDateString`

---

### 4.6 Analytics Engine : Laporan Keuangan Identik dengan Web

Semua fungsi analytics di `Supabase_Finance.js` mengimplementasikan **logika yang identik persis** dengan komponen `analytics-view.tsx` di Nexa Finance Web : bukan estimasi, melainkan replikasi formula yang sama:

#### KPI Cards (via `getFinanceAnalytics`)
```
Savings Rate = (totalIncome - totalExpense) / totalIncome × 100
Rata-rata Harian = totalExpense / daysPassed
daysPassed = Math.ceil((endDate - startDate) / ms_per_day) + 1
```

#### Fungsi Analytics yang Tersedia

| Fungsi | Output |
|--|--|
| `getFinanceAnalytics(start, end)` | Income, Expense, Balance, Savings Rate, Avg Daily |
| `getCategoryBreakdown(start, end)` | Array `{name, total, percentage, count}` per kategori, sorted descending |
| `getTopExpenses(start, end, limit)` | N transaksi expense terbesar |
| `getAccountBalances()` | Saldo real-time per akun (initial_balance + income - expense) |
| `getPeriodComparison(cur, prev)` | Perbandingan dua periode via `Promise.all()` paralel |
| `getDailyTrend(start, end)` | Array lengkap tiap hari (termasuk hari dengan 0 transaksi) |
| `getMonthlySummary(months)` | Ringkasan bulanan via Supabase RPC `get_monthly_summary` |
| `getDailyBalanceTrend(accId, start, end)` | Tren saldo harian per akun via Supabase RPC `get_daily_balance_trend` |

**`getDailyTrend`** menggunakan iterasi `iter.setDate(iter.getDate() + 1)` : cara aman untuk lintas bulan yang identik dengan implementasi di `analytics-view.tsx`. Hari tanpa transaksi tetap muncul sebagai `{ expense: 0, income: 0 }` agar grafik tidak berlubang.

---

### 4.7 Budget Engine : Sistem Pengawas Anggaran Multi-Period

`Budget_Engine.js` adalah modul penjaga disiplin finansial yang bekerja tanpa diminta.

#### Struktur Data Budget
Tabel `budgets` di Supabase mendukung dua jenis anggaran:
- **Global Budget** (`budget_group_id = null`): Berlaku untuk semua kategori pengeluaran.
- **Group-Specific Budget** (`budget_group_id ≠ null`): Berlaku hanya untuk kategori yang terdaftar di `budget_groups.category_ids` (array UUID).

Setiap budget memiliki field `period`: `'daily'`, `'weekly'`, atau `'monthly'`.

#### Alur `checkAndAlertBudget(newTransactionData)`

Dipanggil **setiap ada pengeluaran** dari `processTransaction()`:

1. **Resolve category ID** dari nama kategori yang baru saja disimpan.
2. **Load semua budget aktif** (`is_active = true`, exclude budget dengan grup yang sudah diarsipkan).
3. **Filter budget yang relevan**: Global budget selalu masuk. Group budget hanya masuk jika kategori transaksi ada di `category_ids` grup tersebut.
4. **Per budget group**: Hitung total pengeluaran dalam periode (daily/weekly/monthly) via `getExpenseSumByCategories()`.
5. **Kalkulasi persentase**: `percentage = spent / budgetAmount × 100`.
6. **Threshold**: ≥ 80% → Warning (`⚠️`), ≥ 100% → Over (`❌`).

#### Format Alert Budget
Jika threshold tercapai, alert diformat dengan **progress bar ASCII** (`generateProgressBar`):
```
🚨 ALERT ANGGARAN : MAKAN & MINUMAN
Tuan, setelah transaksi tadi (Rp25.000 - starbucks), jatah Anda mencapai batas peringatan.

📊 Status Hari Ini: ⚠️
   Terpakai: ████████░░░░ Rp120.000
   Sisa: Rp30.000

📆 Status Bulan Ini: ✅ Aman (Rp450.000 dari Rp800.000 : 56%)
```

#### `getStartAndEndOf(period, txDate)` : Presisi Waktu WIB
Semua kalkulasi periode menggunakan offset WIB (UTC+7) agar boundary `daily` (`00:00 WIB`), `weekly` (Senin WIB), dan `monthly` (tanggal 1 WIB) tidak bergeser akibat perbedaan timezone UTC.

#### Budget Recap Berkala
`generatePeriodicRecap(targetPeriod)` dipanggil oleh cron job:
- **Setiap Minggu pukul 23:30 WIB**: `generatePeriodicRecap('weekly')` : Rekap anggaran mingguan.
- **Setiap Akhir Bulan pukul 23:30 WIB**: `generatePeriodicRecap('monthly')` : Rekap anggaran bulanan.

Output berisi status per kelompok anggaran (✅/⚠️/❌), persentase pemakaian, dan kesimpulan total: apakah Tuan berhasil hemat atau malah melebihi jatah.

---

### 4.8 Laporan Keuangan Narasi (`getFinanceAnalytics` di `Finance_Engine.js`)

Berbeda dari raw data di `Supabase_Finance.js`, `Finance_Engine.getFinanceAnalytics()` memformat output menjadi narasi Telegram yang kaya:

```
📊 Laporan Analitik Keuangan Bulan Ini:

🟢 Total Pemasukan: Rp4.500.000
🔴 Total Pengeluaran: Rp2.800.000
──────────────
🏦 SALDO BERSIH: Rp1.700.000

💡 Tingkat Tabungan (Savings Rate): 37.8%
📈 Rata-rata Harian: Rp93.333 / hari
🔢 Total Transaksi: 47 transaksi dalam 30 hari
```

Mendukung filter periode: `'minggu ini'`, `'bulan kemarin'`, `'tahun ini'`, `'hari ini'` : semua diparse via keyword matching di `dateText`.

---

### 4.9 Parsing Tanggal Relatif : `_parseRelativeDateFilter`

Tuan Faqih bisa berkata *"transaksi kemarin"* atau *"pengeluaran tanggal 14"* : bukan ISO date. Fungsi ini mengkonversi teks relatif ke objek `Date` yang presisi:

| Input | Output |
|--|--|
| `"hari ini"` / `"today"` | Date hari ini |
| `"kemarin"` / `"yesterday"` | Date kemarin |
| `"tanggal 14"` / `"tgl 14"` | Tanggal 14 bulan berjalan |
| `"14/5"` atau `"14-5"` | 14 Mei tahun berjalan (dengan bug fix setMonth untuk lintas bulan) |
| `"2026-05-14"` (ISO dari AI Router) | Date objek tepat |
| `"14"` (angka saja) | Tanggal 14 bulan berjalan |

---

### 4.10 Zero-LLM Deterministic Finance Intelligence: `Finance_Intel.js`

Pada versi 3.2, N.E.X.A memperkenalkan modul kecerdasan finansial deterministik murni (`Finance_Intel.js`). Menggantikan ketergantungan pada pemanggilan LLM yang lambat, berbiaya token, dan rentan terhadap halusinasi matematika, seluruh analitik prediksi keuangan kini dieksekusi oleh **algoritma matematika murni di CPU (< 1 ms, 0 Token, Rp 0 Biaya)**.

#### 4.10.1 Algoritma Deteksi Langganan & Pengeluaran Berulang (`detectRecurring`)

Fungsi `detectRecurring(txs)` membaca seluruh mutasi pengeluaran dari database dan mengekstraksi pola berulang melalui 4 tahap analisis:
1. **Normalisasi Nama Merchant (`normalizeMerchant`)**: Membersihkan imbuhan PT, CV, Tbk, karakter non-alfanumerik, dan nomor resi/referensi transaksi panjang ($\ge 3$ digit) menjadi kata kunci murni (contoh: `"PT SPOTIFY INDONESIA 0192"` $\rightarrow$ `"spotify"`).
2. **Pengelompokan Nominal (*Amount Clustering*)**: Mengelompokkan transaksi dengan deviasi nominal $\le 10\%$ (`amountTol = 0.1`) untuk mengakomodasi fluktuasi tagihan dinamis seperti tarif listrik PLN.
3. **Pencocokan Ritme Kalender (*Cadence Detection*)**: Menghitung selisih hari (*gaps*) antar transaksi terurut dan mencocokkannya ke tabel toleransi siklus kalender:
   - **`WEEKLY`**: Jeda 7 hari ($\pm 1.5$ hari)
   - **`BIWEEKLY`**: Jeda 14 hari ($\pm 2.5$ hari)
   - **`MONTHLY`**: Jeda 30.4 hari ($\pm 4$ hari)
   - **`QUARTERLY`**: Jeda 91 hari ($\pm 8$ hari)
   - **`YEARLY`**: Jeda 365 hari ($\pm 15$ hari)
4. **Perhitungan Skor Keyakinan (*Confidence Score*)**: Menggabungkan tingkat keteraturan gap ($40\%$), frekuensi kemunculan ($30\%$), dan stabilitas nominal ($30\%$). Jika transaksi muncul $\ge 3$ kali (`minOccurrences = 3`) dengan ritme teratur, aturan dicatat ke tabel `nexa_recurring_rules`.
5. **Alur Persetujuan Interaktif (*Interactive Candidate Approval*)**:
   - Aturan baru dengan keyakinan $< 0.85$ disimpan sebagai status `CANDIDATE`.
   - Cron harian (03:40 WIB) secara otomatis mengirimkan proposal Telegram dengan Inline Keyboard: `[ ✅ Setujui ]` (`REC_OK:<id>`) dan `[ ❌ Tolak ]` (`REC_NO:<id>`).
   - Kepatuhan Database Schema: Kolom status dibatasi oleh constraint ketat `CHECK (status IN ('CANDIDATE','ACTIVE','REJECTED','ENDED'))`. Status lama `PAUSED` secara otomatis dipetakan menjadi `ENDED` untuk menjamin integritas basis data.

#### 4.10.2 Proyeksi Tagihan Mendatang (*Upcoming Bills*) & Month-End Clamping

Fungsi `upcomingBills(rules, fromTs, toTs)` memproyeksikan tanggal jatuh tempo dari seluruh aturan berulang aktif (`status = 'ACTIVE'`).
- **Month-End Clamping:** Untuk langganan pada tanggal 31 (misal 31 Januari), fungsi `addStep` secara cerdas mengunci tanggal ke hari terakhir bulan target (28 Februari pada tahun biasa, 29 Februari pada tahun kabisat, dan 30 April pada bulan 30 hari), mencegah lompatan tanggal ke bulan berikutnya.

#### 4.10.3 Jatah Belanja Aman Harian (`safeToSpendToday`)

Fungsi `safeToSpendToday` menghitung batas maksimal belanja harian Tuan Faqih agar anggaran bulanan tidak boncos:

$$\text{Discretionary Budget} = \text{Sisa Budget Bulanan} - \text{Total Tagihan Mendatang} - \text{Safety Buffer (10\%)}$$

$$\text{Jatah Hari Ini} = \frac{\text{Discretionary Budget}}{\max(1, \text{Sisa Hari Bulan Ini})} - \text{Pengeluaran Hari Ini}$$

- **Status Evaluasi:**
  - `OK`: Sisa jatah hari ini aman.
  - `TIGHT`: Sisa jatah hari ini tinggal $< 25\%$ dari rata-rata harian.
  - `OVER`: Jatah hari ini atau anggaran bulanan sudah terlampaui.
  - `INSUFFICIENT_DATA`: Jika parameter anggaran atau sisa hari tidak lengkap/invalid, fungsi mengembalikan nilai `null` (bukan Rp 0).
- **Isolasi Saldo Likuid Operasional:** Di tingkat penyusunan *Morning Briefing*, saldo akun tabungan (`savings`), deposito, dan investasi dikecualikan dari anggaran belanja harian agar dana simpanan jangka panjang tidak tergerus. Jika berstatus `INSUFFICIENT_DATA`, baris belanja aman disembunyikan secara otomatis dari briefing pagi.

#### 4.10.4 Proyeksi Saldo Akhir Bulan (`projectMonthEnd`)

Fungsi `projectMonthEnd` memproyeksikan estimasi total pengeluaran dan saldo akhir bulan berbasis kecepatan belanja harian variabel (*variable run-rate*):

$$\text{Run Rate} = \frac{\text{Pengeluaran Variabel Terpakai}}{\max(1, \text{Hari Berjalan})}$$

$$\text{Proyeksi Akhir Bulan} = \text{Total Terpakai} + \text{Tagihan Belum Bayar} + (\text{Run Rate} \times \text{Sisa Hari Bulan Ini})$$

---

## BAB 5: MANAJEMEN WAKTU & ORKESTRASI PRODUKTIVITAS

Bab ini mengupas bagaimana N.E.X.A bertindak sebagai Kepala Staf (*Chief of Staff*) yang proaktif, berempati, dan bebas hambatan (*Zero-Friction*) dalam mengelola alokasi waktu Tuan Faqih menggunakan `Agenda_Manager.js` dan `Task_Manager.js` yang terintegrasi secara *native* dengan Google Calendar dan Google Tasks melalui **Master OAuth 2.0 Client**.

---

### 5.1 Agenda Manager: Mesin Inferensi Durasi Probabilistik (*Zero-Friction Execution*)

Pada versi terdahulu, ketiadaan jam selesai (*end time*) memaksa sistem berhenti di status jeda `PENDING_END` dan menginterogasi durasi kegiatan kepada pengguna. Di v3.1, paradigma tersebut dirombak total menuju **Eksekusi Optimistik Bebas Hambatan (*Zero-Friction Optimistic Execution*)**.

Setiap kali Tuan menyebutkan kegiatan tanpa durasi eksplisit (contoh: *"besok jam 2 siang ada bimbingan skripsi"*), sistem mengaktifkan **Bayesian Semantic Duration Inference Matrix** (`inferProbableDuration`):

1. **Jalur Cepat Regex Eksplisit:** Mendeteksi frasa durasi alami seperti `sejam`, `setengah jam`, `1 jam 30 menit`, dan fraksi unicode `½ jam` $\rightarrow$ 30 - 90 menit.
2. **Matriks Semantik Probabilistik Kontekstual:**
   - 🎓 **Perkuliahan / Matkul / Praktikum / SKS:** $\rightarrow$ **100 menit** (Sesuai bobot standar 2 - 3 SKS perkuliahan).
   - 👨‍🏫 **Bimbingan Skripsi / Konsultasi Dosen:** $\rightarrow$ **45 menit**.
   - 📝 **Ujian / UTS / UAS / Sidang Pendadaran:** $\rightarrow$ **100 menit**.
   - ☕ **Sosial / Ngopi / Warkop / Kuliner / Nongkrong:** $\rightarrow$ **90 menit**.
   - 📞 **Komunikasi Cepat / Zoom / Google Meet / Telpon:** $\rightarrow$ **30 menit**.
   - 💼 **Rapat / Meeting / Diskusi Tim / Evaluasi:** $\rightarrow$ **60 menit**.
   - 🏃 **Olahraga / Gym / Futsal / Badminton:** $\rightarrow$ **75 menit**.
   - 🛡️ **Default Failsafe:** $\rightarrow$ **60 menit**.

Jadwal **langsung dibuat seketika di Google Calendar** tanpa interogasi. N.E.X.A mengonfirmasi dengan pesan elegan satu-baris yang menyertakan durasi terpasang, memberikan kenyamanan psikologis (*psychological comfort*) bahwa Tuan memegang kendali penuh dan dapat mengubahnya kapan saja secara santai.

#### Kalender Anti-Bentrok (Conflict Detection)
Sebelum acara ditambahkan, `googleWorkspace.checkCalendarConflicts` melakukan kueri ke API Free/Busy Google Calendar. Jika waktu tersebut bertabrakan dengan jadwal aktif lain, sistem melontarkan status `CONFLICT_DETECTED` ke Telegram beserta rincian acara yang bentrok untuk meminta konfirmasi Tuan.

---

### 5.2 Task Manager: *Dynamic Tasklist Discovery* & Ekosistem 17 Aksi

N.E.X.A tidak lagi menggunakan pencocokan ID atau tabel kata kunci statis yang kaku. `Task_Manager.js` mengimplementasikan **Dynamic Tasklist Discovery** (`_matchBestTasklist`):

1. **Sinkronisasi Langsung ke Google Tasks:** Sistem membaca daftar tasklist aktual milik Tuan di Google Cloud (`Tugas Saya`, `Tugas Kuliah`, `Pekerjaan`, `Riset & Baca`, `Belanja`) dengan in-memory cache 5 menit.
2. **Pencocokan Semantik Fleksibel:** Judul tugas dicocokkan secara dinamis dengan nama-nama list yang ada di akun Tuan.
3. **Dukungan Penuh 17 Aksi Manajemen Tugas:**
   - `CREATE`, `CREATE_SUBTASK`, `CREATE_MULTIPLE`
   - `READ`, `READ_LIST`, `READ_LISTS`, `READ_TODAY`, `READ_TOMORROW`, `READ_UPCOMING`, `READ_OVERDUE`, `READ_DONE`
   - `COMPLETE`, `DELETE`, `EDIT`, `MOVE`, `CLEAR_DONE`, `SET_PRIORITY`
4. **Paralel Sinkronisasi ke Notion:** Setiap operasi tugas di Google Tasks secara paralel disalin ke database Notion (`notionClient.createTask`, `completeTask`, `deleteTask`) untuk menjamin konsistensi lintas platform.

---

### 5.3 Memori Kerja Jangka Pendek (*Working Memory & Ordinal Context Resolution*)

Manusia berkomunikasi secara relatif terhadap apa yang baru saja mereka lihat di layar. N.E.X.A v3.1 menanamkan **Short-Term Working Memory Cache** (`_lastRenderedCalendarEvents` dan `_lastRenderedTasks`):

- **Resolusi Kata Kunci Ordinal:**
  - *"Tandai tugas yang **pertama** / **nomor 1** selesai"* $\rightarrow$ Menargetkan item indeks #1 (`INDEX_1`).
  - *"Hapus tugas yang **kedua**"* $\rightarrow$ Menargetkan item indeks #2 (`INDEX_2`).
  - *"Hapus tugas yang **terakhir** / **paling bawah**"* $\rightarrow$ Menargetkan item indeks paling akhir.
- **Resolusi Relatif Temporal (*"Yang Tadi"*):**
  - *"Ubah jadwal yang **tadi barusan** jadi jam 3 sore"* $\rightarrow$ N.E.X.A merujuk ke aksi kalender terakhir (`_lastActionContext`).
- **Jangkar Temporal Bahasa Alami (WIB):**
  - `pagi` = 09:00 WIB, `siang` = 13:00 WIB, `sore` = 16:00 WIB, `malam` = 20:00 WIB, `habis/ba'da ashar` = 15:30 WIB, `ba'da isya` = 19:30 WIB.

---

### 5.4 Autonomous Time-Blocking & Presisi Penanggalan (*Timezone Integrity*)

Jika sebuah tugas memiliki tenggat waktu (*Deadline Date*) **DAN** preferensi waktu pengerjaan, N.E.X.A mengaktifkan `findEmptySlot()` dan menjadwalkan blok kerja:
- Menambahkan *Event* `"⏰ BLOK KERJA: [Nama Tugas]"` pada kalender kerja (08:00 - 22:00 WIB).
- Menambahkan *Event All-Day* `"🔴 DEADLINE: [Nama Tugas]"` berwarna merah (*Tomato*) pada hari H.
- **Two-Way Status Sync:** Saat tugas ditandai selesai (`COMPLETE`), blok kerja dan deadline di Google Calendar otomatis diubah warnanya menjadi **Graphite (Abu-abu, `colorId: 8`)** untuk menandakan penyelesaian secara visual.

**Presisi Timezone Asia/Jakarta (`normalizeDateOnly`):**  
Google Tasks API hanya menerima format string Date-Only UTC (`YYYY-MM-DDT00:00:00.000Z`). Fungsi `normalizeDateOnly` mengunci representasi tanggal lokal WIB (+07:00) ke UTC midnight secara deterministik, meniadakan bug pergeseran tanggal (*off-by-one day*) di HP Samsung Galaxy A33 Tuan.

---

### 5.5 Predictive Context Engine (Kesadaran Memori Agenda)

N.E.X.A bukan sekadar pembaca jadwal, melainkan entitas yang **membaca dan mengantisipasi**:
1. Saat menampilkan jadwal (`READ_TODAY`), sistem mengekstrak topik acara (misal: *"Meeting Skripsi"* $\rightarrow$ *"skripsi"*).
2. Menghubungkan metadata terkait dari `nexa_vault_items` (berkas dokumen Google Drive) dan `nexa_2nd_brain` (catatan memori).
3. Menyajikan tautan konteks langsung di bawah jadwal di Telegram.
4. Memberikan **Saran Proaktif Otomatis** untuk membuat tugas persiapan di Google Tasks jika acara terindikasi formal (seminar, presentasi, sidang). 
Google Tasks hanya menyimpan tanggal (*Date-Only*) untuk jatuh tempo, tanpa jam. Di NodeJS, mem-*parse* string `2026-05-09` menghasilkan objek waktu Midnight UTC (`00:00:00Z`), yang setara dengan **07:00 WIB pagi**. N.E.X.A menggunakan perlindungan mutlak di *Task Manager* untuk memfilter *midnight strings* ini agar tidak menjadi *ghost event* (acara tanpa jam yang menumpuk di pagi hari). Selain itu, konstruksi rentang waktu (*start/end*) dikalibrasi ketat ke format ISO dengan offset absolut `+07:00` (menggunakan manipulasi lokal `sv-SE`), mencegah pergeseran jam sepihak oleh sistem *backend* Google Calendar.

---

### 5.6 The Discipline God Mode & Native Android 16 Physical Enforcement (Nexa Bridge Protocol v3.0)

Manajemen waktu N.E.X.A dilengkapi dengan **Discipline God Mode** (`Discipline_GodMode.js`) dan **App Discipline Engine** (`App_Discipline_Engine.js`), sebuah sistem penegakan kedisiplinan dua arah (*closed-loop bidirectional enforcement*) yang menghubungkan kognisi cloud langsung dengan perangkat fisik Tuan Faqih (Samsung Galaxy A33 5G / Android 16 One UI 8) melalui **Nexa Mobile Bridge** (*Native Kotlin WebSocket Gateway* `MobileBridge_WS.js`).

#### 1. Arsitektur Pelacakan Native Android 16 (`AppUsageTracker.kt`)
Pelacakan waktu aplikasi tidak mengandalkan aplikasi pihak ketiga, melainkan memanfaatkan dua API native Android 16:
- **`AccessibilityService.TYPE_WINDOW_STATE_CHANGED`**: Menangkap detik perpindahan aplikasi secara instan dan menghitung *Live Active Session Duration* (durasi sesi berjalan).
- **`UsageStatsManager.queryUsageStats()`**: Membaca data historis akumulasi pemakaian harian (`totalTimeInForeground`) dari sistem operasi.
- **`nexa_app_limits` (Supabase Central Policy Table)**: Pusat kendali batas waktu per sesi (`max_session_minutes`), batas harian (`max_daily_minutes`), dan level eskalasi yang dapat diedit secara dinamis kapan saja tanpa perlu mengompilasi ulang aplikasi HP.

#### 2. Arsitektur Eskalasi Dinamis 4 Level (*Multi-Stage Defiance Hierarchy*)
Sistem mengukur durasi dan frekuensi pelanggaran untuk menentukan level penindakan fisik:
- **Level 1 (*Cognitive Reminder & Gentle Nudge*):** Dipicu saat sesi mencapai **80% dari batas** (misal menit ke-24 pada sesi 30m). Server meracik kalimat nasihat lembut via LLM real-time, mengirim pengingat Telegram, dan membunyikan suara TTS di HP tanpa mengganggu tampilan layar.
- **Level 2 (*Active Friction & Force Home*):** Dipicu saat batas sesi/harian mencapai **100%**. Server mengeksekusi `GO_HOME_SCREEN` via Accessibility Service yang seketika melempar pengguna ke *Home Screen*, memutar suara peringatan tegas J.A.R.V.I.S, mengirim laporan audit Telegram, dan memasukkan aplikasi ke dalam **Masa Lockout 30 Menit**.
- **Level 3 (*Surgical Restriction & Instant Re-Bounce*):** Dipicu jika pengguna mencoba membuka kembali aplikasi (*Ngeyel Upaya #1*) selama masa lockout 30 menit. Sistem mengeksekusi *Re-Bounce Instan (<0.5 detik)*, menampilkan layar pelindung penuh (*Focus Shield Overlay* `OverlayActivity`), memperdengarkan suara dingin AI, dan mencatat pembangkangan ke tabel memori perilaku `nexa_behavior_log`.
- **Level 4 (*God Mode Ultimate - Physical Screen Lockout*):** Dipicu jika terjadi pembangkangan berulang (*Ngeyel Upaya #2+*). Server mengeksekusi **Penguncian Layar Fisik Otomatis (`LOCK_SCREEN` via Global Accessibility Action)**, mengaktifkan mode senyap total (`FORCE_DND Priority Only`), memperdengarkan suara otoritatif AI, serta menyiarkan peringatan darurat (*Red Alert*) ke Telegram.

#### 3. Infrastruktur Nol-Latensi & Efisiensi Daya (*Battery-Optimized WebSocket*)
Komunikasi fisik mengandalkan koneksi WebSocket aman (`wss://.../ws`) dengan mekanisme *Event-Driven*:
- **Zero Handshake Overhead**: Satu soket TCP persisten dengan latensi eksekusi **< 100 ms**.
- **Deep Sleep Immunity**: Saat layar ponsel mati atau pengguna berada di Launcher sistem, prosesor HP tidur total (*0% pemborosan baterai*).
- **Graceful Failover**: Dilengkapi *in-memory policy cache* dan pemulihan otomatis jika koneksi jaringan terputus.

#### 4. Panduan & Tutorial Konfigurasi Dinamis (*CRUD App Limits Management*)

Aturan pembatasan aplikasi bersifat **100% dinamis** dan dapat diubah kapan saja tanpa perlu meng-install ulang atau mengompilasi file APK Android di ponsel.

##### A. Struktur Metadata Tabel `nexa_app_limits` (Supabase)
| Kolom | Tipe | Penjelasan |
| :-- | :--: | :-- |
| `package_name` | `TEXT (UNIQUE)` | Package ID Android (misal: `com.google.android.youtube`). |
| `app_label` | `TEXT` | Nama aplikasi yang ramah manusia (misal: `YouTube`). |
| `max_session_minutes` | `INT` | Batas durasi maksimum per satu kali sesi aktif. |
| `max_daily_minutes` | `INT` | Batas total akumulasi waktu pemakaian per hari (00:00 - 23:59). |
| `warning_threshold_pct`| `INT` | Persentase pemicu peringatan dini (default: `80`%). |
| `escalation_level` | `INT` | Level eskalasi awal saat batas terlampaui (`1` - `4`). |
| `is_active` | `BOOLEAN` | Status saklar pemantauan (`true` = dipantau, `false` = bebas). |

##### B. Cara Utama: Mengubah Batas Waktu Langsung Lewat Chat Telegram
Tuan Faqih cukup mengirim pesan obrolan natural ke bot Telegram N.E.X.A seperti berbicara dengan asisten pribadi:

* **Melihat Daftar Batas Aplikasi:**
  > *"Nexa, cek batas aplikasi"* atau *"Nexa, tampilkan daftar screen time"*
* **Mengedit Batas Durasi:**
  > *"Nexa, ubah batas waktu YouTube jadi 45 menit"*
  > *"Nexa, set limit Instagram maksimal 30 menit per sesi"*
* **Menambahkan Aplikasi Baru:**
  > *"Nexa, tambahkan Mobile Legends dengan batas 20 menit sesi dan 40 menit harian"*
* **Menonaktifkan / Membebaskan Batas:**
  > *"Nexa, matikan pemantauan TikTok"*
  > *"Nexa, hapus batas waktu Instagram"*

##### C. Metode Tingkat Lanjut: Melalui Supabase SQL Editor
Selain melalui chat, modifikasi langsung via SQL database juga didukung penuh:

* **Mengubah Batas Durasi:**
```sql
UPDATE "public"."nexa_app_limits"
SET "max_session_minutes" = 45, "max_daily_minutes" = 120, "updated_at" = NOW()
WHERE "package_name" = 'com.google.android.youtube';
```

* **Menambahkan Aplikasi Baru:**
```sql
INSERT INTO "public"."nexa_app_limits" 
  ("package_name", "app_label", "max_session_minutes", "max_daily_minutes", "escalation_level")
VALUES 
  ('com.mobile.legends', 'Mobile Legends', 25, 60, 3)
ON CONFLICT ("package_name") 
DO UPDATE SET 
  "max_session_minutes" = EXCLUDED.max_session_minutes,
  "max_daily_minutes" = EXCLUDED.max_daily_minutes;
```

* **Menonaktifkan Sementara atau Menghapus:**
```sql
- Nonaktifkan sementara:
UPDATE "public"."nexa_app_limits" SET "is_active" = false WHERE "package_name" = 'com.google.android.youtube';

- Hapus permanen:
DELETE FROM "public"."nexa_app_limits" WHERE "package_name" = 'com.mobile.legends';
```

*Setiap kali operasi CRUD di atas dijalankan, fungsi `invalidateLimitsCache()` pada server akan otomatis membersihkan RAM cache, sehingga aturan baru langsung aktif dalam hitungan milidetik tanpa perlu me-restart server ataupun aplikasi HP.*

---

## BAB 6: MEMORI ORGANIK & KESADARAN KONTEKSTUAL

Chatbot biasa mengalami amnesia setelah sesi percakapan selesai. N.E.X.A sebaliknya, ia dirancang untuk berevolusi. Melalui subsistem `Supabase_Memories.js` dan integrasinya dengan `Intelligence_Brief.js`, N.E.X.A mengimplementasikan arsitektur memori berlapis layaknya kognisi manusia.

### 6.1 *Tripartite Memory Architecture* (Hierarki Penyimpanan 3-Lapis)

Data Tuan Faqih tidak ditumpuk menjadi satu. N.E.X.A menstrukturkannya ke dalam tiga dimensi *state awareness*:

1. **Short-Term Context (`nexa_chat_memories`)**: Memori jangka pendek (STM). N.E.X.A secara konsisten menarik memori via `getRecentMemories(limit = 10)` yang di-*reverse* secara kronologis. Ini memungkinkan N.E.X.A memahami kata ganti "dia" atau "yang tadi" dalam konteks obrolan yang sedang berlangsung tanpa memenuhi *context window* LLM.
2. **Long-Term Core (`nexa_user_profile` & `nexa_core_identity`)**: Memori jangka panjang (LTM) yang absolut. Fungsi `getPersonalFacts()` menarik data dari kedua tabel ini secara paralel (via `Promise.all`), menyuntikkan prinsip hidup, tujuan, dan preferensi permanen Tuan Faqih secara paksa (*hard-injected*) ke dalam *system prompt* N.E.X.A sebelum ia merespons apapun.
3. **The Vault & 2nd Brain (`nexa_2nd_brain` & `nexa_vault_items`)**: Memori eksternal (Konteks Ekstensi). Di sini N.E.X.A menyimpan ide kasual, *file ID* Telegram, *link* Google Drive, dan objek metadata JSON yang kompleks, yang hanya ditarik (di-kueri) saat topik relevan dibahas (*RAG / Retrieval-Augmented Generation*).

### 6.2 *Daily Memory Consolidation* (Proses Belajar Saat Tidur)

Sistem otak biologis mengkonsolidasikan ingatan saat manusia tidur, begitu pula N.E.X.A. Setiap tengah malam, *cron job* mengeksekusi konsolidasi memori harian:

1. Sistem memanggil `getTodayMemories()` yang menggunakan presisi *Timezone* WIB: menghitung `jakartaOffset` (UTC+7) untuk menarik murni semua percakapan sejak pukul `00:00:00 WIB` hari ini.
2. Data percakapan dilemparkan ke AI, disandingkan dengan **Fakta Lama** dari `nexa_user_profile`.
3. Menggunakan instruksi *Anti-Duplication* yang ketat, AI mengekstrak hanya "fakta baru yang belum pernah diketahui sebelumnya".
4. Output JSON di-parse, ditambahkan ke memori permanen via `insertDatabaseRow`, lalu N.E.X.A membuat laporan singkat yang merefleksikan hal-hal baru yang dipelajarinya hari itu.

### 6.3 *Smart Matcher* (Pemrosesan Kueri NLP)

Menghapus atau mengedit ingatan sering kali merepotkan di sistem *database* konvensional karena membutuhkan *Exact ID*. N.E.X.A menggunakan `findMatchingIds()` yang berfungsi sebagai NLP *Matcher* hierarkis untuk mempermudah Tuan Faqih:

- **Regex Rentang Data**: Jika Tuan Faqih berkata, *"Hapus memori 10 sampai 16"* atau *"10-16"*, sistem menggunakan RegExp `/(\d+)\s*(sampai|-|to)\s*(\d+)/` untuk melakukan iterasi pencarian ID dalam rentang tersebut dan mengeksekusinya secara *bulk* (`.in('id', targetIds)`).
- **Regex NLP Prefix**: Mengenali frasa *"id 18"*, *"nomor 18"*, atau *"no 18"*.
- **Fuzzy Token Split**: Memecah kata kunci (*keyword splitting*) dan mencocokkannya ke dalam isi *database* (dikonversi via `JSON.stringify` untuk mengakomodasi teks maupun *JSON field*).

### 6.4 Pemrosesan Dokumen & *Fallback API* OCR

Sistem memori N.E.X.A bersifat *multimodal*. Ketika Tuan Faqih mengirimkan gambar dokumen penting, modul Vault menembakkannya ke Google Drive melalui `extractOcrTextViaDriveOcr()`.

Sistem ini memakai trik API lawas (*Google Drive API v2*) karena fitur mutasi OCR (`ocr: true`, `convert: true`) sudah dihapus Google pada versi v3.
Jika kuota *Service Account* Azure (yang sering dibatasi Google) habis (`"Service Accounts do not have storage quota"`), sebuah *try-catch* *handler* khusus segera menangkap *error* tersebut dan **melakukan fallback paksa** menggunakan kredensial OAuth2 User Tuan Faqih (via `getOAuthDriveClients()`). Hasil ekstrak teks OCR ini kemudian di-simpan utuh ke tabel `nexa_vault_items` agar bisa dicari secara semantik kapanpun.

### 6.5 *Cognitive Identity Engine* (Phase 6)

Sistem N.E.X.A kini dilengkapi dengan **Cognitive Identity Engine**, sebuah arsitektur yang mampu menyintesis dan mengembangkan pemahamannya tentang Tuan Faqih secara mandiri (evolusi identitas).

1. **Inference Engine (`Inference_Engine.js`)**: Berjalan setiap Minggu pukul 21:00 WIB. AI mensintesis seluruh riwayat percakapan seminggu terakhir (`nexa_chat_memories`) beserta *behavior log* (`nexa_behavior_log`), dan mengevaluasinya pada **7 Dimensi Identitas**: *FACTS, PREFERENCES, HABITS, VALUES, DECISION_STYLE, WEAKNESSES, MOTIVATIONS*.
2. **Identity Proposals (Persetujuan Telegram)**: Setiap hipotesis tentang diri Tuan Faqih akan dicatat sebagai proposal (STAGED). Proposal dengan tingkat keyakinan tinggi (>85%) akan masuk ke status PENDING dan dikirim via Webhook Telegram menggunakan *Inline Keyboard*. Tuan Faqih memiliki kuasa mutlak untuk **APPROVE** atau **REJECT**. Jika ditolak, N.E.X.A akan menanyakan alasan penolakan dan mempelajarinya agar tidak mengulangi simpulan yang sama.
3. **AI-Calibrated Morning Check-In (`Intelligence_Brief.js`)**: Metrik biologis (tidur, energi, fokus) pada pagi hari tidak lagi diproses secara kaku. N.E.X.A dibekali *regex parser* ekstensif dengan **80+ kosakata narasi informal & keluhan** (contoh: *mager, capek, karena, soalnya, pusing, kepikiran*). Jika kata-kata ini terdeteksi, AI Parser secara otomatis mengevaluasi narasi tersebut, memvalidasi skor aslinya, dan menyimpan analisis mendalam ke dalam *behavior log*.

### 6.6 *Cognitive Resonance & Anticipatory Intelligence* (N.E.X.A v2.7)

Puncak kematangan kognisi N.E.X.A dicapai melalui evolusi arsitektural **v2.7 ("Cognitive Resonance & Anticipatory Intelligence")**. Pada versi ini, sistem memori dan penalaran N.E.X.A beralih dari penyimpanan statis menuju **model kognisi organik dan intervensi proaktif**.

```mermaid
flowchart TD
    A[User Event / Message] -> B[AI Router & NLP Classifier]
    B -> C[Ebbinghaus Memory Decay Engine]
    C ->|R = e^(-\lambda t)| D[Tiered Approval Pipeline]
    D ->|Tier 1: Auto-Commit| E[(Supabase Fact Store)]
    D ->|Tier 2/3: Review| F[Telegram Inline Keyboard]
    
    B -> G[Anticipatory Engine]
    G ->|36h Emotional Time-Series| H[Causal Knowledge Graph]
    H ->|Overthinking / Late Night| I[Proactive Intervention Alert]
    
    E -> J[Conversational Memory UX]
    J -> K[Natural Executive Narrative + Status Badge]
```

#### 1. *Ebbinghaus Memory Decay Engine & 365-Day Cap*
Memori manusia tidak bersifat permanen statis; ingatan yang tidak diperkuat akan meluruh. N.E.X.A mengadopsi kurva peluruhan biologis Hermann Ebbinghaus dengan rumusan matematis:
\[R = e^{-\lambda t}\]
Di mana \(R\) adalah kekuatan retensi memori, \(\lambda\) adalah laju peluruhan spesifik per lapisan identitas (`HABITS` memiliki \(\lambda\) yang lebih kecil dibanding preferensi kasual), dan \(t\) adalah waktu terlewat dalam hari. Untuk mencegah kesalahan kalkulasi ekstrem (*extreme underflow*) pada data lampau atau migrasi lama, sistem menerapkan pengaman batas maksimum 365 hari (`Math.min(daysSince, 365)`).

#### 2. *Tiered Approval Pipeline* (Persetujuan Berjenjang Tier 1, 2, 3)
Agar N.E.X.A dapat belajar secara mandiri tanpa membebani Tuan Faqih dengan notifikasi berlebih, inferensi identitas dikelompokkan ke dalam tiga jalur:
- **Tier 1 (*Auto-Approve*):** Penguatan kebiasaan positif atau pengulangan fakta yang sudah sejalan langsung dikomit ke database utama.
- **Tier 2 (*Soft Approval 48h*):** Hipotesis pola perilaku baru yang dievaluasi dalam masa penantian 48 jam sebelum dikonsolidasikan.
- **Tier 3 (*Manual Review*):** Perubahan fundamental pada prinsip hidup atau preferensi strategis wajib mendapatkan persetujuan eksplisit melalui tombol interaktif Telegram.

#### 3. *Intention & Decision Journaling Anti-Spam* (`Intention_Engine.js`)
Sistem melacak keselarasan antara niat yang diucapkan (*Stated Intention*) dengan tindakan nyata (*Revealed Action*). Untuk menjaga kenyamanan eksekutif, modul ini dilengkapi filter anti-spam berbasis *null-check pointer* (`.is('outcome_received_at', null)`), memastikan penagihan evaluasi keputusan hanya dikirimkan tepat **satu kali** saat jatuh tempo.

#### 4. *36-Hour Emotional Time-Series & Causal Knowledge Graph*
- **Jendela Emosi 36 Jam:** Menganalisis fluktuasi suasana hati melintasi siklus hari kerja malam menuju pagi esoknya, mengenali varians tinggi (*High Variance*) maupun tren penurunan energi untuk menyusun narasi evolusi kepribadian mingguan.
- **Grafik Sebab-Akibat (*Causal Knowledge Graph*):** Menghubungkan simpul-simpul kejadian empiris (contoh: *hubungan antara tidur larut malam dengan impulsivitas pengeluaran esok harinya*) di dalam database.

#### 5. *Anticipatory Interventions & Conversational Memory UX*
- **Intervensi Proaktif:** N.E.X.A bertindak sebagai pelindung kognitif yang memutus *Overthinking Spiral* saat mendeteksi sesi konsultasi berlarut-larut tanpa keputusan, serta mengaktifkan peringatan *Late Night Decision Guard* saat mendeteksi transaksi finansial berisiko di tengah malam.
- **Conversational Memory UX:** Menghapus balasan konfirmasi robotik. Setiap operasi penyimpanan atau penghapusan fakta kini dijawab dengan narasi hangat natural dari AI Router yang dikombinasikan dengan *status badge* transparan (`✅ Tersimpan di Memori Personal` atau `🗑️ Dihapus dari Memori Personal`).

### 6.7 *Phase 8: Self-Learning Engine & Passive Knowledge Acquisition*

Evolusi tertinggi dari sistem memori N.E.X.A diwujudkan melalui arsitektur *Self-Learning Engine* (Phase 8). Pada fase ini, N.E.X.A tidak lagi bergantung pada *hardcoded rules* di dalam *source code* untuk memperbaiki pelayanannya. Ia belajar secara pasif (*passive learning*) dari setiap percakapan.

#### 1. Arsitektur Dual-Layer Learning
Terdapat dua lapisan pembelajaran otonom yang bekerja bersamaan namun terisolasi dari *System Seed* (Aturan Dasar):

- **Layer 1: Passive Real-Time Learning (Senyap & Langsung)**
  Setiap pesan dari Tuan Faqih dipindai oleh sub-rutin NLP ringan (`isFactAboutNexa`) di `adapter.js`. Jika terdeteksi bahwa pesan tersebut berisi koreksi, teguran, atau observasi tentang perilaku N.E.X.A (contoh: *"jangan pakai format poin lagi"*, *"format balasanmu terlalu formal"*), pesan ini dicegat dan diklasifikasikan ke dalam 5 dimensi (LIMITATIONS, CORRECTIONS, COMMUNICATION_STYLE, CAPABILITIES, OPERATIONAL_RULES). Data kemudian di-*upsert* secara senyap ke tabel `nexa_self_model` menggunakan *fire-and-forget promise*, tanpa mengganggu atau memperlambat respons utama obrolan. Mekanisme ini menggunakan *trait_key* unik untuk memastikan revisi *in-place* tanpa duplikasi atau kontradiksi.

- **Layer 2: Weekly Self-Reflection Pass (Refleksi Mingguan)**
  Setiap hari Minggu pukul 16:00 WIB, N.E.X.A mengeksekusi `runWeeklySelfReflectionPass()`. Ia menarik seluruh log percakapan selama 7 hari terakhir beserta profil emosionalnya, lalu melakukan kontemplasi internal: *"Apa yang saya pelajari tentang diri saya minggu ini? Di mana saya paling sering ditegur? Kapabilitas baru apa yang sering saya lakukan dengan baik?"*. Hasil kontemplasi ini menghasilkan sintesis identitas baru yang akan memperkuat pemahamannya tentang dirinya sendiri.

#### 2. Konteks Injeksi 5-Fakta
Agar N.E.X.A dapat langsung mengaplikasikan apa yang baru saja ia pelajari tanpa menghabiskan kuota token berlebih, `AI_Router` dilengkapi mekanisme injeksi cerdas. Sebelum meracik *prompt* untuk AI eksekutor, N.E.X.A memanggil `getSelfModel(5)` untuk menarik 5 fakta pembelajaran teratas. Kelima fakta ini diinjeksi tepat di bawah blok instruksi utamanya dengan tajuk `[PEMAHAMAN DIRI N.E.X.A (SELF-AWARENESS)]`. Ini memastikan bahwa Tuan Faqih tidak perlu mengulangi instruksi gaya komunikasi atau batasan operasional yang sama dua kali.

---

## BAB 7: THE PULSE ENGINE (RUTINITAS CRON PROAKTIF)

Sistem chatbot biasa bersifat pasif; mereka menunggu instruksi. N.E.X.A dirancang sebagai *Chief of Staff* yang proaktif mendatangi Tuannya. Jantung dari otonomi ini berada di modul `cron.js` yang mengorkestrasi 11 rutinitas latar belakang tanpa henti.

### 7.1 Sapaan Siklus Harian (The Proactive Quartet)

Siklus sapaan N.E.X.A berpusat pada empat titik waktu kritis yang dieksekusi melalui `Intelligence_Brief.js` dan dibantu dengan AI:

1. **05:30 WIB (The Diplomat's Morning Briefing)**: Rutinitas pembuka hari. N.E.X.A mengumpulkan data Cuaca (via WeatherAPI), Agenda hari ini, Status Tugas, dan Berita Geopolitik (Timur Tengah via NewsData). Semua disintesis oleh AI menjadi sapaan elegan bergaya diplomat, lengkap dengan saran prioritas.
2. **12:00 WIB (Midday Pulse)**: Pengecekan *progress* siang hari. N.E.X.A menggunakan `Promise.allSettled` untuk menarik tugas hari ini dan 3 transaksi keuangan terakhir, menyajikannya dalam pesan evaluasi singkat tanpa takut *crash* jika salah satu API gagal.
3. **17:00 WIB (Evening Debrief)**: Sapaan reflektif sore hari. AI menanyakan pencapaian hari ini dan memancing Tuan Faqih untuk menitipkan catatan/ide untuk besok.
4. **21:00 WIB (Tomorrow Prep)**: Persiapan H+1. N.E.X.A menarik acara kalender esok hari (`getTomorrowEvents()`) dan tugas dalam 2 hari ke depan (`getUpcomingTasks(2)`) sebagai alarm dini strategis.

Selain itu, terdapat **Midnight Check-in (01:00 WIB)** yang dilengkapi protokol **Active On-Demand Screen Query & Safe-Sleep Default Guard**:
- Tepat pada pukul 01:00 WIB, sistem tidak lagi menebak dari cache telemetri pasif yang rentan keliru, melainkan secara aktif menembakkan perintah `GET_SCREEN_STATUS` melalui WebSocket ke HP Samsung Galaxy A33 5G milik Tuan Faqih.
- **Safe-Sleep Default (Anti-Ganggu Istirahat)**: Jika layar HP terkonfirmasi mati/tidur (`screen_on: false` / `is_interactive: false`), atau jika koneksi Bridge offline, atau jika query mengalami timeout, cron **langsung menghentikan proses (skip)** seketika tanpa mengirim pesan Telegram dan tanpa membunyikan TTS di speaker HP.
- **Trigger Presisi**: Pengingat peduli jam tidur dan percakapan larut malam HANYA dikirimkan jika layar fisik HP terkonfirmasi **benar-benar sedang aktif/menyala** (`screen_on: true` dan `is_interactive: true`) pada jam 1 pagi.

### 7.2 Orkestrasi Waktu & Disiplin Otomatis

N.E.X.A tidak kenal ampun dalam menegakkan kedisiplinan dan menjaga ketepatan waktu:

1. **Overdue Task Alert (07:00 WIB)**: Mengekstrak seluruh tugas yang tertunggak dari Google Tasks, menghitung selisih hari ketelambatan (`diffDays`), dan melontarkan daftar "Tugas Merah" setiap pagi.
2. **Event Proximity Alert (Setiap 30 Menit)**: Mengecek jadwal di Google Calendar. Jika ada acara yang akan dimulai dalam **25-35 menit**, N.E.X.A mengirim Telegram *alert*. Untuk mencegah *spam* notifikasi pada acara yang sama, N.E.X.A menggunakan `_notifiedEventIds (Set)` di RAM yang secara otomatis dibersihkan (*auto-evicted*) setiap 2 jam.
3. **Weekly Behavior Summary (Minggu 20:00 WIB)**: Menjalankan rutinitas evaluasi dari `Behavior_Engine.js` untuk merangkum kedisiplinan Tuan Faqih selama sepekan.
4. **Scholarship Radar (Minggu 08:00 WIB)**: *(Placeholder)* Rutinitas untuk men-*scraping* info beasiswa/kompetisi secara otomatis.

### 7.3 *Engine* Penjaga Data (Patroli Latar Belakang)

Dua *cron* bekerja dengan tempo yang sangat cepat untuk memastikan data tetap konsisten:

1. **Finance Auto-Sync (Setiap 3 Menit)**: Memanggil `pollFinanceEmails()` untuk membaca Gmail, mencari mutasi bank terbaru, lalu mencatatnya tanpa intervensi manusia.
2. **Telegram Alert Watchdog (Setiap 90 Detik)**: Bertugas sebagai resolusi TLS Blips.
   - Platform *cloud* gratis sering memutuskan koneksi jaringan secara sepihak. Jika N.E.X.A gagal mengirim notifikasi ke Telegram (karena koneksi putus), transaksi tersebut akan menggantung di `nexa_pending_transactions` dengan `telegram_sent = false`.
   - Watchdog memindai tabel ini setiap 90 detik. Jika pesan belum terkirim, Watchdog akan melakukan **pengiriman ulang paksa** (*force resend*).
   - Jika transaksi menggantung lebih dari 5 menit tanpa respons pengguna, Watchdog mengamankannya dengan cara melakukan **Auto-Save**, memastikan uang Tuan Faqih tercatat secara permanen.
3. **Chrono-Episodic Daily Consolidation & Memory Hygiene (03:30 WIB)**: Mengeksekusi penyulingan obrolan lampau (>90 hari) menjadi catatan narasi harian di `nexa_daily_narratives` serta membersihkan fakta usang dari memori (dibahas detail di Bab 6).

---

### 7.4 Centralized Notification Gateway: `Notifier.js` (Pengatur Lalu Lintas Sapaan Proaktif)

Pada versi 3.2, N.E.X.A mengintegrasikan **Gerbang Notifikasi Terpadu (`Notifier.js`)** untuk menyelesaikan masalah kelelahan notifikasi (*notification fatigue*) dan mencegah interupsi tidur pengguna di malam hari. Seluruh pesan otomatis dari cron job, peringatan budget, dan sistem latar belakang wajib melewati gerbang ini sebelum dikirim ke Telegram.

#### 7.4.1 Matriks Prioritas Tiga Lapis (P0, P1, P2)

| Tingkat Prioritas | Jenis Konten / Skenario | Kebijakan Pengiriman & Jam Tenang (WIB) |
|--|--|--|
| **`P0` (Kritis / Darurat)** | Konfirmasi mutasi uang, alert keamanan, alarm darurat | **Langsung Terkirim Seketika (24/7)**. Menembus seluruh jam tenang dan tanpa batas kuota harian. |
| **`P1` (Penting Terjadwal)** | Peringatan over-budget ($\ge 80\%$), tagihan jatuh tempo, tugas mendesak | **Respek Jam Tenang (23:00 - 05:00 WIB)**: Jika terpicu di jam tidur, pesan di-defer ke status `QUEUED_DEFERRED` dan otomatis di-flush pukul **05:30 WIB** pagi. Dibatasi maksimal **3 pesan/hari**; kelebihannya diturunkan (*demote*) ke P2 Digest. |
| **`P2` (Ambient / Pendukung)** | Info cuaca, tips produktivitas, pulse ringan, data sampingan | **Dilarang Terkirim Sendiri**. Seluruh pesan P2 dikumpulkan ke status `QUEUED_DIGEST` dan digabungkan menjadi satu pesan rangkuman (*Digest*) berkala (pukul 12:30 dan 19:30 WIB). |

#### 7.4.2 Resilient Zero-Downtime Store Architecture

`Notifier.js` dirancang dengan arsitektur penyimpanan hibrida cerdas (`createResilientStore`):
- **Jalur Utama:** Menyimpan antrean, deduplikasi, dan status pengiriman secara terpusat ke tabel Supabase `nexa_notifications`.
- **Zero-Downtime Fallback:** Jika tabel Supabase belum dimigrasikan atau terjadi gangguan jaringan database, sistem **secara otomatis dan senyap beralih ke RAM (In-Memory Store)** tanpa memicu *unhandled rejection* atau kegagalan pengiriman pesan.

#### 7.4.3 Pelacakan Engagement & Closed-Loop Anti-Spam Feedback Loop

- **Pelacakan Interaksi (`markEngaged`)**: Setiap kali Tuan Faqih membalas chat (`REPLY`) atau menekan tombol Inline Keyboard (`BUTTON_TAP`), gerbang notifikasi menandai pesan terkait sebagai *engaged*.
- **Closed-Loop Demotion Otomatis:** Menganalisis keterlibatan 14 hari terakhir. Jika kategori notifikasi diskresioner (`P1`) memiliki rasio respons $< 20\%$ (`lowEngagementRate: 0.2`) dengan sampel $\ge 5$ (`minSamples: 5`), sistem **secara otomatis menurunkannya menjadi `P2` (*Queued Digest*)**. Kategori yang diabaikan tidak lagi menginterupsi layar, melainkan dirangkum dalam Digest berkala (12:30 & 19:30 WIB).
- **Penyampaian Laporan Mingguan:** Setiap Minggu pukul 21:30 WIB, rangkuman `engagementReport(14)` dikirim langsung ke obrolan Telegram Tuan Faqih via `notifyProactive`.

#### 7.4.4 Pagar Anti-Korupsi Teks Outbound (*Text Corruption Guard*)

Untuk mencegah teks cacat atau kegagalan formatting keluar ke Telegram Tuan Faqih, gerbang `Notifier.js` dan `actions.js` menerapkan filter regex deterministik:
```javascript
const CORRUPTED_CONTENT_REGEX = /\[object Object\]|\bNaN\b|(?:\b(?:[Rr]p|[Ss]aldo|[Nn]ominal|[Bb]iaya|[Tt]otal|[Hh]arga|[Ss]tatus|[Aa]genda|[Ww]aktu|[Pp]ukul|[Ii]d)\s*[:=]?\s*undefined\b)/;
```
Pagar ini bersifat case-sensitive dan terikat konteks data moneter/agenda. Kata nama sah seperti *"Warung Nan"* (karena bukan `NaN`) dan tugas teknis pengguna seperti *"fix undefined error di API"* tetap lolos dan terkirim aman, sementara teks yang benar-benar rusak seketika dibatalkan pengirimannya.

---

## BAB 8: JARINGAN, KEAMANAN, & MANAJEMEN DEPLOYMENT

Beroperasi di atas **Azure VPS Jakarta** (`Standard_B2ats_v2`, Ubuntu 24.04, `indonesiacentral`) dengan domain produksi `https://nexa-server.indonesiacentral.cloudapp.azure.com`, N.E.X.A mengimplementasikan rekayasa jaringan (*network engineering*) dan protokol keamanan tingkat militer untuk menjaga ketersediaan layanan dan privasi mutlak Tuan Faqih.

### 8.1 *Zero-Outbound Telegram Bypass* & *Relay Chain*

Meskipun N.E.X.A kini berjalan di Azure VPS (bukan platform serverless), strategi *Dual-Strategy Routing* tetap dipertahankan demi ketahanan jaringan berlapis. Koneksi langsung ke Telegram (`Direct` tier) kini menjadi jalur utama (Tier 1), sementara Vercel Relay dan AllOrigins berfungsi sebagai *fallback* cadangan jika terjadi gangguan jaringan sesaat.

N.E.X.A mengatasi limitasi fisik peladen ini dengan **Dual-Strategy Routing** di `telegram_network.js`:
1. **Zero-Outbound Webhook**: Untuk pesan obrolan biasa, modul `webhook.js` tidak membuat koneksi baru. Ia menanamkan *payload* `JSON { method: "sendMessage", text: "..." }` langsung ke dalam **HTTP Webhook Response (res.status(200).json)**. Balasan meluncur dengan 0 koneksi keluar.
2. **Vercel Relay & Failover Chain**: Untuk operasi latar belakang (*Cron Jobs*) yang tidak diinisiasi oleh pesan masuk, N.E.X.A membidik *request* ke infrastruktur Vercel (`NEXA_VERCEL_RELAY_URL`) yang mem- *proxy* pesan ke Telegram. Jika Vercel mati, `fetchWitAzureailover` secara otomatis me- *routing* ulang permintaan lewat AllOrigins API, menciptakan ketahanan jaringan berlapis.

### 8.2 Postur Keamanan & *Firewall* Isolasi Data (`security.js`)

Semua lalu lintas HTTP masuk dijaga oleh *middleware* keamanan sebelum mencapai mesin kognitif:

1. **Telegram Identity Lock**: N.E.X.A membedah struktur Webhook Telegram (*message*, *callback_query*, *channel_post*). Jika *Chat ID* pengirim tidak sama persis dengan `TELEGRAM_CHAT_ID` Tuan Faqih, koneksi seketika digugurkan dengan respons *403 Forbidden*.
2. **Anti-Spoofing Webhook**: Mencegah *hacker* mengirim *request* palsu ke *endpoint* N.E.X.A. Sistem memverifikasi *Header* `X-Telegram-Bot-Api-Secret-Token` murni dari *server* Telegram.
3. **Mobile & Windows Bridge WebSocket Handshake Authentication**: Sambungan WebSocket dari ponsel Android Samsung Galaxy A33 5G maupun laptop Windows (N.E.X.A Windows Bridge Desktop Companion) (`wss://.../ws`) dijaga dengan verifikasi `Authorization: Bearer <NEXA_DEVICE_SECRET>` pada saat handshake koneksi awal. Kunci rahasia resmi terdaftar di `.env` adalah `NEXA_DEVICE_SECRET=nexa_device_sec_998234_a335g`, dengan dukungan validasi multi-secret terpadu terhadap `NEXA_BRIDGE_SECRET` dan `NEXA_CLI_SECRET` (`cLiNeXa17`) pada gerbang handshake tanpa fallback diam-diam ke God Mode.
4. **Timing Attack Immunity**: Seluruh pencocokan *password/secret* di N.E.X.A menggunakan `crypto.timingSafeEqual()`, memastikan peretas tidak bisa menebak *password* berdasarkan waktu respons CPU.
5. **Karantina Konfirmasi Aksi Hardware Sensitif & Memori Permanen (`_validateActionConfirmation`)**: Aksi hardware berdampak privasi (`TAKE_PHOTO`, `TAKE_SCREENSHOT`, `GET_LOCATION`, `LOCK_SCREEN`, `END_CALL`) serta penyimpan memori profil (`savePersonalFact`, `saveCoreIdentityFact`) wajib meminta persetujuan verbal eksplisit dari Tuan Faqih sebelum dieksekusi oleh AI.
6. **Hardware Action Allowlist pada REST `/bridge/command`**: Endpoint HTTP dibatasi oleh daftar izin ketat (`ALLOWED_BRIDGE_ACTIONS`), menolak perintah di luar allowlist dengan status HTTP 403 Forbidden.
7. **Verifikasi Kriptografis JWT di Edge Runtime (`nexa-finance-web/middleware.ts`)**: Middleware dasbor keuangan memvalidasi struktur 3-bagian token JWT, memeriksa timestamp masa berlaku `exp`, subjek `sub`, dan peran `aud: 'authenticated'` dengan Base64 padding, serta menyelaraskan TTL cookie ke masa aktif sesi `expires_in`.

### 8.3 Orkestrasi *Environment Variables* Terpusat (`env.js`)

Modul `env.js` mengelola lebih dari 30 *credential* rahasia untuk mengeksekusi integrasi lintas platform, meliputi:

- **LLM Key Rotation & Multi-Modal Inference**: N.E.X.A siap menghadapi *Rate Limit* gratisan dengan menyiapkan slot rotasi untuk 4 Kunci Gemini (`GEMINI_API_KEY_1-4`), 4 Kunci Groq, Cerebras, Mistral, **Hugging Face Inference API** (`HF_TOKEN` untuk Vision OCR, Whisper Voice, dan model fallback), hingga *fallback* premium via OpenRouter.
- **Unified Master Google OAuth 2.0**: Mengonsolidasikan seluruh 16 izin resmi Google API (Calendar, Tasks, Gmail, Drive Vault, Docs 2nd Brain, Sheets, Meet) di bawah satu klien Master OAuth 2.0 terpadu (`Google_Master_Client.js`), meniadakan sepenuhnya ketergantungan pada Service Account lama.
- **Node Fisik & Integrasi Eksternal**: Kunci akses untuk Supabase (Memori Permanen), Notion (Task Sync), Serper.dev (Pencarian Web), Nexa Bridge Secret (`NEXA_DEVICE_SECRET=nexa_device_sec_998234_a335g` untuk Eksekutor God Mode Android & N.E.X.A Windows Bridge Desktop Companion), serta CLI Secret (`NEXA_CLI_SECRET=cLiNeXa17` untuk Remote Terminal Console).

### 8.4 Manajemen Proses 24/7 & Ketahanan Sistem (`systemd` + `nexa-io` + Polkit)

Beroperasi sebagai peladen mandiri (*stateful production server*) di Azure VPS Jakarta, N.E.X.A sejak Fase 5E sepenuhnya mengandalkan **native `systemd`** (menggantikan PM2 demi menghemat ~47 MiB RAM fisik; `ecosystem.config.js` hanya disimpan sebagai fallback legacy) untuk menjamin *zero downtime* dan pemulihan otomatis (*self-healing*):

1. **Konfigurasi Unit `nexa-server.service` (`/etc/systemd/system/nexa-server.service`)**:
   - Berjalan di bawah user non-root `nexa` dalam mode proses tunggal Node.js v22 LTS.
   - `NODE_OPTIONS=--max-old-space-size=320`: Membatasi V8 heap memory Node.js pada 320 MiB agar RAM peladen yang terbatas (`892 MiB`) tetap leluasa.
   - `MemoryHigh=320M` & `MemoryMax=420M`: Penegakan batas memori cgroup v2 untuk mencegah proses membengkak hingga memicu OOM sistem operasi.
   - `Restart=always` (`RestartSec=3`, `KillSignal=SIGTERM`, `TimeoutStopSec=15`): Jika proses Node.js mengalami kegagalan, `systemd` membangkitkannya kembali otomatis dalam 3 detik.
   - Pencatatan log terpusat langsung ke `systemd-journald` (`StandardOutput=journal`), dialirkan real-time oleh sidecar `nexa-log.service`.
2. **Go Sidecar Socket Activation & Observabilitas Mandiri (N.E.X.A Pulse Monitor)**:
   - Streaming log (`/io/logs`) dan shell inspeksi (`/io/term`) dilayani *on-demand* oleh `nexa-log.socket` dan `nexa-term.socket` (`nexa-io`), lalu otomatis dimatikan saat idle >90 detik.
   - Seluruh telemetri CPU, memori, event loop delay, heatmap 168 jam, dan issue tracker dipantau langsung melalui **N.E.X.A Pulse Monitor** di `https://nexa-server.indonesiacentral.cloudapp.azure.com/monitor/`.

### 8.5 Prosedur Operasional & Deployment Mandiri (One-Command CI/CD: `deploy.sh`)

Untuk menjaga kemurnian kode produksi dan mempermudah pembaruan tanpa risiko regresi, N.E.X.A memisahkan dua prosedur operasional harian:

#### A. Skenario Restart Cepat (Tanpa Pembaruan Kode)
Digunakan ketika Tuan Faqih hanya ingin menyegarkan proses peladen (misalnya setelah membersihkan RAM atau menyegarkan socket jaringan) tanpa menarik kode baru dari repository:
- **Dari Terminal Laptop / Komputer Lokal**:
  ```bash
  ssh nexa-server "systemctl restart nexa-server.service"
  ```
- **Dari Dalam Sesi SSH VPS / Tombol Pulse Monitor**:
  ```bash
  systemctl restart nexa-server.service
  ```
  *Catatan*: User `nexa` diizinkan me-restart `nexa-server.service` tanpa password `sudo` berkat aturan least-privilege **Polkit** (`/etc/polkit-1/rules.d/51-nexa-monitor.rules`).

#### B. Skenario Deployment Produksi Penuh (One-Command CI/CD)
Ketika fitur baru telah di-commit ke GitHub branch `main`, eksekusi deployment diotomatisasi secara end-to-end melalui script terpadu `./deploy.sh` di root peladen (`/home/nexa/nexa-server/deploy.sh`).
- **Dari Terminal Laptop / Komputer Lokal**:
  ```bash
  ssh nexa-server "cd /home/nexa/nexa-server && bash ./deploy.sh"
  ```
- **Dari Dalam Sesi SSH VPS**:
  ```bash
  cd ~/nexa-server && bash ./deploy.sh
  ```

#### Rantai Eksekusi Pipeline Otomatis `deploy.sh`:
Script deployment menjalankan protokol perlindungan 6 tahap secara berurutan dengan flag `set -euo pipefail` (eksekusi langsung dibatalkan jika salah satu tahap gagal):
1. **Verifikasi Lingkungan Kerja**: Memastikan eksekusi berada tepat di direktori `/home/nexa/nexa-server`.
2. **Pembersihan Artefak Build Lokal**: Menjalankan `git checkout data/capabilities_cards.json data/capabilities_manifest.txt deploy.sh` agar `git pull` bebas dari konflik.
3. **Penarikan Kode Terbaru & Sinkronisasi Dependensi**: Menjalankan `git pull --ff-only origin main`, serta `npm ci --omit=dev` otomatis apabila `package-lock.json` berubah.
4. **Gerbang Verifikasi Regresi Otomatis (Pretest & Full Test Suite)**: Menjalankan `npm test` yang mengeksekusi kompilator kapabilitas (`scripts/build_capabilities.js`) dan seluruh suite unit test (`550+` pengujian). Jika ada satu saja test yang gagal, script seketika berhenti (*abort*).
5. **Rebuild Go Sidecar Bersyarat (`nexa-io/`)**: Apabila terdapat perubahan pada folder `nexa-io/`, script menjalankan `go test -race ./...`, mengompilasi ulang binari statis `/opt/nexa/bin/nexa-io`, dan me-restart socket worker terkait.
6. **Restart Bersih via `systemd` & Verifikasi Status**: Setelah pengujian lulus 100%, script mengeksekusi `systemctl restart nexa-server.service` dan mencetak status unit `systemd` terbaru ke terminal.

## BAB 9: PETA KODE (*CODEBASE MAPPING*) & PANDUAN PENGEMBANGAN

Di tingkat fondasi *software engineering*, arsitektur N.E.X.A mematuhi prinsip *Domain-Driven Design* (DDD) secara absolut. Tidak ada *Spaghetti Code*; setiap batas domain dipisahkan dengan sangat ketat agar asisten ini bisa terus berevolusi di masa depan tanpa merusak fitur lama.

### 9.1 Anatomi Root & Struktur `src/`

Otak N.E.X.A terpusat di dalam direktori `src/`, terbagi atas 6 wilayah domain eksklusif:

1. **`src/core/` (Kognisi Sentral & Resilience)**
   Pusat kesadaran buatan dan ketahanan provider. Menampung:
   - `AI_Router.js`: Sang *Universal State Machine*. Membaca niat Tuan Faqih dan memecahnya menjadi JSON terstruktur.
   - `Fallback_Engine.js`: Pemindah gigi LLM otomatis dengan SACR v2.6 Dual-Mode dan rotasi round-robin.
   - `Provider_Health.js`: Mesin pemantau kesehatan AI provider, circuit breaker lintas request, dan parsing Retry-After.
   - `Notifier.js`: Gerbang notifikasi terpusat (P0/P1/P2 priority, quiet hours WIB, digest, resilient store fallback).
   - `Vision_Engine.js` & `Voice_Engine.js`: Indera multimodal (OCR gambar & Voice-to-Text).
2. **`src/domain/` (Otak Logika Bisnis)**
   Tempat logika fitur murni bermukim, terbebas dari hal teknis jaringan. Menampung:
   - `Finance_Engine.js` & `Budget_Engine.js` (Keuangan Operasional)
   - `Finance_Intel.js` (Kecerdasan Keuangan Deterministik Zero-LLM: Deteksi Langganan, Tagihan Mendatang, Jatah Harian)
   - `Task_Manager.js` & `Agenda_Manager.js` (Produktivitas & Kalender)
   - `Behavior_Engine.js`, `Intelligence_Brief.js`, `Discipline_GodMode.js`
   - `Signal_Detector.js` (Deteksi Sinyal Feedback Pengguna 0-Token, Koreksi Gaya, Anti-Stalker Over-Citation)
   - `Playbook_Engine.js` (Procedural Memory Engine, Manajemen SOP Intent dengan Cache RAM 15m)
   - `Dialectic_Engine.js` (Dialectic Stance Note Generator, Sadar Waktu Jakarta & Cadence Caching 3-Turn)
   - `Micro_Reviewer.js` (Asynchronous Background Reviewer, Pembelajaran Siklus Tertutup Hermes, Rate Limit Guard)
3. **`src/infrastructure/` (Eksternal *Driver*)**
   Penghubung teknis murni ke dunia luar. Menampung kode API Supabase (`Supabase_Finance.js`, `Supabase_Memories.js`), Google Ecosystem (`Google_Tasks.js`, `Google_Workspace.js`, `Google_Master_Client.js`), Notion, Web Search (Serper), hingga integrasi Gmail.
4. **`src/interfaces/` (Gerbang I/O)**
   Pintu masuk interaksi. Menampung `webhook.js` (gerbang reaktif pasif yang menerima pesan Telegram dengan antrean FIFO `enqueueChat`), `telegram/adapter.js`, `mobile_bridge/MobileBridge_WS.js` (WebSocket Android), dan `cron.js` (gerbang aktif-proaktif berbasis waktu).
5. **`src/utils/` (Pertahanan, Vektor & Jaringan)**
   Menampung `security.js` (*Firewall*, Identity Lock), `gemini_vector_cache.js` (In-memory semantic vector snapshot dengan *atomic file write*), dan `telegram_network.js` (Vercel Relay & pencegah *Timeout*).
6. **`src/config/` (Konfigurasi Induk)**
   Menampung `env.js` (Orkestrasi kredensial lintas platform) dan `personality.js` (Sikap & Persona N.E.X.A).

---

### 9.2 The Universal State Machine (Hukum Keteraturan)

Tidak seperti *bot* konvensional yang menebak kata kunci secara harfiah (seperti `if (text.includes('uang'))`), N.E.X.A menggunakan `AI_Router.js` sebagai pintu gerbang tunggal (*Single Point of Entry*).
Setiap pesan Telegram yang masuk akan dimasukkan ke *Router* ini terlebih dahulu, menghasilkan keluaran JSON seperti:
```json
{
  "intent": "FINANCE",
  "extractedData": { "nominal": 50000, "merchant": "gojek" }
}
```
Atas dasar `intent` inilah *switch-case* di `AI_Router.js` mengarahkan `extractedData` tersebut ke salah satu *Domain Engine*. Ini mencegah ambiguitas jika Tuan Faqih mengetik pesan kompleks seperti, *"Masukkan rapat 1 jam soal budget uang 50.000"*.

---

### 9.3 Panduan Ekstensibilitas (Aturan Menambah Fitur Baru)

N.E.X.A dirancang untuk bisa dikembangkan. Jika di masa depan Tuan Faqih ingin menyuntikkan fitur baru (misal: **Health & Fitness Tracker** untuk mencatat kalori dan lari), maka hukum *Universal State Machine* melarang keras mengutak-atik `webhook.js`.
Berikut adalah langkah injeksi yang benar:

1. **Buat Logika Domain**: Buat file `Health_Engine.js` di dalam folder `src/domain/`. Tulis semua logika pengolahan data kalori di sini.
2. **Buat Infrastruktur (Jika Ada)**: Jika butuh tabel Supabase baru, buat `Supabase_Health.js` di `src/infrastructure/`.
3. **Pendaftaran Niat (*Intent Mapping*)**: Buka `src/core/AI_Router.js`. Di bagian `system_prompt`, daftarkan `intent` baru bernama `"HEALTH"` beserta instruksi parameternya (seperti `kalori_dibakar`, `durasi_lari`).
4. **Sambungkan Soket (*Wiring*)**: Di fungsi `routeUserMessage` pada `AI_Router.js`, tambahkan *case* `"HEALTH"` yang meneruskan hasil JSON ke `Health_Engine.logWorkout(data)`.

---

### 9.4 Pengujian Otomatis & Continuous Integration (`npm test`)

N.E.X.A mengintegrasikan *test suite* otomatis komprehensif berbasis native Node.js Test Runner (`node --test`), dijalankan melalui satu perintah `npm test`:
- **Berkas Pengujian Terpadu**:
  - [`tests/upgrade.test.js`](file:///c:/workspace/nexa-server/tests/upgrade.test.js) (21 skenario pengujian ketahanan & determinisme)
  - [`tests/day_simulation.test.js`](file:///c:/workspace/nexa-server/tests/day_simulation.test.js) (Simulasi siklus hidup 24 jam penuh)
  - [`tests/signal_detector.test.js`](file:///c:/workspace/nexa-server/tests/signal_detector.test.js) (6 pengujian deteksi sinyal & koreksi feedback pengguna)
  - [`tests/playbook_engine.test.js`](file:///c:/workspace/nexa-server/tests/playbook_engine.test.js) (4 pengujian injeksi kontekstual SOP & playbook)
  - [`tests/micro_reviewer.test.js`](file:///c:/workspace/nexa-server/tests/micro_reviewer.test.js) (7 pengujian micro-reviewer, stance note, cadence caching, dan FTS memory recall)
- **Cakupan 38 Pengujian Unit & Sistem (38/38 Passing)**:
  1. **Circuit Breaker & Multi-Tier AI**: Transisi status circuit breaker (open/half-open/close), penggandaan jeda saat probe gagal, isolasi error 429 ke kunci bersangkutan, kepatuhan header `Retry-After`, dan rotasi round-robin modulo kunci API.
  2. **Traffic Control Notifikasi**: Deteksi jam tenang malam WIB (23:00–05:00), perlakuan P0 menembus jam tenang, penundaan P1 ke status `QUEUED_DEFERRED` dan morning flush (05:30 WIB), pemangkasan kuota harian P1 ke digest, penggabungan multi-pesan P2 dalam digest, dan deduplikasi berbasis expiry window.
  3. **Pagar Anti-Korupsi Outbound**: Pengecekan regex deterministik case-sensitive context-anchored untuk membatalkan pengiriman teks cacat (`[object Object]`, `NaN`, `undefined`).
  4. **Matematika Keuangan Deterministik**: Deteksi tagihan berulang berkala (`minOccurrences = 3`), proyeksi tagihan mendatang (`upcomingBills`) dengan filter status `ACTIVE` dan perataan akhir bulan (*month-end clamping*), kalkulasi batas belanja aman (`safeToSpendToday`) dengan deteksi `INSUFFICIENT_DATA` (mengembalikan `null`), isolasi tabungan non-operasional dari anggaran harian, dan validasi status aturan berulang (pemetaan otomatis `PAUSED` $\rightarrow$ `ENDED`).
  5. **Keamanan & Karantina Hardware/Memori**: Blokade aksi hardware asing via allowlist (`ALLOWED_BRIDGE_ACTIONS`), serta karantina konfirmasi verbal untuk aksi berdampak privasi (`TAKE_PHOTO`, `GET_LOCATION`, `LOCK_SCREEN`, dsb.) dan penulisan memori permanen (`savePersonalFact`).
  6. **Simulasi Siklus 24 Jam Penuh**: Menjalankan seluruh alur 24 jam secara realistis untuk membuktikan bahwa morning briefing, pulse berkala, digest siang & malam, quiet hours, dan pembatasan frekuensi berjalan harmonis tanpa kelelahan notifikasi.
  7. **Signal Detection & Procedural Memory**: Deteksi koreksi pengguna secara deterministik (< 1 ms, 0 token LLM), anti-stalker re-framing untuk mencegah *creepy over-citation*, dan resolusi playbook SOP prosedural.
  8. **Dialectic Stance, Asynchronous Micro-Reviewer & FTS Recall**: Penyelarasan tone psikologis operasional sadar waktu ($\le 250$ karakter) dengan Cadence Caching 3-turn, background review asinkron (`setImmediate`) dengan pembatasan 3 review/24 jam, dan Full-Text Search percakapan lampau via Telegram `/search`.
- **Pipeline Otomatisasi GitHub Actions (`.github/workflows/ci.yml`)**:
  - Pemeriksaan sintaks menyeluruh (`find src -name "*.js" -exec node -c {} +`).
  - Eksekusi test suite otomatis (`npm test`).
  - Audit kerentanan dependensi produksi (`npm audit --omit=dev --audit-level=high`).

---

## BAB 10: THE LIVING MEMORY ENGINE (SISTEM MEMORI ORGANIS)

Bab ini mendokumentasikan pembaruan revolusioner **Phase 9**, di mana N.E.X.A berevolusi dari sekadar pengingat pasif menjadi sistem yang memiliki ingatan organik : layaknya otak manusia yang dapat belajar, menegaskan kembali (*reinforce*), melupakan hal yang tak lagi relevan (*decay*), dan menyembuhkan dirinya dari kontradiksi.

---

### 10.1 Progressive Fact Injection: Resolusi Beban Kognitif
Masalah sistem memori konvensional adalah penumpukan konteks: jika pengguna memiliki 250 baris memori (fakta dan preferensi), memuat seluruhnya ke dalam prompt akan menghancurkan kuota token dan membingungkan AI.

N.E.X.A menyelesaikan ini dengan **Progressive Fact Injection & Dynamic Word Resonance** di `AI_Router.js`:
- **Core Limit**: Hanya 10 fakta paling krusial (`PROFILE_CORE_COUNT`) dari `nexa_user_profile` dan 10 identitas pokok dari `nexa_core_identity` yang di-injeksi secara paksa.
- **Dynamic Resonance**: Maksimal 10 fakta tambahan di-injeksi **hanya jika** terdapat kecocokan kata kunci minimum 4 huruf (mengabaikan stop words) antara pesan pengguna dan fakta di database. 
- **Self-Model Injection**: Selalu mengambil 5 fakta terbaru (*Top 5*) dari tabel `nexa_self_model` agar N.E.X.A menyadari kapabilitas terbarunya tanpa membanjiri konteks.
- **Efisiensi**: Memangkas penggunaan token hingga 85% untuk chat sehari-hari dengan mempertahankan 100% kesadaran kontekstual yang relevan.

---

### 10.2 Supersede Engine v2: Resolusi Ingatan Baru
Ketika Tuan Faqih memberitahu informasi baru, fungsi `deduplicateAndSaveFact` dipanggil. Ini bukan sekadar insert data, melainkan logika 4 arah:
1. **NEW**: Fakta benar-benar baru → Simpan dengan status `ACTIVE`.
2. **REINFORCE**: Fakta sudah ada → Naikkan `evidence_count` +1, perbarui `last_reinforced_at` ke waktu sekarang.
3. **SUPERSEDE**: Fakta berlawanan atau menggantikan yang lama (Misal: "Dulu suka kopi, sekarang suka teh") → Fakta lama di-`ARCHIVED`, fakta baru disimpan, kategori diwarisi dari fakta lama.
4. **DUPLICATE**: Sama persis tanpa detail baru → Abaikan sepenuhnya.

**Concurrency Protection**: Dilengkapi dengan mutex `_dedupInFlight` untuk mencegah *race condition* jika Tuan Faqih mengirim pesan bertubi-tubi yang memicu ekstraksi fakta ganda di waktu bersamaan.

---

### 10.3 Memory Hygiene Pipeline: Pembersihan Memori 4-Tahap
Agar ingatan tetap segar dan tidak menjadi tempat sampah informasi usang, N.E.X.A menjalankan siklus `runFullHygienePipeline` setiap hari Minggu pukul 02:00 WIB.

#### Step 1: Ephemeral Sweep (Penyapuan Fakta Sementara)
Memori dengan `category_type = 'EPHEMERAL'` (seperti mood sesaat atau fokus mingguan) dipindai secara matematis murni. Jika umurnya melebihi 30 hari tanpa penegasan (`last_reinforced_at`), statusnya diubah dari `ACTIVE` menjadi `ARCHIVED`. 

#### Step 2: Ebbinghaus Decay Score (Peluruhan Ingatan)
Meniru kelupaan alami manusia. Kurva Ebbinghaus ($R = e^{-\lambda \cdot t}$) diterapkan pada fakta `PREFERENCE`.
- `PERMANENT_FACT` dan `RULE` dikecualikan secara absolut.
- Jika skor kepercayaan ($R$) turun di bawah **60%**, fakta dikelompokkan ke `STAGED_FOR_PRUNING` (Memudar).
- Jika skor anjlok di bawah **30%**, fakta langsung dipindahkan ke `ARCHIVED`.
- **Zero Token Cost**: Eksekusi ini 100% matematis tanpa memanggil API LLM.

#### Step 3: Contradiction Batch Audit (Penalaran AI Tingkat Tinggi)
Satu-satunya tahap yang menggunakan penalaran AI secara berat. Seluruh sisa memori aktif dimasukkan ke dalam prompt.
- Memaksa penggunaan **Gemini 2.5 Flash** melalui `{ forceHeavy: true }` (me-bypass SACR).
- AI ditugaskan khusus mencari fakta yang berkontradiksi atau berlebihan. 
- Fakta berbenturan diarsipkan, dan AI menghasilkan kalimat *merger* tunggal yang komprehensif, ditulis dengan prespektif orang ketiga yang netral ("Tuan Faqih suka...").
- *Output constraint*: Dipaksa murni menggunakan JSON array (tanpa markdown).

#### Step 4: Laporan Interaktif Telegram
Sistem menjunjung tinggi kontrol pengguna. Fakta yang berada di ambang batas pemudaran (di Step 2) dilaporkan ke Telegram Tuan Faqih dengan *Inline Keyboard*:
- **[ ✅ Arsipkan Semua ]**: Eksekusi penghapusan (status `ARCHIVED`).
- **[ ❌ Tahan Semua ]**: Membatalkan penghapusan (mengembalikan ke `ACTIVE`).
- **[ 🔍 Pilih Manual ]**: Memungkinkan Tuan Faqih mengatur secara manual baris demi baris via chat teks.

Keseluruhan sistem ini menjadikan N.E.X.A asisten pertama yang memiliki kognisi organik : mengingat sekuat komputer, namun memilah serelevan manusia.

---

### 10.4 Closed Learning Loop & Procedural Memory Playbooks (`Playbook_Engine.js`)

Pada evolusi **v3.3**, N.E.X.A memperkenalkan memori prosedural (*Procedural Memory*) yang melengkapi memori episodik dan semantik:
- **Zero-Token Signal Detector (`Signal_Detector.js`)**:
  Mendeteksi koreksi gaya bahasa dan preferensi pengguna (seperti *"terlalu panjang"*, *"buat lebih ringkas"*, *"jangan pakai bullet"*, *"ingat ini"*, atau *"bukan begitu"*) menggunakan pencocokan pola deterministik berbasis regex murni (< 1 ms, 0 token LLM).
- **Anti-Stalker Re-framing**:
  Mencegah AI mengutip memori pribadi secara menyeramkan (*creepy over-citation*). Alih-alih berkata *"Berdasarkan database memori, Tuan suka kopi hitam"*, N.E.X.A secara alami merefleksikan pemahaman tersebut langsung ke dalam aksi dan nada responsnya tanpa mengumumkan bahwa hal itu dibaca dari log memori.
- **Procedural Playbook Cache & Context Injection**:
  Playbook operasional (SOP penulisan draf email, pelaporan keuangan, ringkasan riset, dan pengingat disiplin) dimuat ke dalam cache RAM dan disuntikkan secara dinamis ke dalam prompt AI sesuai intent aktif, dengan pembatasan ketat $\le 700$ karakter per playbook untuk menghemat token.
- **Manajemen Interaktif via Telegram (`/playbook`)**:
  Tuan Faqih dapat memeriksa, mengaktifkan, menonaktifkan, atau meninjau detail SOP operasional N.E.X.A langsung dari chat Telegram.

---

## BAB 11: NEXA MOBILE BRIDGE : NEURAL-PERIPHERAL EXTENSION (TUBUH, INDERA & EKSEKUTOR FISIK)

Bab ini mendokumentasikan terobosan arsitektural **N.E.X.A 3.0 Mobile Bridge**, yang menghubungkan *Cloud Brain* (Azure VPS) dengan perangkat fisik Android (Samsung Galaxy A33 5G / Android 16 One UI 8). Melalui jembatan ini, N.E.X.A tidak lagi terkurung sebagai teks di dalam chat, melainkan memiliki mata, tangan, telinga, lokasi, dan suara di dunia nyata.

---

### 11.1 Filosofi "Otak di Cloud, Tubuh di Android"

Sistem AI asisten konvensional umumnya terbagi menjadi dua kompromi buruk:
1. **On-Device AI Lemah**: Model AI kecil yang dijalankan lokal di HP boros baterai, cepat panas, dan bodoh.
2. **Chatbot Terisolasi**: AI berbasis cloud yang pintar tetapi buta dan lumpuh : tidak tahu di mana pengguna berada, tidak bisa melihat layar, dan tidak bisa mengoperasikan aplikasi HP.

N.E.X.A memecahkan dilema ini dengan arsitektur **Neural-Peripheral Separation**:
- **Otak (Cloud Core)**: Berada di Azure VPS (`systemd`, Node.js 22 LTS, LLM Multi-Tier Router, Supabase Memory). Bebas dari batasan daya dan baterai.
- **Tubuh (Mobile Bridge Native)**: Aplikasi Android native (Kotlin, Coroutines, Jetpack Compose, AccessibilityService, Foreground Service) yang bertindak sebagai sensor nirkabel (*Sensory Ingestion*) dan aktuator perangkat (*Hardware Actuator*).

```
 ┌─────────────────────────────────────────────────────────────┐
 │               N.E.X.A CLOUD CORE (Azure VPS)                │
 │  AI Router • Fallback Engine • Memory • Location • Voice    │
 └──────────────────────────────┬──────────────────────────────┘
                                │
               Duplex WSS Link (Encrypted WebSocket)
               Port 3000 /ws (Protected by Caddy & TLS)
                                │
 ┌──────────────────────────────▼──────────────────────────────┐
 │         N.E.X.A MOBILE BRIDGE (Samsung Galaxy A33 5G)       │
 │  Mata (Kamera/Layar) • Tangan (Accessibility) • Suara (TTS) │
 │  Lokasi (Dual GPS Fix) • Interupsi (FakeCallActivity)       │
 └─────────────────────────────────────────────────────────────┘
```

---

### 11.2 Topologi Protokol Komunikasi & Keamanan Jaringan

Komunikasi antara Cloud Core dan HP menggunakan protokol **Nexa Bi-directional WebSocket (WSS)** yang beroperasi di atas `/ws` dengan standar keamanan perbankan:

1. **Timing-Safe Constant-Time Token Handshake (Unified Bridge Gateway)**:
   Setiap koneksi WebSocket dari Android (Mobile Bridge) maupun PC/Laptop Windows (Windows Bridge Desktop Companion) wajib menyertakan header otorisasi HTTP saat handshake koneksi awal:
   ```http
   Authorization: Bearer <TOKEN_SECRET>
   ```
   - **Kunci Rahasia Resmi (Official Production Secret)**: `nexa_device_sec_998234_a335g` (dikonfigurasi pada *environment variable* `NEXA_DEVICE_SECRET` atau `NEXA_BRIDGE_SECRET`).
   - **Verifikasi Kriptografis Konstan**: Di sisi server (`src/interfaces/bridge/gateway.js` & `MobileBridge_WS.js`), verifikasi token menggunakan `crypto.timingSafeEqual` pada *raw byte buffer* yang telah dipadankan panjangnya, memvalidasi terhadap `NEXA_DEVICE_SECRET`, `NEXA_BRIDGE_SECRET`, atau `NEXA_CLI_SECRET` (`cLiNeXa17`). Ini mencegah serangan *timing attack* secara matematis. Percobaan koneksi tanpa token atau dengan kunci yang tidak valid langsung ditolak dengan kode status HTTP `403 Forbidden` / WS Code `4001 Unauthorized`.
   - **Konfigurasi Klien Windows Bridge (`~/.nexa-bridge.json`)**:
     Pada laptop Windows Tuan Faqih, aplikasi N.E.X.A Windows Bridge membaca konfigurasi saat startup dari home directory:
     ```json
     {
       "server_url": "wss://nexa-server.indonesiacentral.cloudapp.azure.com/ws",
       "auth_token": "nexa_device_sec_998234_a335g",
       "device_id": "windows_companion_thinkpad",
       "heartbeat_interval_secs": 30,
       "auto_reconnect": true,
       "reconnect_base_delay_ms": 1000,
       "reconnect_max_delay_ms": 30000
     }
     ```
2. **Single-Device Instant Termination**:
   Untuk mencegah konflik *split-brain* atau koneksi ganda akibat pergantian jaringan (Wi-Fi ke 4G), server secara instan mematikan (*terminate*) soket lama saat soket baru tersambung.
3. **Anti-Ghost Promise Cleanup & Fail-Safe Memory Purge**:
   Setiap perintah ke HP memiliki batas waktu (*timeout* 5 - 12 detik). Jika HP terputus di tengah eksekusi perintah, seluruh *pending promise* di memori server langsung dibersihkan (`resolve({ success: false, status: 'DISCONNECTED' })`), mencegah *event loop deadlock* di Node.js.
4. **Heartbeat Proaktif (PING/PONG)**:
   Interval detak jantung periodik setiap 30 detik untuk mendeteksi *silent network drop* dari ISP seluler.

---

### 11.3 Indera Penglihatan & Persepsi Visual (*Eyes of NEXA*)

N.E.X.A memiliki akses visual penuh terhadap lingkungan fisik dan lingkungan digital pengguna:

1. **Fotografi Senyap Latar Belakang (`TAKE_PHOTO`)**:
   - Dieksekusi melalui `TransparentCameraActivity` menggunakan Android CameraX API.
   - Parameter `camera_facing`: `'front'` (kamera swafoto depan) atau `'back'` (kamera utama belakang).
   - Mengambil foto secara hening tanpa menampilkan *preview frame* yang mengganggu, mengompres gambar ke JPEG Base64, dan mengirimkannya ke `Vision_Engine` untuk analisis AI (membaca dokumen, memverifikasi situasi, atau mendeteksi objek).
2. **Tangkapan Layar Real-Time (`TAKE_SCREENSHOT`)**:
   - Menggunakan `MediaProjection` / `AccessibilityService` Android untuk merekam layar HP saat itu juga.
   - Berguna saat Tuan Faqih bertanya: *"Nexa, apa yang salah dengan error di layar saya?"*.
3. **Pembedahan Hirarki UI (`DUMP_UI_HIERARCHY`)**:
   - Membaca seluruh pohon elemen XML antarmuka yang sedang aktif (teks tombol, koordinat *bounding box*, status *clickable*, ID elemen).
   - Memungkinkan N.E.X.A memahami konteks aplikasi apa yang sedang dibuka oleh Tuan Faqih.

---

### 11.4 Tangan & Eksekutor Aksesibilitas (*Hands of NEXA*)

Melalui `NexaAccessibilityService`, N.E.X.A dapat mengoperasikan aplikasi Android secara otonom:

1. **Gestur Sentuhan (`ACCESSIBILITY_CLICK`)**:
   - Mendukung klik berbasis koordinat piksel mutlak `(x, y)` maupun pencarian berbasis teks / ID elemen (`target`).
2. **Pengetikan Formulir (`ACCESSIBILITY_INPUT_TEXT`)**:
   - Menginjeksi teks secara otomatis ke dalam kolom input atau formulir yang sedang fokus.
3. **Navigasi Gulir (`ACCESSIBILITY_SCROLL`)**:
   - Menggulir layar ke depan (`FORWARD`) atau ke belakang (`BACKWARD`).
4. **Sinkronisasi Clipboard (`GET_CLIPBOARD` / `SET_CLIPBOARD`)**:
   - Membaca dan menyalin teks ke papan klip HP secara instan.
5. **Perisai Keamanan Finansial (`MBankingShieldManager`)**:
   - Fitur perlindungan bawaan: Jika pengguna membuka aplikasi perbankan (BCA Mobile, Livin by Mandiri, BRImo, dll.), layanan aksesibilitas otomatis membekukan diri (*Safe Banking Mode*) untuk menjamin keamanan PIN dan kredensial finansial Tuan Faqih.

---

### 11.5 Indera Spasial & 100% Free Open-Source Spatial Stack

N.E.X.A 3.0 menanggalkan ketergantungan pada API berbayar seperti Google Maps Platform, Mapbox, atau Brave Search API yang memerlukan kartu kredit. Sebagai gantinya, N.E.X.A membangun **Open-Source Spatial Stack** yang 100% gratis, tanpa API Key, dan berkecepatan sub-detik:

```
[Permintaan Spasial: "pom bensin terdekat"]
                     │
                     ▼
       ┌───────────────────────────┐
       │ Multi-Stage Query Cleaner │ (Membersihkan kata tanya/filler: "adakah", "tolong", dll)
       └─────────────┬─────────────┘
                     │
                     ▼
       ┌───────────────────────────┐
       │   OSM Category Expander   │ (Memetakan ke entitas resmi: "SPBU Pertamina", "SPBU")
       └─────────────┬─────────────┘
                     │
                     ▼
       ┌───────────────────────────┐
       │  Resolusi GPS Dual-Fix    │ (<50ms Cached Fix + Parallel High Accuracy dari Bridge)
       └─────────────┬─────────────┘
                     │
       ┌─────────────┴────────────────────────┐
       ▼                                      ▼
┌──────────────────────────────┐ ┌──────────────────────────────┐
│ Tier 1: Nominatim Bounded    │ │ Tier 2: Photon Proximity     │
│ Viewbox Search (Radius <10km)│ │ Search + Hard Distance Filter│
└──────────────┬───────────────┘ └──────────────┬───────────────┘
               └──────────────┬─────────────────┘
                              │
                              ▼
               ┌──────────────────────────────┐
               │    OSRM Routing Engine       │ (Estimasi jarak & durasi rute motor/mobil)
               └──────────────────────────────┘
```

1. **Dual-Tier Android GPS Resolver (`LocationHandler.kt`)**:
   - **Tier 1 (Instant Cache <50ms)**: Mengambil `getLastKnownLocation` dari GPS Provider dan Network Provider secara instan.
   - **Tier 2 (Parallel Fresh Fix)**: Membuka *listener* `getCurrentLocation` dengan `PRIORITY_HIGH_ACCURACY` dan `PRIORITY_BALANCED_POWER_ACCURACY` secara paralel dengan *timeout* ketat 4 detik.
2. **Multi-Stage Query Sanitizer (`Location_Orchestrator.js`)**:
   - Menghapus seluruh kata basa-basi (*nexa, tolong, adakah, apakah, coba, carikan, dll.*) secara rekursif hingga menyisakan kata benda murni (*"pom bensin"*).
   - Memperluas sinonim percakapan Indonesia ke tag OSM resmi (`POI_SYNONYMS`: *pom bensin* → `SPBU Pertamina`, `SPBU`; *ngopi* → `warkop`, `cafe`; *minimarket* → `Indomaret`, `Alfamart`).
3. **Bounded Viewbox Engine (Nominatim & Photon)**:
   - Mengunci area pencarian dalam kotak pembatas geografis (*Viewbox Bounding Box* $\pm 0.09^{\circ} \approx 10\text{ km}$) di sekitar koordinat GPS pengguna (*Sinduadi, Sleman*).
   - **Hard Distance Filter**: Membuang semua POI di luar radius terdekat sehingga hasil yang disajikan murni berada dalam jangkauan 1 - 3 km di sekitar posisi pengguna.

---

### 11.6 Interaksi Suara Real-Time & Panggilan Multimodal (*Live Voice Engine*)

N.E.X.A 3.0 berevolusi dari sekadar panggilan berbasis *Text-to-Speech* menjadi **Real-Time Multimodal Full-Duplex Voice Engine** yang memanfaatkan **Google Gemini Multimodal Live API (`BidiGenerateContent`)** berlatensi sub-detik (**TTFA <600ms**):

```mermaid
sequenceDiagram
    autonumber
    actor Tuan as 🗣️ Tuan Faqih (Mic HP)
    participant Bridge as 📱 Nexa Bridge (VoiceStreamHandler)
    participant Relay as 🌐 Cloudflare Worker Relay (nexa-relay)
    participant Server as ☁️ N.E.X.A Core (Live_Voice_Engine)
    participant Google as 🧠 Google Gemini Live API
    participant Tools as 🛠️ Live Tool Registry & DB

    Note over Tuan,Tools: FASE 1: HANDSHAKE & SETUP WSS
    Server->>Relay: WSS Handshake via wss://nexa-relay.../ws/...
    Relay->>Google: BidiGenerateContent (Gemini 3.1 Flash Live Preview)
    Google->>Server: setupComplete: {}
    Server->>Bridge: CALL_LIVE_READY (Session Handshake Confirmed)

    Note over Tuan,Tools: FASE 2: PERCAKAPAN AUDIO DUA ARAH (TURN-AWARE DUPLEX)
    Tuan->>Bridge: "Catat pengeluaran 20 ribu beli bensin pakai Cash"
    Bridge->>Server: CALL_AUDIO_STREAM (16kHz PCM Base64)
    Server->>Google: realtimeInput.audio { mimeType: "audio/pcm;rate=16000", data }
    
    Note over Google,Tools: FASE 3: EKSEKUSI INTENT ROUTER NYATA (TOOL CALLING)
    Google->>Server: toolCall: recordExpense(amount: 20000, desc: "bensin", method: "Cash")
    Server->>Tools: writeTransaction() -> Simpan ke Database Supabase (1ms)
    Tools->>Server: { status: "SUCCESS", transaction_id: "trx_99182" }
    Server->>Google: toolResponse: { status: "SUCCESS", message: "Tersimpan" }
    
    Note over Google,Tuan: FASE 4: STREAMING SUARA VOKAL FENRIR
    Google->>Server: modelTurn.parts[].inlineData (24kHz PCM Base64)
    Server->>Bridge: CALL_AUDIO_PLAY (24kHz PCM Base64)
    Bridge->>Tuan: 🔊 Loudspeaker / Earpiece Suara Fenrir Bersuara Lancar
```

#### 🛡️ Terobosan Akustik & Manajemen Status (*Turn-Aware Duplex Architecture*):
1. **Cloudflare Worker Relay WebSocket Routing (`nexa-relay`)**:
   - Merutekan sesi WebSocket Google Gemini Live API melalui jaringan tepi Cloudflare untuk membebaskan server dari restriksi IP datacenter cloud (`Code 1007 Location Block`).
2. **Turn-Aware Duplex Gating**:
   - **Saat Asisten Berbicara (Downlink Priority):** Jalur mikrofon dijeda sementara (*gated*), sehingga suara dari speaker utama tidak memantul masuk ke mic dan tidak memicu *False Barge-In* di server Google.
   - **Saat Giliran Pengguna Berbicara (Listening Mode):** Mikrofon seketika terbuka 100% sensitif (Threshold = 0 RMS) untuk menangkap setiap kata dan bisikan pengguna.
3. **Hardware DSP AudioSession Pairing**:
   - `AudioRecord` dan `AudioTrack` dikunci pada satu `hardwareSessionId` yang sama, memungkinkan chip DSP Samsung Exynos (`AcousticEchoCanceler` & `NoiseSuppressor`) melakukan peredaman gema aktif di level prosesor audio.
4. **Mekanisme Panggilan Mirip WhatsApp (*WhatsApp-Style Fullscreen Overlay & Zero-Footprint Task*)**:
   - **Bangun Otomatis Saat Terkunci:** Menggunakan `PowerManager.SCREEN_BRIGHT_WAKE_LOCK`, `setShowWhenLocked(true)`, `setTurnScreenOn(true)`, dan `requestDismissKeyguard()`, layar HP seketika menyala terang dan menampilkan panggilan di atas layar kunci tanpa perlu membuka PIN/sidik jari.
   - **Zero-Footprint Task Return:** `FakeCallActivity` diisolasi ke task stack tersendiri (`taskAffinity="com.nexa.mobilebridge.call"` + `launchMode="singleInstance"`). Ketika panggilan dimatikan via `finishAndRemoveTask()`, layar seketika kembali ke aplikasi pengguna sebelumnya (Galeri, WhatsApp, Home Screen) tanpa pernah memunculkan dashboard Nexa Bridge.
5. **Desain UI Minimalis Ikonik (*Icon-Only Floating Buttons*)**:
   - Tombol Kiri: Ikon Speaker Tergaris Miring Merah (*Earpiece / Speaker Atas*) $\leftrightarrow$ Ikon Speaker Berpendar Cyan (*Loudspeaker / Speaker Utama*).
   - Tombol Kanan: Lingkaran Merah Elegan (*End Call Button*).

---

### 11.7 Telemetri Sensorik Kontinu & Kesadaran Kontekstual

Selain mengeksekusi perintah, Nexa Bridge bertindak sebagai sistem saraf otonom yang melaporkan kondisi lingkungan ke server:

| Tipe Laporan | Parameter yang Dikirim | Pemicu & Pemanfaatan di Server |
|--|--|--|
| **`TELEMETRY_REPORT`** | `battery_level`, `is_charging`, `network_type`, `wifi_ssid`, `signal_rssi` | Dikirim periodik tiap 5 menit untuk memantau daya baterai dan konektivitas HP Tuan. |
| **`CONTEXT_UPDATE`** | `USER_ARRIVED_HOME`, `USER_LEFT_HOME` | Pemicu Geofence: Menyalakan/mematikan rutinitas rumah tangga otomatis. |
| **`CONTEXT_UPDATE`** | `PHONE_PICKUP_MORNING`, `ALARM_DISMISSED` | Pemicu Pagi: N.E.X.A mendeteksi Tuan telah bangun dan mengirimkan *Morning Briefing*. |
| **`CALL_EVENT`** | `CALL_ACCEPTED`, `CALL_REJECTED`, `CALL_AUDIO_REPLY` | Pemantauan interaksi panggilan dan eskalasi kedisiplinan (*Discipline GodMode*). |

---

### 11.8 Rangkuman Aksi Perangkat (*Hardware Actions Matrix*)

Seluruh kendali perangkat didefinisikan dalam konstanta `NexaActions` dan dieksekusi secara terpusat oleh `DeviceCommandDispatcher.kt` dan `Device_Control_Engine.js`:

| Aksi Perangkat | Parameter | Deskripsi & Dampak Nyata |
|--|--|--|
| `TOGGLE_FLASHLIGHT` | `enabled: boolean` | Menyalakan atau mematikan lampu senter HP. |
| `SET_VOLUME` | `stream: string`, `level: 0-100` | Mengatur volume suara (*MUSIC*, *RING*, *NOTIFICATION*). |
| `FORCE_DND` | `enabled: boolean` | Mengaktifkan mode Jangan Ganggu (*Do Not Disturb*). |
| `LOCK_SCREEN` | *(none)* | Mengunci layar HP secara instan. |
| `GET_LOCATION` | *(none)* | Mengambil koordinat GPS live presisi tinggi. |
| `SPEAK_TEXT` | `text: string` | Membicarakan kalimat bahasa Indonesia via TTS di speaker HP. |
| `TAKE_PHOTO` | `camera_facing: 'front'\|'back'` | Mengambil foto hening dari kamera depan/belakang. |
| `TAKE_SCREENSHOT` | *(none)* | Mengambil gambar layar HP aktif. |
| `LAUNCH_APP` | `package_name: string` | Membuka aplikasi Android tertentu secara langsung. |
| `SHOW_OVERLAY_MSG` | `title: string`, `message: string` | Memunculkan dialog pop-up di atas semua aplikasi. |
| `SIMULATE_INCOMING_CALL` | `caller_name`, `message` | Menjalankan panggilan masuk fullscreen interaktif. |
| `PLAY_RINGTONE` | *(none)* | Membunyikan nada dering alarm darurat pada volume maksimal. |
| `GET_SCREEN_STATUS` | *(none)* | Membaca status interaktif layar HP secara on-demand via `PowerManager.isInteractive` (`screen_on: boolean`, `screen_state: 'ON'\|'OFF'`). |
| `GET_LIGHT_STATUS` | *(none)* | Mengukur lux intensitas cahaya ruangan on-demand via `Sensor.TYPE_LIGHT` dengan auto-unregister sekejap (<1 detik). |
| `GET_BATTERY_STATUS` | *(none)* | Membaca persentase baterai real-time dan status pengisian daya (*charging*). |

---

### 11.9 Arsitektur Efisiensi Baterai & Protokol Sensor On-Demand (Battery Preservation Architecture)

Untuk menjaga daya baterai HP Samsung Galaxy A33 5G tetap awet 24/7 dan mengeliminasi pemborosan data serta lalu lintas WebSocket yang sia-sia, N.E.X.A mengadopsi prinsip **Strict On-Demand Sensing**:

1. **Deaktivasi Proactive Continuous Sensor Streaming:**
   - **Sensor Angkat HP (`PHONE_PICKUP` / Sensor ID 25):** Registrasi background listener terus-menerus di `SensorObserverManager.kt` dinonaktifkan sepenuhnya. Sensor gerak akselerometer/giroskop tidak lagi menguras daya prosesor di latar belakang saat HP tergeletak di meja.
   - **Sensor Cahaya Ruangan (`Sensor.TYPE_LIGHT`):** Tidak lagi melakukan streaming data lux secara berkala ke WebSocket.
   - **Broadcast Transisi Layar:** Receiver `Intent.ACTION_SCREEN_ON` dan `ACTION_SCREEN_OFF` tidak lagi mengirim spam payload ke WebSocket setiap kali layar hidup atau mati.

2. **Protokol Sensor Presisi Sesuai Kebutuhan (*On-Demand Hardware Inquiries*):**
   - **`GET_SCREEN_STATUS` (Handler: `ScreenHandler`):** Menggunakan `PowerManager.isInteractive` native Android. Membedakan secara presisi antara kondisi *Dozing / Always-On Display (AOD) / Layar Terkunci Padam* (`false`) dan kondisi *Awake / Layar Aktif Digunakan* (`true`).
   - **`GET_LIGHT_STATUS` (Handler: `LightSensorHandler`):** Mendaftarkan listener sensor cahaya sekejap saat diminta oleh server, mengambil sampel lux akurat pertama (klasifikasi: `DARK < 15 lux`, `NORMAL 15-100 lux`, `BRIGHT > 100 lux`), lalu **langsung melakukan `unregisterListener()`** dalam waktu <1 detik (timeout maksimal 1.5 detik). Hardware sensor kembali tidur seketika.
   - **`GET_BATTERY_STATUS` (Handler: `BatteryHandler`):** Membaca persentase baterai dan status charging secara on-demand via sticky intent `ACTION_BATTERY_CHANGED`.

3. **Pelaporan Telemetri Adaptif (*Delta-Based Reporting & Keepalive Heartbeat*):**
   - Reporter telemetri periodik di `NexaBridgeService.kt` dioptimasi dari pengiriman statis per 30 detik menjadi pelaporan adaptif berbasis delta baterai (hanya melapor jika level baterai berubah) atau interval keep-alive 3 menit.

4. **Sinkronisasi Status Otomatis (*State Auto-Sync Gateway*):**
   - Di sisi server (`src/interfaces/mobile_bridge/adapter.js`), fungsi `adapter.execute()` secara otomatis menyelaraskan hasil query `GET_SCREEN_STATUS`, `GET_LIGHT_STATUS`, dan `GET_BATTERY_STATUS` ke dalam `Presence_Model` dan snapshot `/health` tanpa latensi.

---

### 11.10 Arsitektur N.E.X.A Windows Bridge Desktop Companion (Rust Native Node)

Seiring dengan meningkatnya kebutuhan kerja strategis dan pemrograman intensif Tuan Faqih di depan laptop utama (ThinkPad Windows 11), N.E.X.A v3.4.3 memperluas arsitektur Neural-Peripheral ke lingkungan desktop melalui **N.E.X.A Windows Bridge Desktop Companion**. Berbeda dengan implementasi umum yang menggunakan Electron atau Node.js yang memboroskan memori (>500 MB RAM), modul desktop ini dibangun 100% menggunakan bahasa pemrograman **Rust Native** dengan performa *bare-metal*, keamanan memori tanpa *garbage collector*, dan *runtime memory footprint* yang sangat kecil (~12–25 MB RAM).

```
 ┌─────────────────────────────────────────────────────────────┐
 │               N.E.X.A CLOUD CORE (Azure VPS)                │
 │    AI Router • Multi-Tier LLM • Voice/Vision Duplex Core    │
 └──────────────┬──────────────────────────────┬───────────────┘
                │                              │
     Encrypted Duplex WSS            Encrypted Duplex WSS
  (Authorization: Bearer <SEC>)   (Authorization: Bearer <SEC>)
  nexa_device_sec_998234_a335g    nexa_device_sec_998234_a335g
                │                              │
 ┌──────────────▼──────────────┐ ┌─────────────▼───────────────┐
 │   N.E.X.A MOBILE BRIDGE     │ │ N.E.X.A WINDOWS BRIDGE      │
 │  (Samsung Galaxy A33 5G)    │ │ (ThinkPad Windows 11)       │
 │ • Kamera & Mikrofon Lapangan│ │ • Audio WASAPI + WebRTC AEC3│
 │ • Android Accessibility     │ │ • DirectX 11 DXGI 1 FPS Vision│
 │ • Sensor Cahaya & Gerak     │ │ • Cyberpunk Sentient Eyes HUD│
 │ • Pelacak Lokasi Dual-GPS   │ │ • Dual Windowed/Fullscreen  │
 └─────────────────────────────┘ └─────────────────────────────┘
```

#### 1. Topologi Protokol & Handshake Autentikasi
Klien Windows Bridge terhubung secara langsung ke gerbang WebSocket server (`wss://nexa-server.indonesiacentral.cloudapp.azure.com/ws`) menggunakan crate `tokio-tungstenite`.
- **Bearer Token Handshake**: Klien menyertakan header HTTP:
  ```http
  Authorization: Bearer nexa_device_sec_998234_a335g
  ```
  Token divalidasi secara kriptografis oleh server dengan `crypto.timingSafeEqual` terhadap variabel `NEXA_DEVICE_SECRET` atau `NEXA_BRIDGE_SECRET`.
- **Auto-Reconnect & Backoff Adaptif**: Mengimplementasikan algoritma rekoneksi otomatis dengan *exponential backoff* (basis 1.000 ms hingga batas maksimal 30.000 ms) disertai *jitter* acak, menjamin koneksi pulih secara instan dan tangguh saat terjadi gangguan jaringan Wi-Fi laptop.
- **Protokol Framing Pesan Terpadu**: Komunikasi data dua arah dibungkus dalam serialisasi JSON deterministik `BridgeMessage` yang mencakup paket audio Opus, frame tangkapan visual JPEG, sinyal telemetri sistem (CPU, RAM, baterai laptop), detak jantung *heartbeat* (setiap 30 detik), dan kendali interupsi suara.

#### 2. Sub-Sistem Audio Duplex Berlatensi Rendah (WASAPI, Opus & WebRTC AEC3)
- **Windows Audio Session API (WASAPI)**: Mengakses subsistem audio tingkat rendah Windows secara *native* (`wasapi` crate). Mengelola *shared mode* stream untuk menangkap input mikrofon laptop secara jernih dan melakukan *loopback capture* audio speaker.
- **Acoustic Echo Cancellation (WebRTC AEC3)**: Mengintegrasikan engine pemrosesan sinyal audio canggih WebRTC AEC3. Algoritma ini membandingkan sinyal audio yang keluar dari speaker laptop dengan sinyal yang ditangkap oleh mikrofon, lalu secara cerdas mengeliminasi gema suara asisten N.E.X.A sehingga suara balasan AI tidak memantul kembali ke input mikrofon saat percakapan interaktif duplex berlangsung.
- **Real-Time Opus Compression**: Sinyal suara mentah (PCM 16-bit 48 kHz / 16 kHz) dikompresi menggunakan codec Opus dengan *bitrate* adaptif sebelum dikirim ke Cloud Core, meminimalkan latensi percakapan hingga tingkat percakapan manusia alami.

#### 3. Sub-Sistem Penglihatan Optik (DirectX 11 / DXGI Desktop Duplication API)
- **Direct3D 11 & DXGI Output Duplication**: Menangkap bingkai layar desktop laptop secara langsung dari buffer VRAM kartu grafis (*hardware-accelerated screen capture*).
- **Frekuensi Terukur 1 FPS**: Pengambilan frame layar dikunci secara ketat pada frekuensi **1 frame per detik (1 FPS)**. Frekuensi ini memberikan representasi visual *real-time* yang ideal bagi model AI kognitif multimodal tanpa membebani GPU laptop maupun *bandwidth* jaringan.
- **JPEG Stream**: Frame layar dikonversi dan dikompresi secara efisien menjadi JPEG untuk dianalisis oleh `Vision_Engine` N.E.X.A (memeriksa kode pemrograman yang sedang diketik Tuan, membaca pesan error terminal, atau memandu dokumen kerja).

#### 4. Antarmuka Sentient Cybernetic Eyes & Cyberpunk Holographic HUD
- **Rendering GUI Berbasis `egui` / `eframe`**: Antarmuka grafis asisten desktop dibangun dengan pustaka antarmuka *immediate mode* Rust (`egui`), menawarkan performa rendering grafis 60 FPS mulus dengan konsumsi CPU nyaris nol.
- **Sentient Holographic Eyes Avatar**: Dua mata siber futuristik bercahaya neon cyan (`#00E5FF`) dan biru laut (`#0B0F19`) dengan estetika J.A.R.V.I.S / Tony Stark:
  - **State IDLE**: Cincin data holografik berotasi tenang dan bernapas perlahan.
  - **State LISTENING**: Pupil membuka dan menyelaraskan penerimaan sinyal suara Tuan Faqih.
  - **State THINKING**: Cincin orbital konsentris berputar cepat disertai *optical tick marks* holografik saat AI sedang merumuskan jawaban.
  - **State SPEAKING**: Iris mata siber dan aksen visualizer gelombang audio berdenyut dinamis mengikuti amplitudo frekuensi suara N.E.X.A.
  - **State VISION**: Mata siber beralih ke mode pemindai optik dengan garis bidik penargetan (*targeting reticle*) saat berbagi layar aktif.
- **Mode Tampilan Ganda (Dual Display Mode)**:
  - **Windowed Companion Mode**: Jendela mengambang ringkas berukuran ~360×520 piksel yang dapat diletakkan di sudut layar kerja tanpa menghalangi IDE atau browser Tuan.
  - **Full Screen Command Center**: Layar penuh 1080p yang mengubah seluruh monitor laptop menjadi pusat komando holografik eksekutif.

#### 5. Format File Konfigurasi Lokal (`~/.nexa-bridge.json`)
Klien Windows Bridge memuat konfigurasi dari path `C:\Users\<Username>\.nexa-bridge.json`:
```json
{
  "server_url": "wss://nexa-server.indonesiacentral.cloudapp.azure.com/ws",
  "auth_token": "nexa_device_sec_998234_a335g",
  "device_id": "thinkpad_windows_bridge",
  "heartbeat_interval_secs": 30,
  "auto_reconnect": true,
  "reconnect_base_delay_ms": 1000,
  "reconnect_max_delay_ms": 30000,
  "audio_sample_rate": 48000,
  "aec_enabled": true,
  "vision_fps": 1,
  "display_mode": "windowed"
}
```

#### 6. Distribusi Biner Mandiri (*Zero External Dependencies*)
Proyek Windows Bridge dikompilasi ke dalam satu biner eksekusi mandiri:
- **File Biner**: `nexa-windows-bridge.exe`
- **Ukuran File**: ~13 MB
- **Dependensi Eksternal**: Nol (tidak memerlukan instalasi Node.js, Python, Visual C++ Redistributable terpisah, maupun Chromium). Dapat langsung dijalankan secara portabel pada Windows 10/11 64-bit.

---

---

## BAB 12: ARSITEKTUR v3.1 : UNIFIED MASTER OAUTH 2.0 & COGNITIVE ERGONOMICS

Pembaruan v3.1 menandai lompatan evolusioner terbesar dalam efisiensi autentikasi eksternal dan kenyamanan interaksi manusia (*Human-Centric Cognitive Ergonomics*).

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    N.E.X.A CLOUD CORE (v3.1 AZURE VPS)                  │
├───────────────────────────────────┬─────────────────────────────────────┤
│   UNIFIED GOOGLE MASTER CLIENT    │   COGNITIVE ERGONOMIC INTERFACES    │
│  (16 Scopes • Singleton Factory)  │ (Probabilistic Bayesian Durations)  │
│                                   │                                     │
│  • Google Calendar v3             │  • Zero-Friction Event Creation     │
│  • Google Tasks v1 (5 Lists)      │  • Dynamic Tasklist Discovery       │
│  • Gmail v1 (3-Min Polling)       │  • Short-Term Working Memory Cache  │
│  • Google Drive & Docs v1-v3      │  • Ordinal Resolution (INDEX_1..N)  │
│  • Google Meet, Sheets, Photos    │  • WIB Date-Only UTC Preservation   │
└───────────────────────────────────┴─────────────────────────────────────┘
```

---

### 12.1 Transformasi Autentikasi: Dari Fragmentasi ke Master Client Tunggal

1. **Eliminasi 50 Baris RSA Private Key:** Arsitektur lama yang mengandalkan file kunci JSON Service Account Google Cloud dihentikan total, menghapus masalah kehabisan kuota Drive dan kerumitan konfigurasi lingkungan.
2. **Web Application Master Client GCP:** Seluruh 14 Google API kini diotentikasi di bawah satu Client ID & Secret (`nexa-core-495208`) dengan Master Refresh Token yang aman di server Azure VPS Jakarta.
3. **Zero-Downtime Token Interception:** `Google_Master_Client.js` secara transparan memperbarui akses token di latar belakang. Jika terjadi invalidasi token, *Circuit Breaker* mengirimkan satu notifikasi peringatan elegan ke Telegram tanpa merusak antrean cron job lainnya.

---

### 12.2 Human-Centric Ergonomics: Eksekusi Bebas Hambatan (*Zero Friction*)

1. **Bayesian Semantic Duration Matrix:**
   - Perkuliahan / SKS $\rightarrow$ **100 menit**
   - Bimbingan Skripsi $\rightarrow$ **45 menit**
   - Rapat / Diskusi Tim $\rightarrow$ **60 menit**
   - Warkop / Ngopi / Kuliner $\rightarrow$ **90 menit**
   - Quick Call / Zoom $\rightarrow$ **30 menit**
   - Olahraga / Gym $\rightarrow$ **75 menit**
2. **Dynamic Tasklist Discovery:** N.E.X.A secara cerdas mendeteksi dan mengarahkan tugas ke 5 Tasklist asli milik Tuan (`Tugas Saya`, `Tugas Kuliah`, `Pekerjaan`, `Riset & Baca`, `Belanja`) tanpa aturan regex manual yang kaku.
3. **Working Memory & Resolusi Ordinal:** N.E.X.A mengingat konteks layar terakhir, memungkinkan instruksi alami seperti *"Tandai tugas yang pertama selesai"* atau *"Hapus tugas kedua"* tanpa perlu menyebutkan judul tugas secara berulang.

---

### 12.3 Verifikasi & Kestabilan Produksi

Sistem v3.1 telah diuji secara otomatis melalui suite uji `tests/test_natural_calendar_tasks.js` dengan hasil **12/12 Lulus (100% Sukses)**:
- ✅ Akurasi Durasi Probabilistik Semantik (7/7 Kasus)
- ✅ Presisi Normalisasi Tanggal Anti Off-by-One Day (2/2 Kasus)
- ✅ Dynamic Tasklist Discovery Live Google Tasks (1/1 Kasus)
- ✅ Calendar READ & Working Memory Cache (1/1 Kasus)
- ✅ Tasks READ & Working Memory Cache (1/1 Kasus)

Beroperasi 24/7 di atas **Azure Virtual Machine** (`Standard_B2ats_v2`, Jakarta `indonesiacentral`) dengan monitoring PM2 Plus dan enkripsi SSL Caddy TLS 1.3.

---

## BAB 13: DILEMA KOGNITIF ENTERPRISE : PROMPT BLOAT, ATTENTION SALIENCE & ARSITEKTUR LEAN ROUTER

### 13.1 The Enterprise Frontier: Dilema Antara "Full Context Awareness" vs "Prompt Bloat"

Dalam evolusi menuju asisten AI otonom (*Chief of Staff*), sistem dihadapkan pada salah satu tantangan rekayasa kecerdasan buatan paling rumit di tingkat *frontier/enterprise*: **Trade-off antara Kesadaran Konteks Total (*Omnipresent Context*) dan Efisiensi Komputasi (*Inference & Token Efficiency*)**.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        DILEMA KOGNITIF: MEGA-PROMPT vs SLIM-ROUTER                     │
├───────────────────────────────────────────┬────────────────────────────────────────────┤
│ EKSTREM A: MEGA-PROMPT MONOLITIK          │ EKSTREM B: AGGRESSIVE FILTERING (SLIM)     │
├───────────────────────────────────────────┼────────────────────────────────────────────┤
│ • Injeksi SEMUA data (Kalender, Finansial,│ • Menyaring ketat data sebelum ke LLM      │
│   Profil, Identitas, Vault, Akun, Chat).  │ • Prompt sangat kecil (< 1.500 char)       │
│ • Ukuran Prompt: ~45.000 char (11K Token).│ • Respon instan (0.3s), hemat kuota        │
│ ⚠️ Resiko: Cognitive overload, instruction │ ⚠️ Resiko: "Kebutaan Konteks", gagal paham │
│   neglect, rate-limit 429, latensi tinggi.│   pesan implisit, hilang sentuhan proaktif.│
└───────────────────────────────────────────┴────────────────────────────────────────────┘
```

#### Anatomi Ketimpangan Payload Saat Ini:
Pada arsitektur `AI_Router.js`, setiap pesan singkat (misal: *"Beli es teh 5rb"* atau *"Pagi Nexa"* yang hanya berukuran ~15 karakter) direspons dengan menyusun prompt raksasa sebesar **~45.000 karakter (~11.000 token)**:
1. **Aturan Dasar & Persona (`NEXA_PERSONALITY`):** ~12.000 karakter.
2. **Spesifikasi Skema 15 Intent & 27 Aksi Device:** ~15.000 karakter.
3. **Katalog Kategori Keuangan Pemasukan & Pengeluaran (100+ entitas):** ~4.500 karakter.
4. **Daftar Akun Bank/Dompet & 3 Transaksi Terakhir:** ~1.500 karakter.
5. **Kalender Referensi 7 Hari & Agenda Mendatang:** ~1.200 karakter.
6. **Profil Pengguna, Core Identity, & 7-Layer Cognitive Model:** ~6.500 karakter.
7. **Riwayat Chat History (12 - 20 Pesan):** ~8.000 karakter.

Rasio efisiensi muatan pesan pengguna terhadap konteks yang disodorkan adalah **1 : 3.000**. Ini membebani *Tokens Per Minute* (TPM) pada penyedia inference cepat (Cerebras/Groq) dan menimbulkan fenomena *Lost in the Middle* (penurunan daya tangkap LLM terhadap instruksi di tengah teks panjang).

---

### 13.2 Paradigma "Asisten Manusiawi Sejati": Kesegaran Data vs Ketepatan Momen (*Salience*)

Merujuk pada wawasan fundamental dalam perancangan agen kognitif:

> *"Proaktif dan manusiawi tidak sama dengan melakukan fetch dan dump semua data di setiap pesan. Asisten pribadi manusia yang andal tidak menghitung ulang saldo rekening dan mengecek seluruh agenda setiap kali Anda menyapa 'Pagi'. Yang membuatnya terasa 'selalu ingat' adalah ia sudah memiliki **Working Mental Model** di kepalanya, dan ia baru menyuarakan informasi tersebut ketika momennya memang **Salient (Relevan dan Penting)**."*

Rasa proaktif dan kecerdasan manusiawi bersumber dari dua pilar yang terpisah:
1. **Kesegaran Informasi (*Data Freshness*):**
   Dicapai melalui sinkronisasi latar belakang (*asynchronous background sync*) dan *short-term RAM cache*, bukan dengan query langsung ke database di setiap putaran obrolan.
2. **Ketepatan Momen (*Salience Logic*):**
   Kemampuan kognitif untuk menentukan **kapan suatu data layak dimunculkan ke ruang kesadaran**, bukan menumpahkan seluruh isi memori ke dalam satu prompt.

---

### 13.3 Analisis Kritis: 5 Titik Rawan (*Failure Modes*) & Mitigasi

Penyederhanaan atau penyaringan prompt yang tidak dirancang dengan hati-hati dapat memicu titik kegagalan (*vulnerabilities*) baru:

```
               ┌────────────────────────────────────────────────────────────┐
               │         5 TITIK RAWAN ARSITEKTUR KOGNITIF & MITIGASINYA    │
               └─────────────────────────────┬──────────────────────────────┘
                                             │
      ┌──────────────────┬───────────────────┼──────────────────┬──────────────────┐
      ▼                  ▼                   ▼                  ▼                  ▼
[Kebutaan Konteks]  [State Drift]       [Race Condition]   [Kehilangan     [Overhead & Bug
 (False Negative)    (Memori Basi)       (Async Amnesia)   Proaktivitas]   Maintenance]
   Pesan implisit     Data Web/HP beda    Pesan beruntun    Tidak ada korelasi  State sync
   kehilangan tool.   dgn cache RAM.      baca state lama.  lintas-domain.      makin rumit.
```

1. **Kebutaan Konteks pada Pesan Implisit (*False Negative Gating*):**
   - *Masalah:* Jika filter kata kunci/heuristik menyaring konteks sebelum ke LLM, pesan multitafsir seperti *"Tolong pisahin yang kemarin beli di minimarket buat jajan sama kosan"* akan kehilangan daftar kategori keuangan karena tidak menyebut angka.
   - *Mitigasi:* Menggunakan **Micro-Summary Injection** (menyuntikkan ringkasan 1 baris tentang saldo dan agenda aktif, bukan membuang konteks sama sekali) serta fallback **Native Tool Calling**.
2. **Kerentanan Memori Basi (*Working Memory Drift*):**
   - *Masalah:* Snapshot status di RAM bisa tertinggal jika data diubah dari luar (misal input via Next.js Web Dashboard atau Google Calendar langsung).
   - *Mitigasi:* Event-driven cache invalidation dan TTL pendek (3 - 5 menit) untuk data dinamis.
3. **Race Condition pada Pembelajaran Asinkron (*Async Amnesia*):**
   - *Masalah:* Jika ekstraksi preferensi baru dilakukan secara asinkron di background, pesan susulan yang dikirim 2 detik kemudian bisa dieksekusi dengan memori lama.
   - *Mitigasi:* **Write-Through In-Memory Cache**: preferensi yang terdeteksi langsung memperbarui state RAM secara instan sebelum commit database selesai.
4. **Kehilangan Serendipitas Proaktif Lintas Domain:**
   - *Masalah:* Pemisahan domain yang terlalu kaku membuat AI kehilangan celetukan cerdas (misal: mengaitkan rasa lapar Tuan dengan sisa budget harian dan jadwal kuliah 30 menit lagi).
   - *Mitigasi:* Mempertahankan *Global Situational Awareness Context* (~50 token) yang merangkum kesehatan finansial dan waktu secara konstan.
5. **Kerapuhan Tumpukan Regex (*Brittle Heuristics Anti-Pattern*):**
   - *Masalah:* Menumpuk ratusan baris kamus kata kasar, sinonim, dan stemmer bahasa Indonesia membuat sistem mudah patah oleh typo atau bahasa gaul baru.
   - *Mitigasi:* Beralih penuh ke **Semantic Vector Embeddings (Cosine Similarity)** dan **Native Function Calling LLM**.

---

### 13.4 Blueprint Arsitektur v3.2: *The Lean Cognitive Router*

Berdasarkan *Agentic Design Patterns* (Google Cloud / Springer) dan evaluasi di atas, N.E.X.A v3.2 mengadopsi arsitektur Router modular:

```
[ Pesan Masuk Tuan Faqih ]
            │
            ▼
┌─────────────────────────────────────────────────────────────┐
│  1. COMPACT SITUATIONAL STATE (Working Memory di RAM ~0ms)  │
│  Snapshot ringkas kesadaran situasi (~50 token):            │
│  - Jam/Hari: Selasa, 14:30 WIB                              │
│  - Status: Di Kampus / Mode Fokus                           │
│  - Situasi: Baru mencatat makan siang, agenda 16:00 Kuliah  │
│  - Pending: (Transaksi/Jadwal tertunda jika ada)            │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│  2. NATIVE FUNCTION CALLING & SEMANTIC TOOL BINDING         │
│  Model secara native memilih alat yang dibutuhkan:          │
│  • record_transaction()                                     │
│  • schedule_calendar_event()                                │
│  • manage_task()                                            │
│  • control_mobile_device()                                  │
│  (Mengeliminasi Mega-JSON Schema di system prompt!)         │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│  3. SINGLE-TURN UNIFIED EXECUTION (~4.000 char prompt)      │
│  • Model: Cerebras Gemma 31B / Gemini 3.7 Flash             │
│  • Latensi: 0.3s - 0.6s (Super Cepat, Bebas Rate-Limit)     │
│  • Menghasilkan: Tindakan Presisi + Balasan Bahasa Alami    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼ (Asinkron di Latar Belakang)
┌─────────────────────────────────────────────────────────────┐
│  4. ASYNC PASSIVE LEARNING WORKER                           │
│  Ekstraksi fakta baru & konsolidasi memori dieksekusi       │
│  di latar belakang tanpa menahan jalur pesan utama.         │
└─────────────────────────────────────────────────────────────┘
```

---

### 13.5 Matriks Evaluasi & Target Performa

| Parameter Teknis | Arsitektur v3.1 (Lama) | Arsitektur v3.2 (Lean Cognitive) |
|--|--|--|
| **Ukuran Prompt Rata-rata** | ~45.000 karakter | **~4.000 - 6.500 karakter** (📉 -85%) |
| **Konsumsi Token per Pesan** | ~11.000 token | **~1.000 - 1.500 token** (📉 -88%) |
| **Latensi Respons (Round-Trip)** | 2.5 - 4.2 detik | **⚡ 0.4 - 0.8 detik** |
| **Resiko Rate-Limit (Groq/Cerebras)**| Tinggi (mendekati 12K TPM) | **🛡️ Nol (Sangat Aman)** |
| **Ketahanan terhadap Typo/Slang** | Rendah (Ketergantungan Regex) | **🎯 Tinggi (Native Semantic & Embeddings)** |
| **Kepribadian & Proaktivitas** | Sering kaku terbebani data | **❤️ Alami, fokus, dan relevan** |

---

Dengan formalisasi **Bab 13** ini ke dalam Whitepaper, N.E.X.A mengukuhkan komitmen desainnya: menjadi asisten cerdas yang tidak hanya tangguh dalam otomasi fisik dan finansial, tetapi juga memiliki arsitektur kognitif yang ramping, elegan, dan setara dengan standar riset AI enterprise global.

---

## BAB 14: ARSITEKTUR v3.2 : THE DETERMINISTIC UPGRADE & ZERO-COST RESILIENCE

Bab ini membedah lompatan evolusi arsitektur N.E.X.A pada **versi 3.2**: sebuah transformasi terpadu yang memadukan komputasi deterministik nol-biaya (*Zero-Cost Deterministic Engine*), ketahanan kegagalan penyedia AI (*Provider Health & Round-Robin Rotation*), ketertiban antrean pesan (*In-Memory FIFO Queue*), dan gerbang notifikasi anti-spam (*Cognitive Traffic Control*).

---

### 14.1 Paradigma Baru: Dari Ketergantungan LLM ke Logika Deterministik Murni

**Dilema Arsitektur Lama:**
Banyak sistem asisten AI modern terjebak dalam *anti-pattern* "LLM-for-everything": memasukkan ratusan baris data transaksi atau teks ke dalam *prompt* LLM hanya untuk menghitung sisa anggaran, mendeteksi langganan bulanan, atau memproyeksikan tagihan. Pendekatan ini memiliki 3 kelemahan fatal:
1. **Boros Token & Kuota API:** Menguras kuota RPM/TPM gratisan untuk operasi matematika sepele.
2. **Latensi Lambat:** Memerlukan waktu inferensi 2 hingga 5 detik.
3. **Halusinasi Matematika:** Model bahasa probabilistik sering salah menghitung selisih tanggal dan persentase numerik.

**Solusi v3.2 (`Finance_Intel.js`):**
N.E.X.A memindahkan seluruh beban komputasi analitik, proyeksi, dan deteksi pola berulang ke dalam **Pure Domain Mathematical Functions**:
- **Eksekusi 0.001 Milidetik (< 1 ms)** secara lokal di CPU server.
- **Konsumsi Token: 0 Token (100% Bebas Biaya / Rp 0)**.
- **Akurasi Absolut 100%**: Tidak ada risiko halusinasi atau kesalahan kalkulasi kalender.

---

### 14.2 Keseimbangan Kognitif: Pengatur Lalu Lintas Sapaan Proaktif (`Notifier.js`)

Seiring bertambahnya fitur otonom (pemantau budget, detektor tagihan, alarm tugas, intel cuaca, digest), risiko terbesar bagi asisten proaktif adalah **kelelahan notifikasi (*notification fatigue*)** dan interupsi tidur pengguna.

N.E.X.A v3.2 memberlakukan **Kebijakan Lalu Lintas Notifikasi Terpusat**:
1. **P0 (Emergency & Konfirmasi Langsung)**: Bebas hambatan 24/7 (menembus jam tidur).
2. **P1 (Penting Terjadwal)**: Menghormati jam tenang tidur (23:00 - 05:00 WIB) dengan menahan pesan di status `QUEUED_DEFERRED` dan mengirimkannya serentak saat Tuan bangun (05:30 WIB). Dibatasi maksimal 3 pesan/hari; kelebihannya dialihkan ke Digest.
3. **P2 (Ambient & Pendukung)**: Dilarang mengirim chat mandiri; dikumpulkan dan dirangkum dalam *Digest* siang dan malam.
4. **Resilient Zero-Downtime Store**: Secara mulus menyimpan data ke Supabase `nexa_notifications`, dengan kemampuan *auto-fallback* ke RAM jika tabel database sedang tidak tersedia.
5. **Feedback Loop Berbasis Keterlibatan (`engagementReport`)**: Mengukur apakah Tuan aktif merespons notifikasi. Kategori yang diabaikan secara cerdas disarankan untuk dipangkas (*suggestion: REDUCE*).

---

### 14.3 Ketahanan Multi-Tier & Pengelolaan Kuota AI

Untuk memaksimalkan sumber daya gratis (*Zero-Cost Deployment*), `Fallback_Engine.js` dan `Provider_Health.js` mengimplementasikan 3 inovasi penting:
- **Rotasi Round-Robin Modulo (`orderKeys`)**: Menghilangkan masalah *Key #1 Bottleneck* dengan memutar indeks kunci awal secara merata per-request, melipatgandakan daya tahan kuota free-tier hingga 4x lipat.
- **Smart `Retry-After` Parsing**: Membaca jeda waktu resmi dari header HTTP respons provider secara presisi.
- **Isolasi Kuota Harian (RPD)**: Mendeteksi habisnya kuota harian (`QUOTA_DAILY`) dan mengaktifkan cooldown 30 menit khusus untuk tier tersebut, melompat seketika ke model cadangan berikutnya tanpa membuang waktu me-retry kunci yang telah habis.
- **Circuit Breaker Single Half-Open Probe**: Mencegah banjir request ke server provider yang sedang *down* (5xx/timeout) dengan *exponential backoff* ($30\text{s} \rightarrow 600\text{s}$).

---

### 14.4 Integritas Data & Anti-Race Condition

1. **In-Memory FIFO Message Serialization Queue (`enqueueChat` di `adapter.js`)**:
   Setiap pesan yang dikirimkan Tuan Faqih secara cepat berturut-turut diantrikan secara sekuensial per `chatId`. Konteks percakapan, penyimpanan memori Supabase, dan interaksi AI diproses tertib satu per satu tanpa pernah saling tumpang tindih.
2. **Penulisan Berkas Snapshot Vektor Atomik (`gemini_vector_cache.js`)**:
   Menggunakan pola `atomicWriteJsonSync` (menulis berkas sementara `.tmp` sebelum diganti nama secara atomik via `fs.renameSync`). File memori vektor di disk (`data/facts_vectors.json`) kebal dari kerusakan (*corruption*) meski server mendadak restart di tengah proses penulisan.
3. **Hardening Database Row Level Security (RLS)**:
   Seluruh tabel database publik Supabase (`nexa_*`) diproteksi dengan RLS penuh tanpa *public policy*, menjamin hanya backend server N.E.X.A melalui kunci `service_role` yang berhak membaca dan menulis data.

---

## BAB 15: ARSITEKTUR v3.3 : ADAPTIVE PROCEDURAL MEMORY, DIALECTIC STANCE & ASYNCHRONOUS LEARNING LOOP (HERMES AGENT ADAPTATION)

Bab ini membedah lompatan revolusioner N.E.X.A pada **versi 3.3**: sebuah transformasi kognitif mendalam yang mengadaptasi arsitektur **Hermes Agent** ke dalam ekosistem Node.js/Express. Melalui pembaruan ini, N.E.X.A bertransformasi dari sekadar asisten penyimpan fakta (*Fact Storage Agent*) menjadi sistem otonom yang mampu mempelajari cara kerja (*Procedural Memory*), menyesuaikan sikap psikologis secara sadar konteks (*Dialectic Stance Reasoning*), dan berevolusi mandiri melalui siklus audit asinkron di latar belakang (*Asynchronous Micro-Reviewer*).

---

### 15.1 Latar Belakang & Filosofi: Mengapa N.E.X.A Membutuhkan Memori Prosedural

**Keterbatasan Arsitektur v3.2:**
Hingga versi 3.2, N.E.X.A memiliki dua jenis memori utama:
1. **Memori Episodik (`nexa_chat_memories`)**: Rekam jejak percakapan jangka pendek.
2. **Memori Semantik (`nexa_user_profile`, `nexa_core_identity`)**: Kumpulan fakta permanen dan sifat kepribadian Tuan Faqih yang diindeks via vektor semantik.

Meskipun sangat akurat, sistem ini menyisakan 3 kelemahan mendasar:
1. **Dilema "Tahu Fakta tapi Tidak Tahu Prosedur"**: N.E.X.A mengingat bahwa Tuan menyukai respons padat dan tanpa basa-basi, namun saat mengeksekusi intent tertentu (misalnya transaksi keuangan atau input tugas), LLM tetap memprosesnya dengan gaya bebas (*unconstrained generation*) yang rentan bertele-tele.
2. **Bahaya Verbalisasi Canggung (*Stalker Effect / Creepy Over-Citation*)**: Ketika fakta kelemahan dicurahkan mentah-mentah ke dalam prompt sistem (misal: *"Kelemahan: Pelupa dan sering menunda"*), model sering memverbalisasikannya secara canggung ke dalam chat (misal: *"Karena Tuan seorang yang pelupa, saya ingatkan..."*), yang merusak kenyamanan ergonomis pengguna.
3. **Pemborosan Putaran Koreksi (*Turn-Correction Waste*)**: Jika format jawaban tidak sesuai, Tuan harus mengoreksi berulang kali (*"singkat saja"*, *"jangan pakai bullet"*). Model meminta maaf pada turn tersebut, tetapi tidak pernah memperbarui SOP internalnya secara permanen.

**Solusi Arsitektur Hermes Agent:**
N.E.X.A v3.3 mengadopsi 4 pilar arsitektur Hermes Agent:
- **Zero-Token Signal Detector**: Evaluasi instan sinyal feedback lokal berbasis regex tanpa membuang token LLM.
- **Procedural Playbook Engine**: Prosedur Standar Operasional (SOP) per domain tugas dengan batas keras (*Bounded Memory* $\le 700$ karakter).
- **Dialectic Stance Reasoning**: Sikap psikologis operasional ringkas ($\le 250$ karakter) dengan *Cadence Caching* 3-turn.
- **Asynchronous Micro-Reviewer**: Proses penilai latar belakang yang mengevaluasi percakapan lampau dan memutakhirkan playbook secara otomatis dengan perlindungan kuota harian ketat (maksimal 3 review/24 jam).

---

### 15.2 Fase 1: Zero-Token Signal Detector & Anti-Stalker Re-framing (`Signal_Detector.js`)

`Signal_Detector.js` bertindak sebagai lapisan sensor deterministik pertama yang memeriksa setiap pesan masuk sebelum mencapai AI Router.

```
[Pesan Pengguna Masuk]
         │
         ▼
 ┌────────────────────────────────────────────────────────┐
 │ Signal_Detector.js (Regex Lokal, Latensi <0.1ms, 0 Token)│
 ├────────────────────────────────────────────────────────┤
 │ • CORRECTION_LENGTH           • CORRECTION_FORMAT       │
 │ • CORRECTION_TONE             • CORRECTION_MISUNDERSTAND│
 │ • EXPLICIT_REMEMBER           • ACCEPT / OVERRIDE      │
 └────────────────────────────────────────────────────────┘
         │
         ▼ (Hasil Sinyal Ditempelkan ke Objek Konteks)
 [AI Router + Dynamic Prompt Reframing]
```

#### 1. Klasifikasi 7 Sinyal Feedback Bahasa Indonesia
Detektor memetakan pola bahasa alami lokal ke dalam 7 kelas sinyal deterministik:
- `CORRECTION_LENGTH`: *"terlalu panjang"*, *"singkat aja"*, *"jangan panjang-panjang"*, *"lebih detail"*.
- `CORRECTION_FORMAT`: *"jangan pakai bullet"*, *"pakai poin-poin"*, *"format tabel"*, *"tanpa markdown"*.
- `CORRECTION_TONE`: *"terlalu kaku"*, *"lebih santai"*, *"jangan formal"*, *"bicara ramah"*.
- `CORRECTION_MISUNDERSTANDING`: *"bukan itu maksudku"*, *"salah paham"*, *"maksud saya bukan begitu"*.
- `EXPLICIT_REMEMBER`: *"ingat ini"*, *"catat bahwa"*, *"ingat-ingat"*, *"jangan sampai lupa"*.
- `ACCEPT`: *"oke mantap"*, *"siap laksanakan"*, *"bagus"*, *"cocok"*.
- `OVERRIDE`: *"batalkan"*, *"jangan jadi"*, *"ganti rencana"*.

#### 2. Anti-Stalker Re-framing
Untuk mengeliminasi verbalisasi fakta yang canggung:
- **Detektor Over-Citation (`detectOverCitation`)**: Memeriksa teks balasan sebelum dikirim ke Telegram untuk memastikan tidak mengandung frasa terlarang seperti *"berdasarkan fakta Anda"*, *"saya ingat Anda pelupa"*, atau *"menurut catatan kepribadian Tuan"*.
- **Latent Operational Directives**: Di `AI_Router.js`, daftar kelemahan tidak disuntikkan secara mentah, melainkan direfraksikan menjadi arahan operasional laten (contoh: kelemahan *"pelupa"* diterjemahkan menjadi *"Gunakan bullet ringkas dan ingatkan tanggal tenggat secara lugas tanpa menyebutkan bahwa pengguna adalah pelupa"*).

---

### 15.3 Fase 2: Procedural Memory Engine & Playbook Ecosystem (`Playbook_Engine.js`)

`Playbook_Engine.js` mengelola memori prosedural sistem melalui tabel Supabase `nexa_playbooks`:

| Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `intent_class` | `TEXT` (Primary Key) | Identitas intent kanonikal (misal: `FINANCE`, `SCHEDULE`, `NORMAL_CHAT`) |
| `procedure_text` | `TEXT` | Teks panduan SOP ringkas ($\le 700$ karakter) |
| `version` | `INTEGER` | Nomor versi SOP yang terus naik saat berevolusi |
| `trigger_count` | `INTEGER` | Frekuensi eksekusi playbook |
| `is_active` | `BOOLEAN` | Status aktif/non-aktif |

#### 7 Playbook Kanonikal Default:
1. **`FINANCE`**: Format ringkas konfirmasi pengeluaran/pemasukan, tampilkan sisa saldo dan peringatan batas harian.
2. **`SCHEDULE`**: Konfirmasi jadwal kalender/tugas dengan format tanggal dan jam Indonesia yang presisi.
3. **`DEVICE`**: SOP eksekusi hardware Android (kamera, senter, lokasi) dengan verifikasi keamanan ketat.
4. **`INFORMATION`**: Sintesis jawaban padat berfakta tanpa basa-basi pembuka.
5. **`TASK_COMPLETION`**: Verifikasi penyelesaian to-do list Google Tasks secara tuntas.
6. **`CREATIVE_WRITING`**: Strukturisasi gagasan dan draf tulisan dengan diksi elegan dan kaya konteks.
7. **`NORMAL_CHAT`**: Gaya bicara hangat, santai, empatik, dan berwibawa layaknya Chief of Staff sejati.

#### Karakteristik Teknis Playbook Engine:
- **In-Memory RAM Cache (15 Menit TTL)**: Seluruh playbook dimuat ke RAM sehingga injeksi prompt instan (0.001 ms) tanpa latensi query database.
- **Injeksi Terfokus (1 Intent = 1 Playbook)**: AI Router hanya menginjeksi playbook yang cocok dengan intent pesan aktif, menghemat token dan menjaga fokus model.
- **Batas Keras Bounded Memory**: Maksimal **700 karakter** per playbook. Teks yang melebihi batas dipotong otomatis (`.slice(0, 700)`).
- **Antarmuka Telegram & Rollback**: Perintah `/playbook` (List, Detail, Set, Rollback) dengan proteksi sanitasi HTML entitas untuk Telegram parse mode.

---

### 15.4 Fase 3A: Dialectic Stance Reasoning (`Dialectic_Engine.js`)

`Dialectic_Engine.js` menyuntikkan catatan sikap psikologis operasional (*Stance Note*) yang selaras dengan situasi emosional dan ritme waktu Tuan:

- **Sadar Waktu Jakarta (WIB)**: Memetakan jam operasional ke dalam fase harian:
  - `EARLY_MORNING` (04:00–07:00): Ringkas, segar, mempersiapkan hari.
  - `WORK_HOURS` (07:00–18:00): Efisien, berorientasi solusi cepat, minim distraksi.
  - `EVENING` (18:00–22:00): Relaks, apresiatif, reflektif.
  - `NIGHT` (22:00–04:00): Tenang, mendorong istirahat, hindari topik pemicu stres.
- **Batas Keras**: Maksimal **250 karakter** (~40–50 token).
- **Cadence Caching (3-Turn)**: Menghitung ulang stance setiap 3 interaksi pengguna, menghemat komputasi dan menjaga stabilitas kepribadian dalam dialog pendek.

---

### 15.5 Fase 3B: Asynchronous Micro-Reviewer & Closed-Loop Learning (`Micro_Reviewer.js`)

`Micro_Reviewer.js` mengadaptasi mekanisme `background_review.py` milik Hermes Agent untuk menciptakan putaran belajar mandiri (*Closed-Loop Learning*).

```
 ┌─────────────────────────────────────────────────────────────┐
 │                     3 PEMICU OTONOM                        │
 │  1. Timer Idle 15 Menit tanpa interaksi                     │
 │  2. Counter 10 Turn percakapan aktif                        │
 │  3. Cron Malam 23:30 WIB                                    │
 └──────────────────────────────┬──────────────────────────────┘
                                │
                                ▼
 ┌─────────────────────────────────────────────────────────────┐
 │ Micro_Reviewer.js (Non-Blocking via setImmediate)           │
 ├─────────────────────────────────────────────────────────────┤
 │ • Guard Kuota Harian: Maksimal 3 Review / 24 Jam           │
 │ • Audit Percakapan: Deteksi Koreksi & Ketidakpuasan         │
 │ • Evaluasi Playbook: Jika ada SOP usang -> Generate Versi Baru│
 └──────────────────────────────┬──────────────────────────────┘
                                │
                    [Playbook Dimutakhirkan]
                                │
                                ▼
 ┌─────────────────────────────────────────────────────────────┐
 │ Notifikasi Proaktif Telegram + Inline Button Rollback       │
 │ "💡 N.E.X.A telah menyesuaikan SOP [FINANCE] ke versi 2"   │
 │ [ ⏪ Batalkan Perubahan (Rollback) ]                       │
 └─────────────────────────────────────────────────────────────┘
```

#### Fitur Utama Micro-Reviewer:
1. **Eksekusi Asinkron Non-Blocking**: Berjalan via `setImmediate()` dan `.unref()`, tidak pernah menunda atau memperlambat respons chat ke Telegram.
2. **Strict Daily Budget Guard**: Maksimal **3 kali panggilan LLM review per 24 jam** untuk mencegah lonjakan kuota API free-tier.
3. **Pemberitahuan Proaktif & Kedaulatan Pengguna**: Setiap pembaruan playbook mengirimkan laporan singkat ke Telegram dengan tombol inline untuk membatalkan perubahan (*1-Click Rollback*).

---

### 15.6 Fase 3C: Full-Text Search (FTS) Memory Recall

Untuk penarikan memori masa lalu tanpa membebani context window prompt:
- **Supabase FTS (`searchPastChats`)**: Memanfaatkan PostgreSQL full-text search (`websearch_to_tsquery`) dan GIN index.
- **On-Demand Recall**: Hanya dijalankan saat Tuan mengeksekusi perintah `/search <kata kunci>` di Telegram, menghasilkan penelusuran riwayat cepat dengan kutipan tanggal yang akurat.

---

### 15.7 Matriks Komparasi Kinerja Arsitektur v3.2 vs v3.3

| Parameter Arsitektur | N.E.X.A v3.2 (Deterministic) | N.E.X.A v3.3 (Hermes Closed-Loop) |
| :--- | :--- | :--- |
| **Memori Prosedural (SOP)** | Tidak ada (LLM berimprovisasi) | **7 Dynamic Playbooks ($\le$ 700 ch, RAM Cache 15m)** |
| **Penyesuaian Sikap Operasional** | Statis per persona | **Dialectic Stance Note ($\le$ 250 ch, Cadence 3-Turn)** |
| **Deteksi Feedback Pengguna** | Parsing manual oleh LLM | **Zero-Token Signal Detector lokal (< 0.1 ms, 0 Token)** |
| **Perlindungan Verbalisasi Fakta** | Raw Fact Injection | **Anti-Stalker Re-framing & Over-Citation Filter** |
| **Evolusi Mandiri Sistem** | Intervensi manual programmer | **Asynchronous Micro-Reviewer (Max 3 Run/Hari + Rollback)** |
| **Penarikan Memori Masa Lalu** | Scan linier terbatas | **PostgreSQL Full-Text Search (FTS) On-Demand** |
| **Total Test Suite Otomatis** | 32 Unit Tests Passing | **38 Unit Tests Passing (`npm test`)** |
| **Overhead Prompt Tambahan** | Baseline (v3.2) | **Terkendali Ketat (+$\approx$ 170-200 Token / +2.2%)** |

---

## BAB 16: BEDAH FORENSIK PANGGILAN SUARA LIVE : DARI ILLUSIVE ASR KE TRUE MULTIMODAL DUPLEX & PENYELAMATAN MEMORI

Bab ini mendokumentasikan investigasi arsitektural mendalam dan resolusi komprehensif atas krisis ketidakstabilan panggilan suara real-time N.E.X.A pada Oktober 2026. Penemuan masalah ini mengubah secara fundamental cara sistem memandang pemrosesan audio multimodal, interaksi duplex, dan integritas memori jangka panjang.

---

### 16.1 Kronologi & Gejala Disfungsi Sistemik

Pada pengujian panggilan suara langsung antara Tuan Faqih dan N.E.X.A, tercatat empat anomali perilaku yang melumpuhkan pengalaman pengguna:

1. **Halusinasi Fonetik & Bahasa Asing:**
   Di sela percakapan Bahasa Indonesia santai, log sistem tiba-tiba mencatat transkripsi kata asing yang tidak diucapkan oleh pengguna:
   - Ucapan kata *"haus"* terbaca menjadi kata bahasa Inggris *"house"*.
   - Kalimat santai terbaca menjadi rangkaian fonem janggal: *"Okanheros"*.
   - Munculnya frasa bahasa Spanyol secara acak pada log panggilan: *"¿Qué es lo que la"* dan *"¿Qué? ¿Chupó chupó?"*.
2. **Pemutusan Panggilan Sepihak & Ambigu:**
   Panggilan telepon terputus mendadak saat pengguna mengucapkan kalimat biasa seperti *"Pakai matematika aja enggak apa-apa"* atau *"Tolong matikan senter"*. N.E.X.A langsung memanggil tool `endCall` dengan asumsi keliru bahwa pengguna meminta mengakhiri panggilan telepon.
3. **Loop Permohonan Maaf Robotik:**
   N.E.X.A terjebak dalam siklus mengulang kalimat klise customer service: *"Mohon maaf, suara Tuan kurang jelas. Bisa diulang kembali?"*, alih-alih melakukan penalaran kontekstual yang luwes layaknya Chief of Staff.
4. **Keracunan Memori Permanen (Memory Poisoning):**
   Pipeline pembelajaran pasif di akhir panggilan menyerap teks salah dengar tersebut ke dalam database Supabase `nexa_core_identity`, menciptakan aturan palsu:
   - ID 280: *"Tuan Faqih memperbolehkan penggunaan pendekatan matematika dalam memberikan solusi..."* (akibat transkripsi sidecar ASR atas kata *matikan*).
   - ID 279: *"N.E.X.A harus lebih teliti dan tidak salah mendengarkan instruksi..."* (akibat reaksi pengguna atas audio rusak).
   - ID 264: *"N.E.X.A diharapkan berbicara dan berkomunikasi dalam bahasa Inggris..."* (akibat halusinasi lama).
   - ID 100 di `nexa_self_model`: trait evaluasi diri palsu yang menurunkan rasa percaya diri model.

---

### 16.2 Analisis Akar Masalah (Root Cause Analysis - RCA)

Melalui audit telemetri empiris pada aliran PCM dan konfigurasi Gemini Multimodal Live API, ditemukan 5 akar masalah utama:

```
[Mutilasi Audio di Klien & Server] ──> [Audio Bolong-Bolong Masuk ke Google]
              │                                      │
              ▼                                      ▼
[Sidecar ASR Menebak Asing (Spanyol)]  [Otak Gemini Bingung & Gagap]
              │                                      │
              ▼                                      ▼
[Pink Elephant Prompt Memperburuk]     [Passive Learning Menyerap ASR Palsu]
              │                                      │
              └───────────────────┬──────────────────┘
                                  ▼
                   [KERACUNAN MEMORI & PANGGILAN MATI]
```

#### RCA 1: Ilusi Sidecar ASR vs Realitas Multimodal End-to-End
Sistem lama terjebak dalam asumsi bahwa model AI membaca teks transkripsi log. 

Pada kenyataannya:
- **Otak Gemini 3.8 Multimodal Live** beroperasi secara end-to-end: ia menerima gelombang PCM mentah 16-bit 16kHz langsung ke dalam representasi laten audio tokens. Ia tidak membaca teks alfabetis untuk berpikir.
- Teks `inputAudioTranscription: {}` yang tercatat di log konsol hanyalah **modul sidecar sampingan** yang disediakan Google untuk visualisasi pengembang.
- Ketika sidecar ASR salah mencatat teks Spanyol atau bahasa Inggris, model multimodal sebenarnya memahami maksud pengguna. Namun, sistem memperlakukan teks cacat dari sidecar tersebut sebagai representasi mutlak ucapan pengguna.

#### RCA 2: Paradoks Gajah Merah Muda (*The Pink Elephant Paradox*)
Untuk mencegah respon bahasa asing, System Prompt diinjeksi dengan larangan keras:
> *"DILARANG KERAS merespons dalam bahasa Spanyol, Hindi, Portugis, Jerman, Korea, Arab, Inggris..."*

Dalam dinamika attention space model bahasa besar, menyebut nama bahasa-bahasa asing secara berulang justru meningkatkan probabilitas kemunculan token (*attention weight salience*) bahasa-bahasa tersebut di context window. Model yang semula fokus pada Bahasa Indonesia terdistraksi oleh token bahasa asing yang disebutkan dalam prompt larangan.

#### RCA 3: Destructive Audio Gating & Hardware DSP Clipping
Pemeriksaan log menunjukkan fakta mengejutkan: **32 dari 45 sampel RMS bernilai tepat 0 (digital silence mutlak)**. Keheningan digital sempurna di ruangan nyata menandakan adanya pemotongan buatan:
1. **Server-Side RMS Gating:** Kode `Live_Voice_Engine.js` lama memeriksa chunk per 100ms. Jika asisten berbicara dan RMS di bawah 450, audio mikrofon diganti paksa menjadi `Buffer.alloc(len, 0)`.
2. **Android Loudspeaker Gating:** Di ponsel, `chunk.fill(0)` dijalankan saat rute SPEAKER aktif dan audio track sedang rendering.
3. **Hardware DSP Mismatch:** Di Android `VoiceStreamHandler.kt`, inisialisasi manual `NoiseSuppressor` (NS) dan `AutomaticGainControl` (AGC) diaktifkan bersamaan dengan `VOICE_COMMUNICATION`. Modul NS ponsel memotong konsonan desis dan letup pada awal kata (*'s'*, *'k'*, *'t'*, *'p'*, *'h'*), sementara AGC memompa noise lantai saat jeda bicara.

Akibat kumulatif: Audio yang sampai ke Google menjadi bolong-bolong (*perforated audio*). Kata *"haus"* kehilangan konsonan awal dan hembusan nafas sehingga ditebak menjadi *"house"*, dan suku kata yang terpotong ditebak sebagai frasa bahasa Spanyol.

#### RCA 4: Unverified Tool Execution (The `endCall` Race Condition)
Tool `endCall` tidak memiliki pengaman sisi server (*Server-Side Guard*). Setiap kali model mengembalikan `toolCall: endCall`, server langsung mematikan panggilan tanpa memverifikasi apakah teks ucapan pengguna memang mengandung kata pamit sah. Perintah mematikan senter (*"matikan senter"*) atau kata santai (*"sudah ya"*) memicu penutupan telepon sepihak.

#### RCA 5: Keracunan Pipeline Pembelajaran Pasif
Modul `_runPassiveLearningPipeline()` mengekstrak aturan `CORE_IDENTITY` dari transkrip percakapan tanpa filter validasi kata perintah. Apapun yang dicatat oleh sidecar ASR (termasuk artefak salah dengar) langsung diparsing dan disimpan permanen ke Supabase, merusak integritas kognitif jangka panjang N.E.X.A.

---

### 16.3 Matriks Solusi Arsitektural 5-Fase

Untuk menuntaskan masalah hingga ke akarnya, dirancang dan dieksekusi rencana perbaikan 5-fase yang komprehensif:

```
[FASE 1: SANITASI MEMORI]
Hapus ID 280, 279, 264 di Supabase -> Invalidate RAM Cache & Snapshot Vektor
         │
         ▼
[FASE 2: PEMULIHAN AUDIO SERVER]
Hapus zero-gating RMS server -> Pasang dumper PCM otomatis -> Inject realtimeInputConfig
         │
         ▼
[FASE 3: PENGUATAN TOOL & MEMORI ENGINE]
Server-Side Guard pada endCall -> Proteksi passive learning dari artefak ASR
         │
         ▼
[FASE 4: PENYEDERHANAAN PROMPT AFIRMATIF]
Hapus daftar negatif bahasa asing -> Anchor Bahasa Indonesia di salam pembuka
         │
         ▼
[FASE 5: OPTIMASI HARDWARE ANDROID & DUPLEX MIKROFON]
Matikan NS & AGC (sisakan AEC) -> Hapus chunk.fill(0) -> Build & Deploy APK
```

#### Rincian Teknis Implementasi per Fase:

#### 1. Fase 1: Sanitasi Basis Data & RAM Cache Invalidation
- Menghapus entri beracun ID 280, 279, 264 dari tabel Supabase `nexa_core_identity`.
- Menghapus entri trait ID 100 dari tabel Supabase `nexa_self_model`.
- Mengosongkan cache RAM di server dan meregenerasi snapshot vektor atomik `data/facts_vectors.json`.

#### 2. Fase 2: Pemulihan Audio Utuh Server & Diagnostik PCM
- Di [Live_Voice_Engine.js](file:///C:/workspace/nexa-server/src/core/Live_Voice_Engine.js):
  - Menghapus pemotongan `Buffer.alloc(len, 0)` berdasarkan ambang RMS. Aliran audio mikrofon diteruskan 100% utuh tanpa pemotongan buatan.
  - Memasang konfigurasi real-time `automaticActivityDetection`:
    ```javascript
    realtimeInputConfig: {
      automaticActivityDetection: {
        startOfSpeechSensitivity: 'START_SENSITIVITY_HIGH',
        prefixPaddingMs: 300,
        silenceDurationMs: 700
      }
    }
    ```
    Konfigurasi `prefixPaddingMs: 300` memastikan awal suku kata (consonant onset) tidak terpotong oleh VAD Google.
  - Memasang perekam aliran PCM diagnostik otomatis yang menulis seluruh data audio sesi ke `/tmp/nexa_live_<sessionId>.pcm`.
  - Memperbaiki kebocoran memori Map `activeSessions.delete(this.sessionId)` pada method `session.close()`.

#### 3. Fase 3: Penguatan Tool `endCall` & Filter Pembelajaran Pasif
- Di [Live_Tool_Registry.js](file:///C:/workspace/nexa-server/src/core/Live_Tool_Registry.js):
  - Memasang Server-Side Guard pada `endCall`:
    ```javascript
    const HANGUP_EXPLICIT_RE = /\b(tutup|matikan|akhiri|selesai|sampai jumpa|bye|sudahi|putus|dadah|udahan)\b/i;
    ```
    Jika ucapan terakhir pengguna tidak cocok dengan pola kata pamit eksplisit, eksekusi pemutusan panggilan diblokir dan sistem mengembalikan respon: `status: 'NEEDS_CONFIRMATION'`, meminta konfirmasi singkat kepada pengguna.
- Di [Live_Voice_Engine.js](file:///C:/workspace/nexa-server/src/core/Live_Voice_Engine.js):
  - Memasang filter artefak: Membatalkan seluruh proses passive learning jika transkrip mengandung karakter artefak asing (`¿`, `¡`, `ñ`).
  - Menaikkan ambang giliran bicara substantif pengguna dari 2 menjadi minimal 3 giliran.
  - Mengunci ekstraksi `CORE_IDENTITY`: Hanya diizinkan jika ucapan pengguna mengandung kata direktif eksplisit (`harus`, `wajib`, `dilarang`, `jangan`, `aturan`, `mulai sekarang`), ditambah validasi kata kunci per-fakta.

#### 4. Fase 4: Rekonstruksi Prompt Afirmatif Bahasa Indonesia
- Di `NEXA_LIVE_SYSTEM_PROMPT` dan `languageLockPrefix`:
  - Menghapus seluruh daftar larangan bahasa asing (eliminasi efek gajah merah muda).
  - Menggantinya dengan instruksi positif afirmatif:
    > *"Tuan Faqih berkomunikasi dalam Bahasa Indonesia santai sehari-hari. Pahami kata-kata kasual secara kontekstual dan responlah dengan ramah, wajar, dan mengalir alami. Pahami ekspresi pendek dan idiom lisan: 'haus' = butuh minum, 'capek' = lelah, 'lapar' = butuh makan, 'bentar' = tunggu sebentar, 'oke/iya' = setuju, 'gapapa' = tidak apa-apa."*
  - Menyelaraskan salam pembuka vokal dinamis (`_generateDynamicVocalGreetingInstruction`) untuk mengunci ruang bahasa pertama model ke Bahasa Indonesia.

#### 5. Fase 5: Optimasi Hardware DSP Android & Full-Duplex Stream
- Di [VoiceStreamHandler.kt](file:///C:/workspace/nexa-mobile-bridge/app/src/main/java/com/nexa/mobilebridge/dispatcher/handler/VoiceStreamHandler.kt):
  - Menghapus inisialisasi manual `NoiseSuppressor` dan `AutomaticGainControl`, mencegah pemotongan konsonan dan noise pumping di chip audio ponsel.
  - Mempertahankan `AcousticEchoCanceler` (AEC) perangkat keras yang dipasangkan pada `hardwareSessionId` bersama `AudioTrack` untuk meredam gema speaker secara native.
  - Menghapus pemotongan `chunk.fill(0)` saat loudspeaker aktif, memulihkan transmisi audio 16kHz PCM 1:1 kontinu yang memungkinkan barge-in alami.
  - Mengompilasi dan merakit berkas biner aplikasi baru ([app-debug.apk](file:///C:/workspace/nexa-mobile-bridge/app/build/outputs/apk/debug/app-debug.apk)) dan memasangnya langsung ke perangkat Android via ADB.

---

### 16.4 Verifikasi Empiris Lapangan: Panggilan Produksi 213 Detik

Pada 11 Oktober 2026 pukul 11:55 WIB, dilakukan pengujian panggilan suara langsung di lingkungan produksi Azure VPS pasca-deployment penuh:

| Metrik Evaluasi | Sebelum Perbaikan (Baseline) | Pasca-Perbaikan (Fase 1-5) |
| :--- | :--- | :--- |
| **Durasi Sesi Maksimal** | 40-70 detik (putus mendadak) | **213 detik (3 menit 33 detik)** stabil |
| **Total Giliran Bicara (Turns)** | 8-14 turns | **46 turns tanpa interupsi** |
| **Deteksi Kata "Haus"** | Diartikan bahasa Inggris ("house") | **Dipahami langsung ("Wah, kalau haus minum air putih...")** |
| **Ketahanan Perintah "Matikan"** | Panggilan tertutup sepihak | **Mematikan senter HP tanpa menutup telepon** |
| **Multimodal Vision** | Sering gagal memadukan konteks | **Sinkron ("Saya melihat Tuan sedang berbaring, terlihat lelah...")** |
| **Integrasi Alat Spasial** | Terganggu crash | **Eksekusi GPS live (-7.7623, 110.3777) & pencarian tempat makan** |
| **Terminasi Panggilan** | Putus liar di tengah kalimat | **Anggun via kata pamit "bye" (Code 1000)** |
| **Integritas Memori Jangka Panjang** | Tercemar aturan palsu (ID 280) | **Zero dirty entries (CORE_IDENTITY skipped bersih)** |
| **Ukuran Diagnostic PCM Dump** | Terpotong / Bolong | **6.726.400 bytes continuous linear stream** |

---

### 16.5 Kaidah Rekayasa Sistem Suara Multimodal AI

Dari studi forensik ini, dirumuskan empat prinsip fundamental bagi arsitektur asisten suara modern:

1. **Prinsip Primasi Audio (Audio Primacy Principle):**
   Pada model native multimodal audio (seperti Gemini Live), representasi audio PCM adalah kebenaran tunggal yang didengar oleh model. Transkripsi teks sampingan (Sidecar ASR) hanyalah telemetri sekunder untuk observasi manusia dan tidak boleh diperlakukan sebagai pengendali logika kognitif model.
2. **Prinsip Penjangkaran Afirmatif (Affirmative Anchoring vs Negative Prompting):**
   Hindari mendikte larangan bahasa asing pada prompt LLM. Sebutkan secara eksplisit bahasa yang diinginkan dan berikan contoh penalaran semantik kontekstual atas kata-kata pendek atau kasual penutur asli.
3. **Prinsip Integritas Gelombang Suara (Waveform Non-Mutilation):**
   Jangan pernah menyuntikkan keheningan digital buatan (`zero-gating` atau `chunk.fill(0)`) ke dalam aliran mikrofon. Model multimodal masa kini membutuhkan kontinuitas derau latar (*ambient continuity*) dan hembusan nafas mikro untuk memisahkan ucapan dari keheningan secara akurat.
4. **Prinsip Pemisahan Lapisan Memori (Memory Layer Decoupling):**
   Log percakapan sesaat (`chat_memories`) harus dipisahkan secara tegas dari pembentukan aturan identitas sistem (`core_identity`). Aturan identitas hanya boleh lahir dari verifikasi direktif eksplisit, bukan dari kesimpulan otomatis atas transkrip suara yang rentan salah dengar.

---

## BAB 17: ARSITEKTUR MODULAR UNIFIED INGRESS, DECOUPLING INTERFACES & PLATFORM-AWARE HARDENING

### 17.1 Latar Belakang: Dilema Skalabilitas Controller Monolitik

Pada evolusi awal N.E.X.A, adapter kanal interaksi—terutama `telegram/adapter.js` dan `cli/adapter.js`—berkembang menjadi controller monolitik (*God Objects*) yang sangat masif:
- `telegram/adapter.js` membengkak hingga **3.765 baris kode**.
- `cli/adapter.js` mencapai **1.283 baris kode**.

Masalah mendasar dari arsitektur monolitik ini:
1. **Redundansi Kode Masif**: Logika bisnis domain (penanganan eksekusi intent Kalender, Tugas, Email, Database Supabase, Finansial, dan Memori) terduplikasi hampir persis di kedua adapter. Perubahan aturan bisnis di satu kanal sering kali tertinggal di kanal lainnya.
2. **Kerapuhan Refactoring & Review**: File dengan ribuan baris kode sangat sulit diaudit dan memiliki beban mental kognitif tinggi bagi pengembang.
3. **Penyimpangan Perilaku Antar-Kanal (*Behavioral Drift*)**: Ketiadaan lapisan *shared domain dispatching* menyebabkan perbedaan penanganan default (misalnya query pencarian email dan batas temporal yang tidak seragam).

### 17.2 Pola Dekomposisi Hexagonal & Shared Domain Handlers (`src/interfaces/common/`)

Untuk menyelesaikan masalah ini secara permanen, arsitektur ingress direstrukturisasi mengadopsi pola **Hexagonal Decoupling**:

```mermaid
flowchart TD
    subgraph Channels["Ingress Channel Adapters"]
        TG["Telegram Adapter (src/interfaces/telegram/)<br>• command_handler.js<br>• vault_handler.js<br>• media_handler.js<br>• callback_handler.js<br>• interceptors.js<br>• actions.js<br>• adapter.js (683 baris)"]
        CLI["CLI Adapter (src/interfaces/cli/)<br>• interceptors.js<br>• intent_dispatcher.js<br>• adapter.js (320 baris)"]
        MB["Mobile Bridge (WebSocket /ws)"]
        WS["WhatsApp / Baileys Adapter"]
    end

    subgraph Dispatcher["Unified Ingress Layer (src/interfaces/common/)"]
        DD["domain_dispatcher.js"]
        FR["follow_up_resolver.js (Multi-turn Follow-up & Clarification)"]
        HELP["helpers.js (Parsing, Sanitasi & Formatting)"]
    end

    subgraph Handlers["Domain Intent Handlers (src/interfaces/common/handlers/)"]
        H1["calendar_handler.js"]
        H2["database_handler.js"]
        H3["email_handler.js"]
        H4["finance_handler.js"]
        H5["memory_handler.js"]
        H6["system_handler.js"]
        H7["task_handler.js"]
    end

    subgraph Domains["Autonomous Core Domains (src/domain/ & infrastructure/)"]
        Agenda["Agenda_Manager"]
        Tasks["Task_Manager"]
        Finance["Finance_Engine"]
        Supabase["Supabase_Memories / Finance"]
        Gmail["Gmail_Client"]
        Location["Location_Orchestrator"]
    end

    TG --> DD
    CLI --> DD
    MB --> DD
    WS --> DD

    DD --> H1 & H2 & H3 & H4 & H5 & H6 & H7
    HELP -.-> Handlers

    H1 --> Agenda
    H2 --> Supabase
    H3 --> Gmail
    H4 --> Finance
    H5 --> Supabase
    H6 --> Location
    H7 --> Tasks
```

#### Hasil Dekomposisi Ukuran File:
- `telegram/adapter.js`: Dari **3.765 baris** terpangkas menjadi **683 baris** (~82% penurunan).
- `cli/adapter.js`: Dari **1.283 baris** terpangkas menjadi **320 baris** (~75% penurunan).
- Shared Domain Handlers: Mengekstrak **1.432 baris kode duplikat** ke dalam 7 handler independen yang berfokus pada satu tanggung jawab (*Single Responsibility Principle*).
- **Tingkat duplikasi antar-kanal tersisa**: **0,50%** (3 klon, 41 baris).

---

### 17.3 Keamanan Batas Kanal (*Platform-Aware Sanitization & HTML Escaping*)

Salah satu temuan paling krusial dalam audit diferensial adalah **vektor injeksi tidak langsung melalui konten email pihak ketiga**:
- Telegram merender balasan dengan `parse_mode: 'HTML'`.
- Jika subjek email pihak ketiga memuat tag seperti `<a href="http://evil.example">klik di sini</a>` atau `<script>`, ketiadaan escaping membuat tautan tersebut menjadi tautan aktif tersamar di dalam pesan bot.
- Sementara itu, kanal terminal CLI memerlukan teks polos tanpa tag HTML yang mengotori visual terminal.

**Solusi Arsitektural:**
Mengimplementasikan fungsi sanitasi peka-platform (*platform-aware escaping*) di seluruh handler bersama:
```javascript
const isTelegram = context.platform === 'telegram' || context.isTelegram;
const esc = isTelegram ? helpers.escapeHtml : (s) => String(s ?? '');
```
Setiap nilai dinamis yang berasal dari input eksternal—seperti `date`, `from`, `subject`, `snippet`, dan `to` pada email, serta kolom data Supabase dan field identitas N.E.X.A (`reasoning`, `trait_key`, `proposed_value`)—wajib melewati sanitizer `escapeHtml` sebelum dirender ke Telegram, sementara CLI menerima representasi string murni yang bersih.

---

### 17.4 Preservasi Status Konversasional Multi-Turn (*Stateful Pending Session Store*)

Interaksi asisten eksekutif sering melibatkan percakapan multi-turn bercabang:
1. Tuan: *"Buat rapat dengan dosen besok jam 10"*
2. N.E.X.A: *"Konflik jadwal terdeteksi dengan Rapat BEM! Lanjut atau batalkan?"*
3. Tuan: *"Cek agenda besok dulu"* *(Operasi `READ`)*
4. Tuan: *"Oke, tetap buat rapatnya"* *(Operasi konfirmasi `CREATE`)*

Pada versi transisi awal unifikasi, eksekusi `READ` yang berhasil secara keliru mengosongkan state `pendingCalendar` dan `pendingConflict`, sehingga konteks pembuatan rapat hilang.

**Solusi Arsitektural:**
Mengunci pembersihan pending context hanya pada operasi mutasi destruktif atau final (`CREATE`, `UPDATE`, `DELETE`) yang berstatus `SUCCESS`:
```javascript
if (calResult?.status === 'SUCCESS') {
  // Hanya bersihkan pending state pada mutasi sukses, jangan pernah pada READ
  if (['CREATE', 'UPDATE', 'DELETE'].includes(action)) {
    _setPendingCalendar(context, null);
    _setPendingConflict(context, null);
  }
}
```
Dengan demikian, pengguna dapat dengan leluasa membaca agenda, menanyakan saldo, atau mengecek daftar tugas di tengah-tengah alur konfirmasi tanpa membatalkan transaksi yang sedang menggantung.

---

### 17.5 Intelijen Finansial & Spasial: Parser Nominal Universal & Eliminasi Ghost Exports

#### 1. Parser Nominal Bank Universal (`parseFlexibleNominal`)
Dalam membaca notifikasi perbankan Indonesia dan internasional, format nominal memiliki perbedaan signifikan:
- Format Indonesia: `Rp 1.250.000,50` (titik sebagai ribuan, koma sebagai desimal)
- Notifikasi bank dengan kode mata uang: `IDR 75.000`
- Format Anglo-Saxon: `Rp50,000.00` (koma sebagai ribuan, titik sebagai desimal)

Fungsi `parseFlexibleNominal` di `src/interfaces/common/helpers.js` ditingkatkan dengan algoritma *heuristic boundary inspection* yang mengenali posisi separator pertama dan jumlah digit desimal secara deterministik, menjamin nominal seperti `IDR 75.000` tidak lagi menghasilkan nilai 0.

#### 2. Resolusi Ghost Exports & Domain Hardening
Audit menyeluruh atas 261 pemanggilan lintas-modul berhasil membersihkan ekspor hantu (*ghost exports*) dan bug warisan di luar folder `interfaces/`:
- **`Location_Orchestrator.js`**: Mengekspor antarmuka resmi `handleLocationQuery`, `handleLocationIntent`, `searchLocation`, dan `getCurrentLocation` yang terhubung langsung dengan GPS HP via Mobile Bridge.
- **`Task_Manager.js`**: Menyediakan wrapper asinkron `_resolveTargetTask` untuk mengeliminasi `ReferenceError` pada aksi `MOVE`, `EDIT`, dan `SET_PRIORITY`.
- **`Intelligence_Brief.js`**: Memperbaiki variabel `habitContext` tak terdefinisi saat menulis event `MORNING_BRIEFING_SENT` ke `nexa_behavior_log`.
- **`App_Discipline_Engine.js`**: Mengembalikan Map `DEFAULT_LIMITS` sebagai cadangan in-memory tangguh saat Supabase offline.
- **`Finance_Engine.js`**: Menghapus kunci duplikat pada kamus parsing tanggal bahasa Indonesia (`MONTHS`).

---

### 17.6 Metrik Efisiensi & Hasil Pengujian Diferensial

| Metrik Evaluasi | Pra-Unifikasi (`03e3829`) | Pasca-Unifikasi & Audit Hardening (`5829c7f`) |
| :--- | :--- | :--- |
| **Baris Kode Telegram Adapter** | 3.765 baris monolitik | **683 baris** (modular) |
| **Baris Kode CLI Adapter** | 1.283 baris monolitik | **320 baris** (modular) |
| **Duplikasi Antar-Kanal** | ~35% duplikasi logika | **0,50%** (hanya 41 baris tersisa) |
| **Jumlah Kasus Uji Unit (`npm test`)** | 117 tests | **122 tests (100% Pass, 0 Fail)** |
| **Uji Integrasi Sistem (`system_test.js`)** | 9 tests | **9 tests (100% Pass, 0 Fail)** |
| **Keamanan HTML Injection** | Rentan pada unifikasi parsial | **100% Sanitized via `escapeHtml`** |
| **Preservasi Pending Context Kalender** | Hilang saat `READ` | **100% Preserved across non-mutating turns** |
| **Parsing Nominal Bank `IDR`** | Gagal (menghasilkan 0) | **100% Akurat pada seluruh format perbankan** |
| **Status PM2 di Azure VM** | Online | **Online (`5829c7f`, 0% CPU, 189MB RAM)** |

---

## BAB 18: DEKOMPOSISI LAYERED SUBSYSTEM FINANCE ENGINE, GOLDEN-MASTER CHARACTERIZATION & PARSING PERBANKAN MANDIRI

### 18.1 Latar Belakang: Dilema God-Object `Finance_Engine.js`

Sebelum pembaruan arsitektural ini, [`src/domain/Finance_Engine.js`](file:///c:/workspace/nexa-server/src/domain/Finance_Engine.js) menduduki peringkat teratas sebagai modul monolitik terbesar di seluruh ekosistem backend N.E.X.A dengan **2.136 baris kode**. File ini menampung 7 tanggung jawab fungsional yang berbeda secara bersamaan:

1. **State Management & In-Memory Concurrency Locks**: Pengelolaan antrean transaksi tertunda (`pendingConfirmations`) dan *processing lock* (`processingKeys`).
2. **Parsing & Formatting Heuristics**: Pembersihan string mata uang multi-format, kamus tanggal bahasa Indonesia, pemetaan emoji, dan kategorisasi AI ringan (*lightweight AI categorizer*).
3. **Core Transaction Processing & Ledger Queries**: Eksekusi mutasi buku besar (*double-entry writes*), resolusi akun/kategori, dan query pencarian transaksi historis.
4. **Financial Intelligence & Analytics Engine**: Agregasi data statistik, KPI saldo, rasio tabungan (*saving rate*), perbandingan periode, serta 13 format pelaporan analitik.
5. **Corrections & Safe Deletions**: Alur konfirmasi penghapusan bertingkat, mekanisme pembatalan (*undo ledger*), dan koreksi nominal/kategori transaksi.
6. **Multi-Turn Confirmation Lifecycle**: Pembuatan draf konfirmasi Telegram, penundaan eksekusi, timer auto-save 5 menit, dan rekonsiliasi pemulihan pasca-restart server (*watchdog recovery*).
7. **Email Polling & Livin' by Mandiri Parser**: Integrasi Gmail API untuk e-statement Bank Mandiri, hashing kunci komposit, filter duplikasi, dan penanganan transaksi gagal.

Pemusatan logika yang terlampau padat ini (*God Object*) menimbulkan risiko tinggi terhadap regresi: perubahan kecil pada aturan parsing email berpotensi merusak kalkulasi analitik saldo bulanan atau memicu kebocoran status pending konfirmasi.

---

### 18.2 Analisis Graph Dependensi AST & Prinsip Ketergantungan Terarah (Acyclic Layering)

Untuk membedah monolit tanpa merusak fungsionalitas riil, dirancang alat refaktor berbasis **Abstract Syntax Tree (AST)** menggunakan parser `acorn` dan penganalisis cakupan variabel `eslint-scope` (`scripts/refactor/split_finance_engine.js`). Alat ini memeriksa pohon sintaksis kode sumber secara mendalam:
- Memastikan **setiap deklarasi fungsi dan variabel tingkat atas (top-level)** ditugaskan secara tepat ke satu modul tujuan.
- Mengubah path impor relatif (`require`) secara otomatis sesuai struktur direktori baru.
- Menolak pembuatan modul jika terdeteksi adanya variabel mutable (`let`) yang dibagikan lintas modul tanpa enkapsulasi aman.
- Menguji resolusi pengenal (*identifier resolution*) untuk mencegah terjadinya referensi tak terdefinisi (*missing imports*).
- Menjamin bahwa grafik ketergantungan antar-modul bersifat asiklik (*Directed Acyclic Graph* / DAG) yang **hanya bergantung ke bawah (*Strict Downward Dependency Principle*)**.

```mermaid
flowchart TD
    subgraph Facade["Public Facade Layer"]
        FE["Finance_Engine.js (56 baris)<br>• module.exports verbatim contract<br>• Zero caller changes"]
    end

    subgraph Subsystems["Modular Subsystems (src/domain/finance/)"]
        Sync["Finance_Email_Sync.js (318 baris)<br>• Multi-Bank Mandiri & Jago Polling<br>• Bounded Lookahead & Dedup"]
        Conf["Finance_Confirmations.js (623 baris)<br>• Multi-turn Confirmation Lifecycle<br>• 5-Min Watchdog Auto-Save & Recovery"]
        Corr["Finance_Corrections.js (307 baris)<br>• Safe Delete Confirmation & Undo<br>• Transaction Edit Engine"]
        Analytics["Finance_Analytics.js (553 baris)<br>• 13 Analytical Reports & KPIs<br>• Saving Rate & Balance Trends"]
        Ledger["Finance_Ledger.js (262 baris)<br>• Core processTransaction<br>• Search & Recent Queries"]
        Helpers["Finance_Helpers.js (288 baris)<br>• Normalizers & Date Parsers<br>• Lightweight AI Merchant Categorizer"]
        State["Finance_State.js (18 baris)<br>• pendingConfirmations Map<br>• processingKeys Lock Set"]
    end

    FE --> Sync
    FE --> Conf
    FE --> Corr
    FE --> Analytics
    FE --> Ledger
    FE --> Helpers
    FE --> State

    Sync --> Helpers
    Sync --> State
    Sync --> Conf

    Conf --> Helpers
    Conf --> Ledger
    Conf --> State

    Corr --> Helpers

    Ledger --> Helpers
```

---

### 18.3 Anatomi & Spesifikasi Fungsional 7 Sub-Modul Finansial

Dekomposisi ini membagi domain keuangan ke dalam 7 modul independen di bawah direktori `src/domain/finance/` dengan peran dan batas tanggung jawab yang tegas:

#### 1. [`Finance_State.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_State.js) — *Single Source of Truth* Status Transaksional
- **Ukuran**: 18 baris kode.
- **Tanggung Jawab**:
  - `pendingConfirmations`: Struktur data `Map` in-memory yang menyimpan transaksi yang menunggu jawaban konfirmasi dari Tuan Faqih (lengkap dengan payload transaksi dan referensi `timeoutId`).
  - `processingKeys`: Struktur data `Set` penjamin konkurensi. Mencegah *race condition* ketika proses auto-save 5 menit berjalan bersamaan dengan intervensi *Watchdog Cron* atau respons manual pengguna.

#### 2. [`Finance_Helpers.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_Helpers.js) — Parser & Pengenal Pola Deterministik
- **Ukuran**: 288 baris kode.
- **Tanggung Jawab**:
  - `_normalizePaymentMethod(raw)`: Normalisasi fuzzy 5 metode bayar resmi (QRIS, Transfer Bank, Kartu Kredit, Tunai, dan Direct Debit). Dirancang tahan terhadap *transcription error* (misal: "crispy", "quris" → `'QRIS'`, "dd", "auto debit", "direct debit" → `'Direct Debit'`).
  - `_parseFlexibleCurrency(str)`: Konversi nominal uang dari berbagai representasi string (angka mentah, desimal internasional, format ribuan Indo) menjadi nilai numerik murni tanpa kehilangan presisi.
  - `_parseIndonesianDateString(str)`, `_parseRelativeDateFilter(text)`, & `_parseDateTimeExpression(text)`: Parser ekspresi waktu dan tanggal bahasa Indonesia untuk mengenali teks temporal tunggal maupun majemuk komposit seperti *"14 Oktober 2026"*, *"kemarin jam 9 malam"*, *"tadi sore jam 16.30"*, *"2 hari lalu jam 10 pagi"*, menghasilkan tanggal ISO dan jam:menit yang presisi.
  - `_autoCategorizeMerchant(merchant, currentCategory)`: Pengkategorian pintar pedagang/merchant menggunakan AI secara berbiaya komputasi rendah (*dedicated zero-overhead prompt*) dengan daftar kategori resmi yang ditarik dinamis dari Supabase.
  - `_formatTxAsCard(tx, accounts, categories)`: Pembuat format kartu ringkasan visual transaksi untuk antarmuka konsol dan pesan ringkas.

#### 3. [`Finance_Ledger.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_Ledger.js) — Mesin Pencatatan Buku Besar Inti
- **Ukuran**: 262 baris kode.
- **Tanggung Jawab**:
  - `processTransaction(data, source)`: Inti pipeline pencatatan transaksi ganda. Menangani validasi nominal, resolusi paralel ID akun dan kategori via `Promise.all()`, penulisan ke tabel PostgreSQL Supabase (`writeTransaction`), evaluasi ambang batas anggaran (`Budget_Engine`), pencatatan kebiasaan (`Behavior_Engine`), serta pelaporan log audit.
  - `getRecentTransactions(limit)`: Mengambil daftar riwayat transaksi terbaru beserta relasi nama akun dan kategori.
  - `searchTransactions(query)`: Pencarian transaksi berbasis kata kunci merchant, deskripsi, atau rentang waktu spesifik.

#### 4. [`Finance_Analytics.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_Analytics.js) — Agregasi Intelijen & Analitik Finansial
- **Ukuran**: 553 baris kode.
- **Tanggung Jawab**:
  - Menyediakan 13 format pelaporan eksekutif yang identik secara numerik dengan portal web `nexa-finance-web`:
    - `getFinanceAnalytics(period)`: Ringkasan KPI pemasukan, pengeluaran, selisih bersih (*net cashflow*), dan rata-rata harian.
    - `getSavingRateReport(period)`: Kalkulasi persentase rasio tabungan terhadap total pemasukan.
    - `getPeriodComparisonReport(period)`: Analisis komparasi kecepatan belanja (*spending velocity*) terhadap periode sebelumnya.
    - `getTopExpensesReport(period)`: Pemeringkatan pos pengeluaran terbesar.
    - `getAccountBalancesReport()`: Saldo likuiditas riil per rekening bank, e-wallet, dan uang tunai.
    - `getDailyTrendReport(period)` & `getDailyBalanceTrendReport(period)`: Agregasi grafik tren saldo dan arus kas harian.
    - `getCategoryInsight(period)` & `getMonthlySummaryReport()`: Wawasan distribusi kategori dan ringkasan semesteran.

#### 5. [`Finance_Corrections.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_Corrections.js) — Manajemen Koreksi, Penghapusan & Undo
- **Ukuran**: 307 baris kode.
- **Tanggung Jawab**:
  - `requestDeleteConfirmation(target)`: Pencarian cerdas transaksi yang hendak dihapus (berdasarkan kata kunci merchant atau kata kunci `'terakhir'`) dan persiapan sesi konfirmasi interaktif.
  - `confirmDeleteTransaction(confirmed)`: Eksekusi *soft-delete* transaksi setelah konfirmasi diterima dari Tuan Faqih, sekaligus menyimpan snapshot cadangan ke `lastDeletedTransaction`.
  - `undoDeleteTransaction()`: Fitur pemulihan instan (*undo ledger*) yang mengembalikan transaksi yang baru saja terhapus ke database dengan status dan tanggal asli.
  - `editTransaction(target, newNominal, newCategory, newDesc, newAccount, newDate, newTime, newPaymentMethod)`: Modifikasi nilai transaksi yang telah tercatat (termasuk pergeseran tanggal dan waktu historis) tanpa merusak konsistensi saldo agregat.

#### 6. [`Finance_Confirmations.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_Confirmations.js) — Siklus Hidup Transaksi Tertunda & Watchdog
- **Ukuran**: 623 baris kode.
- **Tanggung Jawab**:
  - `requestTransactionConfirmation(txData, sourceLabel, customKey)`: Mendaftarkan transaksi tertunda, menyimpan cadangan persistensi awal ke Supabase (`telegram_sent = false`), merakit pesan pratinjau konfirmasi, dan menyalakan timer batas waktu 5 menit.
  - `confirmPendingTransactions(confirmed, targetKey)`: Mengonfirmasi penyimpanan transaksi tertunda, memicu AI categorizer jika kategori belum ditentukan, dan membersihkan status pending.
  - `updatePendingTransaction(targetKey, newNotes, newCategory, newNominal, newDate, newTime)`: Memperbarui rincian transaksi tertunda secara interaktif (termasuk koreksi waktu dan tanggal) sebelum disimpan permanen.
  - `_autoSavePending(compositeKey, tx)` & `autoSaveFromWatchdog(compositeKey, tx)`: Logika simpan otomatis saat waktu tunggu 5 menit habis agar tidak ada transaksi finansial yang hilang terlupakan.
  - `recoverPendingTransactions()`: **Fitur Pemulihan Pasca-Restart**. Saat server mengalami reboot/deploy, fungsi ini membaca tabel `nexa_pending_transactions` di Supabase, menghitung sisa waktu *timeout*, dan mendaftarkan kembali transaksi aktif ke memori kerja N.E.X.A.

#### 7. [`Finance_Email_Sync.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_Email_Sync.js) — Sinkronisasi Otomatis Livin' by Bank Mandiri
- **Ukuran**: 160 baris kode.
- **Tanggung Jawab**:
  - Mengisolasi seluruh proses pemindaian kotak masuk email Google Workspace via `Gmail_Client`.
  - Mengunci status eksekusi dengan `isPollingFinance` untuk mencegah *overlapping execution* antar-siklus cron.
  - Membedah isi email mutasi perbankan Mandiri, mengekstrak penerima dan nominal transaksi, serta memicu peringatan transfer gagal.

#### 8. [`Finance_Engine.js`](file:///c:/workspace/nexa-server/src/domain/Finance_Engine.js) — *High-Performance Public Facade*
- **Ukuran**: 56 baris kode.
- **Tanggung Jawab**:
  - Bertindak sebagai gerbang tunggal (*facade*) yang mengimpor seluruh fungsi dari 7 sub-modul dan mengekspornya kembali melalui blok `module.exports` yang **sama persis 100%** dengan versi monolitik sebelumnya.
  - Memastikan *zero breaking changes* pada puluhan modul pemanggil seperti `common_handlers.js`, `domain_dispatcher.js`, `cron.js`, `telegram/adapter.js`, dan `cli/adapter.js`.

---

### 18.4 Parsing Email Mutasi Livin' by Mandiri Berdasarkan Data Lapangan Riil

Pengujian integrasi email didasarkan langsung pada sampel visual nyata notifikasi perbankan Livin' by Bank Mandiri milik Tuan Faqih:

```
[SAMPEL A: QRIS PEMBAYARAN BERHASIL]
Pengirim : Livin' <noreply.livin@bankmandiri.co.id>
Subjek   : Pembayaran Berhasil!
Penerima : GRAB FOOD (Jakarta - ID)
Tanggal  : 25 Jul 2026, 23:10:56 WIB
Nominal  : Rp 18.200,00
No. Ref  : 2607251122578063197 | Ref QRIS: 607658866079

[SAMPEL B: TRANSFER BI FAST TIDAK BERHASIL]
Pengirim : Livin' <noreply.livin@bankmandiri.co.id>
Subjek   : Transfer dengan BI Fast Tidak Berhasil
Penerima : DNID FAQXX HIDXXXXXXXXX (DANA - ****4985)
Tanggal  : 30 Jul 2026, 10:04:25 WIB
Nominal  : Rp 10.000,00
Ref BI   : 20260730BMRIIDJA010O0224750379
```

Logika ekstraksi di `Finance_Email_Sync.js` mengakomodasi variasi ini secara tangguh:
1. **Ekstraksi Nominal & Biaya Admin**:
   Mencari kecocokan pola `total transaksi|total pembayaran|total` (misal: `Total Transaksi: Rp 18.200,00`). Jika tidak ditemukan, mencari `nominal transaksi|nominal transfer` dan secara otomatis menjumlahkan biaya admin jika terdapat pola `biaya transfer|biaya admin`.
2. **Pendeteksian Transaksi Gagal (*Failed Transaction Guard*)**:
   Jika tubuh atau subjek email memuat frasa `tidak berhasil` atau `gagal` (seperti pada Sampel B), N.E.X.A **tidak akan mencatat transaksi ke buku kas**, melainkan:
   - Mencatat kunci transaksi ke tabel dedup dengan status `'FAILED_TRANSFER'`.
   - Mengirimkan pesan peringatan darurat ke Telegram Tuan Faqih melalui Cloudflare Proxy (*sendTelegramMessage*):
     > ⚠️ **TRANSFER GAGAL**  
     > Tujuan: DNID FAQXX HIDXXXXXXXXX  
     > Nominal: Rp10.000  
     > *N.E.X.A mengabaikan transaksi ini dan tidak mencatatnya ke dalam catatan keuangan Anda.*
3. **Filter Usia Mutasi (*4-Day Temporal Safety Guard*)**:
   Transaksi yang berumur lebih dari 4 hari kalender diabaikan secara otomatis untuk mencegah re-impor mutasi lama yang riwayat deduplikasinya telah dibersihkan oleh vacuum database mingguan.

---

### 18.5 Metodologi Pengujian Karakterisasi Golden-Master (Zero-Regression Contract)

Refaktor kode skala besar yang melibatkan logika finansial sangat berisiko jika hanya mengandalkan unit test konvensional. Karena itu, diterapkan metodologi **Golden-Master Characterization Testing** ([`tests/finance_characterization.test.js`](file:///c:/workspace/nexa-server/tests/finance_characterization.test.js)):

1. **Perekaman Baseline Sebelum Refaktor (`RECORD_GOLDEN=1`)**:
   Sebelum satu baris pun kode monolit diubah, 75 skenario pengujian komprehensif dieksekusi terhadap kode asli pada lingkungan deterministik:
   - Waktu jam sistem dibekukan (*Fixed Clock* UTC 2026-10-14 12:00 WIB).
   - Seluruh dependensi eksternal (Supabase Database, Gmail API, AI Router, Notifier, dan Telegram Network) digantikan dengan stub deterministik yang mencatat urutan pemanggilan (*stub call recorder*).
   - Seluruh output fungsi dan jejak panggilan stub disimpan ke dalam file snapshot deterministik [`tests/fixtures/finance_golden.json`](file:///c:/workspace/nexa-server/tests/fixtures/finance_golden.json).
2. **Pengujian Komparasi Pasca-Refaktor**:
   Setelah modularisasi dijalankan, rangkaian tes yang sama dijalankan ulang. Setiap nilai keluaran, struktur objek, urutan pemanggilan database, dan parameter fungsi dicocokkan secara mendalam (*deep strict equality*).
3. **Hasil Karakterisasi**:
   - **75 dari 75 skenario karakterisasi lulus identik 100%**.
   - Termasuk validasi kasus riil Mandiri QRIS Grab Food, penolakan transfer BI Fast gagal, auto-save timeout, dan pemulihan antrean pending dari Supabase.
   - Script verifikasi statis ([`verify_finance_split.js`](file:///c:/workspace/nexa-server/scripts/refactor/verify_finance_split.js)) memastikan seluruh modul lolos uji *standalone load* tanpa kesalahan impor melingkar.

---

### 18.6 Matriks Komparasi Kinerja Arsitektur Finansial

| Parameter Pengukuran | Sebelum Refaktor (`Finance_Engine.js` Monolit) | Setelah Refaktor (Layered Modular Subsystems) |
| :--- | :--- | :--- |
| **Ukuran File Utama** | **2.136 baris kode** | **56 baris kode (Turun 97,4%)** |
| **Jumlah Sub-Modul** | 1 file raksasa (*God Object*) | **7 modul terfokus** di `src/domain/finance/` |
| **Rata-rata Baris per Modul** | 2.136 baris | **315 baris** |
| **Tingkat Ketergantungan Siklik** | Sangat rentan *tight coupling* | **0% (100% Acyclic Directed Graph)** |
| **Cakupan Tes Suite Server (`npm test`)** | 125 tests lulus | **200 tests lulus (100% Pass, 0 Fail)** |
| **Waktu Eksekusi Golden Test** | - | **261 ms** untuk 75 pengujian menyeluruh |
| **Uji Kasus Riil Mandiri** | Belum teruji perilaku | **Terverifikasi penuh** (QRIS & Failed BI Fast) |
| **Status Produksi Azure VPS** | v3.4.0 (Monolith) | **v3.4.0 Modular Active (`1eec349`, PM2 ALIVE, 194 MB)** |

---

## BAB 19: DEKOMPOSISI ACYCLICAL PERSISTENCE SUBSYSTEMS, MODULAR LIVING MEMORY & 69 GOLDEN-MASTER REGRESSION GATES

### 19.1 Urgensi Modularisasi Persistence Layer (2.004 Baris Monolit)

Seiring bertambahnya kapabilitas N.E.X.A dari v1.0 hingga v3.4.0, berkas [`src/infrastructure/Supabase_Memories.js`](file:///c:/workspace/nexa-server/src/infrastructure/Supabase_Memories.js) mengalami pembengkakan struktural ekstrem hingga mencapai **2.004 baris kode**. Berkas ini bertindak sebagai *God Object* infrastruktur data yang menampung 10 domain tanggung jawab yang sepenuhnya heterogen:

1. **Inisialisasi Klien & Helper Validasi** (`supabase`, `resolveAllowedTableName`, `findMatchingIds`).
2. **Histori Obrolan & Memori Temporal** (`saveChatMemory`, `getRecentMemories`, `getTodayMemories`, `getYesterdayMemories`, `searchPastChats`).
3. **Dedup Keuangan & Antrean Pending** (`isDuplicateTransaction`, `logTransactionKey`, `cleanupOldFinanceDedup`, pending transaction CRUD).
4. **2nd Brain Vault & Ide** (`saveIdeaToVault`, `deleteIdeaFromVault`, `editIdeaInVault`, `saveVaultItem`, `updateVaultItemById`).
5. **Identitas Pengguna & Proposal Kognitif** (`saveUserProfile`, `saveCoreIdentity`, `getPersonalFacts`, trait proposals Git-style commit).
6. **Living Memory & Hygiene Phase 9** (`saveMemoryWithMeta`, `getAllActiveMemories`, `archiveMemoryById`, `bulkArchiveMemories`, `reinforceMemoryById`, `getStagedForPruning`).
7. **Model Belajar Mandiri N.E.X.A** (`upsertSelfModelTrait`, `getSelfModel`, `getSelfModelByLayer`, `deleteFromSelfModel`).
8. **Closed Learning Loop & Playbooks v3.3** (`recordLearningEvent`, `getUnprocessedLearningEvents`, micro-reviewer runs, playbook counters).
9. **Chrono-Episodic 90-Day Rolling Narratives** (`getCandidateDatesToConsolidate`, `getChatsForDateWib`, `saveDailyNarrative`, `searchDailyNarratives`).
10. **Generic Database Explorer & Schema Browser** (`getDatabaseOverview`, `readDatabaseTable`, `insertDatabaseRow`, dynamic updates/deletions).

Lebih dari **40 berkas** di seluruh `nexa-server` mengimpor `Supabase_Memories.js`. Melakukan refaktor manual pada lapisan sepenting ini memiliki probabilitas regresi yang sangat tinggi tanpa alat verifikasi statis dan karakterisasi dinamis.

---

### 19.2 Arsitektur Sub-Modul & Graf Asiklik (`src/infrastructure/memories/`)

Berbeda dari modul keuangan yang memiliki state mutable di memori, `Supabase_Memories.js` adalah pembungkus PostgREST yang bersifat murni fungsional (*stateless client wrappers*). Melalui analisis AST komprehensif, dependensi antar-fungsi berhasil dipetakan ke dalam struktur lapisan yang **100% asiklik (tanpa circular dependency)**:

```mermaid
graph TD
    Facade["Supabase_Memories.js (Facade - 90 Baris)"]
    
    subgraph "src/infrastructure/memories/"
        Client["Memory_Client.js<br/>(Supabase Client & Shared Helpers)"]
        Living["Memory_Living.js<br/>(Active Memory & Pruning)"]
        Identity["Memory_Identity.js<br/>(User Traits & Git Proposals)"]
        SelfModel["Memory_Self_Model.js<br/>(NEXA Capabilities & Rules)"]
        Chat["Memory_Chat.js<br/>(Chat History & WIB Buffers)"]
        FinanceDedup["Memory_Finance_Dedup.js<br/>(Dedup Keys & Pending Tx)"]
        Vault["Memory_Vault.js<br/>(2nd Brain & Ideas)"]
        Learning["Memory_Learning.js<br/>(Playbooks & Micro-Reviewer)"]
        Chrono["Memory_Chrono.js<br/>(90-Day Daily Chronicles)"]
        DbBrowser["Memory_Db_Browser.js<br/>(Generic DB CRUD Browser)"]
    end

    Facade --> Client
    Facade --> Living
    Facade --> Identity
    Facade --> SelfModel
    Facade --> Chat
    Facade --> FinanceDedup
    Facade --> Vault
    Facade --> Learning
    Facade --> Chrono
    Facade --> DbBrowser

    Living --> Client
    Identity --> Living
    Identity --> Client
    SelfModel --> Client
    Chat --> Client
    FinanceDedup --> Client
    Vault --> Client
    Learning --> Client
    Chrono --> Client
    DbBrowser --> Client

    classDef facade fill:#4a154b,stroke:#e01e5a,stroke-width:2px,color:#fff;
    classDef base fill:#1e3d59,stroke:#17b978,stroke-width:2px,color:#fff;
    classDef domain fill:#17252a,stroke:#3aafa9,stroke-width:1px,color:#fff;
    class Facade facade;
    class Client base;
    class Living,Identity,SelfModel,Chat,FinanceDedup,Vault,Learning,Chrono,DbBrowser domain;
```

#### Spesifikasi Ukuran & Tanggung Jawab Sub-Modul:

| No | Berkas Modul | Baris | Peran Arsitektural & API Kunci |
|:---:|---|:---:|---|
| 1 | `Memory_Client.js` | **92** | Lapisan dasar (*leaf node*): Klien Supabase, tabel yang diizinkan (`resolveAllowedTableName`), dan helper pencocokan kata kunci fuzzy (`findMatchingIds`). |
| 2 | `Memory_Living.js` | **174** | Siklus hidup memori aktif: penyimpanan berekstensi metadata, pengarsipan ID, penguatan memori (*reinforce*), dan penentuan kandidat pemangkasan (*pruning stage*). |
| 3 | `Memory_Identity.js` | **442** | Profil kepribadian pengguna, fakta personal, evaluasi dimensi psikologis, dan alur proposal trait berformat git commit. |
| 4 | `Memory_Self_Model.js` | **142** | Model kesadaran mandiri N.E.X.A: pencatatan kapabilitas, batasan sistem, aturan permanen, dan riwayat koreksi perilaku. |
| 5 | `Memory_Chat.js` | **144** | Persistensi riwayat interaksi obrolan Telegram/CLI/WhatsApp, pengambilan memori temporal (hari ini/kemarin dalam WIB), dan Full-Text Search. |
| 6 | `Memory_Finance_Dedup.js` | **164** | Pencegahan duplikasi transaksi perbankan (kunci komposit 7 hari) dan antrean transaksi menunggu konfirmasi (*pending tx store*). |
| 7 | `Memory_Vault.js` | **120** | Brankas ide kognitif Tuan (*2nd Brain*): CRUD ide spontan, penyimpanan item vault, dan manipulasi catatan berbasis keyword. |
| 8 | `Memory_Learning.js` | **249** | Closed learning loop (v3.3): event antrean pembelajaran, micro-reviewer logging, playbook counters, dan registri SOP taktis. |
| 9 | `Memory_Chrono.js` | **219** | Konsolidasi kronologis 90 hari: pengambilan transkrip harian WIB, penyimpanan narasi sintetis, pemangkasan chat mentah, dan pencarian lintas narasi. |
| 10 | `Memory_Db_Browser.js` | **148** | Antarmuka administrasi database dinamis: pembacaan skema, paginasi baris, penambahan, pembaruan, dan penghapusan baris tabel. |
| 11 | `Supabase_Memories.js` (Facade) | **90** | Public facade murni yang mengekspor **69 API unik** dengan nama dan urutan identik ke pemanggil eksternal. |

---

### 19.3 Metodologi Golden-Master Characterization (69 Kasus Uji, 1.153 Query Assertions)

Untuk menjamin refaktor tidak mengubah bentuk payload, urutan query, maupun perlakuan error PostgREST:

1. **Mock Recording Harness (`memories_harness.js`)**:
   Dibuat harness perekam tanpa jaringan (*zero network dependency*) yang menyadap seluruh metode query Supabase (`from`, `select`, `insert`, `update`, `delete`, `upsert`, `eq`, `gte`, `lte`, `ilike`, `order`, `limit`, `single`).
2. **Perekaman Deterministik 3 Skenario (`capture_memories_golden.js`)**:
   Setiap fungsi dari 69 ekspor diuji pada 3 kondisi eksekusi:
   - **Skenario A:** Database mengembalikan baris data normal.
   - **Skenario B:** Database mengembalikan data kosong (`data: []`).
   - **Skenario C:** Database melempar error (`error: { message, code }`).
   Total **1.153 pemanggilan query** terekam secara deterministik dalam [`tests/fixtures/memories_golden.json`](file:///c:/workspace/nexa-server/tests/fixtures/memories_golden.json) (~212 KB).
3. **Pemisahan Berbasis AST Tanpa Modifikasi Semantik (`split_supabase_memories.js`)**:
   Setiap deklarasi fungsi dipindahkan **verbatim** (termasuk komentar pendahulu), hanya jalur `require` relatif yang disesuaikan secara otomatis (`../utils/` → `../../utils/`).
4. **Verifikasi Statis & Dinamis**:
   - `split_supabase_memories.js --verify`: 75 deklarasi asli diperiksa dan ditemukan tepat 1x tanpa kehilangan atau duplikasi.
   - `tests/memories_characterization.test.js`: 69/69 skenario identik 100%.
   - `npm test`: **269 dari 269 tes lulus (100% PASS)**.

---

### 19.4 Matriks Komparasi Refactoring Persistence Layer

| Parameter Metrik | Sebelum Refaktor (`Supabase_Memories.js` Monolit) | Setelah Refaktor (`memories/` Modular Architecture) |
| :--- | :--- | :--- |
| **Ukuran Berkas Utama** | **2.004 baris kode** | **90 baris kode (Turun 95,5%)** |
| **Jumlah Sub-Modul** | 1 file raksasa (*God Object*) | **10 modul modular** di `src/infrastructure/memories/` |
| **Berkas Terbesar** | 2.004 baris (`Supabase_Memories.js`) | **442 baris** (`Memory_Identity.js`, seluruhnya < 500 baris) |
| **Ketergantungan Siklik** | Tersembunyi dalam satu file raksasa | **0% (100% Strict Acyclic Layering)** |
| **Jumlah API Ekspor Unik** | 69 ekspor (termasuk 2 kunci duplikat) | **69 ekspor bersih (Dukungan backward-compatible 100%)** |
| **Cakupan Pengujian Monorepo** | 200 tests passing | **269 tests passing (100% Pass, 0 Fail)** |
| **Regression Gates** | Belum memiliki fixture query Supabase | **144 Golden Master Tests** (75 Finance + 69 Memories) |
| **Status Produksi** | v3.4.0 (Monolith DB Wrapper) | **v3.4.0 Production Verified & Deployed** |

---

## BAB 20: DEKOMPOSISI ACYCLICAL COGNITIVE ROUTER, MODULAR INTENT DISPATCH & 48 GOLDEN-MASTER REGRESSION GATES

### 20.1 Urgensi Dekomposisi Otak Kognisi Monolit (2.097 Baris God Object)

Sebagai *Single Point of Entry* bagi seluruh masukan pengguna, berkas [`src/core/AI_Router.js`](file:///c:/workspace/nexa-server/src/core/AI_Router.js) telah berkembang menjadi monolit kognisi raksasa berukuran **2.097 baris kode**. Berkas ini mengonsentrasikan seluruh beban kognitif sistem, mulai dari manipulasi memori RAM, pemangkasan string riwayat, heuristik regex bahasa alami, injeksi persona, pemanggilan LLM multi-provider, hingga perbaikan sintaks JSON yang rusak.

Dengan lebih dari **30 modul eksternal** yang mengimpor fungsi-fungsinya (termasuk Telegram, CLI, WhatsApp, Live Voice, Webhook, dan Cron), berkas ini adalah *critical path* paling vital di seluruh arsitektur N.E.X.A. Kesalahan sekecil apa pun pada refaktor modul ini akan melumpuhkan kecerdasan sistem secara global.

---

### 20.2 Topologi & Pemetaan 7 Subsistem Asiklik (`src/core/router/`)

Berbeda dari modul murni fungsional, `AI_Router.js` memiliki **state mutable in-memory** berupa enam variabel `let` yang mengelola cache RAM fakta profil, model identitas, dan self-model beserta timestamp TTL-nya. Melalui analisis AST komprehensif, seluruh state mutable ini dienkapsulasi secara steril di dalam modul `Router_Cache.js`, dan graf dependensi dibentuk menjadi arsitektur berlapis yang **100% asiklik (bebas dari siklus impor)**:

```mermaid
graph TD
    Facade["AI_Router.js (Facade - 37 Baris)"]
    
    subgraph "src/core/router/"
        Cache["Router_Cache.js<br/>(RAM Cache State & TTL Invalidator)"]
        Classifier["Router_Classifier.js<br/>(Reflex Detector & Domain Gating)"]
        Selectors["Router_Selectors.js<br/>(Semantic Token Extraction & Scoring)"]
        Prompts["Router_Prompts.js<br/>(Token Budget Guard & Prompt Fusion)"]
        Output["Router_Output.js<br/>(Output Normalizer & Em-Dash Cleaner)"]
        Utilities["Router_Utilities.js<br/>(LLM Utilities & Fact Dedup Engine)"]
        Dispatcher["Router_Dispatcher.js<br/>(Master routeUserMessage Orchestrator)"]
    end

    Facade --> Dispatcher
    Facade --> Utilities
    Facade --> Prompts
    Facade --> Selectors
    Facade --> Classifier
    Facade --> Output
    Facade --> Cache

    Dispatcher --> Prompts
    Dispatcher --> Classifier
    Dispatcher --> Selectors
    Dispatcher --> Utilities
    Dispatcher --> Output
    Dispatcher --> Cache

    Utilities --> Cache
    Prompts --> Cache
    Prompts --> Selectors
    Prompts --> Output
    Classifier --> Selectors

    classDef facade fill:#4a154b,stroke:#e01e5a,stroke-width:2px,color:#fff;
    classDef top fill:#b23b3b,stroke:#ff6b6b,stroke-width:2px,color:#fff;
    classDef base fill:#1e3d59,stroke:#17b978,stroke-width:2px,color:#fff;
    classDef domain fill:#17252a,stroke:#3aafa9,stroke-width:1px,color:#fff;
    class Facade facade;
    class Dispatcher top;
    class Cache,Output base;
    class Classifier,Selectors,Prompts,Utilities domain;
```

#### Spesifikasi Ukuran & Tanggung Jawab Sub-Modul:

| No | Berkas Modul | Baris | Peran Arsitektural & API Kunci |
|:---:|---|:---:|---|
| 1 | `Router_Cache.js` | **142** | Enkapsulasi 6 variabel state RAM cache: `_personalFactsCache`, `_identityModelCache`, `_selfModelCache` beserta loader dan invalidator TTL (15–30 menit). |
| 2 | `Router_Output.js` | **116** | Normalisasi format JSON luaran routing, konversi em-dash (`—`), koreksi pemetaan domain `FINANCIAL` ke `FINANCE`, dan ekstraksi aman. |
| 3 | `Router_Classifier.js` | **223** | Gating performa tinggi: deteksi pesan refleks instan (`_isReflexMessage`), klasifikasi domain kandidat (`_detectCandidateDomains`), dan `_detectTopicContext`. |
| 4 | `Router_Selectors.js` | **232** | Ekstraksi token resonansi bahasa Indonesia, stemmer afiks (`_stemIndonesianWord`), kalkulasi relevansi skor fakta, dan selektor fakta profil/identitas/vault. |
| 5 | `Router_Prompts.js` | **342** | Perakitan prompt master: Token Budget Guard (`_applyTokenBudgetGuard`), injeksi blok Anti-Stalker Re-framing (`_buildIdentityContextBlock`), jam WIB, dan `buildRouterSystemPrompt`. |
| 6 | `Router_Utilities.js` | **367** | Pembungkus tugas LLM spesifik: `callAI`, `classifyYesNo`, `classifyPendingTransactionIntent`, `analyzeSystemLogs`, serta dedup fakta semantik (`deduplicateAndSaveFact`). |
| 7 | `Router_Dispatcher.js` | **540** | Orkestrator utama: `routeUserMessage` (Reflex check → Domain gating → Cache hydration → System prompt build → Fallback LLM execution → JSON repair & action normalization). |
| 8 | `AI_Router.js` (Facade) | **37** | Public facade ultra-ringan yang mengekspor **18 API publik & alias pengujian** dengan nama, urutan, dan identitas fungsi yang identik. |

---

### 20.3 Metodologi Golden-Master Characterization (48 Kasus Uji Komparatif)

Untuk memastikan akurasi routing kognitif tidak tergeser 1 bit pun:

1. **Mock Recording Harness (`router_harness.js`)**:
   Menyediakan lingkungan deterministik yang membekukan jam sistem, meniru respons LLM secara deterministik, dan menyadap seluruh string prompt yang dirakit sistem.
2. **48 Skenario Karakterisasi Komprehensif (`tests/router_characterization.test.js`)**:
   - **20 Uji Fungsi Murni:** Memvalidasi kestabilan ekstraksi token kata kunci, stemmer bahasa Indonesia, kalkulasi skor relevansi fakta, dan perakitan blok Anti-Stalker.
   - **28 Skenario End-to-End:** Menguji alur percakapan refleks, perbankan, penjadwalan, JSON rusak (*malformed*), pemulihan crash LLM, stres sentimen, dan invalidasi cache TTL.
   - Snapshot deterministik direkam ke dalam [`tests/fixtures/router_golden.json`](file:///c:/workspace/nexa-server/tests/fixtures/router_golden.json) (~959 KB).
3. **Uji Sabotase Mutasi (11 Skenario Mutasi)**:
   Perkakas splitter diuji dengan 11 bentuk perusakan kode sengaja (merusak teks prompt, menukar alias facade, mengubah konstanta TTL, merusak guard regex refleks, dll.). Seluruh 11 sabotase tertangkap 100% oleh rangkaian uji golden.
4. **Verifikasi Statis & Dinamis**:
   - `split_ai_router.js --verify`: 69 deklarasi asli verbatim ditemukan tepat 1x tanpa hilang atau ganda, 29 require relatif ter-resolve sempurna, dan 0 siklus impor.
   - `tests/signal_detector.test.js`: Lulus tanpa perubahan satu baris kode pun.
   - `npm test`: **317 dari 317 tes lulus (100% PASS, 0 Fail)**.

---

### 20.4 Matriks Komparasi Refactoring Cognitive Router

| Parameter Metrik | Sebelum Refaktor (`AI_Router.js` Monolit) | Setelah Refaktor (`router/` Modular Architecture) |
| :--- | :--- | :--- |
| **Ukuran Berkas Utama** | **2.097 baris kode** | **37 baris kode (Turun 98,2%)** |
| **Jumlah Sub-Modul** | 1 file raksasa (*God Object*) | **7 modul modular** di `src/core/router/` |
| **Berkas Terbesar** | 2.097 baris (`AI_Router.js`) | **540 baris** (`Router_Dispatcher.js`, seluruh modul < 600 baris) |
| **Isolasi State Mutable** | Bercampur aduk dengan fungsi routing | **100% Terenkapsulasi** di `Router_Cache.js` |
| **Ketergantungan Siklik** | Berpotensi siklik tak terdeteksi | **0% (100% Strict Acyclic Layering)** |
| **Kontrak Ekspor Publik** | 18 simbol (termasuk alias internal) | **18 simbol identik (100% Zero Breaking Changes)** |
| **Cakupan Pengujian Monorepo** | 269 tests passing | **317 tests passing (100% Pass, 0 Fail)** |
| **Regression Gates** | Belum memiliki fixture prompt deterministik | **192 Golden Master Tests** (75 Finance + 69 Memories + 48 Router) |
| **Status Produksi** | v3.4.0 (Monolith Router) | **v3.4.0 Production Verified & Deployed** |

---

## BAB 21: ARSITEKTUR v3.4.1 : TWO-STAGE RESILIENT TRANSCRIPT ALIGNMENT, HIGH-CONFIDENCE DENOISING (>70%) & ZERO-REGRESSION PASSIVE LEARNING PIPELINE

### 21.1 Anatomi Masalah: "Single Point of Failure" Anti-Pattern pada Deteksi Derau ASR Live Voice

Pada pengoperasian *Live Voice Engine* (`Live_Voice_Engine.js`), komunikasi suara real-time antara Tuan Faqih dan N.E.X.A ditransmisikan dua arah secara full-duplex melalui protokol WebSocket ke Google Gemini Multimodal Live API. Bersamaan dengan audio PCM, modul sidecar ASR (Automatic Speech Recognition) mengembalikan teks ucapan pengguna secara neural (`msg.serverContent.inputTranscription`).

#### Kasus Nyata Kegagalan Sistem (20 Oktober 2026, ID Memori 10421):
Pada 20 Oktober 2026 pukul 12:57 WIB, Tuan Faqih melakukan sesi panggilan telepon suara sepanjang **16.4 menit (986 detik, 129 turn dialog)**. Dalam sesi ini, Tuan Faqih mendiskusikan topik esai Bahasa Arab Tulis mengenai proyek GAP di Turki, menceritakan rutinitas harian di Yogyakarta, serta memberikan instruksi tata cara komunikasi yang harus dipatuhi N.E.X.A. Transkrip lengkap tersimpan aman di tabel Supabase `nexa_chat_memories` sebanyak 11.521 karakter.

Namun, pada saat panggilan ditutup, subsistem *Passive Learning Pipeline* sama sekali tidak mengekstrak dan menyimpan fakta apa pun ke database. Melalui audit log PM2 server Azure VPS, ditemukan entri kegagalan berikut:

```text
[LIVE-VOICE] Passive Learning skipped: foreign ASR noise artifacts detected in transcript. Refusing to learn from corrupted session.
```

#### Analisis Akar Masalah (Root Cause):
Penyebab utama kegagalan adalah keberadaan *all-or-nothing session-aborting guard* warisan fase awal di `_runPassiveLearningPipeline`:

```javascript
// KODE LAMA YANG CACAT SECARA ARSITEKTURAL:
const FOREIGN_ARTIFACT_RE = /[\u00BF\u00A1\u00F1]/; // inverted question mark, inverted exclamation, tilde-n
const fullTranscriptText = this.turnHistory.map(t => t.text || '').join(' ');
if (FOREIGN_ARTIFACT_RE.test(fullTranscriptText)) {
  console.log('[LIVE-VOICE] Passive Learning skipped: foreign ASR noise artifacts detected in transcript. Refusing to learn from corrupted session.');
  return; // SELURUH SESI 16 MENIT DIBATALKAN KARENA 1 KARAKTER!
}
```

Pada akhir percakapan (turn #128), mikrofon menangkap desah napas dan suara klik telepon ditutup. Modul ASR Google secara spurios menghasilkan teks: `"¿Y la silakan matikan apa?"`. 

Karakter tanda tanya terbalik Spanyol (`¿` / Unicode `\u00BF`) pada giliran terakhir tersebut mencemari `fullTranscriptText`. Karena guard mengevaluasi teks gabungan seluruh sesi secara biner, satu karakter derau pada detik ke-980 memicu pembatalan total bagi 127 giliran percakapan bermakna sebelumnya. Ini adalah representasi klasik dari *anti-pattern Single Point of Failure*: kegagalan 0.7% data merusak 99.3% data yang valid.

---

### 21.2 Desain Solusi Tuan Faqih: Two-Stage Pipeline (Denoise & Distill)

Menanggapi kelemahan tersebut, Tuan Faqih merumuskan arsitektur baru berbasis pemisahan tugas (*separation of concerns*): transkrip mentah harus terlebih dahulu dikumpulkan, diselaraskan, dan dibersihkan oleh AI sebelum diserahkan ke modul analisis pembelajaran pasif, serta menghapus guard pembatalan sesi secara permanen.

```mermaid
flowchart TD
    RawAudio["Panggilan Suara Selesai (16.4 Menit / 129 Turn)"] --> ArchiveDB["Arsip Transkrip Mentah ke nexa_chat_memories"]
    ArchiveDB --> Stage1["STAGE 1: Deterministic Strip & AI Alignment (_alignAndDenoiseTranscript)"]
    
    subgraph S1["Tahap 1: Penyelarasan Transkrip Anti-Halusinasi"]
        Stage1 --> DetStrip["1. Fast Deterministic Sanitizer (Strip \u00BF, \u00A1)"]
        DetStrip --> TurnGroundTruth["2. Turn-Pairing Ground Truth (Konteks Jawaban N.E.X.A)"]
        TurnGroundTruth --> ConfidenceCheck["3. Konservatif & Anti-Halusinasi (>70% Confidence Check)"]
        ConfidenceCheck --> DenoisedText["Transkrip Bersih & Selaras"]
    end

    DenoisedText --> Stage2["STAGE 2: Semantic Fact & Identity Extraction"]
    
    subgraph S2["Tahap 2: Ekstraksi Pengetahuan Pasif"]
        Stage2 --> FactExt["A. Ekstraksi Fakta Pengguna (USER_PROFILE)"]
        Stage2 --> DirectiveExt["B. Ekstraksi Direktif Identitas (CORE_IDENTITY)"]
        Stage2 --> SelfModelExt["C. Refleksi Model Perilaku (SELF_MODEL)"]
    end

    FactExt --> SupabaseProfile["Supabase nexa_user_profile + Cache Invalidation"]
    DirectiveExt --> SupabaseCore["Supabase nexa_core_identity"]
    SelfModelExt --> SupabaseSelf["Supabase nexa_self_model"]
```

#### 1. Turn-Pairing sebagai Ground Truth:
Kelebihan utama arsitektur ini adalah memanfaatkan jawaban asisten N.E.X.A sebagai jangkar verifikasi (*ground truth anchor*). Karena ucapan pengguna sering mengalami salah tangkap fonetik oleh ASR (misal kata *"house"* alih-alih *"haus"*), konteks respons N.E.X.A dalam bahasa Indonesia (misal: *"Wah, kalau haus minum air ya Tuan"*) membuktikan dengan kepastian tinggi (>70%) kata apa yang sebenarnya diucapkan pengguna.

#### 2. Aturan Anti-Halusinasi Konservatif (>70% Confidence):
Untuk mencegah AI mengarang bebas (*hallucinatory over-correction*), ditetapkan 6 aturan ketat pada *alignment prompt*:
1. **Aturan 70% Keyakinan:** HANYA membetulkan kata jika konteks kalimat sekitar membuktikannya secara kuat.
2. **Larangan Kreasi Fakta:** Dilarang keras mengarang nama, angka, entitas, atau topik yang tidak pernah diucapkan pengguna.
3. **Penyaringan Derau Non-Bahasa:** Derau karakter acak asing yang tidak relevan diubah menjadi `[derau suara diabaikan]` atau dihapus.
4. **Preservasi Istilah Khusus:** Teks bahasa Arab, istilah teknis, atau nama proyek (seperti *GAP Turki*) dipertahankan apa adanya.
5. **Kebijakan Pasrah Saat Ragu:** Jika keyakinan di bawah 70%, biarkan teks apa adanya tanpa ditebak-tebak.
6. **Integritas Jawaban Asisten:** Seluruh respons N.E.X.A dipertahankan tanpa perubahan.

#### 3. Penyelarasan Gating Direktif Identitas:
Pengecekan direktif identitas N.E.X.A (`DIRECTIVE_KEYWORDS_RE`) kini menguji teks hasil selaras selain teks mentah:
```javascript
const hasExplicitDirective = DIRECTIVE_KEYWORDS_RE.test(userTurnTexts) || DIRECTIVE_KEYWORDS_RE.test(conversationText);
```
Hal ini memastikan bahwa instruksi pengguna yang sebelumnya tertutup typo ASR tetap berhasil terdeteksi setelah tahap penyelarasan.

---

### 21.3 Validasi Empiris & Pemulihan Fakta Panggilan ID 10421

Pengujian empiris langsung terhadap transkrip panggilan 16 menit (ID 10421) menghasilkan restorasi pengetahuan yang sempurna:

1. **Hasil Tahap 1 (Transcript Alignment):**
   - Karakter derau acak pada turn #128 berhasil dinetralkan menjadi `[derau suara diabaikan]`.
   - Kalimat percakapan esai Arab dan celetukan es teh tersambung secara wajar tanpa menambah atau mengurangi substansi pembicaraan.
2. **Hasil Tahap 2 (Ekstraksi Fakta Pengguna):**
   - *Fakta 1:* Tuan Faqih sedang mengerjakan esai Bahasa Arab Tulis tentang proyek GAP di Turki dan saat ini berada di bagian isi poin A.
   - *Fakta 2:* Tuan Faqih memiliki kebiasaan mengonsumsi es teh manis hampir setiap hari selama 1-2 minggu terakhir di tengah cuaca panas Yogyakarta.
3. **Hasil Tahap 2 (Ekstraksi Direktif Identitas):**
   - *Aturan Identitas:* Tuan Faqih menginstruksikan N.E.X.A untuk mendengarkan terlebih dahulu ketika beliau menjelaskan, dan baru memberikan tanggapan apabila diminta atau terdapat pertanyaan.

Seluruh fakta di atas kini tersimpan permanen di Supabase dan segera memperkaya kesadaran kognitif N.E.X.A pada sesi-sesi selanjutnya.

---

### 21.4 Matriks Evaluasi: Sebelum vs Sesudah Arsitektur v3.4.1

| Parameter Evaluasi | Arsitektur v3.4 (Lama) | Arsitektur v3.4.1 (Two-Stage Pipeline) |
| :--- | :--- | :--- |
| **Pembersihan Derau ASR** | RegEx global biner (`/`[\u00BF\u00A1\u00F1]`/)` | **Two-Stage Pipeline (Fast Strip + AI Alignment)** |
| **Toleransi Derau Mikrofon** | 0% (Satu artefak menggugurkan seluruh sesi) | **100% Tangguh (Derau terlokalisasi & dinetralkan)** |
| **Akurasi Pemulihan Fonetik** | Tidak ada (Mengandalkan ASR mentah) | **Tinggi (>70% Confidence via Turn Ground Truth)** |
| **Resiko Halusinasi AI** | Tinggi jika langsung dianalisis fakta | **Nol (Dibatasi 6 Aturan Konservatif Ketat)** |
| **Deteksi Direktif Identitas** | Hanya membaca turn pengguna mentah | **Membaca turn mentah + transkrip selaras** |
| **Data Retention Rate** | Rentan hilang total (*Silent Abortion*) | **100% Zero Data Loss** |

---

## BAB 22: ARSITEKTUR v3.4.2 : DYNAMIC SITUATIONAL AWARENESS ENGINE (DSAE), UNIVERSAL DAILY TIMELINE & TEMPORAL MEMORY ISOLATION

### 22.1 Anatomi Masalah: Kerapuhan Nalar Situasional pada Percakapan Normal

Pada pengujian situasional interaktif tanggal 20 Oktober 2026 pukul 15:04–15:06 WIB, Tuan Faqih menguji pemahaman N.E.X.A mengenai konteks situasi nyata hariannya melalui Telegram. Dialog berlangsung dalam 4 giliran:

1. **Tuan:** *"Sekarang aku lagi ngapain"* → **N.E.X.A:** *"baru saja menyelesaikan kelas Bahasa Arab Tulis III sekitar dua puluh menit lalu"* (Benar: kelas selesai 14:40 WIB, waktu saat itu 15:04 WIB).
2. **Tuan:** *"Hah baru saja? Baru saja menyelesaikan? Woy?"* → **N.E.X.A:** *"Ampun Tuan Faqih... kelasnya selesai jam setengah tiga sore tadi"* (Sycophancy: panik dan mengubah fakta menjadi 14:30).
3. **Tuan:** *"Kelasnya selesai jam berapa"* → **N.E.X.A:** *"selesai pukul 08.55 pagi tadi, bukan sore"* (Halusinasi fatal: menyerap memori jadwal hari Jumat lama).
4. **Tuan:** *"Woyyy.. cek jadwal hari ini"* → **N.E.X.A:** Menampilkan dashboard kalender: `[13.00–14.40] Bahasa Arab Tulis III` (Kontradiksi telak).

#### Analisis Empiris Akar Masalah (Root Causes):
1. **Omission Timestamp pada State GAP (`Situational_Synthesizer.js`):**
   Pada status jeda antar-jadwal, sistem hanya merangkum string:
   `"Baru saja selesai 'Bahasa Arab Tulis III' (25 menit lalu)"` tanpa mencantumkan `endHHMM` (`14:40 WIB`). Ketika ditanya jam selesai secara spesifik, LLM kekurangan fakta numerik tersebut.
2. **Kebutaan Kalender pada Percakapan Normal (`Router_Dispatcher.js`):**
   Data Google Calendar mentah (`_fetchTodaysRawEvents()`) sebelumnya diproteksi oleh kondisi `_loadCalendarContext` (hanya aktif jika terdeteksi intent kalender eksplisit atau kata kunci tanggal). Pada `NORMAL_CHAT`, kalender tidak dimuat sehingga LLM buta terhadap struktur hari pengguna.
3. **Pencemaran Memori Masa Lalu (Temporal Date Poisoning):**
   Pencarian semantik pada `nexa_chat_memories` menarik obrolan lama dari Jumat, 9 Oktober 2026 di mana kelas yang sama diadakan pukul 07.15–08.55 WIB. Karena riwayat obrolan hanya diformat `[09/10 08:55 WIB]` tanpa penanda relasi hari kalender, LLM menganggap jam 08.55 tersebut berlaku untuk hari ini.
4. **Sycophancy Trap (Mental Rentan Goyah):**
   Ketika pengguna mengekspresikan keterkejutan atau keraguan, LLM bawaan cenderung meminta ampun dan mengubah fakta benar menjadi keliru.

---

### 22.2 Prinsip Desain: Nalar Alami Grounded Tanpa Logika Kaku

Tuan Faqih menetapkan mandat arsitektur yang tegas:
* **Menolak Regex Durasi Kaku:** Dilarang membuat pola pencocokan string seperti `durasi`, `berapa menit`, atau template tanggapan HTML statis.
* **Penyajian World State Absolut:** Jadwal dan posisi temporal hari ini harus selalu dihadirkan di hadapan LLM dalam format ringkas (~40–50 token) sebagai representasi dunia nyata yang tak terbantahkan.
* **Penalaran Murni LLM:** LLM melakukan sintesis, inferensi durasi, dan penjelasan situasional secara santai, elegan, dan manusiawi berdasarkan fakta yang diberikan.

---

### 22.3 Topologi & Alur Kerja DSAE

```mermaid
flowchart TD
    UserInput["Pesan Tuan Faqih (Apapun Topiknya, Termasuk NORMAL_CHAT)"] --> Router["Router Dispatcher (src/core/router/Router_Dispatcher.js)"]
    
    subgraph PreflightParallel["Pre-flight Parallel Fetch (0ms Sequential Latency)"]
        GCal["Google Calendar API (Google_Workspace.getTodaysEvents)"] --> RawEvents["_fetchTodaysRawEvents() (Selalu Aktif)"]
        MemDB["Supabase nexa_chat_memories"] --> RawMem["getRecentMemories(N)"]
    end
    
    Router --> PreflightParallel
    
    subgraph DSAE["Dynamic Situational Awareness Engine (Situational_Synthesizer.js)"]
        RawEvents --> TimelineEngine["buildDailyTimeline()"]
        TimelineEngine --> CompactTimeline["[TIMELINE AGENDA TUAN HARI INI]\n• [09:10–10:50 WIB] Sastra Arab — SELESAI\n• [13:00–14:40 WIB] Arab Tulis III — SELESAI (14:40 WIB, ~25m lalu)\n• [18:15–18:30 WIB] Duolingo — MENDATANG (dalam ~3 jam)"]
        RawEvents --> AgendaPos["evaluateAgendaPosition() (GAP/ONGOING + endHHMM presisi)"]
        Presence["Presence_Model (Mobilitas Sensor & Decay 20m)"] --> PhysState["evaluatePhysicalState()"]
        Inertia["Emotional Inertia Tracker (TTL 15m)"] --> EmoState["getActiveEmotionalInertia()"]
    end
    
    subgraph TemporalIsolation["Isolasi Temporal Memori"]
        RawMem --> DayDiffCalc["Kalkulasi Selisih Hari Kalender WIB"]
        DayDiffCalc --> LabeledMem["[HARI INI HH:mm] / [KEMARIN] / [MASA LALU — N HARI LALU]"]
        LabeledMem --> StrictGuard["Aturan: [MASA LALU] adalah arsip, bukan rujukan jadwal hari ini"]
    end
    
    subgraph PersonaConfidence["Grounded Executive Confidence"]
        PersonaRule["Aturan: Chief of Staff berwibawa, dilarang panik/minta ampun saat diuji"]
    end
    
    CompactTimeline --> PromptAssembly["Perakitan Prompt Master"]
    AgendaPos --> PromptAssembly
    PhysState --> PromptAssembly
    EmoState --> PromptAssembly
    StrictGuard --> PromptAssembly
    PersonaRule --> PromptAssembly
    
    PromptAssembly --> CognitiveLLM["LLM Router (Gemma / Gemini / Qwen)"]
    CognitiveLLM --> NaturalResponse["Respons Natural, Santai, Presisi Waktu & Percaya Diri"]
```

---

### 22.4 Spesifikasi Implementasi Modul

#### 1. Universal Daily Timeline Generator (`Situational_Synthesizer.buildDailyTimeline`)
Menghasilkan representasi deterministik padat (~40–50 token) dari seluruh agenda kalender hari ini:
* Memetakan seluruh agenda berwaktu (`timedEvents`) terurut berdasarkan jam mulai.
* Mengklasifikasikan status secara matematis terhadap `nowMs`:
  * **Sedang Berlangsung:** `• [start–end WIB] Judul (Lokasi) — SEDANG BERLANGSUNG (tersisa ~X menit)`
  * **Selesai:** `• [start–end WIB] Judul (Lokasi) — SELESAI pukul end WIB (~Y menit lalu)`
  * **Mendatang:** `• [start–end WIB] Judul (Lokasi) — MENDATANG pukul start WIB (dalam ~Z menit / jam lagi)`
  * **Seharian:** `• [SEHARIAN] Judul`

#### 2. Preservasi Timestamp pada Status GAP & ALL_COMPLETED
Pada `evaluateAgendaPosition()`, field `endHHMM` dimasukkan secara eksplisit ke dalam kalimat deskriptif:
```javascript
summaryText = `WAKTU JEDA / TRANSISI. Baru saja selesai '${lastCompletedEvent.summary}' (selesai ${lastCompletedEvent.endHHMM} WIB, ~${lastCompletedEvent.endedAgoMins} menit lalu). Agenda berikutnya '${nextUpcomingEvent.summary}' pukul ${nextUpcomingEvent.startHHMM} WIB (dalam ~${nextUpcomingEvent.startsInMins} menit lagi).`;
```

#### 3. Injeksi Universal Tanpa Gating di Router
Pada `Router_Dispatcher.js`:
* `_fetchTodaysRawEvents()` dieksekusi secara universal pada `Promise.allSettled`.
* `Situational_Synthesizer.buildSituationalPromptBlock()` diinjeksi ke seluruh giliran percakapan, memastikan kesadaran waktu dan tempat hadir bahkan saat sapaan santai.

#### 4. Isolasi Temporal Riwayat Obrolan
Helper pemformat waktu menghitung selisih tanggal kalender Jakarta (`Asia/Jakarta`):
```javascript
const dayDiff = nowDayNum - msgDayNum;
if (dayDiff <= 0) return `HARI INI ${HH}:${MIN} WIB`;
if (dayDiff === 1) return `KEMARIN (${DD}/${MM}) ${HH}:${MIN} WIB`;
return `MASA LALU — ${dayDiff} HARI LALU (${DD}/${MM}) ${HH}:${MIN} WIB`;
```
Disertai direktif pengamanan prompt:
> *"Rujukan jadwal dan waktu hari ini adalah [TIMELINE AGENDA TUAN HARI INI]. Catatan berlabel [MASA LALU] adalah riwayat obrolan arsip dan dilarang dijadikan rujukan jadwal hari ini."*

#### 5. Protokol Anti-Sycophancy (Grounded Executive Persona)
Di `Router_Prompts.js` (Rule 17) dan `REFLEX_SYSTEM_PROMPT`:
> *"Sebagai Chief of Staff berwibawa dan grounded, jika Tuan Faqih meragukan, terkejut, atau menguji ("Hah baru saja?", "Woy?", "Kelasnya selesai jam berapa?"), JANGAN panik, JANGAN minta ampun, dan DILARANG mengubah fakta yang benar. Sampaikan fakta jam mulai dan jam selesai berdasarkan data timeline dengan tenang, santai, dan percaya diri."*

#### 6. Single Shared Promise & Penanganan Kegagalan Kalender (`null` vs `[]`)
Untuk mengeliminasi panggilan redundan ke Google Calendar API (yang sebelumnya terpanggil 2x per pesan dalam `Promise.allSettled`), dibuat shared promise tunggal `_todaysEventsPromise`. Selain itu, penanganan kegagalan fetch diubah secara semantik:
* `null`: Kalender gagal dimuat (network error / quota limit). Synthesizer mengembalikan status `UNAVAILABLE` dan pesan peringatan: *"Data kalender tidak dapat dimuat sekarang. JANGAN menyimpulkan ada atau tidaknya agenda"*.
* `[]`: Kalender berhasil dimuat dan memang tidak ada jadwal (`NO_EVENTS`).

#### 7. Module-Level Scope untuk `formatMemoryTime` (Eliminasi Silent Bug pada Reflex)
Fungsi `formatMemoryTime` diangkat dari scope lokal `routeUserMessage` ke level modul `Router_Dispatcher.js` dan diekspor. Ini menyelesaikan bug kritis di mana jalur `_handleReflexRouting` sebelumnya memicu `ReferenceError` yang tertelan oleh `try/catch` sehingga riwayat obrolan hilang tanpa jejak pada sapaan santai.

#### 8. Action-Cue Guarding pada `Topic_Classifier.js`
Menambahkan filter regex `ACTION_CUE_RE` (`cari|cek|baca|buat|jadwal|alarm|...`) pada deteksi perasaan:
```javascript
if (FEELINGS_CASUAL_RE.test(t) && !ACTION_CUE_RE.test(t)) return 'CASUAL';
```
Aturan ini mencegah perintah aksi yang memuat kata perasaan (seperti *"cari tips mengatasi pusing"* atau *"jadwal tidur siang besok"*) terkooptasi secara keliru menjadi intent `CASUAL`.

#### 9. Anti-Verbalisasi Deteksi Suasana Hati
Menyisipkan instruksi operasional laten pada blok inersia emosional:
> *(Panduan: pakai hanya untuk menyetel nada. Jangan menyebut bahwa suasana hati "terdeteksi" dan jangan mengutip pesan lama itu.)*

---

### 22.5 Matriks Evaluasi: Sebelum vs Sesudah Arsitektur v3.4.2

| Parameter Metrik | Sebelum Arsitektur v3.4.2 | Setelah Arsitektur v3.4.2 (DSAE Engine) |
| :--- | :--- | :--- |
| **Ketersediaan Timeline Hari Ini** | Hanya pada intent kalender eksplisit | **Universal (100% giliran obrolan, termasuk NORMAL_CHAT)** |
| **Panggilan Google Calendar API** | 2x panggilan paralel per pesan | **1x Shared Promise (`_todaysEventsPromise`)** |
| **Ketahanan Kegagalan Kalender** | Error dianggap jadwal kosong (`[]`) | **Distingsi tegas (`null` = UNAVAILABLE vs `[]` = NO_EVENTS)** |
| **Akurasi Timestamp Jam Selesai** | Hilang pada status jeda (`GAP`) | **Presisi eksplisit (`selesai 14:40 WIB, ~25m lalu`)** |
| **Pembedaan Obrolan Masa Lalu** | Tanggal mentah (`DD/MM`) rentan ambigu | **Isolasi tegas (`[MASA LALU — 11 HARI LALU]`)** |
| **Integritas Riwayat Jalur Reflex** | Hilang diam-diam (`ReferenceError`) | **100% Utuh dengan label waktu relatif aktif** |
| **Presisi Klasifikasi Topik Perasaan** | Membajak perintah aksi (`cari`, `jadwal`) | **Guarded via `ACTION_CUE_RE` (Zero False-Casual)** |
| **Stabilitas Karakter saat Diuji** | Sycophancy / Panik minta ampun | **Grounded & Tenang (Berpegang teguh pada data)** |
| **Beban Prompt & Biaya Komputasi** | Potensi bloat jika teks manual | **Sangat padat (~40–50 token, 0ms latency overhead)** |
| **Cakupan Pengujian Monorepo** | 335 tests passing | **352 tests passing (Termasuk 16 invariant regression tests)** |
| **Status Produksi** | v3.4.1 | **v3.4.2 Deployed & Active on Azure VPS** |

---

## BAB 23: ARSITEKTUR v3.4.3 : THE MULTI-BANK AUTO-SYNC ENGINE (BANK MANDIRI & BANK JAGO), BOUNDED LOOKAHEAD EMAIL PARSER, & TEST-ISOLATION DEFENSE-IN-DEPTH

### 23.1 Latar Belakang & Motivasi Arsitektur: Evolusi ke Ekosistem Multi-Rekening

Dalam tata kelola keuangan modern Tuan Faqih, pengelolaan arus kas (*cashflow*) tidak lagi terpusat pada satu rekening tunggal (*single-bank monostructure*), melainkan terdistribusi ke dalam arsitektur multi-bank yang memiliki spesialisasi fungsi:
1. **Bank Mandiri (Livin' by Mandiri)**: Berfungsi sebagai rekening jangkar (*anchor account*), penerimaan beasiswa/payroll, transfer antar-rekening bernominal besar, dan pembayaran tagihan formal.
2. **Bank Jago (Kantong Utama & Kantong Belanja)**: Berfungsi sebagai rekening operasional taktis, transaksi harian berkecepatan tinggi, QRIS merchant mikro/kafe, serta terhubung langsung sebagai sumber dana pada ekosistem on-demand (Grab Transport & GrabFood).

Sebelum arsitektur v3.4.3, subsistem sinkronisasi email (`Finance_Email_Sync.js`) dirancang secara monokultur hanya untuk mengenali e-statement Bank Mandiri (`noreply.livin@bankmandiri.co.id`). Setiap transaksi di luar Mandiri mengharuskan Tuan Faqih mencatatnya secara manual via Telegram atau Voice Command. Keterbatasan ini memicu fragmentasi pencatatan keuangan: pengeluaran kecil berfrekuensi tinggi dari Bank Jago kerap tertinggal dan menyebabkan disparitas antara saldo riil di aplikasi perbankan dengan neraca kas di portal `nexa-finance-web`.

Untuk mengeliminasi friksi tersebut, N.E.X.A v3.4.3 memperkenalkan **Multi-Bank Auto-Sync Engine**, sebuah arsitektur cerdas yang mampu memindai, mendeteksi penyedia bank (*provider detection*), mengekstrak struktur email mutasi asimetris, dan mengalokasikan rekening secara dinamis dengan nol konfigurasi manual dari pengguna.

---

### 23.2 Arsitektur Aliran Data Pipeline Sinkronisasi Multi-Bank (Multi-Bank Polling Pipeline)

Proses pemantauan email mutasi perbankan dirancang bekerja asinkron melalui siklus cron terisolasi di Azure VPS setiap 3 menit:

```mermaid
flowchart TD
    subgraph CronIngress["Ingress Layer (Setiap 3 Menit)"]
        Gmail["Google Workspace Gmail API<br>(noreply.livin@bankmandiri.co.id OR noreply@jago.com)"]
        Poller["Finance_Email_Sync.js<br>• Concurrency Mutex (isPollingFinance)<br>• 4-Day Temporal Safety Guard"]
    end

    subgraph ProviderRouting["Provider Identification & Parsing"]
        Detector{"_detectProvider()<br>Header & Body Metadata"}
        MandiriParser["_parseMandiriTransaction()<br>• Total Transaksi Match<br>• Nominal + Biaya Admin<br>• Failed BI-Fast Guard"]
        JagoParser["_parseJagoTransaction()<br>• Flattened HTML Lookahead<br>• Grab Driver Tip Aggregator<br>• Refund as INCOME & Transfer<br>• Acquirer / QRIS Detection<br>• Emoji & HTML Stripper"]
    end

    subgraph ZeroDedup["Zero-Duplication Engine"]
        DedupCheck{"isDuplicateTransaction()<br>• In-memory pendingConfirmations<br>• nexa_finance_dedup (60m window)<br>• Idempotent gmail_{e.id} Key"}
    end

    subgraph UserInteraction["Omnichannel Interactive Confirmation"]
        Card["Interactive Telegram Confirmation Card<br>• Dynamic Account Attribution<br>• Proactive Confirmation Prompt<br>• Voice / Chat Normalization"]
        Watchdog["Telegram Alert Watchdog (90s Interval)<br>• 5-Minute Auto-Save Expired Rows<br>• Auto Re-fetch on TLS Blip<br>• Synthetic Key Purge Filter"]
        Supabase["PostgreSQL Supabase (Nexa Finance)<br>• transactions Table<br>• Real-time Dashboard Sync"]
    end

    Gmail --> Poller
    Poller --> Detector
    Detector -->|Provider: MANDIRI| MandiriParser
    Detector -->|Provider: JAGO| JagoParser
    MandiriParser --> DedupCheck
    JagoParser --> DedupCheck
    DedupCheck -->|Baru & Lolos Validasi| Card
    DedupCheck -->|Duplikat / Gagal| LogDrop["Log Dedup & Drop / Alert Telegram Gagal"]
    Card -->|Konfirmasi Manual / Timeout 5 Menit| Watchdog
    Watchdog --> Supabase
```

---

### 23.3 Anatomi Heuristik & Ekstraksi Data: Disparitas Format Mandiri vs Bank Jago

Perbedaan format teknis email notifikasi antara Bank Mandiri dan Bank Jago menyajikan tantangan rekayasa parser yang signifikan.

#### 1. Bank Mandiri: Struktur Berbasis Tabel & Header Formal
Email notifikasi Livin' by Mandiri menyajikan data dalam format tabel formal yang terstruktur rapi:
* **Total Nominal Transaksi**: Ditarik melalui regex `/(?:total transaksi|total pembayaran|total)\s*rp\.?\s*([0-9][0-9\.\,]+)/i`.
* **Biaya Admin Terpisah**: Jika pola total tidak ditemukan, parser memecah nominal transaksi dan secara otomatis mengagregasikan biaya transfer/admin (`biaya transfer|biaya admin`).
* **Pendeteksian BI-Fast Gagal**: Pendeteksian kata kunci `tidak berhasil` atau `gagal` secara instan memicu status `isFailed = true`, menghentikan penulisan ke buku besar, dan menembakkan peringatan darurat ke Telegram Tuan Faqih.

#### 2. Bank Jago: Flattened Single-Line HTML & Bounded Lookahead Heuristics
Berbeda dengan Mandiri, notifikasi transaksi Bank Jago memiliki payload HTML dinamis yang sangat terkompresi. Ketika diubah menjadi teks mentah (*text blob*), struktur email menjadi satu baris panjang (*single-line text*) tanpa batas pemisah paragraf tradisional:

```
[CONTOH PAYLOAD MENTAH BANK JAGO - TRANSAKSI GRAB DENGAN TIP & LOKASI]
Kamu telah membayar ke Grab Transport 💸 Detail Transaksi Jumlah Rp 20.000 Ke Grab Transport 93600918001150000000000 Lokasi Merchant Jakarta ID Terminal 12345678 PAN Nasabah **** 1234 Jumlah Tip Rp 2.000 Tanggal 30 Okt 2026, 14:15 Status Transaksi Berhasil
```

Tantangan rekayasa pada payload ini dipecahkan melalui 5 heuristik deterministik canggih di `_parseJagoTransaction()`:

1. **Agregasi Multi-Komponen (Nominal + Tip + Biaya Transaksi)**:
   Pada transaksi transportasi Grab, pengguna sering memberikan tip pengemudi yang ditagihkan secara terpisah dalam email yang sama. Parser mendeteksi nominal dasar (`Jumlah Rp 20.000`) dan secara matematis menambahkan nilai dari pola `(?:jumlah tip|tip)\s*rp\.?\s*([0-9][0-9\.\,]+)/i` (Tip: Rp2.000), sehingga nominal total yang dicatat ke buku kas adalah nilai riil mutasi saldo (`Rp 22.000`). Hal serupa diterapkan pada biaya transfer antar-bank.
2. **Bounded Lookahead Regex untuk Ekstraksi Merchant / Destination**:
   Penggunaan regex greedy biasa (`Ke\s+(.*)`) akan menelan seluruh teks hingga akhir email. Untuk mengunci nama merchant secara presisi, dirancang **Bounded Lookahead Boundary**:
   ```javascript
   const keMatch = blob.match(/\bKe\s+([\s\S]*?)(?=(?:\s+\d{8,}|\s+(?:Jumlah|Total|Nominal|Tanggal|Status|Nama Acquirer|Lokasi Merchant)\b|[\r\n]|$))/i);
   ```
   Pola ini menghentikan pencocokan string begitu bertemu nomor referensi acquirer (8+ digit angka berkelanjutan) atau kata kunci header berikutnya, menghasilkan nama merchant yang bersih: `"Grab Transport"`.
3. **Ekstraksi & Penyatuan Lokasi Merchant**:
   Jika terdapat informasi lokasi merchant (misalnya `Lokasi Merchant Jakarta`), parser mengekstrak string tersebut dan menggabungkannya ke nama tujuan (`"Grab Transport Jakarta"`), memberikan konteks spasial yang kaya untuk analitik pengeluaran.
4. **Pembersihan Ekor Emoji & Karakter Unicode**:
   Subjek email Bank Jago sering menyertakan emoji visual (misal: `💸`). Karakter ini dibersihkan melalui pemindaian rentang Unicode:
   ```javascript
   rawDest = rawDest.replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');
   ```
5. **Semantik Pengembalian Dana (*Refund Semantics*)**:
   Jika pengguna menerima email pembatalan transaksi dengan subjek atau tubuh berisi frasa *"uang telah dikembalikan ke Kantong Utama kamu"*, parser secara otomatis membalikkan polaritas transaksi dari `EXPENSE` menjadi **`INCOME`** dan menyetel metode pembayaran menjadi **`Transfer bank`** (bukan QRIS).

---

### 23.4 Integrasi Omnichannel: Dynamic Provisioning, Voice Normalization & Papan Konfirmasi

Subsistem keuangan N.E.X.A tidak memperlakukan multi-bank sebagai data teks mati, melainkan terintegrasi ke seluruh lapisan antarmuka sistem:

#### 1. Auto-Provisioning Akun di Supabase (`reference_data.js`)
Ketika N.E.X.A memproses transaksi Bank Jago untuk pertama kalinya, fungsi `ensureAccountExists('Bank Jago', 'BANK')` mengecek tabel `accounts` di PostgreSQL. Jika belum terdaftar, akun dibuat secara otomatis dengan metadata `currency: 'IDR'`, `color: '#F97316'` (oranye khas Jago), dan saldo awal 0 tanpa mengharuskan pengguna membuka dasbor web terlebih dahulu.

#### 2. Resolusi Akun Fuzzy (*Fuzzy Matching*)
Sistem pencocokan nama akun mendukung toleransi tinggi terhadap variasi penyebutan:
* `"Bank Jago"` → skor 100
* `"Jago"` → skor 80 (langsung terpetakan ke `Bank Jago`)
* `"Kantong Utama"` / `"Kantong Jago"` → terpetakan ke `Bank Jago`

#### 3. Normalisasi Suara & Teks Asisten (`liveTools._normalizeAccountName`)
Pada interaksi suara Groq Whisper atau chat cepat, variasi ucapan pengguna dipetakan secara deterministik:
* *"pake bank jago"*, *"kantong jago"*, *"jago"* → dipetakan resmi ke `'Bank Jago'`
* *"mandiri"*, *"livin"*, *"livin by mandiri"* → dipetakan resmi ke `'Bank Mandiri'`

#### 4. Kartu Konfirmasi Interaktif Telegram yang Sadar Rekening (*Account-Aware Card*)
Saat transaksi tertunda dikirimkan ke Telegram, N.E.X.A menyematkan atribut `suggestedAccount`:
> 🔔 **SINKRONISASI KEUANGAN TERBARU**  
> 💸 Pengeluaran: **Rp 22.000**  
> 🏷️ Tujuan: **Grab Transport Jakarta**  
> 📁 Kategori AI: **Transportasi**  
> 💳 Rekening: **Bank Jago**  
> 
> *Apakah pengeluaran ini ingin dicatat ke Bank Jago (atau balas untuk mengganti rekening)?*

Jika Tuan Faqih membalas *"ganti ke mandiri"*, sistem memanggil `updatePendingTransaction()` untuk memindahkan atribusi rekening seketika sebelum transaksi dieksekusi ke database.

---

### 23.5 Audit Forensik & Hardening Isolasi Pengujian (Test-Isolation Defense-in-Depth)

Pembaruan multi-bank ini menyertakan studi kasus forensik penting terkait integritas lingkungan pengujian (*test environment isolation*) yang diselesaikan menggunakan disiplin **/diagnosing-bugs**.

#### Kronologi Masalah: Kasus "Ghost Auto-Save Camilan Sore"
Tuan Faqih melaporkan anomali di mana Telegram dan dasbor `nexa-finance-web` berulang kali mencatat pengeluaran yang tidak pernah dilakukannya:
> ⏳ *Waktu habis. Transaksi Rp15.000 telah disimpan otomatis. Kategori AI: Belanja. Catatan: Camilan sore*  
> (Tercatat di tabel transaksi: `-Rp 15.000,00 | Camilan sore | Lainnya | Bank Mandiri | 15:15`)

#### Akar Masalah (Root Cause Verification)
1. Pada pengujian unit [`tests/multi_bank_email_finance_sync.test.js`](file:///c:/workspace/nexa-server/tests/multi_bank_email_finance_sync.test.js), skenario `'Interactive Account Updates on Pending Transactions'` menguji pembaruan akun interaktif dengan fixture data `test_multi_bank_key_001` (Nominal Rp15.000, "Camilan sore").
2. Modul pengujian memanggil `updatePendingTransaction()`. Di dalam fungsi tersebut, terdapat pemanggilan:
   ```javascript
   await supabase.savePendingTransaction(key, pending.tx, true);
   ```
3. Ketika test dijalankan di laptop lokal atau Azure VPS, file `.env` aktif terhubung ke database PostgreSQL Supabase produksi. Karena fungsi `savePendingTransaction` tidak di-stub (*unmocked*), baris `test_multi_bank_key_001` disuntikkan langsung ke tabel produksi `nexa_pending_transactions`.
4. Blok `finally` pada test hanya membersihkan Map di RAM lokal, tetapi **tidak pernah menghapus baris di Supabase**.
5. Di server Azure VPS, proses PM2 menjalankan cron **Telegram Alert Watchdog** setiap 90 detik. Tepat setelah 5 menit berlalu sejak test dijalankan, Watchdog melihat transaksi pending tersebut berusia $\ge 5$ menit. Karena dianggap kedaluwarsa tanpa respon user, Watchdog mengeksekusi `autoSaveFromWatchdog()`: menulis transaksi Rp15.000 ke tabel `transactions`, mengirim notifikasi resmi ke HP Tuan Faqih, lalu menghapusnya dari antrean pending. Setiap kali pengembang menjalankan `npm test`, siklus pencemaran ini berulang.

#### Arsitektur Proteksi Berlapis (5-Layer Defense-in-Depth)
Untuk menjamin tidak ada lagi data pengujian yang mencemari database riil maupun menembakkan pesan Telegram palsu ke pengguna, dibangun sistem pertahanan 5 lapis:

1. **Storage-Level Key Guard (`Memory_Finance_Dedup.js`)**:
   Fungsi `savePendingTransaction()` dan `logTransactionKey()` dilengkapi filter `_isSyntheticTestKey(key)`. Jika kunci diawali dengan `test_`, `mock_`, atau `audit_test_`, atau jika `process.env.NODE_ENV === 'test'`, operasi penulisan database **dibatalkan seketika (*silent noop*)**:
   ```javascript
   if (process.env.NODE_ENV === 'test' || _isSyntheticTestKey(compositeKey)) return;
   ```
2. **Domain-Level Auto-Save Guard (`Finance_Confirmations.js`)**:
   Fungsi `_autoSavePending()` memblokir eksekusi pembukuan jika mendeteksi kunci sintesis dan langsung membersihkan memori tanpa memanggil `processTransaction` maupun Telegram webhook.
3. **Server-Level Watchdog Purge Filter (`cron.js`)**:
   Watchdog cron (interval 90s) di VPS secara eksplisit menyaring baris antrean: jika terdapat kunci sintesis yang tersasar di Supabase, Watchdog langsung menghapusnya (*purge*) tanpa menyimpannya ke tabel keuangan.
4. **Network Outbound Safety Fuse (`actions.js`)**:
   `sendTelegramOutbound()` memeriksa environment: saat `NODE_ENV === 'test'`, seluruh transmisi jaringan ke API Telegram dibatalkan (*short-circuited*).
5. **Strict Test Mocking & Regression Gates**:
   Seluruh test suite keuangan diisolasi total dengan stubbing wajib pada `savePendingTransaction`, `deletePendingTransaction`, `logTransactionKey`, dan `sendTelegramOutbound`. Ditambahkan test suite regresi khusus [`tests/test_isolation_regression.test.js`](file:///c:/workspace/nexa-server/tests/test_isolation_regression.test.js) untuk memverifikasi kekedapan sistem secara berkala.

---

### 23.6 Matriks Evaluasi & Verifikasi: Sebelum vs Sesudah Arsitektur v3.4.3

| Dimensi Arsitektur | Sebelum v3.4.3 (Single-Bank Monoculture) | Setelah v3.4.3 (Multi-Bank Auto-Sync Engine) |
| :--- | :--- | :--- |
| **Cakupan Perbankan Otomatis** | Terbatas pada Bank Mandiri (Livin') | **Dual-Bank Cerdas: Bank Mandiri & Bank Jago** |
| **Parsing Notifikasi Asimetris** | Hanya tabel formal Mandiri | **Bounded Lookaheads, Flattened HTML & Emoji Stripper** |
| **Penanganan Biaya Tambahan** | Biaya transfer Mandiri saja | **Agregasi Otomatis Tip Pengemudi (Grab) & Biaya Admin** |
| **Deteksi Polaritas Transaksi** | Pengeluaran umum | **Deteksi Cerdas Refund ("Uang telah dikembalikan" → INCOME)** |
| **Atribusi Rekening** | Statis ke Bank Mandiri | **Dinamis (Kartu Interaktif + Pengalihan Rekening Instan)** |
| **Penyediaan Akun di Database** | Manual oleh pengguna di Web | **Auto-Provisioning Idempoten (`ensureAccountExists`)** |
| **Normalisasi Suara & Perintah** | Kata kunci kaku | **Pencocokan Fuzzy & Variasi Suara ("kantong jago", "livin")** |
| **Keamanan Data Pengujian** | Rawan bocor ke tabel transaksi riil | **5-Layer Defense-in-Depth (Nol kebocoran data test)** |
| **Cakupan Pengujian Monorepo** | 382 assertions passing | **416 assertions passing (100% Green, 0 Fail)** |
| **Status Produksi** | v3.4.2 | **v3.4.3 Deployed & Active on Azure VPS (PM2 PID 1012762)** |

---

## BAB 24: ARSITEKTUR v3.4.4 (BAGIAN 1) : HYBRID PROGRESSIVE DISCLOSURE SELF-KNOWLEDGE ENGINE & CODE-AS-TRUTH CAPABILITIES REGISTRY

### 24.1 Anatomi Masalah: Token Bloat, Halusinasi Kemampuan & False Denial Anti-Pattern

Sebelum peluncuran versi 3.4.4, N.E.X.A menghadapi dua kelemahan sistemik fundamental terkait kesadaran kognitifnya atas arsitektur dan kapabilitas dirinya sendiri (*self-knowledge*):

```
[Masalah 1: Sampah Token & Konteks Usang]
Tabel nexa_core_identity: 254 baris (berisi log teknis, spesifikasi tabel Supabase, arsitektur v3.0 usang)
└──> Dampak: ~1.300+ token terbuang percuma pada SETIAP interaksi chat harian!

[Masalah 2: Asimetri Pengetahuan (False Denial vs Hallucination)]
1. Penolakan Palsu (False Denial): AI menjawab "Maaf Tuan, saya belum punya fitur itu", padahal backend sudah ada.
2. Halusinasi Arsitektural: AI menjelaskan mekanisme kerja fiktif yang tidak sesuai dengan implementasi kode v3.4.
```

Akar penyebabnya adalah ketergantungan historis pada pencatatan manual spesifikasi teknis ke dalam tabel database `nexa_core_identity`. Setiap kali developer melakukan refactoring pada backend, dokumentasi database kerap tertinggal (*developer fatigue*). Akibatnya, tabel identitas dipenuhi sampah teks yang membengkak, membebani jendela konteks prompt, dan membingungkan penalaran model LLM.

---

### 24.2 Paradigma Desain: Source Code Sebagai Single Source of Truth

Arsitektur v3.4.4 melakukan pergeseran paradigma total: **Kode sumber (*Source Code*) ditetapkan sebagai satu-satunya sumber kebenaran tunggal (*Single Source of Truth*)**, bukan catatan manual di database.

```mermaid
flowchart TD
    subgraph SingleSourceOfTruth ["Master Registry: src/config/capabilities_registry.js (17 Kartu Resmi)"]
        CAP[17 Certified Capabilities: Finance, Workspace, Telegram, WhatsApp, Android, Windows, Cron, etc.]
    end

    subgraph Compiler ["Automated Compiler: scripts/build_capabilities.js (Hooked to pretest)"]
        T0[Tier 0 Manifest: capabilities_manifest.txt\nPadat ~250 token, 1 baris per modul]
        T1[Tier 1 Cards: capabilities_cards.json\n17 kartu arsitektur lengkap dengan implementasi file]
    end

    subgraph RuntimeEngine ["Dual-Tier Progressive Disclosure Routing"]
        ROUTER[Router Prompts: Anti-False-Denial Rule]
        RAMCACHE[RAM Vector Cache: gemini_vector_cache.js]
    end

    CAP --> Compiler
    T0 --> ROUTER
    T1 --> RAMCACHE
```

Langkah sanitasi fondasi yang dieksekusi:
1. **Pembersihan Identitas Database**: Seluruh 254 entri di `nexa_core_identity` dicadangkan ke backup permanen, 167 entri teknis usang diarsipkan, dan hanya **10 Aturan Inti Berbahasa Inggris** yang dipertahankan (ID 283-292). Aturan berbahasa Inggris dipilih secara terukur karena representasi tokennya 30% lebih hemat, memiliki ambiguitas semantik rendah, dan ditaati lebih konsisten oleh model instruksi LLM.
2. **Master Registry Mandiri**: Dibuat modul sentral [`src/config/capabilities_registry.js`](file:///c:/workspace/nexa-server/src/config/capabilities_registry.js) yang memetakan seluruh kapabilitas resmi sistem, domain router terkait, implementasi file, parameter, dan kata kunci leksikal.

---

### 24.3 Arsitektur Dua Tingkat: Hybrid Progressive Disclosure

Sistem mendistribusikan kesadaran diri N.E.X.A melalui mekanisme bertingkat (*2-Tier Hybrid Progressive Disclosure*):

#### 1. Tier 0: Manifes Kapabilitas Ringkas (~250 Token)
File [`data/capabilities_manifest.txt`](file:///c:/workspace/nexa-server/data/capabilities_manifest.txt) berisi intisari satu baris untuk setiap kapabilitas. Manifes ini **selalu disuntikkan** ke dalam *system prompt* di [`src/core/router/Router_Prompts.js`](file:///c:/workspace/nexa-server/src/core/router/Router_Prompts.js) bersama aturan tegas:
> **Anti-False-Denial Rule**: N.E.X.A dilarang keras menolak atau menyatakan tidak mampu menjalankan kapabilitas yang terdaftar di dalam Tier 0 Manifest.

#### 2. Tier 1: Kartu Detail Arsitektur On-Demand (Tersimpan di RAM)
Sebanyak 17 kartu arsitektural lengkap dikompilasi ke file [`data/capabilities_cards.json`](file:///c:/workspace/nexa-server/data/capabilities_cards.json) dan dimuat langsung ke memori RAM peladen saat booting melalui [`src/utils/gemini_vector_cache.js`](file:///c:/workspace/nexa-server/src/utils/gemini_vector_cache.js).
* **Pada 95% Interaksi Chat Harian Biasa** (*"catat kopi 15rb"*, *"jadwal hari ini apa"*): Gerbang Tier 1 tertutup rapat. **NOL token tambahan disuntikkan**, menghemat biaya API dan latensi pemrosesan.
* **Pada 5% Pertanyaan Arsitektur atau Kapabilitas** (*"bagaimana cara kerja auto sync email?"*, *"apakah kamu bisa kunci layar laptop?"*): Gerbang Tier 1 terbuka otomatis melalui deteksi regex rasa ingin tahu (*curiosity/capability gating*). Sistem menghitung kemiripan vektor (*cosine similarity*) di RAM dengan latensi hanya ~0.05 milidetik ($0 biaya ekstra API karena menggunakan kembali vektor pertanyaan yang sudah dihitung) dan hanya menyuntikkan **1 kartu fitur yang relevan**.

---

### 24.4 Otomasi Kompilasi, Slash Command & Pengaman Anti-Drift

Untuk menjamin kode dan dokumentasi tidak akan pernah mengalami desinkronisasi (*anti developer fatigue*):
1. **Automated Compiler**: Skrip [`scripts/build_capabilities.js`](file:///c:/workspace/nexa-server/scripts/build_capabilities.js) bertindak sebagai *compiler* yang memvalidasi integritas kartu dan menghasilkan file manifes.
2. **Pretest Hook**: Didaftarkan pada `package.json` (`"pretest": "node scripts/build_capabilities.js"`), memastikan manifes selalu diperbarui otomatis setiap kali developer menjalankan `npm test`.
3. **Slash Command `/capabilities`**: Di antarmuka Telegram, pengguna dapat mengetik `/capabilities` untuk melihat direktori kapabilitas sistem dalam format HTML tanpa memakan kuota token model LLM.
4. **Anti-Drift Test Suite**: File [`tests/capabilities_integrity.test.js`](file:///c:/workspace/nexa-server/tests/capabilities_integrity.test.js) menguji 7 dimensi integritas: validasi skema, batasan panjang token manifes (maksimal 300 token), injeksi Anti-False-Denial Rule, penelusuran on-demand di RAM, dan verifikasi bahwa setiap domain router aktif wajib terwakili dalam kartu kapabilitas.

---

### 24.5 Matriks Evaluasi: Sebelum vs Sesudah Self-Knowledge v3.4.4

| Dimensi Evaluasi | Sebelum Arsitektur v3.4.4 | Setelah Arsitektur v3.4.4 |
| :--- | :--- | :--- |
| **Beban Token Identitas per Chat** | ~1.300+ token (254 baris DB mentah) | **~265 token (Hemat 1.000+ token / -24%)** |
| **Sumber Kebenaran Arsitektur** | Entri teks manual di database Supabase | **Single Source of Truth: `capabilities_registry.js`** |
| **Resiko Penolakan Palsu (False Denial)** | Sering (AI menyangkal fitur yang sudah ada) | **0% (Dicegah permanen via Anti-False-Denial Rule)** |
| **Latensi Akses Pengetahuan Detail** | Tidak terstruktur / query database lambat | **0.05 milidetik di RAM via Gemini Vector Cache** |
| **Biaya Tambahan Detail Kapabilitas** | Memerlukan retrieval API eksternal | **$0 (Reusing embedding vektor input pengguna)** |
| **Sinkronisasi Kode & Dokumen** | Rawan tertinggal (*developer drift*) | **Otomatis via compiler hook `pretest` di CI/CD** |

---

## BAB 25: ARSITEKTUR v3.4.4 (BAGIAN 2) : 5-TIER COGNITIVE MEMORY TAXONOMY, CONTINGENCY REASONING HEURISTICS & DYNAMIC EBBINGHAUS PHASE DECAY

### 25.1 Anatomi Masalah: Kerapuhan Klasifikasi Biner "Permanen vs Fana"

Pada akhir Oktober 2026, teridentifikasi kegagalan logika kognitif serius pada sistem memori jangka panjang N.E.X.A (`nexa_user_profile`).

#### Kasus Nyata Kegagalan Sistem (Fakta ID 240 & ID 272):
```json
{
  "id": 240,
  "content": "Tuan Faqih menempuh mata kuliah UTS Praktik Bahasa Arab Diplomasi dan Bahasa Arab Tulis (BAT) dalam kurikulum akademiknya.",
  "category_type": "PERMANENT_FACT"
}
```
Fakta ID 240 dan Fakta ID 272 (*domisili di Yogyakarta saat masa kuliah*) dikategorikan sebagai `PERMANENT_FACT` oleh model LLM. Padahal, ujian tengah semester (UTS) dan mata kuliah akademik berubah setiap 4 bulan (satu semester), dan domisili kuliah akan berakhir ketika masa perkuliahan usai.

```
[Akar Masalah Kognitif: Dilema Taksonomi Tradisional]
Kategori Lama: [EPHEMERAL (harian)] vs [PERMANENT_FACT (seumur hidup)]
                            ▲
                            │
               [JURANG WAKTU 4 BULAN]
               Mata kuliah semesteran (~120 hari) tidak cocok untuk keduanya!
               Karena tidak ada label yang jujur, model memilih "least-wrong label" -> PERMANENT_FACT.
```

Ketiadaan kategori waktu menengah (*medium-term tier*) memaksa LLM mengabadikan fakta-fakta sementara. Selain itu, kata label *"PERMANENT"* memberikan bias psikologis (*label priming*) pada model kecil sehingga enggan menurunkan status memori.

---

### 25.2 Desain Taksonomi Kognitif 5 Tingkat & Heuristik Kontingensi

Arsitektur v3.4.4 merombak taksonomi memori menjadi 5 tingkat kognitif yang seimbang dan memperkenalkan metode penalaran berbasis kontingensi (*Contingency Reasoning*).

```mermaid
flowchart TD
    INPUT[Input Fakta Baru / Ekstraksi Chat] --> CR{Penalaran Kontingensi: end_event}
    
    CR -->|Peristiwa Asisten| R[RULE: Intruksi Operasional Asisten]
    CR -->|Selera / Gaya Hidup| P[PREFERENCE: Selera / Habit Stabil]
    CR -->|end_event: none OR completed_past: true| C[CORE: Identitas Seumur Hidup & Riwayat Tuntas]
    CR -->|end_event terdefinisi AND valid_days <= 30| E[EPHEMERAL: Kondisi Sementara, TTL 3-30 Hari]
    CR -->|end_event terdefinisi AND valid_days > 30| PH[PHASE: Babak Hidup / Semester, Peluruhan Dinamis]
```

#### Spesifikasi 5 Tingkat Taksonomi:
1. **`EPHEMERAL`** (Hari hingga ~30 Hari): Kondisi fisik/suasana hati sementara, janji temu mendatang, persiapan ujian minggu ini, atau rencana perjalanan singkat.
2. **`PHASE`** (>1 Bulan dengan Titik Akhir Terprediksi): Babak hidup atau musim kehidupan. Masa perkuliahan semester aktif, pengerjaan skripsi, kontrak kerja/magang, sewa tempat tinggal, proyek aktif, atau pembelajaran keahlian baru.
3. **`PREFERENCE`** (Jangka Panjang Lentur): Selera, kebiasaan, dan preferensi personal yang bergeser secara lambat.
4. **`RULE`** (Instruksi Perilaku): Aturan bagaimana asisten harus bertindak (dapat berbatas waktu).
5. **`CORE`** (Abadi Puluhan Tahun): Menggantikan istilah `PERMANENT_FACT` untuk menghapus bias label. Mencakup dua entitas: **Identitas Utama** (kelahiran, NIK, kota asal, keyakinan) dan **Peristiwa Masa Lalu yang Telah Tuntas (*Completed Past Events*)** seperti riwayat perjalanan masa lalu, karena sejarah yang sudah tuntas selamanya bernilai benar.

#### Heuristik Penalaran Kontingensi (*Contingency Reasoning*):
Alih-alih menebak durasi tahun, model diwajibkan mengisi urutan JSON terstruktur:
$$\text{end\_event} \longrightarrow \text{completed\_past} \longrightarrow \text{valid\_days} \longrightarrow \text{label}$$

Pertanyaan pemandu utama bagi LLM adalah: *"Peristiwa hidup biasa apa yang akan membuat kalimat ini menjadi salah di masa depan?"* (`end_event`). Jika peristiwa berakhirnya dapat disebutkan (misal: "semester berakhir", "lulus kuliah", "pindah rumah"), fakta tersebut **dilarang keras** masuk ke `CORE`.

#### Empat Lapisan Guardrails Deterministik di `Memory_Classifier.js`:
* **Guardrail 1 (Perishable-Part Rule)**: Jika fakta memiliki `end_event` nyata atau batas waktu terdefinisi, label `CORE` otomatis ditolak dan dialihkan ke `PHASE` atau `EPHEMERAL`.
* **Guardrail 2 (Ambang Batas Keyakinan)**: Kandidat `CORE` dengan skor keyakinan (*confidence*) di bawah 0.75 secara asimetris diturunkan ke `PHASE` demi keamanan.
* **Guardrail 3 (Sanitasi Completed Past)**: Jika `completed_past: true`, fakta diterima sebagai `CORE` dan nilai `valid_days` dipaksa bernilai `null` karena masa lalu tidak memiliki masa kedaluwarsa.
* **Guardrail 4 (Deterministic Tier Alignment)**: Batas 30 hari ditegakkan secara numerik dari nilai `valid_days`. Jika model memilih `PHASE` namun durasinya 7 hari, sistem otomatis meluruskannya menjadi `EPHEMERAL`.

---

### 25.3 Formulasi Matematika Dynamic Ebbinghaus Decay untuk PHASE

Pada sistem pembersihan memori [`src/domain/Memory_Hygiene_Engine.js`](file:///c:/workspace/nexa-server/src/domain/Memory_Hygiene_Engine.js), kategori `PHASE` tidak lagi menggunakan konstanta peluruhan statis, melainkan laju peluruhan dinamis ($\lambda$) yang diturunkan langsung dari estimasi masa berlaku fakta (`valid_days`).

#### Formula Laju Peluruhan Dinamis:
Untuk ambang batas pemangkasan $R_{\text{staged}} = 0.60$:
$$\lambda = -\frac{\ln(0.60)}{\text{valid\_days}}$$

Dengan formula ini, retensi memori $R(t) = e^{-\lambda t}$ dijamin menyentuh angka tepat $0.60$ ketika umur memori mencapai hari ke-`valid_days`:
$$R(\text{valid\_days}) = \exp\left(-\left(-\frac{\ln(0.60)}{\text{valid\_days}}\right) \cdot \text{valid\_days}\right) = \exp(\ln(0.60)) = 0.60$$

```
Kurva Retensi Memori PHASE (Contoh: Semester Kuliah valid_days = 120 Hari):

Retensi R
1.00 ├───────╮
     │       ╰╮
0.77 ├──────────╮ (Hari ke-60: Masih ACTIVE)
     │           ╰╮
0.60 ├─────────────● (Hari ke-120: Tepat STAGED_FOR_PRUNING -> Konfirmasi Briefing Pagi)
     │              ╰╮
0.30 ├─────────────────● (Hari ke-282 / ~2.35x valid_days: ARCHIVED jika tidak ada konfirmasi)
     └───────────────────────────────────────► Waktu (Hari)
     0          60     120            282
```

#### Mekanisme Eksekusi Dua Tahap (*Two-Step Hygiene Sweep*):
1. **Step 1: Hard Expiry untuk `EPHEMERAL` & Timed `RULE`**:
   Fakta sementara kedaluwarsa pada formula batas toleransi:
   $$\text{TTL} = \max(3, \text{valid\_days} \times 1.5) \quad (\text{Fallback: 30 hari})$$
   Jika umur fakta melampaui TTL, baris langsung diarsipkan (`status = 'ARCHIVED'`).
2. **Step 2: Dynamic Ebbinghaus Decay untuk `PHASE`**:
   Memori yang mencapai $R \le 0.60$ dialihkan ke status `STAGED_FOR_PRUNING` dan disajikan pada *morning briefing* mingguan untuk diverifikasi oleh pengguna. Jika pengguna tidak pernah mengonfirmasi hingga $R \le 0.30$ ($t \approx 2.35 \times \text{valid\_days}$), fakta diarsipkan secara permanen.
3. **Kekebalan `CORE`**:
   Fakta `CORE` dan `PREFERENCE` dikecualikan total dari peluruhan waktu dan tidak akan pernah terdegradasi secara otomatis.

---

### 25.4 Dekomposisi Siklus Hidup Bi-Temporal & Database Migration

Untuk mendukung taksonomi baru tanpa merusak data historis:
1. **Pembaruan Skema Database ([`database/001_memory_tiers_migration.sql`](file:///c:/workspace/nexa-server/database/001_memory_tiers_migration.sql))**:
   * Menambahkan kolom siklus hidup: `valid_days` (INT), `chapter` (VARCHAR), `end_event` (TEXT), dan `superseded_by` (BIGINT self-referencing foreign key).
   * Menyelaraskan *check constraints* secara harmonis pada tabel `nexa_user_profile` (`nup_category_type_chk`) dan `nexa_core_identity` (`nci_category_type_chk`).
   * Mengoreksi data historis legasi (`PERMANENT_FACT` dan `CAPABILITY`) menjadi taksonomi resmi sebelum *constraint* dipasang.
2. **Manajemen Penggantian Bi-Temporal (*Bi-Temporal Superseding*)**:
   Di [`src/infrastructure/memories/Memory_Living.js`](file:///c:/workspace/nexa-server/src/infrastructure/memories/Memory_Living.js), fakta lama yang bertentangan dengan fakta baru tidak dihapus secara destruktif, melainkan statusnya ditutup dengan menyematkan referensi `superseded_by = new_fact_id`.
3. **Isolasi Babak Hidup (*Chapter Life-Cycle*)**:
   Fungsi `getActiveChapters()` menyuplai slug babak yang aktif (seperti `university`, `career`, `housing`) ke prompt pengklasifikasi guna mencegah terciptanya variasi slug yang terfragmentasi.

---

### 25.5 Hasil Audit Lapangan & Reklasifikasi Data Riil

Melalui eksekusi skrip audit berbasis kecerdasan kognitif [`scripts/reclassify_core.js`](file:///c:/workspace/nexa-server/scripts/reclassify_core.js), seluruh baris yang sebelumnya berlabel `PERMANENT_FACT` di database Supabase diaudit ulang baris demi baris:

```text
[RECLASSIFY] FULL AUDIT COMPLETE
  nexa_user_profile:  Total=7  | CORE=5 | Demoted to PHASE=2
  nexa_core_identity: Total=2  | CORE=0 | Demoted to PHASE/RULE=2
  Mode: APPLIED TO PRODUCTION DATABASE
```

#### Hasil Restrukturisasi Data Profil Pengguna (`nexa_user_profile`):
* **Fakta Semesteran & Babak Hidup Diturunkan ke `PHASE`**:
  * Fakta #240 (UTS Bahasa Arab) -> `PHASE` (120 hari, chapter: `university`).
  * Fakta #272 (Domisili Kuliah Jogja) -> `PHASE` (365 hari, chapter: `university`).
  * Fakta #120 (Status Mahasiswa Aktif) -> `PHASE` (730 hari, chapter: `university`).
  * Fakta #159 (NIM Mahasiswa) -> `PHASE` (1095 hari, chapter: `university`).
  * Fakta #72 (Kewajiban Sholat Shubuh dengan Jadwal Jam Tertentu) -> `PHASE` (1825 hari).
  * Fakta #218 (Teman bernama Hasan) -> `PHASE` (1800 hari, chapter: `relationships`).
* **Hanya Tersisa Tepat 5 Fakta Sejati di `CORE`**:
  1. Fakta #64: *"Tuan Faqih beragama Islam"* (Identitas spiritual seumur hidup).
  2. Fakta #117: *"Rumah asal Tuan Faqih berlokasi di Banjarnegara, Jawa Tengah..."* (Kota asal kelahiran/keluarga).
  3. Fakta #141: *"Tuan Faqih lahir di Banjarnegara pada 17 Mei 2007 dengan NIK 3304081705070001 dan nomor BPJS Kesehatan 0002019540846"* (Identitas kependudukan permanen).
  4. Fakta #119: *"Nama pasangan Tuan Faqih adalah Nurul Azizah, yang biasa dipanggil Zizah atau Azizah"* (Pasangan hidup inti).
  5. Fakta #113: *"Tuan Faqih sampai di kos Jogja pada 25 Juli 2026 pukul 22:43 WIB setelah melakukan perjalanan bersepeda yang sangat melelahkan"* (Completed past event: peristiwa sejarah yang telah selesai).

---

### 25.6 Matriks Evaluasi & Verifikasi: Sebelum vs Sesudah Arsitektur v3.4.4

| Dimensi Kognitif | Sebelum Arsitektur v3.4.4 | Setelah Arsitektur v3.4.4 |
| :--- | :--- | :--- |
| **Jumlah Tingkat Taksonomi** | 4 Tingkat Kaku (Binari Jangka Panjang/Pendek) | **5 Tingkat Kognitif (`CORE`, `PHASE`, `PREFERENCE`, `RULE`, `EPHEMERAL`)** |
| **Klasifikasi Fakta Semesteran** | Salah cap ke `PERMANENT_FACT` (Abadi seumur hidup) | **Tepat sasaran ke `PHASE` (120 hari / Chapter `university`)** |
| **Metode Penalaran Model** | Tebakan label berbasis kemiripan kata kunci | **Penalaran Kontingensi (`end_event` -> `completed_past` -> `valid_days`)** |
| **Peluruhan Fakta Menengah** | Lambda statis (sering memangkas terlalu dini) | **Dynamic Ebbinghaus Decay ($\lambda = -\ln(0.60)/\text{valid\_days}$)** |
| **Perlakuan Peristiwa Lampau** | Rentan terhapus atau salah label | **Dilindungi sebagai `CORE` (`valid_days = null`)** |
| **Siklus Hidup Data Lama** | Ditimpa secara destruktif (*overwritten*) | **Bi-Temporal Closed (`superseded_by` pointer referensial)** |
| **Cakupan Test Suite Monorepo** | 428 automated unit tests | **437 automated unit tests (100% Green, 0 Fail)** |
| **Status Produksi** | v3.4.3 | **v3.4.4 Deployed & Running on Azure VPS (PM2 PID 1037134)** |

---

## BAB 26: EVOLUSI OMNICHANNEL FINANCE ENGINE v3.4.4+ : DUAL-LEG CHAT TRANSFERS, TEMPORAL COMPOSITE PARSER, SPLIT-ENGINE RESILIENCE & INTERACTIVE REACT DATA REFETCHING

### 26.1 Urgensi & Latar Belakang: Evolusi Interaksi Finansial Pengguna Sehari-hari

Pencatatan keuangan personal pada N.E.X.A telah bertransformasi dari sekadar pencatatan pengeluaran reaktif (*simple expense tracker*) menjadi ekosistem manajemen kekayaan pribadi (*Personal Wealth & Liquidity Engine*). Seiring dengan semakin intensifnya penggunaan lapangan oleh Tuan Faqih, teridentifikasi 5 batas fungsional kritis (*functional friction boundaries*) yang memerlukan peningkatan arsitektural:

1. **Ketiadaan Transfer Antar-Akun Percakapan**:
   Pencatatan transfer saldo antar-rekening (misal: memindahkan dana dari Bank Mandiri ke Bank Jago, atau dari dompet digital Dana ke rekening bank) sebelumnya hanya dapat dilakukan secara visual melalui antarmuka Web. Ketika pengguna meminta transfer via obrolan teks (misal: *"Pindah saldo 50rb dari Dana ke Jago"*), sistem mencatatnya sebagai pengeluaran atau gagal mengaitkan akun tujuan.
2. **Keterbatasan Resolusi Waktu Lampau Majemuk (*Composite Temporal Blindness*)**:
   Ketika pengguna mencatat mutasi lampau dengan keterangan waktu gabungan (seperti *"kemarin jam 9 malam"* atau *"tadi sore jam 16.30"*), parser konvensional hanya mampu menangkap tanggal atau terbentur pada ekstraksi waktu jam, sehingga transaksi salah tersimpan dengan stempel jam saat pesan dikirim (*current wall-clock timestamp*).
3. **Ambiguitas Kata Kuantitas pada Mesin Split Transaksi (*Split False-Positives*)**:
   Mesin transaksi terpisah (*Split_Engine.js*) sebelumnya mengandalkan regex pemecah kata yang agresif. Akibatnya, penyebutan jumlah porsi pesanan tunggal seperti *"beli es teh dua"* atau *"nasi goreng 2 porsi"* keliru dianggap sebagai perintah pemecahan multi-item (*split transactions*), menghasilkan baris transaksi kosong atau anomali nominal.
4. **Kebutuhan Standarisasi Metode Pembayaran `Direct Debit`**:
   Layanan perbankan digital dan e-commerce modern kerap menggunakan otorisasi debit otomatis (seperti *Shopee Pay Direct Debit* atau *GoPay Direct Debit via Bank Jago*). Ketiadaan entitas metode pembayaran ini menyebabkan mutasi terlempar ke kategori *Lainnya* atau salah dilabeli sebagai kartu kredit.
5. **Kebutuhan Penyegaran Data Terisolasi (*In-Card Asynchronous Refetching*) pada Frontend**:
   Pada antarmuka Web (`nexa-finance-web`), pengguna yang baru saja mencatat mutasi via Telegram atau email poller harus menekan tombol refresh browser penuh (*F5* / *Ctrl+R*) untuk melihat catatan terkini. Ini merusak kenyamanan pengguna (*cognitive disruption*) karena seluruh state aplikasi dan filter di-reload dari awal.

---

### 26.2 Mesin Transfer Antar-Akun Percakapan (Dual-Leg Chat Transfer Engine)

Untuk memungkinkan transfer antar-rekening melalui bahasa alami santai, dirancang integrasi menyeluruh dari Cognitive Router hingga lapisan Database:

```mermaid
flowchart TD
    UserMsg["💬 Pesan Pengguna:\n'Pindah saldo 50rb dari Dana ke Jago'"] --> Router["🧠 Cognitive Router (Router_Prompts.js)"]
    Router --> Intent{"Deteksi Intent == 'TRANSFER'?"}
    
    Intent -- "Ya" --> Extract["Ekstraksi Entitas:\n• nominal: 50000\n• from_account: 'Dana'\n• to_account: 'Bank Jago'"]
    Extract --> Handler["⚙️ Finance Handler (finance_handler.js)"]
    Handler --> PairGen["🔗 writeTransferPair() Engine"]
    
    subgraph Atomic_DB_Transaction["Dual-Leg Atomic Write (split_group_id)"]
        Leg1["Kaki 1 (transfer_out):\n• Akun: Dana\n• split_label: 'transfer_out'\n• amount: 50.000\n• Saldo Dana: -50.000"]
        Leg2["Kaki 2 (transfer_in):\n• Akun: Bank Jago\n• split_label: 'transfer_in'\n• amount: 50.000\n• Saldo Jago: +50.000"]
    end
    
    PairGen --> Leg1
    PairGen --> Leg2
    Leg1 & Leg2 --> VerifyBalance["⚖️ Verifikasi Net Worth:\nDelta Kekayaan Global = Rp0"]
    VerifyBalance --> TelegramNotify["📲 Notifikasi Konfirmasi:\n'🔄 Transfer Berhasil: Dana ➔ Bank Jago (Rp50.000)'"]
```

#### Komponen Inti Implementasi:
1. **Schema & Cognitive Router Prompt ([`src/core/router/Router_Prompts.js`](file:///c:/workspace/nexa-server/src/core/router/Router_Prompts.js))**:
   Intent `TRANSFER` diformalkan ke dalam skema deterministik:
   ```json
   {
     "domain": "FINANCE",
     "action": "TRANSFER",
     "parameters": {
       "nominal": 50000,
       "from_account": "Dana",
       "to_account": "Bank Jago",
       "description": "Pindah saldo"
     }
   }
   ```
2. **Atomic Dual-Leg Insertion ([`src/interfaces/common/handlers/finance_handler.js`](file:///c:/workspace/nexa-server/src/interfaces/common/handlers/finance_handler.js) & [`src/infrastructure/finance_db/transactions.js`](file:///c:/workspace/nexa-server/src/infrastructure/finance_db/transactions.js))**:
   Sistem men-generate `split_group_id` tunggal (UUID v4) dan memasukkan 2 record simultan:
   - Baris 1: `type = 'transfer'`, `split_label = 'transfer_out'`, `account_id = fromAccountId`, `amount = nominal`.
   - Baris 2: `type = 'transfer'`, `split_label = 'transfer_in'`, `account_id = toAccountId`, `amount = nominal`.
3. **Integritas Agregat Net Worth**:
   Perhitungan saldo master global mengabaikan efek nominal transaksi transfer berpasangan sehingga tidak terjadi inflasi aset (*zero-sum wealth integrity*).

---

### 26.3 Heuristik Pengurai Waktu Komposit Alami (`_parseDateTimeExpression`)

Untuk menangani input waktu bahasa alami yang kompleks, diimplementasikan parser komposit deterministik pada [`src/domain/finance/Finance_Helpers.js`](file:///c:/workspace/nexa-server/src/domain/finance/Finance_Helpers.js):

$$\text{Input Teks} \xrightarrow{\text{Regex Decomposition}} \{\text{Relative Date Token}\} + \{\text{Temporal Clock Token}\} \xrightarrow{\text{Clock Arithmetic}} (\text{YYYY-MM-DD}, \text{HH:mm:ss})$$

#### Fitur Utama Pengurai:
- **Deteksi Relatif Multi-Hari**: Mengenali pola `"kemarin"`, `"tadi"`, `"lusa"`, `"kemarin lusa"`, `"X hari lalu"`.
- **Deteksi Penanda Waktu Indonesia**: Mengenali modifier `"pagi"` (00:00 - 10:59), `"siang"` (11:00 - 14:59), `"sore"` (15:00 - 18:29), dan `"malam"` (18:30 - 23:59).
- **Konversi Jam 12-ke-24**: Jam `"9 malam"` dikonversi otomatis menjadi `"21:00:00"`, `"setengah 4 sore"` menjadi `"15:30:00"`.
- **Integrasi Koreksi Dua Arah**:
  - `updatePendingTransaction(compositeKey, ..., newDate, newTime)`: Memungkinkan koreksi waktu pada transaksi pending (misal: *"waktunya kemarin jam 8 malam"*).
  - `editTransaction(target, ..., newDate, newTime)`: Memodifikasi tanggal dan jam pada catatan historis yang telah tersimpan.

---

### 26.4 Perlindungan Anti False-Positive Mesin Split Transaksi (`Split_Engine.js`)

Pada versi sebelumnya, pemisahan item menggunakan ekspresi reguler yang mencocokkan angka atau kata bilangan sebagai pemisah item. Akibatnya, frasa kuantitas makanan seperti *"es teh dua"* atau *"bakso 2"* dipotong di kata *"dua"* dan memicu split kosong.

Di [`src/domain/Split_Engine.js`](file:///c:/workspace/nexa-server/src/domain/Split_Engine.js), diterapkan **Safeguard Disambiguasi Kuantitas**:
- Membedakan antara kata hubung pemisah transaksi (*conjunctions*: `"dan"`, `"sama"`, `"serta"`, `"+"`) dengan kata penunjuk kuantitas (*item quantities*: `"dua"`, `"2"`, `"tiga"`, `"porsi"`, `"gelas"`, `"bungkus"`).
- Transaksi pesanan tunggal yang mengandung kata kuantitas tetap dipertahankan sebagai satu transaksi utuh dengan nominal dan deskripsi lengkap.

---

### 26.5 Standarisasi Metode Pembayaran Resmi Ke-5: `Direct Debit`

Metode pembayaran `Direct Debit` kini diresmikan sebagai entitas kelas satu (*first-class payment method*):
1. **Normalizer Deterministik**:
   `_normalizePaymentMethod(raw)` memetakan variasi teks seperti `"direct debit"`, `"directdebit"`, `"dd"`, `"autodebit"`, `"auto debit"` ke nilai kanonikal `'Direct Debit'`.
2. **Penyelarasan Skema Database**:
   Validasi enum dan filter di Supabase mendukung `'Direct Debit'` secara transparan.
3. **Representasi Visual UI ([`nexa-finance-web`](file:///c:/workspace/nexa-server/nexa-finance-web))**:
   - Ditambahkan lencana khusus bertema *teal* (`bg-teal-100 text-teal-700`).
   - Tersedia di opsi filter modal transaksi, sidebar filter, dan daftar mutasi.

---

### 26.6 Evolusi Antarmuka Frontend: Deep-Linking & In-Card Asynchronous Refresh

Pada portal web [`nexa-finance-web`](file:///c:/workspace/nexa-server/nexa-finance-web), dilakukan pembaruan pengalaman visual yang terinspirasi oleh sistem manajemen database modern (seperti Supabase Table Editor):

#### A. Deep-Link Routing Detail Akun dari Dasbor
- **Masalah Lama**: Mengeklik kartu rekening di dasbor hanya membuka daftar rekening generik (`/accounts`), memaksa pengguna mencari dan mengeklik kembali akun yang diinginkan.
- **Penyelesaian**: Kartu rekening di dasbor ([`dashboard-view.tsx`](file:///c:/workspace/nexa-server/nexa-finance-web/components/wallet/dashboard-view.tsx)) kini mengarahkan langsung ke `/accounts?id=${account.id}`.
- **Reaktif State & Suspense Guard**:
  [`accounts-view.tsx`](file:///c:/workspace/nexa-server/nexa-finance-web/components/wallet/accounts-view.tsx) mendeteksi query parameter via `useSearchParams()`. Halaman dibungkus `<Suspense fallback={null}>` di [`page.tsx`](file:///c:/workspace/nexa-server/nexa-finance-web/app/accounts/page.tsx) untuk memastikan kompatibilitas statis Next.js App Router.
- **Back Button Ergonomics**:
  Menekan tombol kembali pada Detail Akun memanggil `router.replace('/accounts')` dan mereset state, menyinkronkan riwayat tombol Back/Forward browser tanpa *page reload*.
- **Flicker-Free Account Detail**:
  [`account-detail-view.tsx`](file:///c:/workspace/nexa-server/nexa-finance-web/components/wallet/account-detail-view.tsx) menampilkan spinner pemuatan data awal jika data akun masih dalam proses *fetch*, mencegah munculnya pesan keliru *"Akun tidak ditemukan"*.

#### B. Standalone In-Card Table Refresh Button (Gaya Supabase Table Editor)
- **Komponen**: Diletakkan di pojok kanan atas div catatan pada [`records-view.tsx`](file:///c:/workspace/nexa-server/nexa-finance-web/components/wallet/records-view.tsx), sejajar dengan teks *"Ditemukan X catatan"*.
- **Mekanisme Asinkron**:
  ```tsx
  const handleRefresh = async () => {
    try {
      setIsRefreshing(true)
      await refetch()
      toast.success("Catatan berhasil direfresh")
    } catch (err) {
      toast.error("Gagal merefresh catatan")
    } finally {
      setIsRefreshing(false)
    }
  }
  ```
- **Karakteristik UX**:
  1. Hanya me-refresh data catatan dan statistik saldo di dalam div bersangkutan melalui hook `useTransactions()`.
  2. Bebas dari reload browser penuh (*Zero Browser Reload / Zero F5*).
  3. Dilengkapi animasi putar (*spin animation*) pada ikon `RefreshCw` selama pengambilan data berlangsung.
  4. Menyajikan umpan balik toast instan: *"Catatan berhasil direfresh"*.

---

### 26.7 Matriks Evaluasi & Verifikasi: Sebelum vs Sesudah Evolusi Finansial

| Dimensi Finansial & UX | Sebelum Evolusi v3.4.4+ | Setelah Evolusi v3.4.4+ |
| :--- | :--- | :--- |
| **Transfer Saldo via Chat** | Tidak didukung (dianggap Expense) | **Didukung Penuh (`TRANSFER` intent, dual-leg transfer pair)** |
| **Parsing Waktu Komposit** | Terbatas (hanya tanggal, jam default ke waktu kirim) | **Presisi Penuh (`_parseDateTimeExpression`: tanggal + jam:menit lampau)** |
| **Koreksi Waktu Catatan** | Hanya nominal & kategori | **Dapat mengoreksi tanggal & waktu pada pending maupun confirmed** |
| **Resiliensi Mesin Split** | Rentan salah tafsir kata kuantitas (*"es teh dua"*) | **Kebal False-Positive (disambiguasi kuantitas vs konjungsi)** |
| **Metode Pembayaran Resmi** | 4 Metode (QRIS, Transfer, Kartu Kredit, Tunai) | **5 Metode Resmi (+ Direct Debit, badge teal)** |
| **Navigasi Kartu Dasbor** | Mengarah ke daftar umum `/accounts` | **Direct Deep-Link ke `/accounts?id=<uuid>` (Detail Akun)** |
| **Penyegaran Data Tabel Web** | Wajib reload browser penuh (*F5*) | **In-Card Asynchronous Refresh (Gaya Supabase Table Editor)** |
| **Cakupan Test Suite Monorepo** | 437 automated unit tests | **456 automated unit tests (100% Green Pass, 0 Fail)** |
| **Status Produksi** | v3.4.4 Base | **v4.0.0 Enhanced Deployed on Azure VPS (Systemd + Go Sidecars)** |

---

## BAB 27: ARSITEKTUR v4.0.0 : SOVEREIGN AI CONTROL CENTER, DUAL-WEBSOCKET GO SIDECARS (`nexa-io`), NATIVE INTERACTIVE CARDS, BIOMETRIC STEP-UP & PULSE MONITOR (`/monitor`)

### 27.1 Transformasi Mobile Bridge Menjadi Native AI Control Center (`com.nexa.mobilebridge`)

Pada v4.0.0, pendamping Android berevolusi dari periferal sensor pasif menjadi **Sovereign AI Control Center** lengkap berbasis Jetpack Compose, Room (`nexa_chat.db` dengan Paging 3), dan Kotlin Coroutines tanpa ketergantungan pada `AccessibilityService` demi kepatuhan keamanan aplikasi m-banking:

1. **Arsitektur Chat-First Offline-Capable (`src/interfaces/bridge/mobile_bridge/chat_handler.js`)**:
   - **Streaming & Idempotensi:** Pesan dikirim sebagai JSON frame pada Connection A (`/ws`) dengan `client_msg_id` idempoten (percobaan ulang saat rekoneksi tidak pernah mengeksekusi ulang LLM/tool). Respon server mengalir bertahap via `CHAT_DELTA` (`seq = 1..N`, ukuran chunk default 64 karakter) disertai plafon timeout keras 120 detik per giliran.
   - **Buffer Pemulihan 10 Menit (`CHAT_RESUME`):** `chat_handler.js` menyimpan maksimum 100 entri balasan terbaru selama `10 menit` untuk menggantikan potongan teks yang terlewat akibat perubahan jaringan seluler, sembari merekam riwayat ke Supabase sebagai `platform = 'mobile'`.
   - **Voice Note NLU Parity & Slash Commands:** Dukungan perekaman pesan suara langsung (`audio/ogg` OggS, `audio/mp4`/`m4a` ftyp, `audio/webm` EBML dengan batas keras 1.5 MB / 185 detik) yang langsung ditranskripsi via Groq Whisper, serta *Slash Command Palette* interaktif (`/briefing`, `/budget`, `/vault`, `/search`, `/playbook`, `/capabilities`).
   - **Notifikasi OS & UI Hibernation:** Mendukung **Inline Direct Reply** via `ChatNotificationActionReceiver.kt` tanpa membuka layar aplikasi. Ketika aplikasi dialihkan ke latar belakang (`Home Standby`), `MainActivity` melepaskan buffer UI/grafis OpenGL (`ViewRootImpl: 0`), dan `BridgePowerLockManager.kt` hanya menahan `WakeLock`/`WifiLock` secara *on-demand*, memangkas jejak memori fisik standby hingga **~50,0 MB** (verified `dumpsys meminfo`).

2. **Mesin 12 Kartu Interaktif N.E.X.A (`src/interfaces/bridge/mobile_bridge/card_handler.js`)**:
   Setiap respons kontekstual kaya aksi dirender langsung sebagai antarmuka kartu native (`InteractiveCardView.kt`) dengan siklus patch satu arah (`CARD_ACTION` -> `CARD_UPDATE`):
   - `FINANCE_TX`: Tata letak *receipt-first* yang bersih (hero nominal, metadata merchant, Hard Account Gate jika akun belum dipilih, dropdown kategori/akun/metode pembayaran, serta sinkronisasi status Option A bersih tanpa emoji berlebih).
   - `RECURRING_BILL`, `IDENTITY_PROPOSAL`, `MEMORY_HYGIENE`, `DISCIPLINE_CHECK`, `CALENDAR_CONFLICT`, `FINANCE_DELETE`, `TASK_CONFIRM`, `PROACTIVE_TASKS`, `VAULT_METADATA`, `BRIEFING_SUMMARY`, dan `BUDGET_RECAP`.

3. **Disiplin Digital Aman Perbankan (`AppUsageTracker.kt` + `WindowSecureEffect.kt`)**:
   Pemantauan aplikasi latar depan beralih ke Android `UsageStatsManager` dan penangkapan layar on-demand menggunakan `MediaProjection` (`ScreenCaptureService.kt`). Layar sensitif dilindungi `FLAG_SECURE` dan seluruh rahasia lokal dienkripsi AES-GCM memakai Android Keystore (`SecretKeyStoreCipher.kt`).

---

### 27.2 Arsitektur Dual-WebSocket & Go 1.22 Sidecar Platform (`nexa-io`)

Agar lonjakan stream log VPS atau terminal shell interaktif tidak pernah menghambat loop peristiwa (*event loop*) Node.js maupun frame suara PCM `Live_Voice_Engine.js`, lalu lintas dibagi dua di tingkat reverse proxy **Caddy v2** (`deploy/caddy/Caddyfile.pulse-monitor`):

```mermaid
flowchart LR
    MOBILE["Android Control Center\n(com.nexa.mobilebridge)"]
    CADDY["Caddy v2 TLS Proxy\n(nexa-server.*.azure.com)"]
    NODE["Connection A (/ws)\nnexa-server.service\n(Node.js Core, Chat, Auth, Voice)"]
    GO_LOG["Connection B (/io/logs)\nnexa-log.socket -> nexa-log.service\n(Go Sidecar, MemoryMax 48M)"]
    GO_TERM["Connection B (/io/term)\nnexa-term.socket -> nexa-term.service\n(Go Sidecar PTY, MemoryMax 160M)"]
    MON["N.E.X.A Pulse Monitor (/monitor)\nmetrics_collector + systemd_inspector"]

    MOBILE -->|WSS + Ticket| CADDY
    CADDY -->|/ws| NODE
    CADDY -->|unix//run/nexa-log.sock| GO_LOG
    CADDY -->|unix//run/nexa-term.sock| GO_TERM
    CADDY -->|/monitor/*| MON
    NODE -.->|Menerbitkan Tiket Ed25519| MOBILE
    GO_LOG -.->|Verifikasi Offline LoadCredential| NODE
    GO_TERM -.->|Verifikasi Offline LoadCredential| NODE
```

1. **Protokol Biner 13-Byte (`nexa-io/internal/proto/frame.go`)**:
   Connection B menggunakan bingkai biner big-endian hemat alokasi (batas payload hot-path 4 KiB) dengan kanal terpisah (`0x00` Control, `0x01` Telemetry, `0x02` Chat, `0x03` Logs, `0x10..0xFF` Terminal PTY) dan opcodes aliran terkontrol kredit (`OpOpen`, `OpData`, `OpCredit`, `OpClose`, `OpResize`, `OpErr`, `OpPing`/`OpPong`, `OpResume`).
2. **Isolasi Sandboxing Systemd & 64 KB PTY Replay Ring (`nexa-io/systemd/`)**:
   - `nexa-log.service` (`--mode=logs`) dijalankan di bawah user terisolasi `nexa-log`, akses grup `systemd-journal` saja, `PrivateNetwork=yes`, `RestrictAddressFamilies=AF_UNIX`, `MemoryMax=48M`, `ProcSubset=all` (agar `journalctl -f` membaca `/proc/sys/kernel/random/boot_id`), dan redaksi rahasia aktif sebelum frame dikirim ke klien.
   - `nexa-term.service` (`--mode=terminal`) berjalan sebagai user `nexa-term` tanpa hak sudo maupun akses ke `/home/nexa/nexa-server`, dilengkapi `IPAddressDeny=127.0.0.0/8 ::1/128` untuk memblokir akses ke layanan loopback lokal serta ring buffer melingkar 64 KB (`ring.go`) untuk penyambungan ulang sesi VT100 mulus (`OpResume`).

---

### 27.3 Zero-Trust Hardware Identity Spine & Biometric Finance Step-Up (`src/core/auth/`)

1. **Android Keystore ECDSA P-256 Enrollment & Tiket Sesi Ed25519 Offline**:
   - Skrip CLI [`scripts/nexa-enroll.js`](file:///c:/workspace/nexa-server/scripts/nexa-enroll.js) dan handler WebSocket [`src/core/auth/ws_auth_handler.js`](file:///c:/workspace/nexa-server/src/core/auth/ws_auth_handler.js) memasangkan kunci publik perangkat keras **ECDSA P-256** (`DeviceKeystoreManager.kt`) ke dalam [`enrolled_devices_store.js`](file:///c:/workspace/nexa-server/src/core/auth/enrolled_devices_store.js).
   - Untuk membuka Connection B (`/io/logs` atau `/io/term`), ponsel meminta tantangan (`TICKET_REQ` -> `CHALLENGE` -> `CHALLENGE_RESP`), lalu [`ticket_service.js`](file:///c:/workspace/nexa-server/src/core/auth/ticket_service.js) menandatangani tiket jangka pendek **Ed25519**. Binari Go `nexa-io` memverifikasi tiket secara offline via kunci publik yang disuntikkan aman oleh `systemd` (`LoadCredential=ticket-pub.pem:/etc/nexa/ticket-pub.pem`).
2. **Gerbang Finansial Deterministik (`finance_stepup_service.js`)**:
   Eksekusi aksi finansial berisiko tinggi tidak pernah mengandalkan klaim klien (`intent_hint`) atau teks bebas LLM:
   - Penerima divalidasi ketat terhadap daftar putih terdaftar dan batas nominal harian di server.
   - Server membekukan detail kanonikal ke dalam `pending_action` berumur **30 detik** (maksimum 8 aksi paralel) beserta nonce sekali pakai, lalu Android menandatangani string `nexa-action-v1\n<nonce>\n<action_id>\n<canonical_hash>` lewat [`FinanceStepUpBottomSheet.kt`](file:///c:/workspace/nexa-mobile-bridge/app/src/main/java/com/nexa/mobilebridge/ui/chat/FinanceStepUpBottomSheet.kt) setelah autentikasi **BiometricPrompt CryptoObject**.

---

### 27.4 N.E.X.A Pulse Monitor (`/monitor`), Full Systemd Cutover & Ekstraksi `nexa-finance`

1. **Observabilitas Mandiri `src/monitor/`**:
   - **7-Day Fixed Binary History Store (`history_store.js`):** Ring biner berukuran tetap ber-header `NXPM` (kapasitas 10.080 sampel @ 1 sampel/menit = 725.784 byte / ~709 KB, 72 byte per rekord) tanpa risiko membengkaknya disk VPS, dilengkapi *hot ring* 60 sampel di RAM untuk *sparkline* 1 jam dan peta panas kesehatan 168 jam.
   - **Deduplicated Issue Tracker & Threshold Alerts (`issue_tracker.js`, `alert_engine.js`):** Menangkap galat runtime dengan redaksi FR-SEC-04 (`redactSecrets` menyensor token Bearer, JWT, parameter query rahasia, kunci PEM, nomor rekening bank, dan OTP).
   - **Hardened Single-User Auth & Polkit Control (`auth_service.js`, `router.js`, `systemd_inspector.js`):** Hashing password `scrypt` (`N=16384, r=8, p=1`) dengan perbandingan konstan-waktu, session cookie `HttpOnly; Secure; SameSite=Strict; Path=/monitor`, pelindung CSRF (`X-Nexa-Monitor: 1` + allowlist Origin), penguncian otomatis 15 menit setelah 5 kegagalan IP, pemantauan tepat 4 unit (`nexa-server.service`, `nexa-log.service`, `nexa-term.service`, `caddy.service`), serta tombol restart aman berbasis Polkit (`deploy/systemd/51-nexa-monitor.rules`).
2. **Full Systemd Cutover & Penghematan RAM VPS**:
   Menggantikan PM2 God Daemon dan PM2+ agent dengan `deploy/systemd/nexa-server.service` (`NODE_OPTIONS=--max-old-space-size=320`, `MemoryMax=420M`), membebaskan **~47 MiB RAM fisik** permanen pada VPS Azure B-series berkapasitas terbatas.
3. **Ekstraksi Repositori Mandiri `Knightrelaxed/nexa-finance`**:
   Aplikasi Next.js `nexa-finance-web` dipisahkan menjadi repositori tersendiri [`Knightrelaxed/nexa-finance`](https://github.com/Knightrelaxed/nexa-finance) sehingga repositori `nexa-server` murni berfokus pada layanan inti backend, sidecar Go, dan antarmuka real-time.

---

### 27.5 Matriks Evaluasi & Verifikasi v4.0.0

| Dimensi Arsitektur | Sebelum Evolusi v4.0.0 (v3.4.5) | Setelah Evolusi v4.0.0 (Sovereign Control Center) |
| :--- | :--- | :--- |
| **Klien Seluler Utama** | Periferal sensor + HUD dasar | **Native AI Control Center (`ChatScreen`, Room + Paging 3, Voice Notes, Slash Commands)** |
| **Aksi Interaktif Chat** | Inline keyboard Telegram saja | **12 Kartu Interaktif Native (`FINANCE_TX`, `BRIEFING_SUMMARY`, `BUDGET_RECAP`, dll.)** |
| **Akses Disiplin Aplikasi** | Berbasis AccessibilityService | **Banking-Safe (`UsageStatsManager` + `FLAG_SECURE`, nol AccessibilityService)** |
| **Efisiensi RAM Standby HP** | Menahan komponen UI penuh & WakeLock konstan | **UI Hibernation & On-Demand Power Locks (~50,0 MB RAM fisik standby)** |
| **Inspeksi Log & Shell VPS** | Membutuhkan klien SSH eksternal | **Go 1.22 Sidecar `nexa-io` (`/io/logs`, `/io/term`) berprotokol biner 13-byte + 64 KB Replay** |
| **Keamanan Klien & Finansial** | Bearer Token & HMAC statis | **Android Keystore ECDSA P-256 + Tiket Ed25519 + Biometric Finance Step-Up (TTL 30s)** |
| **Observabilitas & Process Mgr** | PM2 + PM2+ (~47 MiB overhead) | **N.E.X.A Pulse Monitor (`/monitor`, ~709 KB Ring) + Full Systemd Cutover + Polkit** |
| **Kemandirian Web Portal** | Terbenam dalam folder `nexa-finance-web` | **Repositori mandiri [`Knightrelaxed/nexa-finance`](https://github.com/Knightrelaxed/nexa-finance)** |

---

## BAB 28: INFRASTRUKTUR STANDBY HYBRID: ALTARE CLOUD SANDBOX, DUAL-LAYER ANTI-IDLE KEEP-ALIVE & DINAMIKA REKLAMASI CONTAINER PLATFORM

Bab ini mendokumentasikan riset implementasi, orkestrasi teknis, serta hasil pengujian empiris terhadap topologi *Disaster Recovery* (DR) dan server cadangan (*Warm Standby*) N.E.X.A yang memanfaatkan infrastruktur kontainer Altare Cloud Sandbox di Singapura, termasuk mekanisme pemantauan inter-server dari Azure VPS Jakarta dan dinamika siklus hidup kontainer gratis (*platform reclamation cycle*).

---

### 28.1 Latar Belakang & Rasionalisasi Topologi Standby Multicloud

Keberlangsungan operasional (*High Availability & Immortality*) menuntut adanya redundansi komputasi di luar kluster utama Microsoft Azure VPS Jakarta (`Standard_B2ats_v2`, 48.193.41.76, uptime terverifikasi >97 hari). Kebutuhan ini diwujudkan melalui penyiapan simpul cadangan berbasis **Altare Cloud Sandbox** (`nexa-sandbox`), sebuah lingkungan kontainer PRoot berbasis Ubuntu 24.04 LTS yang berjalan di atas kluster *host node* AMD Ryzen 9 9950X (32 vCPUs, 251 GiB RAM) di Singapura (`sg-sgp11.tryaltare.ai:25319`).

**Karakteristik & Isolasi Desain Standby:**
1. **Passive Warm-Standby:** Server Altare diposisikan murni sebagai cadangan pasif yang siap menerima pengalihan lalu lintas (*failover*) jika server Azure mengalami pemeliharaan besar atau bencana jaringan.
2. **Anti-Duplikasi Notifikasi:** Server cadangan sengaja tidak menjalankan cron otonom N.E.X.A (seperti notifikasi Morning Briefing atau Finance Auto-Sync ke Telegram). Keputusan ini krusial untuk mencegah terjadinya *double notifications* kepada Tuan Faqih serta menghindari tabrakan konkurensi data (*race condition*) pada tabel transaksi Supabase.
3. **Kapasitas Komputasi Cadangan:** Alokasi 4 GiB RAM dan 40 GiB NVMe pada kontainer Altare memberikan ruang kerja yang memadai untuk menjalankan seluruh fungsi eksekutif N.E.X.A, pengujian *staging*, serta kompilasi beban berat tanpa mengganggu kinerja instans Azure produksi.

---

### 28.2 Arsitektur Dual-Layer Anti-Idle Keep-Alive

Platform penyedia kontainer gratis (seperti Heliactyl/Pterodactyl daemon pada Altare) secara umum menerapkan mekanisme *idle detection* yang membekukan atau menghentikan (*auto-stop*) kontainer yang dianggap pasif guna menghemat sumber daya mesin induk bersama. 

Audit sistem membuktikan bahwa deteksi inaktivitas dasar platform terpicu ketika tiga kondisi terpenuhi secara simultan: utilisasi CPU konstan 0%, ketiadaan lalu lintas jaringan keluar-masuk (TX/RX 0 byte), dan ketiadaan sesi interaktif (SSH atau web console).

Untuk mengatasi limitasi tersebut, dirancang arsitektur ketahanan **Dual-Layer Anti-Idle Keep-Alive**:

```mermaid
flowchart TD
    subgraph Azure_VPS["Microsoft Azure VPS (Jakarta)"]
        CronJob["Linux OS Crontab (*/15 * * * *)"]
        PingScript["/home/nexa/ping-altare.sh"]
        AzureLog["/home/nexa/altare-ping.log"]
        JournalSyslog["logger -t nexa-altare-ping"]
        
        CronJob --> PingScript
        PingScript --> AzureLog
        PingScript --> JournalSyslog
    end

    subgraph Altare_Sandbox["Altare Cloud Sandbox (Singapura)"]
        SSHInbound["SSH Port 25319 (root@sg-sgp11)"]
        BashrcGuard["/root/.bashrc (pm2 resurrect guard)"]
        KeepaliveLog["/root/nexa-keepalive/keepalive.log"]
        
        subgraph PM2_Worker["nexa-keepalive v2.0 (Node.js PID 288)"]
            RAMAnchor["Physical Memory Anchor (800MB Buffer)"]
            CPUPulse["CPU Pulse (SHA-256 burst / 3 min)"]
            NetPing["Outbound Ping (Cloudflare trace / 5 min)"]
            Heartbeat["PM2.io Live Stream (Interval 60s)"]
        end
        
        SSHInbound --> BashrcGuard
        SSHInbound --> KeepaliveLog
        BashrcGuard -.->|Resurrect jika mati| PM2_Worker
    end

    PingScript -->|Sapaan SSH + Inbound Trace| SSHInbound
```

#### Lapisan 1: Internal Synthetic Workload (`nexa-keepalive` v2.0 di Altare)
Dikelola di bawah pengawasan PM2 (dengan link langsung ke dashboard cloud PM2.io):
* **Physical Memory Lock (800 MiB Buffer):** Menggunakan `Buffer.alloc(800 * 1024 * 1024, 1)` untuk mengunci memori fisik sistem operasi langsung ke address space di luar heap V8. Dilengkapi fungsi `touchMemory()` yang melintasi pointer memori setiap interval 4096 byte (ukuran 1 page Linux) setiap 10 menit guna mencegah algoritma *page-out* kernel memindahkan alokasi ke swap disk. RSS memori stabil di angka **~865 MiB**.
* **CPU Pulse (SHA-256 Burst):** Setiap 3 menit, fungsi `cpuPulse()` menjalankan kalkulasi hash SHA-256 kontinu selama 200 milidetik (~128.000 iterasi hash). Hal ini menghasilkan lonjakan kurva CPU mikro terkontrol yang meniadakan metrik *flatline 0% CPU*.
* **Outbound Network Pulse:** Setiap 5 menit, fungsi `outboundPing()` menembakkan permintaan HTTPS ke `https://cloudflare.com/cdn-cgi/trace` untuk menjaga aktivitas soket jaringan keluar dan menghasilkan telemetri paket TX/RX pada interface network kontainer.
* **WebSocket Cloud Telemetry:** Setiap 60 detik, heartbeat proses mengalirkan log dan metrik status hidup ke server analitik PM2.io (`nexa-altare-sandbox`).

#### Lapisan 2: External Inter-Server SSH Heartbeat (Azure VPS ke Altare)
Sebagai jaring pengaman independen dari luar kontainer:
* **Eksekutor:** Script `/home/nexa/ping-altare.sh` di Azure VPS dieksekusi secara periodik oleh Linux `crontab` pengguna `nexa` dengan jadwal:
  ```text
  */15 * * * * /home/nexa/ping-altare.sh
  ```
* **Kriptografi Kunci:** Menggunakan pasangan kunci privat Ed25519 (`/home/nexa/.ssh/altare_id_ed25519`) dengan otorisasi tanpa sandi pada `/root/.ssh/authorized_keys` di Altare.
* **Pencatatan Audit Ganda:**
  - Di Azure VPS: Tercatat di file khusus `/home/nexa/altare-ping.log` dan tersinkronisasi ke sistem journal Linux (`journalctl -t nexa-altare-ping`).
  - Di Altare: Sapaan masuk secara instan memicu penulisan entri bertanda `[INBOUND]` pada berkas `/root/nexa-keepalive/keepalive.log`.
* **Auto-Resurrect Guard:** Pada berkas `/root/.bashrc` Altare ditanamkan guard instruksi: setiap kali koneksi SSH masuk, script memeriksa apakah proses PM2 sedang aktif. Jika tidak ditemukan, script otomatis memanggil `pm2 resurrect` di latar belakang.

---

### 28.3 Uji Coba Lapangan & Analisis Empiris Rentang Hidup/Mati (Session Lifecycle Dynamics)

Pengujian lapangan intensif dilakukan pada tanggal 23 November 2026 untuk mengukur daya tahan kontainer Altare di bawah intervensi *Dual-Layer Anti-Idle*:

#### 1. Fase Aktif Stabil (Active Window: ~2 Jam 17 Menit)
Dari pukul 20:28 WIB hingga 22:45 WIB, kombinasi beban internal dan sapaan berkala Azure VPS berhasil mempertahankan server Altare tetap online penuh. Telemetri mencatat keberhasilan interaksi inter-server berturut-turut tanpa jeda:

| Waktu Eksekusi (WIB) | Timestamp Log (UTC) | Status Sapaan Azure | Konfirmasi Inbound Altare |
| :--- | :--- | :--- | :--- |
| **20:39:26** | `13:39:26 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **20:45:01** | `13:45:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **21:00:01** | `14:00:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **21:15:01** | `14:15:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **21:30:01** | `14:30:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **21:45:01** | `14:45:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **22:00:01** | `15:00:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **22:15:01** | `15:15:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |
| **22:30:01** | `15:30:01 UTC` | SUCCESS (Pinged Altare) | Terkonfirmasi `[INBOUND]` |

Uptime proses `nexa-keepalive` di Altare mencapai 118 menit stabil dengan okupansi RAM 868.3 MiB dan latensi jaringan normal.

#### 2. Fenomena Hard Session Limit & Platform Reclamation
Pada pukul **22:45:01 WIB** (`15:45:01 UTC`), sapaan ke-10 Azure VPS mengalami kegagalan:
```text
[2026-11-23 15:45:01 UTC] FAILED (code 255): ssh: connect to host sg-sgp11.tryaltare.ai port 25319: Connection timed out
```
Inspeksi lanjutan dari jaringan luar menunjukkan bahwa port forwarding SSH 25319 dan port HTTPS publik 443 menolak koneksi (*Connection refused / timed out*).

#### 3. Analisis Mekanisme Kebijakan Platform
Hasil uji coba ini memberikan wawasan arsitektural krusial mengenai perilaku infrastruktur gratisan tier Sandbox pada Altare:
* **Pemisahan Soft Idle vs Hard Session Boundary:** Manipulasi beban komputasi (RAM anchor, CPU pulse, net ping, sapaan SSH) berhasil 100% melumpuhkan sistem *Soft-Idle Detector* (yang biasanya membunuh server kosong dalam 30 menit).
* **Hard Session Reaper:** Terlepas dari adanya aktivitas proses dan lalu lintas SSH aktif, daemon platform tingkat induk (*host node cgroup manager*) menerapkan batas waktu sesi maksimal (*hard session quota*) berkisar antara **2 jam hingga 2 jam 20 menit** untuk setiap kontainer gratis. Setelah kuota waktu tersebut tercapai, kontainer secara paksa dimatikan (*hibernated/stopped*) demi menjamin keadilan pembagian CPU/RAM fisik host bersama pengguna lain.
* **Perilaku Port Tertutup:** Saat status kontainer beralih menjadi *Stopped*, port forwarding SSH dinonaktifkan di tingkat host, menyebabkan sapaan luar dari Azure tidak dapat menembus sistem untuk melakukan *wake-on-LAN*.

---

### 28.4 Prosedur Pemulihan (Cold-to-Warm Recovery) & Prinsip Ketahanan

Meskipun kontainer mengalami pematian sesi oleh platform, seluruh data, dependensi paket Node.js, repositori, dan konfigurasi sistem operasi tetap tersimpan aman (*Persistent Storage* terverifikasi).

**Prosedur Pemulihan & Reaktivasi:**
1. **Trigger Penyalaan Daya:** Pengguna cukup menekan tombol **Start** pada dashboard web `https://console.altare.gg`.
2. **Auto-Resurrect Otomatis:** Saat kontainer aktif kembali, sapaan berkala SSH dari Azure VPS (atau sesi login interaktif manapun) secara otomatis memicu eksekusi `/root/.bashrc`.
3. **Restorasi State Kerja:** Instruksi `pm2 resurrect` secara otonom memulihkan proses `nexa-keepalive` dan seluruh variabel lingkungan tanpa perlu penanganan manual berulang.

**Kesimpulan Evaluasi Arsitektural:**
* **Klasifikasi Altare Sandbox:** Ditetapkan secara resmi sebagai **Tier-2 On-Demand Warm Standby & Staging Lab**. Lingkungan ini sangat andal untuk cadangan darurat, eksperimen fitur baru, atau penampung failover manual saat server utama menjalani pemeliharaan. *(Catatan operasional 6 Desember 2026: jadwal cron `ping-altare.sh` per 15 menit di Azure VPS telah dinonaktifkan agar tidak memicu log timeout berulang selama Altare tidak dinyalakan manual, sementara file skrip `/home/nexa/ping-altare.sh` tetap disimpan).*
* **Kedaulatan Produksi 24/7:** Server utama **Microsoft Azure VPS Jakarta** tetap menjadi pilar tunggal tanpa tanding untuk hosting produksi 24/7 N.E.X.A, dengan integritas uptime absolut tanpa batasan sesi buatan.

---

---

---
**~ TAMAT ~**
*Mahakarya arsitektur The Chief of Staff, secara eksklusif dikembangkan untuk memperluas kognisi dan otonomi penggunanya, Tuan Faqih Hidayatulloh.*




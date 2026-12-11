# Google Workspace API 2027 Policy, MCP Mandate, & Quota Mitigation Plan

**Dokumen Perencanaan Teknis, Mitigasi Kuota, & Kepatuhan Arsitektur Google Workspace N.E.X.A**  
*Tanggal: 25 November 2026*  
*GCP Project Terdampak: `nexa-core-495208`*  
*Sumber Pemicu: Email Resmi Google Cloud — `[Pricing Update] Changes to Google Workspace API usage limits starting Feb 2027 and new AI policies` (diterima 25 Nov 2026)*  
*Status: Action Plan / Persiapan Sebelum Enforcement 1 Februari 2027 & 1 April 2027*

---

## 1. Ringkasan Kebijakan Baru Google Cloud

Google memperkenalkan model penggunaan terstandarisasi (*standardized usage model*), dua tier kuota, kewajiban penggunaan **Model Context Protocol (MCP)** untuk AI agent, serta addendum kebijakan AI baru untuk proyek yang mengakses layanan Google Workspace (dimulai dari **Gmail, Google Drive, dan Google Calendar**, diikuti layanan lainnya).

### 1.1 Dua Tier Penggunaan (Usage Tiers)

| Tier | Biaya & Billing | Batas Kuota | Catatan Penting |
|---|---|---|---|
| **Standard Tier** *(Default)* | **Rp 0 (Gratis)** — tidak wajib Google Cloud Billing | **5.000 request / hari / project / produk** (berdasarkan dokumentasi Google Workspace developer tools / MCP servers) | Jika tidak mengambil tindakan apa pun sebelum **1 April 2027**, project `nexa-core-495208` otomatis menggunakan rate limit Standard Tier tanpa biaya tambahan |
| **Scaled Tier** | Berbayar untuk pemakaian di atas jatah gratis harian (mulai ditagih **1 April 2027**) | Di atas batas Standard Tier | Wajib dipilih untuk pengajuan kenaikan kuota baru sejak **24 November 2026** |

### 1.2 Timeline & Milestone Penegakan

| Tanggal | Perubahan yang Berlaku |
|---|---|
| **24 November 2026** | Pemberlakuan dua tier (**Standard** vs **Scaled**) mulai dari **Gmail, Drive, dan Calendar**; permintaan kenaikan kuota baru mewajibkan Scaled Tier. |
| **1 Februari 2027** | **Technical Enforcement Mandat MCP:** AI agent / akses agentic wajib menggunakan **Google Workspace MCP servers** (atau Workspace CLI), bukan memanggil Workspace REST API secara langsung. Trafik agent yang tetap memanggil REST API langsung akan di-throttle ketat ke batas Standard Tier. |
| **1 April 2027** | **Billing & Quota Enforcement:** Penagihan Scaled Tier dimulai untuk penggunaan di atas jatah gratis harian. Project tanpa aksi opt-in otomatis dikunci ke batas Standard Tier (gratis). |
| **Desember 2027** | Pengecualian Google Cloud Support variable fee untuk Workspace API berakhir (jika menggunakan paket Support berbayar). |

### 1.3 Mandat MCP & Workspace AI Tools Addendum

1. **MCP Requirement:** Akses ke data Workspace yang dilakukan oleh *AI agents or similar access tools* wajib melalui Google Workspace MCP servers resmi (`https://<product>mcp.googleapis.com/mcp/v1` atau via Workspace CLI), bukan panggilan REST API langsung.
2. **Workspace AI Tools Addendum:**
   * Melarang penggunaan AI agent untuk *scraping* Workspace API.
   * Melarang penyimpanan data turunan dari Workspace API dalam jangka waktu lama (*"storing certain data derived from use of Workspace APIs for extended periods of time"*) yang menimbulkan risiko keamanan/privasi.
   * Melarang pemakaian data Workspace untuk melatih model AI atau menyamarkan trafik agent agar tampak seperti trafik non-agentic.

---

## 2. Peta Penggunaan Google API di `nexa-server` Saat Ini

### 2.1 Autentikasi Terpusat
* **`src/infrastructure/Google_Master_Client.js`**: Singleton OAuth 2.0 (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_MASTER_REFRESH_TOKEN`) dengan 14 scope penuh (`scripts/generate_google_master_token.js`).
* **Fallback Legacy & Service Account**: `GMAIL_REFRESH_TOKEN`, `TASKS_REFRESH_TOKEN`, `GOOGLE_DRIVE_REFRESH_TOKEN`, serta Service Account (`GOOGLE_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_PRIVATE_KEY`) di `src/infrastructure/Google_Workspace.js`.

### 2.2 Modul Workspace yang Aktif

| Layanan Google | File Infrastruktur | Konsumen Domain / Handler / Cron |
|---|---|---|
| **Gmail (`gmail v1`)** | `src/infrastructure/Gmail_Client.js` | `src/domain/finance/Finance_Email_Sync.js` (cron `*/3 * * * *` & Pub/Sub `POST /webhook/gmail` via `src/interfaces/gmail/adapter.js`), `src/interfaces/common/handlers/email_handler.js`, `src/core/Live_Tool_Registry.js` |
| **Google Calendar (`calendar v3`)** | `src/infrastructure/Google_Workspace.js` | `src/domain/Agenda_Manager.js`, `src/interfaces/common/handlers/calendar_handler.js`, `src/core/Live_Tool_Registry.js`, `src/domain/Intelligence_Brief.js`, `src/interfaces/cron.js` (Proximity Alert tiap 10 menit, Morning Briefing `05:30`, Tomorrow Prep `21:00`) |
| **Google Drive (`drive v3` & `v2`)** | `src/infrastructure/Google_Workspace.js` | `src/interfaces/telegram/vault_handler.js` (`/vault` upload ke `GOOGLE_VAULT_FOLDER_ID`), `src/interfaces/common/handlers/database_handler.js` (`deleteAllVaultFiles`), helper `extractOcrTextViaDriveOcr()` |
| **Google Docs (`docs v1`)** | `src/infrastructure/Google_Workspace.js` | `src/interfaces/common/handlers/memory_handler.js` (`2ND_BRAIN` sync ke `GOOGLE_DOCS_IDEA_ID`) |
| **Google Tasks (`tasks v1`)** | `src/infrastructure/Google_Tasks.js` | `src/domain/Task_Manager.js`, `src/interfaces/common/handlers/task_handler.js`, `src/core/Live_Tool_Registry.js`, `src/interfaces/cron.js` (`05:30`, `07:00`, `12:00`, `21:00`) |

### 2.3 Client Google yang Terdaftar Namun Belum Dipanggil Aktif
* `getSheets()`, `getSlides()`, `getPeople()`, `getYouTube()` diekspor di `src/infrastructure/Google_Master_Client.js` (beserta `GOOGLE_SHEET_ID` di `src/config/env.js`), tetapi belum memiliki caller di domain/handler mana pun.
* Flag `with_meet` di `src/domain/Agenda_Manager.js` belum memanggil `conferenceData` / Google Meet API.

### 2.4 Google API Non-Workspace (Tidak Termasuk Policy Workspace MCP Ini)
* **Gemini LLM & Embedding**: `@google/generative-ai` & `generativelanguage.googleapis.com` (`Fallback_Engine.js`, `Vision_Engine.js`, `Voice_Engine.js`, `gemini_vector_cache.js`).
* **Gemini Multimodal Live Voice**: WebSocket `BidiGenerateContent` (`Live_Voice_Engine.js`).
* **Google Search & Google Maps (via Serper)**: `google.serper.dev/search` & `google.serper.dev/maps` (`Web_Search.js`, `Location_Engine.js`).

---

## 3. Audit Dampak Terhadap `nexa-server`

### 🔴 Dampak #1 (Kritis): Pemborosan Kuota Gmail Polling Melebihi 5.000 Req/Hari
Walaupun perhitungan lama di `docs/GOOGLE_MASTER_OAUTH2_ARCHITECTURE_PLAN.md` mengasumsikan `480` request/hari, **implementasi aktual di kode jauh lebih besar**:
1. Cron `finance_auto_sync` berjalan tiap **3 menit** (`480 kali/hari`) di `src/interfaces/cron.js`.
2. `Finance_Email_Sync.js` memanggil `gmailClient.getLatestEmails('(from:noreply.livin@bankmandiri.co.id OR from:noreply@jago.com) newer_than:4d', 20)`.
3. Di `Gmail_Client.js`, setiap panggilan melakukan:
   * `1` request `users.messages.list`
   * Diikuti loop `users.messages.get({ format: 'full' })` untuk **setiap pesan yang ditemukan** — termasuk pesan yang sudah diproses dan tercatat di `nexa_finance_dedup` pada poll sebelumnya!
4. **Estimasi konsumsi riil per hari:**
   * Dengan **10 email** dalam window 4 hari: `480 × (1 + 10) = 5.280 request/hari` (**sudah melewati batas Standard Tier 5.000/hari**).
   * Dengan **20 email** (`maxResults`): `480 × (1 + 20) = 10.080 request/hari` (**>2x lipat batas gratis**).

**Perkiraan Konsumsi Layanan Lain:**
* **Google Calendar:** ~144 request/hari dari Event Proximity Alert (`*/10 * * * *`) + beberapa puluh dari briefing/chat = **~150–250 request/hari** (aman jauh di bawah 5.000/hari).
* **Google Drive & Docs:** on-demand saat `/vault` dan `2ND_BRAIN` = **puluhan request/hari** (aman).
* **Google Tasks:** puluhan–ratusan request/hari (aman).

---

### 🟡 Dampak #2 (Strategis): Mandat Migrasi Jalur AI Agent ke MCP (Deadline: 1 Feb 2027)
Seluruh modul `nexa-server` saat ini memakai **REST API langsung via `googleapis`**.
* **Jalur non-agentic / cron deterministik** (`finance_auto_sync` regex parser, proximity alert, overdue task reminder) tetap merupakan otomasi aplikasi biasa.
* **Jalur agentic** (`AI_Router` → `Agenda_Manager` / `email_handler` / `memory_handler` / `Task_Manager`, serta function calling Gemini Live di `src/core/Live_Tool_Registry.js`) adalah jalur di mana model AI memutuskan membaca/menulis data Workspace.
* Mulai **1 Februari 2027**, jalur AI agent yang tetap memakai REST API langsung berisiko terkena throttling ketat atau penolakan kebijakan oleh Google.

---

### 🟢 Dampak #3: Kepatuhan *Workspace AI Tools Addendum* & Biaya
1. **Biaya:** Selama `nexa-core-495208` tetap di **Standard Tier** (tanpa opt-in Scaled Tier), biaya tetap **Rp 0**.
2. **Retensi Data:**
   * `nexa-server` beroperasi untuk akun pribadi Tuan sendiri (bukan multi-tenant SaaS) dan tidak melakukan fine-tuning/training model dari data Gmail/Drive/Calendar.
   * Working memory Calendar/Tasks hanya hidup di RAM; tabel `nexa_finance_dedup` otomatis dipangkas lewat `cleanupOldFinanceDedup(7)`.
   * **Aturan wajib ke depan:** Jangan menyimpan salinan mentah body email Gmail atau dokumen Drive secara permanen di tabel memori AI (`nexa_chat_memories`, `nexa_2nd_brain`, atau `facts_vectors.json`), kecuali ringkasan transaksi terstruktur yang memang dicatat pengguna atau arsip yang diunggah eksplisit oleh pengguna.

---

### 🟠 Temuan Tambahan Saat Audit Kode (Tech Debt Terkait Google API)
1. **Bug argumen terbalik di Live Voice Gmail** (`src/core/Live_Tool_Registry.js` ~line 1204): memanggil `gmailClient.getLatestEmails(limit, kw)`, padahal signature di `src/infrastructure/Gmail_Client.js` adalah `getLatestEmails(query = '', maxResults = 5)`.
2. **Inkonsistensi Retry & Circuit Breaker:** `Google_Master_Client.js` sudah mengekspor `withRetry()` dan `handleAuthError()`, tetapi `Google_Workspace.js` dan `Google_Tasks.js` belum memakainya.
3. **Pesan Alert Lama di `Gmail_Client.js` (~line 135):** masih menyebut instruksi lawas (`node generate_token.js` dan `HF Secrets`).

---

## 4. Rencana Aksi & Checklist Implementasi

### Fase 1 — Segera (Minggu Ini, Tanpa Biaya)
- [ ] **Verifikasi Dashboard GCP:** Buka *Workspace API usage developer dashboard* pada email notifikasi untuk project **`nexa-core-495208`**, cek grafik konsumsi harian Gmail, Calendar, dan Drive.
- [ ] **Pastikan Tetap di Standard Tier:** Jangan mengaitkan/mengaktifkan Scaled Tier agar tidak ada potensi tagihan per 1 April 2027.
- [ ] **Optimasi Kuota Gmail Polling (Prioritas Tinggi):**
  * Pisahkan `listMessageIds()` dan `getMessageById()` di `Gmail_Client.js`, atau tambahkan filter `knownIds` / cek `nexa_finance_dedup` (`gmail_<id>`) + cache in-memory `seenMessageIds` **sebelum** memanggil `users.messages.get()`.
  * Target: menekan konsumsi Gmail dari **~5.000–10.080 req/hari** menjadi **~480 req/hari** (di bawah 10% kuota gratis).
  * Opsional: verifikasi `POST /webhook/gmail` (Pub/Sub push) berjalan stabil sehingga interval cron fallback bisa diperpanjang (misal `*/10` atau `*/15`) tanpa kehilangan kecepatan real-time.
- [ ] **Perbaiki Bug Kecil yang Ditemukan:**
  * Perbaiki urutan parameter `gmailClient.getLatestEmails(kw || '', limit)` di `src/core/Live_Tool_Registry.js`.
  * Perbarui pesan `invalid_grant` di `src/infrastructure/Gmail_Client.js` agar mengarah ke `scripts/generate_google_master_token.js` & `.env` VPS.

### Fase 2 — Persiapan Kepatuhan AI & MCP (Desember 2026 – Januari 2027, Sebelum 1 Feb 2027)
- [ ] **Review Dokumen Resmi:** Baca *Workspace AI Tools Addendum* dan dokumentasi *Configure the Google Workspace MCP servers* dari Google Cloud.
- [ ] **Evaluasi Integrasi Google Workspace MCP Client di `nexa-server`:**
  * Uji koneksi dari VPS ke endpoint MCP resmi Google Workspace (Gmail, Calendar, Drive, Docs, Tasks) menggunakan OAuth client `nexa-core-495208`.
  * Rencanakan abstraksi adaptor pada jalur **AI Agent** (`Live_Tool_Registry.js` dan handler `email_handler.js` / `calendar_handler.js` / `memory_handler.js` / `task_handler.js`) agar pemanggilan oleh AI agent berjalan melalui MCP server resmi.
  * Pertahankan jalur cron deterministik (`Finance_Email_Sync.js` dengan `seenMessageIds` dedup) tetap ringan dan berada jauh di bawah batas Standard Tier.
- [ ] **Audit Kepatuhan Penyimpanan Data AI:** Pastikan tidak ada fitur baru yang menyalin isi penuh email Gmail atau isi file Drive ke `nexa_chat_memories` / vector cache jangka panjang.

### Fase 3 — Verifikasi Akhir (Januari & April 2027)
- [ ] **Pra-Enforcement (Akhir Jan 2027):** Pastikan tidak ada error `429` / throttling di log monitor `/monitor` dan seluruh fitur Calendar, Tasks, Gmail, Drive Vault, serta 2nd Brain berjalan normal.
- [ ] **Pasca-1 April 2027:** Konfirmasi tagihan Google Cloud tetap **Rp 0** dan `nexa-core-495208` beroperasi stabil di dalam batas Standard Tier.

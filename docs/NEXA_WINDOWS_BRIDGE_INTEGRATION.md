# 🖥️ N.E.X.A Windows Bridge & Live Voice Integration Specification

**Document ID:** `NEXA-WIN-INTEG-001`  
**Version:** 1.0 (Production Edition)  
**Target Hardware:** Lenovo ThinkPad X380 Yoga — Windows 11 Pro  
**Transport:** WebSocket (`/ws` atau `/ws/windows`) dengan TLS Enforced pada Remote  
**Core Modules:** [`src/core/Live_Voice_Engine.js`](../src/core/Live_Voice_Engine.js), [`src/core/Live_Tool_Registry.js`](../src/core/Live_Tool_Registry.js), [`src/interfaces/bridge/windows_bridge/`](../src/interfaces/bridge/windows_bridge/)  
**Client Repository:** [`nexa-windows-bridge`](https://github.com/Knightrelaxed/nexa-windows-bridge)  

---

## 📌 1. Executive Summary & Arsitektur Sistem

Dokumen ini merupakan **spesifikasi referensi teknis komprehensif** yang mendokumentasikan integrasi antara **N.E.X.A Server** (Cloud Cognitive Core) dan **Nexa Windows Bridge** (Native Rust Desktop Companion). Integrasi ini menghadirkan pengalaman asisten AI multimodal suara & penglihatan real-time (Gemini Live Multimodal Streaming) yang memiliki otoritas penuh untuk mengotomasi desktop Windows secara otonom dan aman.

```mermaid
flowchart TD
    User([Tuan Faqih]) <--> Hardware[Lenovo ThinkPad X380 Yoga]
    
    subgraph Windows_Bridge ["Nexa Windows Bridge (Rust / Slint / Win32)"]
        AudioDuplex["WASAPI Duplex Audio (CPAL / Sonora 48kHz / AEC3)"]
        D3D11Capture["GPU Direct3D 11 Screen Capture (1080p@1fps JPEG)"]
        GDIOverlay["Native Win32 GDI Stealth Overlay Window (Black-Screen-Immune)"]
        Win32Input["Win32 SendInput & UI Automation Snap Engine"]
        WSClient["WebSocket Client (mpsc FIFO Serial Queue)"]
    end

    Hardware <--> AudioDuplex
    Hardware --> D3D11Capture
    GDIOverlay --> Hardware
    Win32Input --> Hardware

    WSClient <==>|"WebSocket wss:// /ws (JSON Protocol)"| WSGateway

    subgraph Nexa_Server ["N.E.X.A Server Core (Node.js)"]
        WSGateway["src/interfaces/bridge/gateway.js"]
        WinBridgeClient["src/interfaces/bridge/windows_bridge/client.js"]
        LiveEngine["src/core/Live_Voice_Engine.js (Gemini Live Session)"]
        LiveRegistry["src/core/Live_Tool_Registry.js (32 Live Tools)"]
        PromptEngine["System Instruction Builder & Anti-Hallucination Guard"]
    end

    WSGateway <--> WinBridgeClient
    WinBridgeClient <--> LiveRegistry
    LiveEngine <--> LiveRegistry
    LiveEngine <--> PromptEngine
    LiveEngine <==>|"WebRTC / WSS Duplex Audio & Video Stream"| GeminiLive["Google Gemini Live Multimodal API"]
```

---

## 🏛️ 2. Protokol Komunikasi & Mekanisme Transport

### 2.1. Handshake & Autentikasi
Klien desktop Rust terhubung ke endpoint WebSocket server dengan menyertakan header:
```http
GET /ws HTTP/1.1
Host: nexa.domain.com
Upgrade: websocket
Connection: Upgrade
Authorization: Bearer <auth_token>
X-Device-Type: windows
```
- **Strict TLS Enforced:** Koneksi non-localhost mewajibkan protokol TLS (`wss://`).
- **Heartbeat & Keepalive Watchdog:** Klien mengirimkan `{"type": "PING"}` setiap 5 detik. Server membalas `{"type": "PONG"}`. Jika dalam 15 detik tidak ada aktivitas jaringan, klien otomatis memutus soket dan melakukan reconnect dengan exponential backoff (500ms hingga 10.000ms).

---

## 🛠️ 3. Katalog Lengkap Tool Otomasi Desktop (`Live_Tool_Registry.js`)

Seluruh perintah otomatisasi dieksekusi melalui fungsi `executeLiveTool` yang mendelegasikan instruksi ke klien bridge melalui amplop `EXECUTE_COMMAND`:

### 3.1. `desktopClick` (Klik Mouse Presisi & Terproteksi)
* **Deskripsi:** Melakukan klik mouse fisik pada koordinat ternormalisasi `(x, y)` skala 0–1000.
* **Parameter:**
  - `x`: Angka horizontal `0.0..=1000.0`.
  - `y`: Angka vertikal `0.0..=1000.0`.
  - `button`: `"LEFT"`, `"RIGHT"`, atau `"MIDDLE"` (default: `"LEFT"`).
  - `double_click`: `true` / `false` (default: `false`).
  - `target_hint`: Nama teks elemen (mis. `"Downloads"`, `"Simpan"`). Isi `""` untuk tombol ikon tanpa teks, thumbnail, atau area kanvas. Server **tidak lagi menebak** `target_hint` dari kalimat lisan pengguna: penebakan lama (regex pada giliran bicara terakhir) mengubah ucapan seperti *"klik tombol yang biru itu"* menjadi hint palsu `"yang biru itu"` sehingga klik ikon ditolak. Awalan seperti `folder`, `file`, `tombol`, `menu` tetap dibuang dari hint yang diberikan model.
* **Perilaku di bridge:** hint dicocokkan dengan nama kontrol, `AutomationId`, dan sinonim Indonesia–Inggris. Bila tidak ada kontrol UIA di sekitar titik (mis. `<div onClick>`), klik fisik tetap dikirim ke `(x, y)` setelah uji keamanan dan oklusi, dan hasil ditandai `hint_match: "vision_fallback"`. Elemen bernama yang tidak cocok tetap membatalkan klik (`TARGET_HINT_MISMATCH`).
* **Proteksi HUD Nexa Bridge (`is_point_inside_own_interactive_window`):**
  Jika AI salah mengira bahwa koordinat HUD kapsul mengambang (*floating pill*) Nexa Bridge adalah tombol aplikasi latar belakang, aksi otomatis ditolak secara aman (`GUARD_OWN_PROCESS`) dengan pesan error yang mengarahkan model untuk memanggil `closeWindow()`.

### 3.2. `desktopScroll` (Pengguliran Layar Pintar dengan Target Koordinat)
* **Deskripsi:** Menggulir halaman dokumen, web, atau jendela aktif ke atas atau ke bawah.
* **Parameter:**
  - `direction`: `"DOWN"` (gulir ke bawah) atau `"UP"` (gulir ke atas).
  - `amount`: Jumlah notch roda mouse (default: 3).
  - `x`: Koordinat horizontal opsional (0–1000) untuk target panel yang ingin digulir.
  - `y`: Koordinat vertikal opsional (0–1000) untuk target panel yang ingin digulir.
* **Fitur Deadzone Auto-Centering Recovery:**
  Jika `x`/`y` tidak disertakan dan kursor tertinggal di header browser / tab bar atau taskbar (batas diskalakan DPI: 200 DIP atas, 60 DIP bawah), bridge memindahkan kursor ke area konten sebelum memutar roda mouse. Posisi X dipertahankan selama masih di layar, sehingga menggulir sidebar tidak melompat ke panel tengah. `x` atau `y` boleh dikirim sendiri-sendiri. Gulir ditolak bila titik jatuh di HUD Nexa (koordinat eksplisit) atau jendela berhak Administrator (`ELEVATED_TARGET_BLOCKED`).

### 3.3. `desktopTypeText` (Pengetikan Teks Unicode Bebas Layout)
* **Deskripsi:** Mengetikkan teks secara otomatis ke input form atau dokumen aktif.
* **Parameter:**
  - `text`: String teks yang akan diketikkan.
  - `press_enter`: `true` / `false` untuk menekan tombol Enter di akhir teks.
  - `clear_first`: `true` (default) mengosongkan kolom dengan `Ctrl+A` lalu `Backspace` sebelum mengetik. Bridge benar-benar menjalankannya (sebelumnya parameter ini dikirim tetapi diabaikan sehingga teks baru menyambung ke teks lama). Isi `false` untuk menyambung di akhir teks.
* **Proteksi Terminal Konsol:** Jika jendela aktif di latar depan adalah terminal (`cmd.exe`, `powershell.exe`, `regedit.exe`, dll.), pengetikan otomatis diblokir demi keamanan sistem.

### 3.4. `desktopPressKey` (Penekanan Tombol Virtual & Shortcut)
* **Deskripsi:** Menekan tombol fungsional keyboard atau kombinasi tombol khusus.
* **Parameter:**
  - `key`: `"ENTER"`, `"SPACE"`, `"ESCAPE"`, `"TAB"`, `"BACKSPACE"`, `"CTRL+F"` (kolom cari di WhatsApp/Telegram/browser), `"CTRL+T"`, `"CTRL+W"`, `"CTRL+J"`, `"CTRL+L"`, `"CTRL+C"`, `"CTRL+V"`, `"ALT+LEFT"`, `"F5"`, `"UP"`, `"DOWN"`, `"LEFT"`, `"RIGHT"`, dll.
  - **Navigasi Chat/WebView2 (`WhatsApp`, Telegram, Discord):** Untuk mencari/membuka kontak atau grup, sistem mengutamakan pintasan `CTRL+F` -> `desktopTypeText(..., press_enter: true)` -> `DOWN`/`ENTER` sebelum klik UIA; jika UIA lambat, bridge otomatis menurunkan ke klik fisik berpenjaga Win32 + mengembalikan metadata Win32 pada `inspectScreenElements`.
  - `"CLEAR_ALL"`: mengosongkan kolom (`Ctrl+A` dilepas, lalu `Backspace`). Bila model mengirim `BACKSPACE`/`DELETE` tunggal saat Tuan meminta menghapus/membersihkan, server menaikkannya menjadi `CTRL+A+BACKSPACE`, yang di bridge juga dijalankan dua tahap.

### 3.5. `highlightElement` (Sorotan Bounding Box Visual)
* **Deskripsi:** Menyorot elemen visual di layar monitor untuk memandu pandangan pengguna.
* **Parameter:**
  - `ymin`, `xmin`, `ymax`, `xmax`: Koordinat bounding box (skala 0–1000).
  - `style`: `"BOX"`, `"RING"`, `"POINTER"`, `"SPOTLIGHT"` (default: `"BOX"`).
  - `label`: Label teks mengambang opsional.
* **Kekebalan Layar Hitam (Black Screen Immunity):**
  Menggunakan jendela native Win32 GDI Stealth Overlay Window (`WS_EX_LAYERED | WS_EX_TRANSPARENT | LWA_COLORKEY 0x00000000`) murni tanpa swapchain grafis OpenGL/Slint, menjamin transparansi 100% dan bebas dari kedipan layar hitam DWM.

### 3.6. `pointCursor` & `clearHighlights`
* **`pointCursor(x, y)`:** Menampilkan laser reticle penunjuk kursor di koordinat target.
* **`clearHighlights()`:** Menghapus seluruh sorotan aktif seketika.

### 3.7. `closeWindow` (Penutupan Jendela Aplikasi Anggun)
* **Deskripsi:** Menutup jendela aplikasi yang sedang aktif menggunakan pesan Win32 `WM_CLOSE`.
* **Keamanan & Resolusi Z-Order Otomatis:**
  - Mencegah penutupan proses kritis Windows (`csrss.exe`, `dwm.exe`, `explorer.exe`).
  - Jika jendela foreground saat pemanggilan kebetulan adalah Nexa Bridge sendiri (misalnya karena terklik atau kombinasi ALT+TAB), sistem secara cerdas mengenumerasi Z-order jendela top-level dan menutup jendela aplikasi pengguna teratas di bawahnya tanpa melempar error penutupan diri sendiri.

### 3.8. `getOpenWindows` & `focusWindow` (Pendataan & Fokus Jendela Aktif)
* **`getOpenWindows()`:** Mengambil daftar seluruh jendela aplikasi pengguna yang sedang terbuka di layar desktop (`title`, `process_name`, `pid`, `is_foreground`).
* **`focusWindow(target)`:** Mengirim `FOCUS_WINDOW` untuk beralih ke jendela yang sudah terbuka (`"Chrome"`, `"Nexa Bridge"`, `"File Explorer"`, dll.) tanpa membuka jendela duplikat via `launchApp`.

### 3.8b. Closed-Loop Structured Feedback, Serialisasi Lintas-Frame & Ketahanan Audio (`Live_Voice_Engine.js`)
* **Fase 1 — Rich Failure Payload pada `desktopClick`:** Ketika `DESKTOP_CLICK` gagal, `Live_Tool_Registry.js` meneruskan `error`, `active_window`, daftar hingga 8 `nearby_controls` (`0..1000`), dan `suggested_action` ke Gemini Live agar model langsung mengoreksi target tanpa menebak koordinat berulang. Pada jendela WinUI/WebView2 berat (mis. `WhatsApp.Root.exe`), bridge memakai isolasi bypass per-PID (cooldown 30s) dan *guarded physical fallback* bila scan UIA timeout sebelum aktuasi.
* **Fase 2 — `inspectScreenElements(query?, region?, max_items?)`:** Tool *read-only* (`INSPECT_SCREEN_ELEMENTS`) untuk membaca daftar kontrol UIA teratas pada jendela aktif (mendukung Tier-2 `Text` pada SPA modern, maks 30 item). Saat UIA timeout/cooldown, bridge mengembalikan metadata Win32 jendela aktif (`uia_available: false`) dan panduan `CTRL+F` / klik visual tanpa memicu loop error.
* **Fase 3 — `controlBridgeUi(action)`:** Tool allow-listed (`BRIDGE_UI_CONTROL`) untuk mengendalikan UI internal Nexa Bridge (`OPEN_SETTINGS`, `CLOSE_SETTINGS`, `ENTER_FULLSCREEN`, `EXIT_FULLSCREEN`, `TOGGLE_FULLSCREEN`, `FOCUS_BRIDGE`) secara aman tanpa menembus `GUARD_OWN_PROCESS`.
* **Fase 4 — `getRecentDiagnostics(limit?, only_failures?)`:** Tool *read-only* on-demand (`GET_RECENT_DIAGNOSTICS`) untuk membaca hingga 10 entri ring buffer diagnostik ter-redaksi di RAM (0 overhead token selama sesi normal).
* **Serialisasi Tool Lintas-Frame (`_desktopToolChain`):** Aksi desktop diserialisasikan memakai mutex sesi sehingga panggilan `desktopClick` + `desktopTypeText` yang dikirim dalam dua frame `toolCall` terpisah tetap menunggu hasil klik; bila `desktopClick` gagal, `desktopTypeText` otomatis dilewati (`SKIPPED`) selama 5 detik sampai fokus berhasil dipulihkan (`desktopClick`/`focusWindow`/`CTRL+F`/giliran suara baru).
* **Sinkronisasi `interrupted` & Peak RMS Sliding-Window (`2.5s`):** Sinyal `serverContent.interrupted` dari Google Live selalu menyinkronkan status turn server/klien (mencegah Nexa membisu setelah kalimat terpotong di server), dan filter phantom ASR memakai puncak energi RMS jendela 2,5 detik (`_recentVocalRmsPeak`) agar ucapan pendek valid (`"Close."`, `"Lagi."`, `"Yo."`) yang transkripnya datang terlambat tetap tercatat.
* **Hardening Gateway (`gateway.js`):** Error protokol klien WebSocket (`WS_ERR_EXPECTED_MASK` / `WS_ERR_*`) kini mengakhiri soket korup secara bersih tanpa memicu alarm merah palsu di Pulse Monitor untuk gangguan jaringan tunggal, dan tetap tereskalasi otomatis bila terjadi burst (`>= 3` dalam 5 menit).

### 3.9. `taskView` (Windows Task View)
* **Deskripsi:** Membuka tampilan Task View Windows (`Win + Tab`) secara persisten tanpa menghilang dalam sekejap.

### 3.9b. `openNewTab`, `closeTab`, `navigateBack`
* **`openNewTab(url?)`:** mengirim `OPEN_NEW_TAB`. Bridge menekan `CTRL+T`; bila `url` (atau kata kunci) diberikan, diketik lalu `Enter`. Sebelumnya aksi ini ditolak bridge dengan `UNKNOWN_ACTION`.
* **`closeTab()`:** mengirim `CLOSE_TAB` (`CTRL+W`), hanya menutup tab aktif.
* **`navigateBack()`:** mengirim `NAVIGATE_BACK` (`ALT+LEFT`).

### 3.10. `controlDeviceHardware` (Kendali Perangkat Keras)
* **Aksi yang Didukung:**
  - `LAUNCH_APP`: Membuka aplikasi whitelist (Chrome, Notepad, VS Code, Calculator, Explorer, Terminal) atau tautan URL resmi yang telah divalidasi.
  - `SET_VOLUME`: Mengatur volume speaker laptop (0–100) secara absolut lewat WASAPI. `0` membisukan, nilai di atas `0` membuka mute.
  - `MUTE` / `UNMUTE` / `TOGGLE_MUTE`: diteruskan apa adanya ke bridge. `MUTE` dan `UNMUTE` idempoten; `TOGGLE_MUTE` membalik status. (Sebelumnya `UNMUTE` dan `TOGGLE_MUTE` dikirim sebagai `MUTE`.)
  - `CLOSE_TAB`: dikirim sebagai `CLOSE_TAB` (hanya tab aktif). `CLOSE_WINDOW` / `CLOSE_APP` dikirim sebagai `CLOSE_WINDOW` dan meneruskan `target`/`except` bila ada. (Sebelumnya `CLOSE_TAB` ikut menutup seluruh jendela browser.)
  - `LOCK_SCREEN`: Mengunci workstation Windows (`LockWorkStation`).
  - `TAKE_SCREENSHOT`: Menangkap gambar layar desktop.
  - `GET_BATTERY_STATUS`: Membaca telemetri baterai real-time (persentase, status charging AC/DC).
  - `GET_SYSTEM_METRICS`: Membaca utilisasi CPU, RAM, dan resolusi monitor.

---

## 🧠 4. Kebijakan Integritas Kognitif & Prompt Directives (`Live_Voice_Engine.js`)

Agar interaksi suara asisten AI tidak berhalusinasi atau memberikan klaim palsu, instruksi sistem (*System Instruction*) Gemini Live dilengkapi dengan 6 aturan mutlak berikut:

### 1. Integritas Aksi & Anti-Klaim Palsu (Zero False Action Claims)
* **DILARANG KERAS** mengatakan *"sudah saya buka"*, *"sudah saya klik"*, *"sudah saya tutup"*, *"sudah saya gulir"*, atau *"sudah saya ubah"* **TANPA BENAR-BENAR MEMANGGIL TOOL** pada giliran bicara yang sama!
* Setiap kali Tuan meminta aksi di komputer (buka tab catatan, cek saldo token, klik tombol, gulir layar, tutup jendela), AI **WAJIB MEMANGGIL TOOL** yang bersangkutan.
* Saat tool baru dipanggil, AI wajib menyampaikan aksi dalam bentuk tindakan yang sedang berjalan (contoh: *"Baik Tuan, saya buka sekarang..."*, *"Saya bantu klik tombolnya..."*, *"Saya gulirkan ke bawah..."*).

### 2. Verifikasi Visual Mandiri (Vision-Based Self-Correction)
* AI menerima aliran video cuplikan layar D3D11 secara terus-menerus. AI **WAJIB MEMERIKSA PERUBAHAN TAMPILAN LAYAR** setelah tool dieksekusi.
* **DILARANG BERBOHONG** menyatakan bahwa aksi berhasil jika tangkapan layar berikutnya masih menampilkan kondisi yang sama persis seperti sebelumnya.
* Jika tombol belum tertekan atau layar belum merespons, AI harus mengakui secara jujur dan tanggap: *"Sepertinya tadi belum merespons di layar, saya ulangi klik lagi ya Tuan."*

### 3. Mandat Mutlak Penutupan Jendela via `closeWindow()`
* Saat Tuan berkata *"close"*, *"tutup aplikasi"*, *"tutup jendela"*, *"tutup tab"*, atau *"klik silang di pojok kanan untuk menutup"*:
  **SELALU DAN WAJIB PANGGIL `closeWindow()`**.
* **DILARANG KERAS** mencoba mengira-ngira koordinat tombol silang (X) di pojok jendela menggunakan `desktopClick`. Koordinat tombol silang sangat mudah meleset mengenai tab lain, tombol minimize, atau HUD Nexa Bridge.
* **DILARANG** menekan shortcut `ALT+TAB` lalu `ALT+F4` karena berisiko memindahkan fokus secara keliru ke jendela Nexa Bridge.

### 4. Pengguliran Layar Berkoordinat (`desktopScroll`)
* Gunakan `desktopScroll(direction: "DOWN"|"UP", amount: 3, x?: number, y?: number)`.
* Jika ingin menggulir area spesifik (seperti daftar catatan, panel samping, atau dokumen), berikan parameter `x` dan `y` di dalam area konten (jauhkan dari header/tab/toolbar atas di `y < 220px`).
* Jika tidak menyertakan koordinat, sistem Windows Bridge secara otomatis memindahkan kursor ke tengah layar sebelum memutar roda mouse.

### 5. Integritas Penelusuran Web & Anti-Iklan Bersponsor
* **DILARANG KERAS** mengeklik tautan iklan bersponsor (*"Ad"*, *"Bersponsor"*, *"Sponsored"*, *"Promoted"*, atau marketplace perantara) saat Tuan meminta membuka situs resmi suatu produk atau brand.
* Gulir ke bawah (`desktopScroll`) hingga menemukan URL domain resmi yang asli (contoh: `lenovo.com`), lalu klik tautan domain resmi tersebut.

### 6. Ketelitian Memilih Elemen Sepele (Tab, Tombol, Angka, Profil)
* BACA teks pada layar dengan teliti sebelum mengeklik.
* Arahkan koordinat klik `(x, y)` tepat ke pusat kotak teks elemen yang dimaksud, bukan di tepian atau area kosong di sekitarnya.
* DILARANG mengeklik antarmuka floating capsule/pill HUD Nexa Bridge di bagian atas tengah layar.

---

## 📊 5. Tabel Verifikasi & Status Pengujian

| Pengujian / Audit | Modul Terkait | Hasil |
| :--- | :--- | :---: |
| **Kekebalan Layar Hitam (Black Screen Immunity)** | `src/automation/highlighter.rs` (Native Win32 GDI Stealth Overlay) | **LULUS ✅** |
| **Deadzone Auto-Centering Recovery pada Scroll** | `src/automation/input.rs:desktop_scroll` | **LULUS ✅** |
| **Proteksi Klik Terhadap HUD Kapsul Sendiri** | `src/automation/uia/guard.rs:is_point_inside_own_interactive_window` | **LULUS ✅** |
| **Graceful Close dengan Fallback Z-Order** | `src/automation/input.rs:close_active_window` | **LULUS ✅** |
| **Dukungan Koordinat Target pada `desktopScroll`** | `src/core/Live_Tool_Registry.js` & `tests/audit_bugs.test.js` | **LULUS ✅** |
| **Aturan Integritas Aksi & Anti-Klaim Palsu** | `src/core/Live_Voice_Engine.js` | **LULUS ✅** |
| **Kontrol Volume & Mute WASAPI (`IAudioEndpointVolume`)** | `src/automation/input.rs` & `src/automation/mod.rs` | **LULUS ✅** |
| **Kontrak Tab/Keyboard (`OPEN_NEW_TAB`, `CLEAR_ALL`, `clear_first`)** | `src/automation/mod.rs`, `input.rs`, & `Live_Tool_Registry.js` | **LULUS ✅** |
| **Closed-Loop Feedback (Fase 1–4), `focusWindow`, & WS Error Policy** | `Live_Tool_Registry.js`, `gateway.js`, `diagnostics.rs`, `snap.rs`, `gateway_ws_error_policy.test.js` | **LULUS ✅** |
| **Pengujian Unit Rust (`nexa-windows-bridge`)** | `cargo test` (189 pass, 0 fail, 4 ignored interaktif) | **189 PASS ✅** |
| **Pengujian Unit Node.js (`nexa-server`)** | `npm test` (565 pass, 0 fail) | **565 PASS ✅** |

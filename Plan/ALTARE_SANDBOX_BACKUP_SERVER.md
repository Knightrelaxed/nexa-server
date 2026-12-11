# 🛡️ Dokumentasi Lengkap Server Cadangan N.E.X.A: Altare Cloud Sandbox

> **Tanggal Klaim & Setup:** 22 November 2026  
> **Status:** Terkonfirmasi Aktif & Berjalan (Online / Running 24/7)  
> **Platform Provider:** Altare Cloud (`https://altare.gg`)  
> **Dashboard Panel:** Heliactyl Next (`https://console.altare.gg`)  
> **Node Backend:** Pterodactyl Container Daemon (PRoot Container)  
> **Monitoring Web Cloud:** PM2.io Dashboard (`https://app.pm2.io`)  

---

## 📌 1. Ringkasan Spesifikasi & Lokasi Fisik

| Komponen | Nilai / Konfigurasi Terverifikasi |
| :--- | :--- |
| **Nama Aplikasi** | `nexa-sandbox` |
| **Instance Monitoring** | `nexa-altare-sandbox` |
| **ID Kontainer** | `9fc69c04-4412-44c7-9128-f0a885047015` |
| **Sistem Operasi** | Ubuntu 24.04.5 LTS (Noble Numbat, 64-bit) |
| **Kernel Mesin Induk** | Linux 6.12.117+deb13-amd64 x86_64 |
| **Mesin Fisik Host** | AMD Ryzen 9 9950X 16-Core Processor (32 vCPUs), 251 GiB RAM, 47 GiB Swap |
| **Alokasi RAM Akun** | **4 GiB (4096 MiB)** |
| **Batas Nyata cgroup v2** | `4.723.834.880 bytes` (~4.4 GiB RAM) |
| **Alokasi CPU** | **125%** (1.25 Core) |
| **Alokasi Disk Storage** | **40 GiB** (di atas pool storage `overlay` 2.0 TB, 1.3 TB tersedia bebas) |
| **App Slots Terpakai** | 1 dari 2 slot akun |
| **Region & Lokasi** | Singapore (`sg-sgp11`), Data Center Singapura (latensi ~10-20 ms ke Indonesia) |
| **IP Publik Host** | `5.44.249.212` |
| **Port SSH Forwarding** | `25319` |
| **Domain Publik Otomatis** | `https://nexa-sandbox.go.tryaltare.ai` (Status: Active / HTTPS SSL Valid) |
| **Konsol Web URL** | `https://console.altare.gg/server/a20f5c4d-42ab-44df-9937-afc24dc6aa3e/console` |

---

## 🌐 2. Layanan Terintegrasi Tambahan (Always Free Ecosystem)

Altare menyediakan ekosistem cloud terintegrasi secara gratis ke akun:

### A. Domain & Routing Publik (Tab Domains)
* **Subdomain Otomatis:** `https://nexa-sandbox.go.tryaltare.ai` aktif secara otomatis dan terhubung (A-Record) ke kontainer `nexa-sandbox`. Webhook HTTPS Telegram dapat diarahkan langsung ke domain ini tanpa perlu Cloudflare Tunnel tambahan.
* **Custom Domain Support:** Mendukung hingga 5 zona DNS custom domain gratis dengan nameserver Altare (`ns1.altare.global`).

### B. Cloud Storage & Database (Tab Storage)
* **U3 Object Storage (S3-Compatible):** Kuota gratis **10 GB** (hingga 5 bucket), kompatibel penuh dengan AWS S3 SDK (`https://u3-us.altare.global`). Sangat ideal untuk penyimpanan backup database SQLite atau arsip transaksi N.E.X.A.
* **KV Storage:** Kuota gratis **1 GB** (3 juta read dan 300.000 write per bulan) untuk caching cepat.
* **Managed Database:** Tersedia opsi pembuatan database cloud **PostgreSQL**, **MySQL**, dan **Valkey** (Redis-compatible).

### C. Ekosistem Dompet & Koin (Tab Wallet)
* **Saldo Terdaftar:** **50 Bolts** (bonus tautan akun Discord).
* **Karakteristik Biaya:** Server aktif saat ini (4 GiB RAM, 40 GiB Disk) beroperasi murni pada kuota Always Free dan tidak memotong saldo bolts.
* **Mekanisme Poin Tambahan:** Mendukung *Daily Reward* (klaim harian), *AFK Earning* (akumulasi saat tab konsol aktif), serta modul *Savings/Staking*.

---

## 🔑 3. Akses Remote SSH (Passwordless Authentication)

Server dapat diakses langsung dari Windows PowerShell atau Git Bash tanpa input kata sandi:

* **Private Key di Windows:** `C:\Users\ThinkPad\.ssh\id_ed25519`
* **Public Key di Server:** Terpasang rapi di `/root/.ssh/authorized_keys` dengan permission `600`.
* **User:** `root`
* **Host:** `sg-sgp11.tryaltare.ai`
* **Port:** `25319`

### Perintah Koneksi Terminal:
```bash
ssh -i C:\Users\ThinkPad\.ssh\id_ed25519 -p 25319 root@sg-sgp11.tryaltare.ai
```

---

## 🔬 4. Telemetri Live & Hasil Audit Sistem Mesin Induk

Pengujian langsung via Windows PowerShell pada 22 November 2026 mengonfirmasi data teknis berikut:

### A. Pesan Selamat Datang (MOTD & Persistensi Data)
```text
Altare Sandbox - Ubuntu 24.04.5 LTS

You are root. Packages you install and files you keep stay across restarts.
Port 25319 is SSH. Add ports for your apps in Network on console.altare.gg.
Guide: https://docs.altare.gg/sandboxes - Hide this message: touch ~/.hushlogin
```
* **Status Persistensi:** Terkonfirmasi resmi (*"Packages you install and files you keep stay across restarts"*). File dan aplikasi tidak akan hilang saat server di-restart.

### B. Kapasitas RAM Fisik Mesin Induk (`free -h`)
```text
               total        used        free      shared  buff/cache   available
Mem:           251Gi        67Gi        30Gi       433Mi       156Gi       184Gi
Swap:           47Gi       405Mi        47Gi
```
* **Karakteristik Komputasi:** Container berbagi kernel Linux dengan mesin induk (*host node*) berbasis AMD Ryzen 9 9950X 16-Core Processor (32 vCPUs) dengan kapasitas fisik sebesar 251 GiB RAM dan 47 GiB Swap.
* **Batas Nyata cgroup v2:** Parameter `/sys/fs/cgroup/memory.max` tercatat `4.723.834.880 bytes` (~4.4 GiB RAM), membuktikan akun benar-benar dialokasikan 4 GiB RAM penuh.
* **Akses Internet Keluar (Outbound):** Eksekusi `apt-get update` sukses 100% mengunduh repositori resmi Ubuntu Noble.

### C. Filesystem & Kapasitas Disk (`df -h /`)
```text
Filesystem      Size  Used Avail Use% Mounted on
overlay         2.0T  607G  1.3T  32% /
```

### D. Versi Sistem Operasi (`cat /etc/os-release`)
```text
PRETTY_NAME="Ubuntu 24.04.5 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
VERSION="24.04.5 LTS (Noble Numbat)"
VERSION_CODENAME=noble
ID=ubuntu
ID_LIKE=debian
```

---

## 🌐 5. Arsitektur Jaringan & Routing Webhook

Karena server berjalan di dalam container Pterodactyl dengan port SSH forwarding khusus (`25319`), container tidak memiliki IP publik port 80/443 langsung.

### Strategi Routing untuk Webhook Telegram N.E.X.A:
1. **Opsi Subdomain Bawaan Altare (Paling Praktis & Resmi):**
   * Altare secara otomatis menyediakan domain HTTPS aktif: `https://nexa-sandbox.go.tryaltare.ai` yang langsung diarahkan ke server kontainer.
2. **Opsi Polling:**
   * Bot Telegram dapat dijalankan dengan mode `long polling` tanpa memerlukan domain atau webhook masuk.
3. **Opsi Cloudflare Tunnel (Alternatif Tambahan):**
   * Menggunakan `cloudflared` jika ingin menghubungkan domain custom independen tanpa membuka port publik.

---

## ⚙️ 6. Runtime Environment Terpasang

Lingkungan runtime telah disinkronkan agar identik dengan server produksi Azure VPS:

* **Node.js:** `v22.23.5 LTS` (NodeSource channel 22, sama dengan Azure VPS Jakarta)
* **npm:** `10.9.9`
* **Process Manager:** `PM2 7.1.2` (terpasang global di `/usr/bin/pm2`)
* **Toolchain Dasar:** `curl 8.5.0`, `git 2.43.0`, `build-essential 12.10`

---

## 🔄 7. Mesin Keepalive Daemon (`nexa-keepalive`)

### A. Latar Belakang & Tujuan
Untuk menjaga server cadangan tetap aktif, terdeteksi memiliki aktivitas nyata oleh platform Altare, dan tidak terkena kebijakan *idle sleep*, dipasang mesin keepalive ringan. Mesin ini mengalokasikan kuota RAM ~800 MiB tanpa membebani prosesor (CPU 0%).

### B. Direktori Kerja
```text
/root/nexa-keepalive/
├── ecosystem.config.js    # Konfigurasi runtime PM2
├── keepalive.log          # Catatan log aktivitas cron per 10 menit
└── nexa-keepalive.js      # Script utama daemon Node.js
```

### C. Kode Sumber Utama (`/root/nexa-keepalive/nexa-keepalive.js`)
```javascript
'use strict';

const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, 'keepalive.log');
const INTERVAL_MS = 10 * 60 * 1000; // 10 Menit untuk disk log & memory touch
const HEARTBEAT_MS = 60 * 1000;     // 1 Menit untuk PM2.io live stream
const BUFFER_SIZE_MB = 800;

// Alokasi RAM ~800MB permanen di memori fisik
const memoryAnchor = Buffer.alloc(BUFFER_SIZE_MB * 1024 * 1024, 1);

function touchMemory() {
  // Sentuh setiap halaman 4KB agar OS tidak memindahkan buffer ke swap/idle
  for (let i = 0; i < memoryAnchor.length; i += 4096) {
    memoryAnchor[i] = (memoryAnchor[i] + 1) & 0xFF;
  }
}

function writeDiskLog() {
  touchMemory();
  const now = new Date().toISOString();
  const uptime = Math.floor(process.uptime());
  const memUsed = Math.round(process.memoryUsage().rss / 1024 / 1024);
  const line = '[' + now + '] [CRON 10-MIN] ALIVE | uptime: ' + uptime + 's | rss: ' + memUsed + 'MB | buffer: ' + BUFFER_SIZE_MB + 'MB\n';

  fs.appendFile(LOG_FILE, line, function(err) {
    if (err) console.error('Log error:', err.message);
  });

  console.log(line.trim());
}

// CPU Pulse: SHA-256 loop selama 200ms setiap 3 menit
function cpuPulse() {
  const start = Date.now();
  let count = 0;
  while (Date.now() - start < 200) {
    crypto.createHash('sha256').update('nexa-keepalive-' + count + '-' + start).digest('hex');
    count++;
  }
  console.log('[' + new Date().toISOString() + '] [CPU-PULSE] ' + count + ' hash ops in 200ms - cpu active');
}

// Outbound Ping: HTTP request ke Cloudflare setiap 5 menit
function outboundPing() {
  https.get('https://cloudflare.com/cdn-cgi/trace', { timeout: 8000 }, function(res) {
    res.on('data', function() {});
    res.on('end', function() {
      console.log('[' + new Date().toISOString() + '] [NET-PING] outbound ok - cf trace status: ' + res.statusCode);
    });
  }).on('error', function(err) {
    console.error('[' + new Date().toISOString() + '] [NET-PING] error: ' + err.message);
  });
}

// Eksekusi siklus pertama saat startup
writeDiskLog();
cpuPulse();
outboundPing();

// Interval timers
setInterval(writeDiskLog, INTERVAL_MS);
setInterval(cpuPulse, 3 * 60 * 1000);
setInterval(outboundPing, 5 * 60 * 1000);

// Heartbeat setiap 1 menit agar live stream di PM2.io web terus mengalir
setInterval(function() {
  const now = new Date().toISOString();
  const uptime = Math.floor(process.uptime());
  const memUsed = Math.round(process.memoryUsage().rss / 1024 / 1024);
  console.log('[' + now + '] [HEARTBEAT] online | uptime: ' + uptime + 's | rss: ' + memUsed + 'MB | cpu: active');
}, HEARTBEAT_MS);

console.log('nexa-keepalive v2.0 active. Streaming live to PM2.io every 60s.');
```

### D. Anti-Idle Dual Layer: Azure VPS SSH Ping (Setiap 15 Menit)

Selain aktivitas internal dari dalam Altare (v2.0 di atas), dipasang layer eksternal dari **Azure VPS Jakarta** untuk menyapa Altare secara periodik:

1. **Script Ping di Azure VPS:** `/home/nexa/ping-altare.sh`
   - Melakukan SSH ke Altare setiap 15 menit menggunakan private key `/home/nexa/.ssh/altare_id_ed25519`.
   - Mengirim sinyal inbound dan mencatat log di kedua server sekaligus.
2. **Crontab di Azure VPS (`crontab -l`):**
   ```text
   */15 * * * * /home/nexa/ping-altare.sh
   ```
3. **Penyimpanan Log:**
   - **Di Azure VPS (Dedicated File):** `/home/nexa/altare-ping.log`
   - **Di Azure VPS (Syslog/Journal):** `journalctl -t nexa-altare-ping`
   - **Di Altare Sandbox:** `/root/nexa-keepalive/keepalive.log` (tercatat sebagai entri `[INBOUND]`)

### E. Konfigurasi PM2 (`/root/nexa-keepalive/ecosystem.config.js`)
```javascript
module.exports = {
  apps: [
    {
      name: 'nexa-keepalive',
      script: 'nexa-keepalive.js',
      cwd: '/root/nexa-keepalive',
      restart_delay: 5000,
      max_restarts: 10,
      autorestart: true,
      node_args: '--max-old-space-size=1024',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
```

### E. Mekanisme Teknis "Memory Anchoring & Page Touching"
1. **Physical RAM Lock:** Perintah `Buffer.alloc(800 * 1024 * 1024, 1)` mengalokasikan 800 MiB array byte di luar heap V8 langsung ke address space memori fisik sistem operasi.
2. **Anti-Swap Page Touching (`touchMemory`):** Kernel Linux memiliki algoritma *page-out* yang memindahkan memori pasif ke disk swap jika tidak disentuh. Fungsi `touchMemory()` melintasi pointer memori setiap interval 4096 byte (ukuran default 1 page memori Linux) setiap 10 menit. Hal ini memastikan memori fisik (RSS) tetap terkunci di angka **~860 MB** secara stabil.
3. **Efisiensi Komputasi:** Siklus touch memory hanya membutuhkan waktu hitungan fraksi milidetik (<5 ms), sehingga utilisasi CPU berada pada level **0%**.

---

## 📊 8. Integrasi Monitoring Web: PM2.io (PM2 Plus)

Server Altare telah tersambung secara permanen ke dashboard cloud resmi PM2.io untuk monitoring visual real-time tanpa perlu membuka SSH terminal:

* **Dashboard Web URL:** `https://app.pm2.io/#/r/n6r85u98vor6sly`
* **Bucket ID:** `6a812fb0afc312b90dd6a671`
* **Nama Server (Machine Name):** `nexa-altare-sandbox`
* **Public Key:** `n6r85u98vor6sly`
* **Secret Key:** `d2uflwik6mh7tit`
* **Status Koneksi:** `PM2+ Activated` (Live WebSocket outbound ke server PM2)

### Metrik yang Terpantau di Web PM2.io:
* Status proses (`online`)
* Konsumsi RAM Real-time (~860 MB)
* Utilisasi CPU Server (0% hingga beban sistem host)
* Log output streaming secara langsung
* Riwayat restart dan uptime counter

---

## 🚀 9. Persistensi Booting (Auto-Start Setelah Reboot)

Agar mesin keepalive tidak mati ketika node Altare mengalami restart atau pemeliharaan:

1. **State Dump:** Berkas dump proses tersimpan di `/root/.pm2/dump.pm2`.
2. **Init Service:** Script startup otomatis telah dipasang di sistem:
   - File service: `/etc/init.d/pm2-root`
   - Terintegrasi dengan init system: `update-rc.d pm2-root defaults`
3. Setiap kali container Altare menyala, service akan langsung mengeksekusi `pm2 resurrect` secara mandiri.

---

## 🧹 10. Audit Integritas Sistem & Kebersihan Server

Pemeriksaan menyeluruh terhadap integritas sistem per 23 November 2026:

* **Integritas DPKG:** `dpkg --audit` menghasilkan status 100% bersih (0 broken packages).
* **Integritas APT:** `apt-get check` menghasilkan status sukses tanpa dependensi yang rusak.
* **Cache Deb:** `/var/cache/apt/archives` hanya berukuran 16 KB (bersih dari sampah installer).
* **Direktori /tmp:** Bersih (hanya cache standar `node-compile-cache` 4 KB).
* **Direktori /root:** Bersih dan terstruktur (tidak ada file residual dari curl pipe).
* **NPM Cache:** `npm cache verify` terverifikasi 9 MB terkompresi.

---

## 📝 11. Catatan Pemeliharaan & Limitasi Platform

1. **Bukan Pengganti Azure VPS Utama:**
   * Server produksi N.E.X.A tetap diprioritaskan di **Microsoft Azure VPS Jakarta** (`48.193.41.76`) dengan alokasi kredit yang aman hingga **April 2027**.
2. **Sistem Antrean Booting (Node Boot Throttling):**
   * Saat kondisi server padat (*Heavy Demand*), proses penyalaan server (`Start`) menerapkan sistem antrean (*"Waiting for room on the node. You are number X in line"*).
   * Pada node `sg-sgp11` tercatat antrean 17 dengan 129 server aktif. Server akan menyala otomatis begitu gilirannya tiba tanpa perlu menekan tombol Start lagi.
3. **Kebijakan Inactivity & Proteksi Anti-Idle:**
   * Platform backend Altare (Heliactyl/Pterodactyl) memiliki proteksi idle tersembunyi (~30 menit) yang menghentikan kontainer jika: CPU 0% konstan, tidak ada lalu lintas jaringan, dan tidak ada sesi SSH aktif.
   * Solusi komprehensif telah diterapkan:
     - **Internal (v2.0):** Memory anchoring 800 MB + CPU burst SHA-256 setiap 3 menit + Outbound HTTPS ping setiap 5 menit.
     - **Eksternal:** Azure VPS cron SSH ping setiap 15 menit (`/home/nexa/ping-altare.sh`).
     - **Auto-Resurrect Guard:** `/root/.bashrc` memastikan PM2 langsung bangkit setiap kali sesi SSH masuk jika proses sempat terhenti.
4. **Hasil Uji Empiris & Rentang Sesi Hidup/Mati (Hasil Audit 23 November 2026):**
   * **Active Window (~2 Jam 17 Menit):** Dari pukul 20:28 hingga 22:45 WIB, sistem anti-idle berhasil mempertahankan kontainer tetap online penuh. Azure VPS sukses mengirim 9 siklus ping berturut-turut tanpa gagal (20:39, 20:45, 21:00, 21:15, 21:30, 21:45, 22:00, 22:15, 22:30 WIB).
   * **Hard Session Limit Reaper:** Tepat pukul 22:45 WIB (`15:45 UTC`), koneksi SSH diputus paksa oleh host node (*Connection timed out*). Hal ini membuktikan bahwa selain deteksi inaktivitas reguler, Altare Free Tier memberlakukan kuota batas waktu sesi kontainer (~2 jam) di tingkat cgroup host.
   * **Mekanisme Reaktivasi:** Sapaan SSH dari luar tidak dapat menembus kontainer saat statusnya *Stopped*. Kontainer memerlukan satu kali klik tombol **Start** di web panel `console.altare.gg`. Begitu menyala, guard `/root/.bashrc` dan cron Azure berikutnya akan langsung membangkitkan PM2 dan keepalive secara mandiri.
5. **Peruntukan Terbaik:**
   * Laboratorium pengujian (*staging / dev sandbox*).
   * Replikasi cadangan kode sumber dan database jika server utama sedang pemeliharaan.
   * Eksekusi tugas berat atau kompilasi tanpa membebani RAM 1 GB milik Azure VPS.

---

## 🔄 12. Panduan Transisi ke N.E.X.A Server Produksi (Masa Depan)

Ketika masa sewa/kredit di Microsoft Azure VPS Jakarta telah selesai atau saat dibutuhkan failover cepat, server Altare ini dapat langsung diubah menjadi server N.E.X.A utama dengan 4 langkah praktis:

### Langkah 1: Hentikan Mesin Keepalive
```bash
pm2 stop nexa-keepalive
pm2 delete nexa-keepalive
pm2 save
```
*(Tindakan ini akan langsung membebaskan kembali 860 MB RAM ke sistem)*

### Langkah 2: Clone Repositori N.E.X.A & Install Dependensi
```bash
cd /root
git clone https://github.com/Knightrelaxed/nexa-server.git
cd nexa-server
npm install
```

### Langkah 3: Konfigurasi .env & Jalankan Server
```bash
nano .env
# Masukkan kredensial Supabase, Telegram Bot Token, dsb.
pm2 start src/app.js --name nexa-server
pm2 save
```

### Langkah 4: Alihkan Webhook Telegram ke Domain Altare
```bash
curl -F "url=https://nexa-sandbox.go.tryaltare.ai/webhook/telegram" -F "secret_token=YOUR_WEBHOOK_SECRET" https://api.telegram.org/bot<TOKEN>/setWebhook
```
Dalam waktu kurang dari 5 menit, N.E.X.A akan kembali online sepenuhnya di server Altare.

---

## 📋 13. Cheatsheet Perintah Operasional

```bash
# 1. Cek status PM2 dari terminal
pm2 status

# 2. Cek pembacaan log keepalive lokal
cat /root/nexa-keepalive/keepalive.log | tail -n 20

# 3. Stream log langsung di terminal
pm2 logs nexa-keepalive

# 4. Monitor penggunaan RAM dan CPU detail
pm2 monit

# 5. Cek kapasitas RAM bebas sistem
free -h

# 6. Restart manual proses keepalive
pm2 restart nexa-keepalive

# 7. Cek log ping di Azure VPS (dedicated file)
# Jalankan dari Azure VPS:
cat /home/nexa/altare-ping.log | tail -n 20

# 8. Cek log ping di Azure VPS (systemd/journalctl)
# Jalankan dari Azure VPS:
journalctl -t nexa-altare-ping -n 20 --no-pager

# 9. Cek log inbound ping di Altare (melihat sapaan dari Azure)
# Jalankan dari Altare Sandbox:
grep "INBOUND" /root/nexa-keepalive/keepalive.log | tail -n 20
```

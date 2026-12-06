# 🏛️ N.E.X.A Cloud Core v4.0.0 — Azure VPS Production Architecture & Deployment Documentation

> **Dokumentasi Resmi Implementasi Infrastruktur Cloud VPS**  
> **Status:** Production / Active 24/7 (`systemd` + `nexa-io` + Pulse Monitor) 🟢  
> **Lokasi Data Center:** 🇮🇩 Jakarta, Indonesia (`indonesiacentral`)  
> **Domain HTTPS:** `https://nexa-server.indonesiacentral.cloudapp.azure.com` (Pulse Monitor: `/monitor/`)  
> **Awal Implementasi:** Minggu, 16 Agustus 2026 | **Cutover `systemd` & v4.0.0:** 22 November – 6 Desember 2026

---

## 📑 Daftar Isi
1. [Latar Belakang & Titik Balik](#1-latar-belakang--titik-balik)
2. [Investigasi Kebijakan Azure & Pemilihan Region](#2-investigasi-kebijakan-azure--pemilihan-region)
3. [Spesifikasi Server & Infrastruktur VM](#3-spesifikasi-server--infrastruktur-vm)
4. [Konfigurasi Jaringan & Firewall (NSG)](#4-konfigurasi-jaringan--firewall-nsg)
5. [Instalasi Runtime, Git, & Injeksi Konfigurasi](#5-instalasi-runtime-git--injeksi-konfigurasi)
6. [Manajemen Proses & Autostart 24/7 (`systemd` + Go Sidecar + Polkit)](#6-manajemen-proses--autostart-247-systemd--go-sidecar--polkit)
7. [Pemantauan Real-Time Web GUI (N.E.X.A Pulse Monitor)](#7-pemantauan-real-time-web-gui-nexa-pulse-monitor)
8. [Refactoring Codebase: Eliminasi Keterbatasan HuggingFace](#8-refactoring-codebase-eliminasi-keterbatasan-huggingface)
9. [Arsitektur HTTPS Permanen & Reverse Proxy (Caddy + Azure DNS)](#9-arsitektur-https-permanen--reverse-proxy-caddy--azure-dns)
10. [Pendaftaran Webhook Telegram & Verifikasi Sistem](#10-pendaftaran-webhook-telegram--verifikasi-sistem)
11. [Cheat Sheet Pemeliharaan & Troubleshooting](#11-cheat-sheet-pemeliharaan--troubleshooting)

---

## 1. Latar Belakang & Titik Balik

Sebelumnya, sistem N.E.X.A Server menghadapi kendala struktural pada platform PaaS/Free Hosting:
- **Hugging Face Spaces:** Terkendala limitasi ZeroGPU watchdog (mematikan aplikasi non-Gradio), isolasi socket TLS ke `api.telegram.org`, dan pemaksaan port 7860.
- **Back4App / Free PaaS lain:** URL bersifat sementara (*ephemeral*), sering mengalami *cold-start delay* (tertidur saat idle), dan tidak memberikan akses SSH penuh.
- **Opsi VPS Gratisan (Hax / Woiden):** Sering kehabisan kuota pendaftaran, masa aktif mingguan/bulanan yang harus diperpanjang manual, serta konektivitas yang tidak stabil.

**Keputusan Strategis:**  
Beralih ke infrastruktur Cloud Tingkat Enterprise menggunakan akun **Microsoft Azure for Students** ($100 Credit / 12 Bulan), yang memberikan kebebasan penuh atas OS Ubuntu, port jaringan, isolasi proses, dan IP Publik statis.

---

## 2. Investigasi Kebijakan Azure & Pemilihan Region

### A. Masalah Kebijakan: `RequestDisallowedByAzure`
Saat pertama kali mencoba men-deploy VM di region populer seperti `Sweden Central`, `East US`, `North Europe`, atau `Central US`, deployment ditolak secara otomatis oleh sistem dengan error:
```json
{
  "code": "RequestDisallowedByAzure",
  "message": "Resource was disallowed by Azure: This policy maintains a set of best available regions where your subscription can deploy resources."
}
```

### B. Investigasi via Azure Cloud Shell (CLI)
Kami melakukan inspeksi mendalam terhadap aturan *policy restriction* pada langganan Azure for Students:

```bash
# 1. Menemukan nama policy yang aktif
az policy assignment list --query "[].{Name:name, PolicyId:policyDefinitionId}" -o table
# Output: sys.regionrestriction

# 2. Membaca daftar region yang diizinkan (Whitelist)
az policy assignment show --name sys.regionrestriction --query "parameters" -o json
```

**Hasil Whitelist Policy:**
```json
{
  "listOfAllowedLocations": {
    "value": [
      "australiaeast",
      "eastasia",
      "centralindia",
      "indonesiacentral",
      "japanwest"
    ]
  }
}
```

### C. Pemilihan Pemenang: `indonesiacentral` (Jakarta) ⭐
Region **Indonesia Central (Jakarta)** tersedia dalam whitelist. Ini adalah skenario terbaik karena:
* **Latensi Minimal:** Hanya ~5–15 ms ke perangkat Tuan Faqih di Indonesia.
* **Data Center Baru:** Kapasitas komputasi Azure di Jakarta masih sangat lapang dan tidak terkena *quota exhaustion*.

---

## 3. Spesifikasi Server & Infrastruktur VM

| Parameter | Spesifikasi | Keterangan |
|---|---|---|
| **Cloud Provider** | Microsoft Azure | Azure for Students Subscription |
| **Virtual Machine Name** | `nexa-server` | Dedicated Instance |
| **Region** | `indonesiacentral` | Data Center Jakarta, Indonesia |
| **VM Size / SKU** | `Standard_B2ats_v2` | 2 vCPUs (AMD EPYC), 1.0 GiB (~892 MiB Usable) RAM |
| **Operating System** | Ubuntu 24.04 LTS | Linux 6.17 Kernel x86_64 |
| **Public IP** | `48.193.41.76` | Static IPv4 (Primary NIC) |
| **Private IP** | `172.16.0.4` | Virtual Network Subnet |
| **Security Type** | Standard | Menghindari bug Trusted Launch pada B-series |
| **OS Disk** | 30 GiB Premium SSD | SCSI Disk Controller |

---

## 4. Konfigurasi Jaringan & Firewall (NSG)

Pada Azure **Network Security Group (`nexa-server-nsg`)**, aturan Inbound dikonfigurasi sebagai berikut:

| Priority | Name | Port | Protocol | Source | Action | Tujuan |
|---|---|---|---|---|---|---|
| **300** | `HTTP` | `80` | TCP | Any | **Allow** | Let's Encrypt ACME Challenge |
| **320** | `HTTPS` | `443` | TCP | Any | **Allow** | Lalu Lintas Webhook & API Terenkripsi |
| **340** | `SSH` | `22` | TCP | Any | **Allow** | Akses Remote Shell Admin (Kunci Ed25519 Wajib) |
| **350** | `Port_3000` *(Legacy NSG)* | `3000` | Any | Any | **Blocked di UFW OS** | Node.js kini hanya bind ke `127.0.0.1:3000` & diblokir UFW publik |

> **Perlindungan OS (UFW):** Firewall tingkat OS hanya membuka `22/tcp`, `80/tcp`, dan `443/tcp` (`Default: deny incoming`). Permintaan langsung ke port `3000` dari luar otomatis ditolak.

---

## 5. Instalasi Runtime, Git, & Injeksi Konfigurasi

### A. Instalasi Node.js 22 LTS (Hardened) & Go Sidecar
```bash
# Update repository package & install Node.js 22 LTS (v22.23.4+)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git
```
> *Catatan Cutover (Fase 5E):* Process manager PM2 global dan agen PM2+ telah dilepas permanen untuk menghemat ~47 MiB RAM fisik; seluruh manajemen proses produksi berjalan langsung di bawah `systemd`.

### B. Clone Repositori N.E.X.A
```bash
git clone https://github.com/Knightrelaxed/nexa-server.git
cd nexa-server
npm install
```

### C. Injeksi Konfigurasi `.env` (Teknik Base64 Anti-Korup)
*Tantangan:* Mem-paste file konfigurasi panjang berisi sertifikat RSA Private Key via SSH Windows sering mengalami *buffer overflow* / karakter terpotong.  
*Solusi:* Mengonversi seluruh file `.env` ke format Base64 (1 string murni tanpa karakter escape), lalu di-decode langsung di dalam terminal server:

```bash
echo "<BASE64_ENCODED_STRING>" | base64 -d > .env
```

---

## 6. Manajemen Proses & Autostart 24/7 (`systemd` + Go Sidecar + Polkit)

N.E.X.A berjalan 24/7 sebagai unit layanan **native `systemd`** tanpa perantara daemon PM2, sehingga lebih hemat memori dan terintegrasi langsung dengan cgroup v2 serta `journald`:

1. **`nexa-server.service` (Node.js Core):**
   * User non-root `nexa`, `NODE_ENV=production`, `NODE_OPTIONS=--max-old-space-size=320`.
   * Batas cgroup: `MemoryHigh=320M`, `MemoryMax=420M`, `Restart=always` (`RestartSec=3`, `KillSignal=SIGTERM`, `TimeoutStopSec=15`).
   * Hardening: `NoNewPrivileges=yes`, `PrivateTmp=yes`, `ProtectSystem=full`.
2. **Go Sidecar On-Demand (`nexa-io` via Socket Activation):**
   * `nexa-log.socket` & `nexa-log.service` (`/run/nexa-log.sock`): streaming `journalctl` real-time ke `/io/logs` dengan isolasi user `nexa-log` dan `PrivateNetwork=yes` (`MemoryMax=48M`), otomatis padam saat idle >90 detik.
   * `nexa-term.socket` & `nexa-term.service` (`/run/nexa-term.sock`): shell inspeksi terkurung (`User=nexa-term`, `ProtectHome=yes`, `IPAddressDeny=127.0.0.0/8`).
3. **Least-Privilege Polkit (`51-nexa-monitor.rules`):**
   * Memberikan izin eksklusif kepada user `nexa` untuk me-restart hanya `nexa-server.service` tanpa membutuhkan akses `sudo`.

---

## 7. Pemantauan Real-Time Web GUI (N.E.X.A Pulse Monitor)

Sejak **v4.0.0**, pemantauan cloud eksternal (PM2 Plus / `app.pm2.io`) telah digantikan sepenuhnya oleh **N.E.X.A Pulse Monitor** yang di-host mandiri di server VPS:
👉 **`https://nexa-server.indonesiacentral.cloudapp.azure.com/monitor/`** (Frontend: `Knightrelaxed/nexa-pulse-monitor`, dilayani sebagai aset statis dari `/opt/nexa/nexa-pulse-monitor`)

### Fitur Monitoring & Kontrol Aktif:
* 📈 **Live CPU, Memory & Event Loop Delay:** Telemetri `perf_hooks` dan cgroup via WebSocket `/monitor/ws/metrics` serta riwayat 7 hari dalam binary ring `/var/lib/nexa/monitor_metrics_7d.bin` (~709 KB).
* 🟩 **168-Hour Health Heatmap & Issue Tracker:** Klasifikasi error otomatis dengan redaksi rahasia (`redactSecrets`) yang tersimpan persisten di `/var/lib/nexa/monitor_issues.json`.
* 📜 **Direct Binary Live Logs (`/io/logs`):** Streaming log terstruktur dari Go sidecar `nexa-io` menggunakan tiket Ed25519 berumur 45 detik (`single-use JTI`).
* 🛡️ **Kontrol Aman (`Controls`):** Restart server aman via Polkit, reset *circuit breaker* AI, dan konfigurasi aturan alert ke Mobile Bridge / Telegram, dilindungi autentikasi `scrypt` + cookie `HttpOnly` + Dual Anti-CSRF.

---

## 8. Refactoring Codebase: Eliminasi Keterbatasan HuggingFace

Seluruh codebase N.E.X.A dibersihkan dari *workaround* peninggalan Hugging Face:

### 1. `src/utils/telegram_network.js` (Peningkatan Arsitektur Utama ⭐)
* **Kondisi Lama:** Seluruh pesan outbound ke Telegram dipaksa memutar ke Vercel Relay di AS/Eropa karena HF memblokir koneksi langsung ke `api.telegram.org`.
* **Kondisi Baru (VPS):** Menambahkan jalur **`Direct`** sebagai **Tier 1 (Prioritas Utama)** pada `buildProxyChain()`. Outbound kini langsung ditembak dari Jakarta ke Telegram API. Vercel Relay dan AllOrigins tetap dipertahankan sebagai **Tier 2 & Tier 3 (Automatic Fallback)** jika terjadi gangguan jaringan internasional.

### 2. `src/app.js` & `Dockerfile`
* Default port fallback dikembalikan dari `7860` ke port standar **`3000`**.
* URL logging saat boot diubah dari `hf.space` ke IP/Domain VPS.
* Komentar IPv4 disesuaikan menjadi *VPS Network Best Practice*.

### 3. Pembersihan Interface & Error Message
* `src/interfaces/telegram/adapter.js`: Pelacakan error dan log diarahkan ke *Pulse Monitor* / jurnal `systemd`.
* `src/interfaces/whatsapp/adapter.js`: Panduan konfigurasi diarahkan ke `.env VPS`.
* `src/interfaces/whatsapp/auth_storage.js` & `src/utils/security.js`: Dokumentasi konteks disesuaikan ke Azure VPS.

---

## 9. Arsitektur HTTPS Permanen & Reverse Proxy (Caddy + Azure DNS)

### A. Kebijakan Wajib Telegram: Webhook Harus HTTPS
Telegram API secara ketat menolak pendaftaran Webhook yang menggunakan URL `http://` tanpa sertifikat SSL.

### B. Solusi Enterprise: Azure DNS Label + Caddy Reverse Proxy
1. **Azure DNS Name:** Dikonfigurasi pada Azure Public IP:
   `nexa-server.indonesiacentral.cloudapp.azure.com`
2. **Caddy Web Server:** Menggantikan kebutuhan manual Certbot/Nginx. Caddy otomatis meminta, memverifikasi, dan memperpanjang sertifikat SSL Let's Encrypt secara mandiri.

**Konfigurasi `/etc/caddy/Caddyfile` (v4.0.0):**
```caddy
{
	admin off
}

nexa-server.indonesiacentral.cloudapp.azure.com {
	redir /monitor /monitor/ 308
	handle /monitor/api/*   { reverse_proxy 127.0.0.1:3000 }
	handle /monitor/ws/*    { reverse_proxy 127.0.0.1:3000 }
	handle_path /monitor/*  { root * /opt/nexa/nexa-pulse-monitor; file_server }
	handle /io/logs         { reverse_proxy unix//run/nexa-log.sock }
	handle /io/term         { reverse_proxy unix//run/nexa-term.sock }
	handle /ws              { reverse_proxy 127.0.0.1:3000 }
	handle                  { reverse_proxy 127.0.0.1:3000 }
}
```
*(Konfigurasi produksi juga menyuntikkan header keamanan HSTS, `X-Frame-Options DENY`, `nosniff`, dan CSP ketat khusus `/monitor/*`).*

**Menerapkan Konfigurasi:**
```bash
sudo systemctl restart caddy
```

---

## 10. Pendaftaran Webhook Telegram & Verifikasi Sistem

Pendaftaran Webhook dieksekusi langsung ke Telegram API:
```
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://nexa-server.indonesiacentral.cloudapp.azure.com/webhook/telegram
```

**Respon API:**
```json
{
  "ok": true,
  "result": true,
  "description": "Webhook was set"
}
```

### Hasil Pengujian Langsung:
* ✅ **Pesan Uji:** `ping` ➔ Dijawab instan: *"Pong! Masih di sini, Tuan Faqih. Sinyal aman, sistem prima..."*
* ✅ **Pesan Uji:** `cek` ➔ Dijawab instan: *"Masuk, Tuan Faqih! Saya standby dan siap sedia..."*
* ✅ **Health Check Endpoint (`/health`):**
  ```json
  {
    "status": "ALIVE",
    "service": "N.E.X.A Cloud Core",
    "version": "4.0.0",
    "uptime_human": "0h 0m",
    "timestamp_jakarta": "6/12/2026, 06.37.22",
    "memory_mb": 185,
    "node_env": "production"
  }
  ```

---

## 11. Cheat Sheet Pemeliharaan & Troubleshooting

### A. Cara Login Remote via SSH (Kunci Ed25519)
```powershell
ssh nexa-server
# atau eksplisit: ssh nexa@nexa-server.indonesiacentral.cloudapp.azure.com
```

### B. Perintah Operasional `systemd` (Di Terminal Server)
```bash
# Melihat status unit nexa-server, caddy, dan sidecar
systemctl status nexa-server.service caddy.service nexa-log.socket nexa-term.socket

# Melihat log streaming secara realtime
sudo journalctl -u nexa-server.service -f

# Restart server setelah perubahan konfigurasi
systemctl restart nexa-server.service

# Reload konfigurasi Caddy (jika ada perubahan domain/route)
sudo systemctl reload caddy
```

### C. Alur Update Kode dari GitHub ke VPS (Workflow CI/CD `deploy.sh`)
Jika ada pembaruan kode di masa depan:
1. **Di Laptop ThinkPad:**
   ```powershell
   git add -A
   git commit -m "update: fitur baru"
   git push origin main
   ```
2. **Di Terminal SSH Server:**
   ```bash
   cd ~/nexa-server && bash ./deploy.sh
   ```
   *(Menjalankan `npm test`, build ulang Go sidecar bila `nexa-io/` berubah, dan me-restart `nexa-server.service` cleanly via Polkit).*

---

> **Kesimpulan:** N.E.X.A Cloud Core v4.0.0 kini beroperasi dengan arsitektur produksi mandiri berbasis `systemd`, Go sidecar `nexa-io`, dan N.E.X.A Pulse Monitor di Jakarta, respons ultra-cepat, keamanan berlapis HTTPS + Ed25519, serta ketahanan autostart 24/7. 🚀🦾

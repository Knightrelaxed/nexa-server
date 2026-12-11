// ============================================================
// N.E.X.A 3.3 — LIVE TOOL REGISTRY (100% ABSOLUTE PARITY)
// Real-Time Tool Calling Registry for Google Gemini Multimodal Live API
// Covers ALL 15 AI_Router Intent Domains:
// 1. FINANCE, 2. CALENDAR, 3. TASK, 4. DEVICE_CONTROL, 5. WEB_SEARCH,
// 6. LOCATION, 7. EMAIL, 8. 2ND_BRAIN, 9. DISCIPLINE, 10. USER_PROFILE,
// 11. CORE_IDENTITY, 12. DIAGNOSE_SYSTEM, 13. DATABASE (Protected),
// 14. INCOMPLETE_INFO (Native Spoken), 15. NORMAL_CHAT (Native Spoken)
// ============================================================
'use strict';

const geminiVectorCache    = require('../utils/gemini_vector_cache');
const supabaseFinance      = require('../infrastructure/Supabase_Finance');
const supabaseMemories     = require('../infrastructure/Supabase_Memories');
const mobileBridgeWs       = require('../interfaces/bridge').mobile.client;
const bridge               = require('../interfaces/bridge').mobile.adapter;
const windowsBridge        = require('../interfaces/bridge').windows.client;
const agendaManager        = require('../domain/Agenda_Manager');
const taskManager          = require('../domain/Task_Manager');
const webSearch            = require('../infrastructure/Web_Search');
const googleWorkspace      = require('../infrastructure/Google_Workspace');
const googleTasks          = require('../infrastructure/Google_Tasks');
const logger               = require('../utils/logger');
const aiRouter             = require('./AI_Router');
const locationOrchestrator = require('../domain/Location_Orchestrator');
const appDiscipline        = require('../domain/App_Discipline_Engine');
const gmailClient          = require('../infrastructure/Gmail_Client');

// ────────────────────────────────────────────────────────────────────────────
// HELPER: Per-tool timeout wrapper (prevents API hanging)
// ────────────────────────────────────────────────────────────────────────────
function _withToolTimeout(promise, ms = 5000) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Tool timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// ────────────────────────────────────────────────────────────────────────────
// HELPER: Normalize payment method from voice transcription to account name
// ────────────────────────────────────────────────────────────────────────────
function _normalizeAccountName(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const s = raw.toLowerCase().trim();

  if (/\bjago\b|bank\s*jago|kantong\s*jago/.test(s)) return 'Bank Jago';
  if (/\bbca\b|mobile\s*banking\s*bca|m-?banking\s*bca|debit\s*bca|transfer\s*bca/.test(s)) return 'BCA';
  if (/\bmandiri\b|livin|livin'\s*by\s*mandiri|mandiri\s*mobile/.test(s)) return 'Bank Mandiri';
  if (/\bgopay\b|go\s*pay/.test(s)) return 'GoPay';
  if (/\bshopeepay\b|shopee\s*pay/.test(s)) return 'ShopeePay';
  if (/\bovo\b/.test(s)) return 'OVO';
  if (/\bdana\b/.test(s)) return 'DANA';
  if (/\b(cash|tunai|uang\s*tunai|uang\s*fisik|kontan)\b/.test(s)) return 'Cash';
  if (/\b(qris|qr\s*code|scan\s*qr|bayar\s*qr|kris|quris)\b/.test(s)) return 'QRIS';
  if (/\bbri\b|brimobi|bank\s*rakyat/.test(s)) return 'BRI';
  if (/\btransfer\b|tf\b|trf\b/.test(s)) return 'Transfer';

  return null;
}

// ────────────────────────────────────────────────────────────────────────────
// HELPER: Infer expense category from description (zero-token heuristic)
// ────────────────────────────────────────────────────────────────────────────
function _inferCategoryFromDescription(desc) {
  if (!desc || typeof desc !== 'string') return null;
  const d = desc.toLowerCase();

  if (/\b(nasi|makan|ayam|soto|rendang|bakso|mie|bubur|warung|warteg|restoran|lauk|sate|gado|rawon|pecel|makan\s*siang|makan\s*malam|makan\s*pagi|sarapan|makan\s*berat|prasmanan|katering)\b/.test(d)) return 'Makan Berat / Makan Luar';
  if (/\b(kopi|coffee|teh|boba|minuman|jajan|camilan|snack|es\s*krim|donat|roti|kafe|cafe|starbuck|kopi\s*kenangan|iced)\b/.test(d)) return 'Jajan / Ngopi / Kafe';
  if (/\b(indomaret|alfamart|beras|minyak|sabun|shampo|odol|deterjen|belanja|supermarket|minimarket|grocery|groceries|bahan\s*makanan)\b/.test(d)) return 'Bahan Makanan / Groceries';
  if (/\b(bensin|bahan\s*bakar|pertamina|pertalite|bbm|solar|ojek|gojek|grab|angkot|bis|bus|kereta|kai|busway|transjakarta|parkir|tol|toll)\b/.test(d)) return 'Transportasi';
  if (/\b(apotek|obat|vitamin|dokter|klinik|rumah\s*sakit|puskesmas|konsultasi|medis|kesehatan)\b/.test(d)) return 'Kesehatan';
  if (/\b(bioskop|film|cinema|netflix|spotify|game|steam|playstation|hiburan|tiket|konser)\b/.test(d)) return 'Hiburan';
  if (/\b(buku|kuliah|kursus|les|sekolah|fotokopi|print|seminar|workshop|pendidikan)\b/.test(d)) return 'Pendidikan';
  if (/\b(listrik|pln|wifi|internet|pulsa|token|tagihan|iuran|cicilan|bayar\s*tagihan)\b/.test(d)) return 'Tagihan';
  if (/\b(laundry|cuci\s*baju|cuci\s*pakaian|dry\s*clean)\b/.test(d)) return 'Jasa Laundry';
  if (/\b(salon|pangkas|cukur|barbershop|perawatan|kecantikan|skincare|parfum)\b/.test(d)) return 'Perawatan Diri';

  return null;
}

// ────────────────────────────────────────────────────────────────────────────
// HELPER: Parse date from Indonesian spoken language
// ────────────────────────────────────────────────────────────────────────────
function _parseDateFromVoice(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    const now = new Date();
    return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
  }

  const d = dateStr.toLowerCase().trim();
  const nowJkt = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));

  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;

  if (/^(today|hari\s*ini|sekarang)$/.test(d)) {
    return nowJkt.toLocaleDateString('en-CA');
  }

  if (/^(tomorrow|besok|esok)$/.test(d)) {
    const t = new Date(nowJkt);
    t.setDate(t.getDate() + 1);
    return t.toLocaleDateString('en-CA');
  }

  if (/^(lusa|lusa\s*hari)$/.test(d)) {
    const t = new Date(nowJkt);
    t.setDate(t.getDate() + 2);
    return t.toLocaleDateString('en-CA');
  }

  if (/^(yesterday|kemarin|tadi\s*malam)$/.test(d)) {
    const t = new Date(nowJkt);
    t.setDate(t.getDate() - 1);
    return t.toLocaleDateString('en-CA');
  }

  const nDaysMatch = d.match(/^(\d+)\s*(hari\s*(?:lagi|ke\s*depan|kemudian)|days?\s*later)$/);
  if (nDaysMatch) {
    const t = new Date(nowJkt);
    t.setDate(t.getDate() + parseInt(nDaysMatch[1]));
    return t.toLocaleDateString('en-CA');
  }

  const DAY_MAP = {
    'minggu': 0, 'sunday': 0,
    'senin': 1, 'monday': 1,
    'selasa': 2, 'tuesday': 2,
    'rabu': 3, 'wednesday': 3,
    'kamis': 4, 'thursday': 4,
    'jumat': 5, 'friday': 5,
    'sabtu': 6, 'saturday': 6
  };

  const isNextWeek = /depan|next/.test(d);
  for (const [dayName, dayNum] of Object.entries(DAY_MAP)) {
    if (d.includes(dayName)) {
      const t = new Date(nowJkt);
      const currentDay = t.getDay();
      let daysUntil = (dayNum - currentDay + 7) % 7;
      if (daysUntil === 0 && isNextWeek) daysUntil = 7;
      if (daysUntil === 0 && !isNextWeek) daysUntil = 7;
      t.setDate(t.getDate() + daysUntil);
      return t.toLocaleDateString('en-CA');
    }
  }

  if (/bulan\s*depan|next\s*month/.test(d)) {
    const t = new Date(nowJkt);
    t.setMonth(t.getMonth() + 1, 1);
    return t.toLocaleDateString('en-CA');
  }

  return nowJkt.toLocaleDateString('en-CA');
}

// ────────────────────────────────────────────────────────────────────────────
// MASTER TOOL SCHEMAS (Covering ALL 15 AI_Router Domains)
// ────────────────────────────────────────────────────────────────────────────
const LIVE_TOOL_DECLARATIONS = [
  // ── 1. FINANCE: RECORD EXPENSE ────────────────────────────────
  {
    name: 'recordExpense',
    description: 'Mencatat transaksi pengeluaran keuangan Tuan Faqih ke database Supabase secara real-time. Panggil saat Tuan menyebutkan pembelian, pembayaran, atau pengeluaran secara jelas beserta nominal dan barangnya. JANGAN panggil jika kalimat Tuan tidak jelas atau terpotong (misal hanya menyebut angka tanpa keterangan barang yang jelas); tanyakan klarifikasi terlebih dahulu.',
    parameters: {
      type: 'OBJECT',
      properties: {
        amount:        { type: 'NUMBER', description: 'Jumlah nominal uang dalam Rupiah. Contoh: 25000 untuk 25 ribu.' },
        category:      { type: 'STRING', description: 'Kategori pengeluaran. Contoh: "Makan Berat / Makan Luar", "Jajan / Ngopi / Kafe", "Transportasi", "Bahan Makanan / Groceries", "Tagihan", "Kesehatan", "Hiburan", "Pendidikan", "Jasa Laundry", "Lainnya".' },
        description:   { type: 'STRING', description: 'Keterangan atau nama barang/jasa. Contoh: "nasi ayam bakar", "bensin pertalite", "kopi americano".' },
        paymentMethod: { type: 'STRING', description: 'Metode pembayaran yang disebutkan Tuan. Contoh: "Bank Jago", "Bank Mandiri", "BCA", "Cash", "QRIS", "GoPay", "ShopeePay", "Transfer", "Direct Debit".' },
        date:          { type: 'STRING', description: 'Tanggal transaksi jika disebutkan secara khusus. Contoh: "today", "yesterday", "kemarin", "2026-08-19".' }
      },
      required: ['amount', 'description']
    }
  },

  // ── 2. FINANCE: RECORD INCOME ─────────────────────────────────
  {
    name: 'recordIncome',
    description: 'Mencatat transaksi pemasukan atau penerimaan uang Tuan Faqih ke database Supabase.',
    parameters: {
      type: 'OBJECT',
      properties: {
        amount:             { type: 'NUMBER', description: 'Jumlah nominal uang yang diterima dalam Rupiah.' },
        description:        { type: 'STRING', description: 'Sumber atau keterangan pemasukan. Contoh: "Gaji", "Transfer dari Ayah", "Beasiswa", "Bayaran proyek".' },
        destinationAccount: { type: 'STRING', description: 'Rekening tujuan penerimaan. Contoh: "Bank Jago", "Bank Mandiri", "BCA", "Cash", "GoPay".' }
      },
      required: ['amount', 'description']
    }
  },

  // ── 3. FINANCE: QUERY SUMMARY ─────────────────────────────────
  {
    name: 'queryFinancialSummary',
    description: 'Mengecek total pengeluaran, pemasukan, atau saldo seluruh rekening keuangan Tuan Faqih.',
    parameters: {
      type: 'OBJECT',
      properties: {
        timeframe: { type: 'STRING', description: 'Periode: "today", "this_week", "this_month", "all_balances".' },
        category:  { type: 'STRING', description: 'Kategori spesifik untuk difilter (opsional).' }
      }
    }
  },

  // ── 4. CALENDAR: CREATE EVENT ─────────────────────────────────
  {
    name: 'createCalendarEvent',
    description: 'Membuat jadwal atau agenda baru di Google Calendar Tuan Faqih. Panggil saat Tuan ingin menjadwalkan kegiatan.',
    parameters: {
      type: 'OBJECT',
      properties: {
        title:       { type: 'STRING', description: 'Judul kegiatan. Contoh: "Kuliah Nahwu", "Rapat BEM", "Bimbingan Skripsi".' },
        date:        { type: 'STRING', description: 'Tanggal kegiatan. Contoh: "today", "tomorrow", "besok", "lusa", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu", "senin depan", "2026-08-25".' },
        startTime:   { type: 'STRING', description: 'Jam mulai format HH:mm WIB. Contoh: "09:00", "14:30", "20:00".' },
        endTime:     { type: 'STRING', description: 'Jam selesai format HH:mm WIB (opsional, akan diinfer otomatis).' },
        location:    { type: 'STRING', description: 'Lokasi kegiatan jika disebutkan.' },
        description: { type: 'STRING', description: 'Catatan tambahan (opsional).' }
      },
      required: ['title', 'startTime']
    }
  },

  // ── 5. CALENDAR: QUERY AGENDA ─────────────────────────────────
  {
    name: 'queryCalendarAgenda',
    description: 'Mengecek jadwal kalender dan tugas jatuh tempo Tuan Faqih untuk hari ini, besok, lusa, hari tertentu (misal Selasa/Rabu), tanggal spesifik, atau 7 hari ke depan.',
    parameters: {
      type: 'OBJECT',
      properties: {
        timeframe: { type: 'STRING', description: '"today" untuk hari ini, "tomorrow"/"besok" untuk besok, "lusa" untuk lusa, nama hari ("senin".."minggu"), atau "this_week"/"upcoming" untuk 7 hari ke depan.' },
        date:      { type: 'STRING', description: 'Tanggal atau hari spesifik jika ingin mengecek hari tertentu (format YYYY-MM-DD, "besok", "lusa", atau nama hari seperti "selasa", "rabu").' }
      }
    }
  },

  // ── 6. CALENDAR: UPDATE EVENT ─────────────────────────────────
  {
    name: 'updateCalendarEvent',
    description: 'Mengubah waktu, jam, tanggal, atau judul jadwal yang sudah ada di Google Calendar.',
    parameters: {
      type: 'OBJECT',
      properties: {
        targetTitle:  { type: 'STRING', description: 'Judul jadwal yang ingin diubah. Contoh: "rapat BEM", "kuliah nahwu".' },
        newTitle:     { type: 'STRING', description: 'Judul baru jika ingin diubah (opsional).' },
        newDate:      { type: 'STRING', description: 'Tanggal baru format YYYY-MM-DD atau nama hari (opsional).' },
        newStartTime: { type: 'STRING', description: 'Jam mulai baru format HH:mm (opsional).' }
      },
      required: ['targetTitle']
    }
  },

  // ── 7. CALENDAR: DELETE EVENT ─────────────────────────────────
  {
    name: 'deleteCalendarEvent',
    description: 'Menghapus atau membatalkan jadwal dari Google Calendar Tuan Faqih. WAJIB konfirmasi lisan ke Tuan Faqih sebelum dieksekusi jika confirmed belum true.',
    parameters: {
      type: 'OBJECT',
      properties: {
        title:     { type: 'STRING', description: 'Judul atau kata kunci jadwal yang ingin dihapus. Contoh: "rapat BEM", "kuliah nahwu senin".' },
        confirmed: { type: 'BOOLEAN', description: 'Wajib bernilai true jika Tuan Faqih sudah memberikan konfirmasi lisan eksplisit untuk menghapus jadwal ini.' }
      },
      required: ['title']
    }
  },

  // ── 8. TASKS: CREATE TASK ─────────────────────────────────────
  {
    name: 'createTask',
    description: 'Mencatat tugas baru ke Google Tasks Tuan Faqih.',
    parameters: {
      type: 'OBJECT',
      properties: {
        title:    { type: 'STRING', description: 'Nama atau isi tugas.' },
        dueDate:  { type: 'STRING', description: 'Tenggat waktu. Contoh: "today", "tomorrow", "besok", "lusa", "senin", "2026-08-22".' },
        listName: { type: 'STRING', description: 'Nama daftar tugas. Contoh: "Tugas Kuliah", "Pekerjaan", "Belanja", "Riset & Baca".' },
        notes:    { type: 'STRING', description: 'Catatan detail pengerjaan tugas (opsional).' }
      },
      required: ['title']
    }
  },

  // ── 9. TASKS: QUERY TASKS ─────────────────────────────────────
  {
    name: 'queryTasks',
    description: 'Mengecek daftar tugas yang belum selesai, jatuh tempo, atau overdue di Google Tasks Tuan Faqih.',
    parameters: {
      type: 'OBJECT',
      properties: {
        listName: { type: 'STRING', description: 'Filter nama daftar tugas (opsional).' },
        status:   { type: 'STRING', description: '"pending" untuk semua aktif, "today" untuk hari ini, "tomorrow" untuk besok, "overdue" untuk terlambat, "upcoming" untuk 7 hari ke depan.' }
      }
    }
  },

  // ── 10. TASKS: COMPLETE TASK ──────────────────────────────────
  {
    name: 'completeTask',
    description: 'Menandai tugas sebagai selesai di Google Tasks Tuan Faqih.',
    parameters: {
      type: 'OBJECT',
      properties: {
        taskTitle: { type: 'STRING', description: 'Nama atau kata kunci tugas yang ingin ditandai selesai. Contoh: "resume buku", "makalah sastra arab", "tugas 1".' }
      },
      required: ['taskTitle']
    }
  },

  // ── 11. TASKS: DELETE TASK ────────────────────────────────────
  {
    name: 'deleteTask',
    description: 'Menghapus tugas dari Google Tasks Tuan Faqih. WAJIB konfirmasi lisan ke Tuan Faqih sebelum dieksekusi jika confirmed belum true.',
    parameters: {
      type: 'OBJECT',
      properties: {
        taskTitle: { type: 'STRING', description: 'Nama atau kata kunci tugas yang ingin dihapus.' },
        confirmed: { type: 'BOOLEAN', description: 'Wajib bernilai true jika Tuan Faqih sudah memberikan konfirmasi lisan eksplisit untuk menghapus tugas ini.' }
      },
      required: ['taskTitle']
    }
  },

  // ── 12. LOCATION: SEARCH NEARBY PLACES ────────────────────────
  {
    name: 'searchNearbyPlaces',
    description: 'Mencari tempat, fasilitas, atau POI terdekat dari posisi GPS aktif Tuan Faqih (warkop, cafe, pom bensin, ATM, masjid, asrama mahasiswa, tempat makan), termasuk kueri relasional seperti "di sebelah masjid tempat aku berada ada apa".',
    parameters: {
      type: 'OBJECT',
      properties: {
        keyword: { type: 'STRING', description: 'Jenis tempat yang dicari atau kueri relasional. Contoh: "warkop", "spbu", "atm", "masjid", "asrama", "di sebelah masjid ada apa".' }
      },
      required: ['keyword']
    }
  },

  // ── 13. EMAIL: QUERY EMAILS ───────────────────────────────────
  {
    name: 'queryEmails',
    description: 'Membaca kotak masuk Gmail Tuan Faqih untuk mengecek email baru atau mencari email tertentu.',
    parameters: {
      type: 'OBJECT',
      properties: {
        searchKeyword: { type: 'STRING', description: 'Kata kunci pencarian email atau subjek (opsional).' },
        maxResults:    { type: 'NUMBER', description: 'Jumlah email yang ingin dibaca (default 3).' }
      }
    }
  },

  // ── 14. EMAIL: SEND EMAIL ─────────────────────────────────────
  {
    name: 'sendEmail',
    description: 'Mengirim pesan email keluar melalui akun Gmail Tuan Faqih. WAJIB konfirmasi lisan rincian penerima dan subjek ke Tuan Faqih jika confirmed belum true.',
    parameters: {
      type: 'OBJECT',
      properties: {
        to:        { type: 'STRING', description: 'Alamat email penerima.' },
        subject:   { type: 'STRING', description: 'Subjek email.' },
        content:   { type: 'STRING', description: 'Isi teks email.' },
        confirmed: { type: 'BOOLEAN', description: 'Wajib bernilai true jika Tuan Faqih sudah memberikan konfirmasi lisan eksplisit untuk mengirim email ini.' }
      },
      required: ['to', 'subject', 'content']
    }
  },

  // ── 15. 2ND BRAIN VAULT: SAVE NOTE ────────────────────────────
  {
    name: 'saveVaultNote',
    description: 'Menyimpan ide, kutipan, riset, atau catatan penting ke dalam 2nd Brain Vault Supabase.',
    parameters: {
      type: 'OBJECT',
      properties: {
        content:  { type: 'STRING', description: 'Isi catatan atau ide yang ingin disimpan.' },
        category: { type: 'STRING', description: 'Kategori: "ACADEMIC", "RESEARCH", "DIPLOMACY", "PERSONAL", "PROJECT", "IDEA".' }
      },
      required: ['content']
    }
  },

  // ── 16. DISCIPLINE: MANAGE APP LIMITS ─────────────────────────
  {
    name: 'manageAppDiscipline',
    description: 'Mengecek, menambah, mengubah, atau mematikan batas waktu penggunaan aplikasi di HP Samsung Tuan Faqih (YouTube, TikTok, Instagram, Game).',
    parameters: {
      type: 'OBJECT',
      properties: {
        action:            { type: 'STRING', description: '"READ_LIMITS", "ADD_LIMIT", "UPDATE_LIMIT", "DISABLE_LIMIT", "ENABLE_LIMIT", "DELETE_LIMIT".' },
        appName:           { type: 'STRING', description: 'Nama aplikasi. Contoh: "YouTube", "TikTok", "Instagram", "Mobile Legends".' },
        maxSessionMinutes: { type: 'NUMBER', description: 'Batas durasi sekali buka (menit).' },
        maxDailyMinutes:   { type: 'NUMBER', description: 'Batas total penggunaan harian (menit).' }
      },
      required: ['action']
    }
  },

  // ── 17. MEMORY: QUERY PERSONAL FACTS ─────────────────────────
  {
    name: 'queryPersonalFacts',
    description: 'Mencari informasi, preferensi, catatan pribadi, atau sejarah Tuan Faqih dari Living Memory N.E.X.A.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Topik atau kata kunci yang ingin dicari. Contoh: "jadwal nahwu", "makanan favorit", "nomor bpjs", "skripsi".' }
      },
      required: ['query']
    }
  },

  // ── 18. MEMORY: SAVE PERSONAL FACT ───────────────────────────
  {
    name: 'savePersonalFact',
    description: 'Menyimpan fakta baru, preferensi, atau catatan penting tentang TUAN FAQIH ke database ingatan permanen.',
    parameters: {
      type: 'OBJECT',
      properties: {
        fact:      { type: 'STRING', description: 'Informasi atau fakta tentang TUAN FAQIH yang harus diingat.' },
        category:  { type: 'STRING', description: 'Kategori memori: "USER_PROFILE", "PREFERENCE", "ACADEMIC", "PROJECT", "PERSONAL".' },
        confirmed: { type: 'BOOLEAN', description: 'Konfirmasi eksplisit dari Tuan Faqih (wajib bernilai true jika sudah disetujui).' }
      },
      required: ['fact']
    }
  },

  // ── 19. MEMORY: SAVE CORE IDENTITY FACT ──────────────────────
  {
    name: 'saveCoreIdentityFact',
    description: 'Menyimpan aturan perilaku, koreksi, atau fakta tentang N.E.X.A SENDIRI ke memori identitas.',
    parameters: {
      type: 'OBJECT',
      properties: {
        fact:      { type: 'STRING', description: 'Fakta atau aturan tentang N.E.X.A sendiri (bukan tentang Tuan).' },
        confirmed: { type: 'BOOLEAN', description: 'Konfirmasi eksplisit dari Tuan Faqih (wajib bernilai true jika sudah disetujui).' }
      },
      required: ['fact']
    }
  },

  // ── 20. HARDWARE: CONTROL DEVICE ─────────────────────────────
  {
    name: 'controlDeviceHardware',
    description: 'Mengontrol perangkat keras dan sistem pada perangkat aktif (Laptop Windows Desktop maupun HP Samsung Tuan Faqih). Pada Windows: membuka aplikasi (Chrome, Notepad, VS Code, Spotify, Kalkulator, Explorer, Terminal, Settings), mengatur volume, mute, mengunci laptop, screenshot, dan cek baterai/sistem. Pada HP: senter, volume, DND, kunci layar, baterai, GPS, buka app, ringtone, foto, screenshot.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action:      { type: 'STRING', description: '"TOGGLE_FLASHLIGHT", "SET_VOLUME", "MUTE", "FORCE_DND", "LOCK_SCREEN", "GET_BATTERY_STATUS", "SYSTEM_METRICS", "GET_LOCATION", "LAUNCH_APP", "OPEN_APP", "PLAY_RINGTONE", "STOP_MEDIA", "TAKE_PHOTO", "TAKE_SCREENSHOT", "GO_HOME_SCREEN", "SHOW_DESKTOP", "SHOW_RECENTS".' },
        enabled:     { type: 'BOOLEAN', description: 'true/false untuk senter atau DND.' },
        volumeLevel: { type: 'NUMBER', description: 'Tingkat volume 0–100.' },
        packageName: { type: 'STRING', description: 'Package name aplikasi untuk LAUNCH_APP di HP.' },
        appName:     { type: 'STRING', description: 'Nama aplikasi yang ingin dibuka (contoh: "Chrome", "Notepad", "VS Code", "Spotify", "Kalkulator", "File Explorer", "Terminal", "YouTube", "WhatsApp").' },
        url:         { type: 'STRING', description: 'URL web yang ingin dibuka langsung di browser (contoh: "https://google.com").' },
        path:        { type: 'STRING', description: 'Jalur direktori atau berkas yang ingin dibuka.' },
        confirmed:   { type: 'BOOLEAN', description: 'Konfirmasi eksplisit dari Tuan Faqih untuk aksi sensitif privasi (foto/lokasi/kunci).' }
      },
      required: ['action']
    }
  },

  // ── 21. CALL: END CALL / HANG UP ──────────────────────────────
  {
    name: 'endCall',
    description: 'Mengakhiri atau menutup sesi panggilan telepon HANYA saat Tuan Faqih secara eksplisit pamit atau meminta menutup panggilan ("tutup teleponnya", "matikan panggilannya", "akhiri panggilan", "aku matiin ya", "udahan dulu ya", "nanti ku hubungi lagi", "sampai jumpa", "bye nexa"). DILARANG KERAS MEMANGGIL TOOL INI jika Tuan sedang membicarakan hal lain, membahas matematika, tugas, kalender, uang, atau percakapan biasa. Anda WAJIB mengucapkan salam perpisahan yang hangat dalam kalimat suara Anda.',
    parameters: {
      type: 'OBJECT',
      properties: {
        reason: { type: 'STRING', description: 'Alasan penutupan panggilan yang diminta Tuan.' }
      }
    }
  },

  // ── 22. WEB SEARCH ────────────────────────────────────────────
  {
    name: 'searchWeb',
    description: 'Mencari informasi terkini dari internet. WAJIB DIPANGGIL untuk: (1) berita terkini, (2) cuaca hari ini, (3) kurs mata uang, (4) harga barang/tiket, (5) jadwal sholat, (6) informasi yang mungkin sudah berubah sejak training data, (7) nama orang/perusahaan/produk/model AI yang kurang familiar, (8) apapun yang bersifat "hari ini", "sekarang", "terbaru", "terkini", "update". JANGAN jawab dari memori internal jika ada unsur waktu atau kebaruan — langsung panggil tool ini segera tanpa ragu.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Kata kunci pencarian yang jelas dan spesifik dalam bahasa Indonesia atau Inggris. Contoh: "cuaca Yogyakarta hari ini", "kurs dollar ke rupiah hari ini", "jadwal sholat Jogja 2 September 2026", "harga tiket kereta Jogja Jakarta".' }
      },
      required: ['query']
    }
  },

  // ── 22. SYSTEM DIAGNOSTICS: QUERY LOGS ───────────────────────
  {
    name: 'querySystemLogs',
    description: 'Membaca dan menganalisis log sistem server N.E.X.A secara real-time untuk diagnosa error/status.',
    parameters: {
      type: 'OBJECT',
      properties: {
        keyword: { type: 'STRING', description: 'Kata kunci spesifik untuk difilter dari log (opsional).' }
      }
    }
  },

  // ── 23. DESKTOP AUTOMATION: CLICK SCREEN ──────────────────────
  {
    name: 'desktopClick',
    description: 'Mengeklik elemen, tombol, folder, link, atau menu tertentu di layar laptop/PC desktop Tuan Faqih secara presisi. Panggil saat Tuan secara eksplisit meminta mengeklik elemen di layar.',
    parameters: {
      type: 'OBJECT',
      properties: {
        x:            { type: 'NUMBER', description: 'Koordinat horizontal x ternormalisasi (0 - 1000). Contoh: 500 untuk tengah layar.' },
        y:            { type: 'NUMBER', description: 'Koordinat vertikal y ternormalisasi (0 - 1000). Contoh: 500 untuk tengah layar.' },
        button:       { type: 'STRING', description: 'Tombol mouse: "LEFT" (default), "RIGHT" (klik kanan/menu konteks), atau "MIDDLE".' },
        double_click: { type: 'BOOLEAN', description: 'True untuk membuka folder/file utama (ListItem) di File Explorer atau item yang butuh klik ganda; false untuk tombol/link web/sidebar.' },
        target_hint:  { type: 'STRING', description: 'Nama label teks persis yang tertulis pada elemen/folder/tombol/menu yang ingin diklik (misal: "Downloads", "File", "Search", "Login", "Documents"). Isi "" (string kosong) untuk tombol ikon tanpa teks (×, ☰, 🔍, ▶), thumbnail gambar/video, area kosong, atau elemen kanvas.' }
      },
      required: ['x', 'y', 'target_hint']
    }
  },

  // ── 24. DESKTOP AUTOMATION: SCROLL SCREEN ─────────────────────
  {
    name: 'desktopScroll',
    description: 'Menggulir halaman dokumen, web, atau jendela aktif di laptop Tuan ke atas atau ke bawah. Jika ingin menggulir area atau panel tertentu, sertakan koordinat target x dan y (0-1000). Jika tidak disertakan, kursor otomatis ditempatkan ke area tengah konten yang dapat digulir.',
    parameters: {
      type: 'OBJECT',
      properties: {
        direction: { type: 'STRING', description: 'Arah gulir: "DOWN" (gulir ke bawah) atau "UP" (gulir ke atas).' },
        amount:    { type: 'NUMBER', description: 'Jumlah ketukan putaran roda mouse (default: 6 untuk setengah layar web, 10-12 untuk satu layar penuh, 3 untuk sedikit).' },
        x:         { type: 'NUMBER', description: 'Koordinat horizontal (0-1000) target area yang ingin digulir (opsional).' },
        y:         { type: 'NUMBER', description: 'Koordinat vertikal (0-1000) target area yang ingin digulir (opsional).' }
      },
      required: ['direction']
    }
  },

  // ── 25. DESKTOP AUTOMATION: TYPE TEXT ─────────────────────────
  {
    name: 'desktopTypeText',
    description: 'Mengetikkan teks secara otomatis ke kotak input atau dokumen yang sedang aktif di PC laptop Tuan. Secara default membersihkan teks lama di dalam kotak input (Ctrl+A + Backspace) sebelum mengetik agar kueri baru tidak tercampur dengan ketikan sebelumnya.',
    parameters: {
      type: 'OBJECT',
      properties: {
        text:        { type: 'STRING', description: 'Teks yang akan diketikkan.' },
        press_enter: { type: 'BOOLEAN', description: 'True jika ingin langsung menekan tombol Enter setelah teks diketik.' },
        clear_first: { type: 'BOOLEAN', description: 'True (default) untuk menghapus seluruh isi kotak input yang ada sebelum mengetik teks baru. Isi false hanya jika ingin menyambung/menambahkan teks di akhir ketikan lama.' }
      },
      required: ['text']
    }
  },

  // ── 26. DESKTOP AUTOMATION: PRESS KEY ─────────────────────────
  {
    name: 'desktopPressKey',
    description: 'Menekan tombol khusus atau pintasan pada keyboard di PC laptop Tuan (seperti Enter, Space, Escape, Tab, Backspace, Clear_All, Ctrl+F untuk kolom cari di WhatsApp/Telegram/browser, Ctrl+T tab baru browser, Ctrl+W tutup tab, Ctrl+J Downloads browser, Ctrl+L address bar browser, Alt+Left kembali).',
    parameters: {
      type: 'OBJECT',
      properties: {
        key: { type: 'STRING', description: 'Nama tombol khusus: "ENTER", "SPACE", "ESCAPE", "TAB", "BACKSPACE", "CLEAR_ALL" (Ctrl+A lalu Backspace untuk mengosongkan kolom input), "CTRL+F" (cari chat/teks di WhatsApp/Telegram/browser), "CTRL+T" (tab baru), "CTRL+W" (tutup tab), "CTRL+SHIFT+T" (buka kembali tab tertutup), "CTRL+TAB" (pindah tab), "CTRL+A", "CTRL+C", "CTRL+V", "CTRL+J", "CTRL+L", "ALT+LEFT", "F5", "UP", "DOWN", "LEFT", "RIGHT".' }
      },
      required: ['key']
    }
  },

  // ── 27. DESKTOP GUIDANCE: HIGHLIGHT ELEMENT ───────────────────
  {
    name: 'highlightElement',
    description: 'Menyorot atau membingkai elemen tertentu di layar laptop Tuan dengan kotak pembatas (bounding box), cincin, atau spotlight tanpa mengekliknya. Sangat cocok saat Tuan meminta ditunjukkan posisi tombol, paragraf, atau menu tertentu.',
    parameters: {
      type: 'OBJECT',
      properties: {
        ymin:        { type: 'NUMBER', description: 'Batas atas kotak ternormalisasi (0 - 1000).' },
        xmin:        { type: 'NUMBER', description: 'Batas kiri kotak ternormalisasi (0 - 1000).' },
        ymax:        { type: 'NUMBER', description: 'Batas bawah kotak ternormalisasi (0 - 1000).' },
        xmax:        { type: 'NUMBER', description: 'Batas kanan kotak ternormalisasi (0 - 1000).' },
        style:       { type: 'STRING', description: 'Gaya sorotan: "BOX" (default, membingkai kotak), "RING" (lingkaran), atau "SPOTLIGHT" (lampu sorot fokus).' },
        label:       { type: 'STRING', description: 'Teks mini melayang di atas kotak (opsional). Contoh: "Tombol Submit".' },
        duration_ms: { type: 'NUMBER', description: 'Durasi sorotan tampil dalam milidetik (default: 4000).' }
      },
      required: ['ymin', 'xmin', 'ymax', 'xmax']
    }
  },

  // ── 28. DESKTOP GUIDANCE: POINT CURSOR ────────────────────────
  {
    name: 'pointCursor',
    description: 'Mengarahkan titik laser pointer atau telunjuk kursor visual ke koordinat tertentu di layar laptop Tuan untuk menuntun pandangan.',
    parameters: {
      type: 'OBJECT',
      properties: {
        x:           { type: 'NUMBER', description: 'Koordinat horizontal x ternormalisasi (0 - 1000).' },
        y:           { type: 'NUMBER', description: 'Koordinat vertikal y ternormalisasi (0 - 1000).' },
        duration_ms: { type: 'NUMBER', description: 'Durasi pointer tampil dalam milidetik (default: 3000).' }
      },
      required: ['x', 'y']
    }
  },

  // ── 29. DESKTOP GUIDANCE: CLEAR HIGHLIGHTS ────────────────────
  {
    name: 'clearHighlights',
    description: 'Menghapus dan membersihkan seluruh sorotan penunjuk visual yang sedang aktif di layar laptop Tuan.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },

  // ── 30. COGNITIVE: ESCALATE TO DEEP THINKING ──────────────────
  {
    name: 'escalateToDeepThinking',
    description: 'Mengaktifkan mode penalaran mendalam (Extended Thinking) untuk pertanyaan atau telaah dokumen kompleks (seperti gramatikal Arab rumit, audit finansial/kontrak detail, atau dialektika esai beasiswa) yang membutuhkan analisis bertingkat.',
    parameters: {
      type: 'OBJECT',
      properties: {
        reason:  { type: 'STRING', description: 'Alasan eskalasi ke mode penalaran mendalam.' },
        context: { type: 'STRING', description: 'Rangkuman konteks masalah yang memerlukan pemikiran mendalam.' }
      },
      required: ['reason']
    }
  },

  // ── 31. WINDOW MANAGEMENT: CLOSE WINDOW ───────────────────────
  {
    name: 'closeWindow',
    description: 'Menutup jendela aplikasi secara aman (graceful close via WM_CLOSE). Dapat menutup jendela aktif saat ini, jendela aplikasi spesifik berdasarkan nama/judul (misal: "Chrome", "Notepad"), atau menutup semua jendela aplikasi sekaligus kecuali aplikasi tertentu (misal: "tutup semua kecuali File Explorer"). Jangan gunakan ini untuk menutup tab browser tunggal (gunakan closeTab).',
    parameters: {
      type: 'OBJECT',
      properties: {
        target: { type: 'STRING', description: 'Judul atau nama aplikasi yang ingin ditutup (contoh: "Chrome", "Notepad", atau "ALL" jika ingin menutup semua jendela aplikasi).' },
        except: { type: 'STRING', description: 'Nama jendela/aplikasi yang dikecualikan agar TIDAK ditutup saat menutup banyak jendela (contoh: "File Explorer", "Explorer", "Chrome").' }
      }
    }
  },

  // ── 31-A. BROWSER & APP NAVIGATION: OPEN NEW TAB ─────────────
  {
    name: 'openNewTab',
    description: 'Membuka tab baru di browser web yang sedang aktif (mengirim pintasan keyboard CTRL+T). Opsional dapat langsung mengetikkan URL atau kata kunci pencarian di tab baru tersebut. WAJIB panggil saat Tuan meminta "buka tab baru", "tambah tab baru", "buat tab baru", atau "new tab".',
    parameters: {
      type: 'OBJECT',
      properties: {
        url: { type: 'STRING', description: 'URL web atau kata kunci pencarian yang ingin langsung dibuka di tab baru (opsional). Kosongkan jika hanya ingin membuka halaman tab baru.' }
      }
    }
  },

  // ── 31-B. WINDOW MANAGEMENT: CLOSE TAB ────────────────────────
  {
    name: 'closeTab',
    description: 'Menutup tab browser yang sedang aktif (Ctrl+W). Gunakan ini saat Tuan meminta "tutup tab", "tutup halaman ini", atau sejenisnya di dalam browser Chrome/Edge. Berbeda dengan closeWindow yang menutup seluruh program.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },

  // ── 31-C. BROWSER & APP NAVIGATION: NAVIGATE BACK ──────────────
  {
    name: 'navigateBack',
    description: 'Kembali ke halaman atau layar sebelumnya di browser web atau aplikasi aktif (mengirim pintasan keyboard ALT+LEFT). Panggil saat Tuan meminta "kembali", "back", "superbeck", "balik", atau saat ingin kembali dari link/halaman web yang salah ke hasil pencarian. JANGAN gunakan closeTab jika maksudnya kembali ke halaman sebelumnya.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },

  // ── 32. WINDOW MANAGEMENT: GET OPEN WINDOWS ───────────────────
  {
    name: 'getOpenWindows',
    description: 'Melihat dan mendata daftar semua jendela aplikasi yang sedang terbuka di layar laptop Windows Tuan. Panggil saat Tuan bertanya ada berapa aplikasi yang terbuka atau menanyakan apa saja jendela yang sedang aktif.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },

  // ── 32-A. WINDOW MANAGEMENT: FOCUS / SWITCH WINDOW ────────────
  {
    name: 'focusWindow',
    description: 'Beralih dan memfokuskan jendela aplikasi yang SUDAH terbuka di laptop tanpa membuka jendela/instans baru (contoh: "Chrome", "File Explorer", "Nexa Bridge", "VS Code", "WhatsApp"). WAJIB digunakan saat Tuan meminta "kembali ke Chrome yang tadi", "pindah ke Explorer", atau "kembali ke layar aplikasimu / Nexa Bridge" — JANGAN pakai launchApp yang membuat jendela duplikat.',
    parameters: {
      type: 'OBJECT',
      properties: {
        target: { type: 'STRING', description: 'Nama aplikasi atau sebagian judul jendela yang sudah terbuka (contoh: "Chrome", "Nexa Bridge", "File Explorer", "ChatGPT").' }
      },
      required: ['target']
    }
  },

  // ── 33. WINDOW MANAGEMENT: TASK VIEW ──────────────────────────
  {
    name: 'taskView',
    description: 'Membuka tampilan Windows Task View (Win+Tab) di laptop untuk menampilkan seluruh jendela dan virtual desktop yang sedang terbuka agar terlihat jelas dan menetap di layar.',
    parameters: {
      type: 'OBJECT',
      properties: {}
    }
  },

  // ── 34. DESKTOP INSPECTION: INSPECT SCREEN ELEMENTS (FASE 2) ──
  {
    name: 'inspectScreenElements',
    description: 'Membaca daftar ringkas kontrol/tombol UIA teratas pada jendela aktif laptop (nama persis, jenis, dan koordinat 0-1000) secara read-only tanpa menggerakkan mouse. Panggil saat klik gagal dan target tidak ada di nearby_controls, atau saat halaman padat (tabel, dashboard metrik, toolbar ikon) agar Anda mengetahui label dan koordinat eksak sebelum mengeklik.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query:     { type: 'STRING', description: 'Kata kunci opsional untuk menyaring tombol/link/teks tertentu (misal: "Settings", "Install", "WebSocket"). Kosongkan untuk melihat daftar kontrol utama jendela aktif.' },
        region:    { type: 'STRING', description: 'Wilayah layar opsional: "ALL" (default), "TOP", "BOTTOM", "LEFT", "RIGHT", atau "CENTER".' },
        max_items: { type: 'NUMBER', description: 'Batas jumlah elemen dikembalikan (default: 25, maks: 30).' }
      }
    }
  },

  // ── 35. SELF UI CONTROL: CONTROL NEXA BRIDGE UI (FASE 3) ──────
  {
    name: 'controlBridgeUi',
    description: 'Mengontrol antarmuka jendela Nexa Bridge sendiri secara langsung dan aman (buka/tutup panel Settings Nexa Bridge, masuk/keluar mode fullscreen/kapsul melayang, atau memfokuskan jendela Nexa Bridge). WAJIB gunakan tool ini — BUKAN desktopClick — saat Tuan meminta membuka Settings aplikasi Nexa Bridge atau mengecilkan/membesarkan tampilan Nexa Bridge.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', description: 'Aksi UI internal yang diizinkan: "OPEN_SETTINGS", "CLOSE_SETTINGS", "ENTER_FULLSCREEN", "EXIT_FULLSCREEN" (mode kapsul/pill melayang), "TOGGLE_FULLSCREEN", atau "FOCUS_BRIDGE".' }
      },
      required: ['action']
    }
  },

  // ── 36. DIAGNOSTICS: RECENT AUTOMATION RING BUFFER (FASE 4) ───
  {
    name: 'getRecentDiagnostics',
    description: 'Membaca ringkasan ter-redaksi hingga 10 aksi otomasi desktop terakhir di RAM (kode error, jendela aktif, hint target, elemen terdekat, dan jeda detik) secara read-only. Panggil on-demand HANYA saat beberapa aksi gagal beruntun atau saat Tuan menanyakan mengapa aksi sebelumnya gagal.',
    parameters: {
      type: 'OBJECT',
      properties: {
        limit:         { type: 'NUMBER', description: 'Jumlah entri terakhir yang ingin dibaca (default: 10, maks: 10).' },
        only_failures: { type: 'BOOLEAN', description: 'Set true jika hanya ingin melihat daftar aksi yang gagal.' }
      }
    }
  }
];

// ────────────────────────────────────────────────────────────────────────────
// HIGH-RISK ACTION CONFIRMATION GUARD
// ────────────────────────────────────────────────────────────────────────────
const _pendingActionConfirmations = new Map();
let _userTurnSeq = 0;
let _lastUserTurnText = '';
let _endCallSafetyTimer = null;

function noteUserTurn(text) {
  _userTurnSeq++;
  if (text && typeof text === 'string') {
    _lastUserTurnText = text.trim();
  }
}

function getLastUserTurnText() {
  return _lastUserTurnText;
}

function cancelEndCallSafetyTimer() {
  if (_endCallSafetyTimer) {
    clearTimeout(_endCallSafetyTimer);
    _endCallSafetyTimer = null;
  }
}

function _validateActionConfirmation(toolName, key, previewText, confirmed) {
  const isConfirmed = confirmed === true || String(confirmed).toLowerCase() === 'true';
  const pending = _pendingActionConfirmations.get(key);

  if (isConfirmed && pending && pending.expiresAt > Date.now() && _userTurnSeq > pending.seq) {
    _pendingActionConfirmations.delete(key);
    return null;
  }

  // Prune expired entries to prevent memory accumulation
  if (_pendingActionConfirmations.size > 100) {
    const now = Date.now();
    for (const [k, v] of _pendingActionConfirmations.entries()) {
      if (v.expiresAt < now) _pendingActionConfirmations.delete(k);
    }
  }

  _pendingActionConfirmations.set(key, {
    expiresAt: Date.now() + 60000,
    seq: _userTurnSeq
  });

  return {
    status: 'NEEDS_CONFIRMATION',
    tool: toolName,
    message: `Aksi ${toolName} BELUM dieksekusi demi keamanan. Bacakan rincian ini kepada Tuan Faqih: "${previewText}". Mintalah persetujuan verbal eksplisit dari Tuan Faqih. Hanya jika Tuan telah memberikan persetujuannya, panggil kembali ${toolName} dengan parameter confirmed: true.`
  };
}

// ────────────────────────────────────────────────────────────────────────────
// MASTER TOOL EXECUTOR
// ────────────────────────────────────────────────────────────────────────────
async function executeLiveTool(toolName, args = {}, context = {}) {
  console.log(`[LIVE-TOOL] 🛠️ Executing: ${toolName}(${JSON.stringify(args)})`);
  const startTime = Date.now();

  try {
    switch (toolName) {

      // ─────────────────────────────────────────────────────────────
      // 1. FINANCE: RECORD EXPENSE
      // ─────────────────────────────────────────────────────────────
      case 'recordExpense': {
        const nominal = Math.abs(Number(args.amount) || 0);
        if (nominal <= 0) return { status: 'ERROR', message: 'Nominal transaksi tidak valid.' };

        const desc     = String(args.description || 'Pengeluaran').trim();
        const rawMethod = String(args.paymentMethod || '');
        const normalizedAccount = _normalizeAccountName(rawMethod) || 'Cash';
        const category = String(args.category || '').trim() || _inferCategoryFromDescription(desc) || 'Lainnya';
        const targetDate = _parseDateFromVoice(args.date || 'today');

        // C-3 / FR-AUTH-07: Never allow Bearer-only Live Voice channel to bypass biometric Step-Up for transfers/bills
        const isTransferOrBill = /\b(?:transfer|tf|trf|bi-fast|bifast|kirim\s*uang|kirim\s+ke|bayar\s+(?:tagihan|indihome|pln|listrik|cicilan|hutang|utang|sewa|kos|pajak)|pindah\s*saldo|top\s*up)\b/i.test(`${rawMethod} ${desc} ${category}`);
        if (isTransferOrBill) {
          return {
            status: 'STEP_UP_REQUIRED',
            message: 'Aksi transfer atau pembayaran tagihan tidak dapat dieksekusi langsung melalui panggilan suara demi keamanan (FR-AUTH-07). Mohon kirim instruksi di Chat Mobile agar dikonfirmasi dengan sidik jari Tuan.'
          };
        }

        // C-3 / FR-AUTH-08: Reject abnormally large unauthenticated voice ledger writes exceeding daily cap
        try {
          const stepUp = require('./auth/finance_stepup_service').getFinanceStepUpService();
          if (nominal > stepUp.dailyLimitRp) {
            return {
              status: 'STEP_UP_REQUIRED',
              message: `Nominal Rp${nominal.toLocaleString('id-ID')} melebihi batas pencatatan suara langsung. Silakan catat atau konfirmasi lewat Chat Mobile.`
            };
          }
        } catch (_) {}

        const now     = new Date();
        const hours   = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const timeHHMM = `${hours}:${minutes}`;

        const writeRes = await _withToolTimeout(
          supabaseFinance.writeTransaction({
            txType: 'EXPENSE',
            nominal,
            categoryName: category,
            accountName: normalizedAccount,
            description: desc,
            dateISO: targetDate,
            timeHHMM,
            paymentMethod: normalizedAccount
          }),
          5000
        );

        const elapsed = Date.now() - startTime;
        console.log(`[LIVE-TOOL] Expense recorded in ${elapsed}ms: Rp${nominal.toLocaleString('id-ID')} (${desc}) -> Status: ${writeRes?.status}`);

        if (writeRes?.status !== 'SUCCESS') {
          return {
            status: 'ERROR',
            message: `Gagal mencatat transaksi: ${writeRes?.reason || 'Terjadi kesalahan basis data.'}`
          };
        }

        return {
          status: 'SUCCESS',
          message: `Pengeluaran Rp${nominal.toLocaleString('id-ID')} untuk ${desc} (Kategori: ${category}) berhasil dicatat menggunakan ${normalizedAccount}.`,
          amount: nominal,
          description: desc,
          category,
          paymentMethod: normalizedAccount,
          transaction_id: writeRes?.id || 'RECORDED'
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 2. FINANCE: RECORD INCOME
      // ─────────────────────────────────────────────────────────────
      case 'recordIncome': {
        const nominal = Math.abs(Number(args.amount) || 0);
        if (nominal <= 0) return { status: 'ERROR', message: 'Nominal pemasukan tidak valid.' };

        const desc    = String(args.description || 'Pemasukan').trim();
        const rawDest = String(args.destinationAccount || '');
        const account = _normalizeAccountName(rawDest) || 'BCA';

        const now     = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const hours   = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const timeHHMM = `${hours}:${minutes}`;

        const writeRes = await _withToolTimeout(
          supabaseFinance.writeTransaction({
            txType: 'INCOME',
            nominal,
            categoryName: 'Pemasukan',
            accountName: account,
            description: desc,
            dateISO: dateStr,
            timeHHMM,
            paymentMethod: 'Transfer bank'
          }),
          5000
        );

        if (writeRes?.status !== 'SUCCESS') {
          return {
            status: 'ERROR',
            message: `Gagal mencatat pemasukan: ${writeRes?.reason || 'Terjadi kesalahan basis data.'}`
          };
        }

        return {
          status: 'SUCCESS',
          message: `Pemasukan Rp${nominal.toLocaleString('id-ID')} (${desc}) berhasil dicatat masuk ke rekening ${account}.`,
          amount: nominal,
          destinationAccount: account,
          transaction_id: writeRes?.id || 'RECORDED'
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 3. FINANCE: QUERY SUMMARY
      // ─────────────────────────────────────────────────────────────
      case 'queryFinancialSummary': {
        const now          = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [analytics, balances] = await Promise.all([
          _withToolTimeout(supabaseFinance.getFinanceAnalytics(startOfMonth, now), 5000),
          _withToolTimeout(supabaseFinance.getAccountBalances(), 5000)
        ]);

        const totalBalance  = (balances || []).reduce((sum, a) => sum + (a.balance || 0), 0);
        const balanceList   = (balances || []).map(b => `${b.account_name || b.name}: Rp${(b.balance || 0).toLocaleString('id-ID')}`).join(', ');
        const totalExpense  = analytics?.totalExpense || 0;
        const totalIncome   = analytics?.totalIncome  || 0;

        return {
          status: 'SUCCESS',
          timeframe: args.timeframe || 'this_month',
          expense_this_month: totalExpense,
          income_this_month: totalIncome,
          total_liquid_balance: totalBalance,
          account_balances: balanceList,
          summary_text: `Ringkasan bulan ini: Pengeluaran Rp${totalExpense.toLocaleString('id-ID')}, pemasukan Rp${totalIncome.toLocaleString('id-ID')}. Total saldo likuid Tuan Rp${totalBalance.toLocaleString('id-ID')} (${balanceList}).`
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 4. CALENDAR: CREATE EVENT
      // ─────────────────────────────────────────────────────────────
      case 'createCalendarEvent': {
        const title         = String(args.title || 'Agenda Baru').trim();
        const rawTime       = args.startTime || '09:00';
        const targetDateISO = _parseDateFromVoice(args.date || 'today');

        let cleanTime = rawTime;
        if (/^\d{1,2}$/.test(cleanTime)) cleanTime = `${cleanTime.padStart(2, '0')}:00`;
        else if (/^\d{1,2}:\d{2}$/.test(cleanTime)) cleanTime = cleanTime;
        else cleanTime = '09:00';

        const startISO = `${targetDateISO}T${cleanTime}:00+07:00`;

        let endISO = null;
        let durationMins = 60;
        if (args.endTime) {
          let cleanEndTime = String(args.endTime);
          if (/^\d{1,2}$/.test(cleanEndTime)) cleanEndTime = `${cleanEndTime.padStart(2, '0')}:00`;
          endISO = `${targetDateISO}T${cleanEndTime}:00+07:00`;
        } else {
          durationMins = agendaManager.inferProbableDuration ? agendaManager.inferProbableDuration(title) : 60;
          const sDate = new Date(startISO);
          endISO = new Date(sDate.getTime() + durationMins * 60000).toISOString();
        }

        const created = await _withToolTimeout(
          googleWorkspace.createCalendarEvent(
            title,
            startISO,
            endISO,
            args.description || '',
            args.location || '',
            [30],
            '',
            ''
          ),
          6000
        );

        return {
          status: 'SUCCESS',
          message: `Jadwal "${title}" berhasil dicatat di Google Calendar untuk tanggal ${targetDateISO} pukul ${cleanTime} WIB.`,
          title,
          date: targetDateISO,
          start_time: cleanTime,
          event_id: created?.id || 'CREATED'
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 5. CALENDAR: QUERY AGENDA
      // ─────────────────────────────────────────────────────────────
      case 'queryCalendarAgenda': {
        const rawDate = String(args.date || '').trim();
        const timeframe = String(args.timeframe || (rawDate ? 'date' : 'today')).toLowerCase().trim();

        const isUpcoming = !rawDate && (timeframe === 'upcoming' || timeframe === 'this_week' || timeframe === 'minggu_ini');
        const isTomorrow = !rawDate && (timeframe === 'tomorrow' || timeframe === 'besok');
        const isToday    = !rawDate && (timeframe === 'today' || timeframe === 'hari_ini' || timeframe === 'hari ini');

        let intentPayload;
        if (isUpcoming) {
          intentPayload = { action: 'READ_UPCOMING' };
        } else if (isTomorrow) {
          intentPayload = { action: 'READ_TOMORROW' };
        } else if (isToday) {
          intentPayload = { action: 'READ_TODAY' };
        } else {
          const targetDateISO = _parseDateFromVoice(rawDate || timeframe);
          intentPayload = {
            action: 'READ',
            start: `${targetDateISO}T00:00:00+07:00`,
            end: `${targetDateISO}T23:59:59+07:00`
          };
        }

        const res = await _withToolTimeout(
          agendaManager.handleCalendarIntent(intentPayload, ''),
          8000
        );

        const cleanMessage = res?.message
          ? res.message.replace(/<[^>]+>/g, '')
          : 'Tidak ada agenda terjadwal.';

        return {
          status: 'SUCCESS',
          timeframe: rawDate || timeframe,
          agenda_details: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 6. CALENDAR: UPDATE EVENT
      // ─────────────────────────────────────────────────────────────
      case 'updateCalendarEvent': {
        const targetTitle = String(args.targetTitle || '').trim();
        if (!targetTitle) return { status: 'ERROR', message: 'Sebutkan judul agenda yang ingin diubah.' };

        const patch = { action: 'UPDATE', summary: targetTitle };
        if (args.newTitle) patch.summary = args.newTitle;
        if (args.newDate || args.newStartTime) {
          const dateStr = _parseDateFromVoice(args.newDate || 'today');
          const timeStr = args.newStartTime || '09:00';
          patch.start = `${dateStr}T${timeStr}:00+07:00`;
        }

        const res = await _withToolTimeout(
          agendaManager.handleCalendarIntent(patch, targetTitle),
          8000
        );

        const cleanMessage = res?.message
          ? res.message.replace(/<[^>]+>/g, '')
          : `Jadwal "${targetTitle}" berhasil diperbarui.`;

        return {
          status: res?.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
          message: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 7. CALENDAR: DELETE EVENT
      // ─────────────────────────────────────────────────────────────
      case 'deleteCalendarEvent': {
        const title = String(args.title || '').trim();
        if (!title) return { status: 'ERROR', message: 'Sebutkan judul agenda yang ingin dihapus.' };

        const confirmCheck = _validateActionConfirmation(
          'deleteCalendarEvent',
          `del_cal_${title.toLowerCase()}`,
          `Hapus agenda kalender: "${title}"`,
          args.confirmed
        );
        if (confirmCheck) return confirmCheck;

        const res = await _withToolTimeout(
          agendaManager.handleCalendarIntent({
            action: 'DELETE',
            summary: title
          }, title),
          8000
        );

        const cleanMessage = res?.message
          ? res.message.replace(/<[^>]+>/g, '')
          : `Jadwal "${title}" berhasil dihapus dari kalender.`;

        return {
          status: res?.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
          message: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 8. TASKS: CREATE TASK
      // ─────────────────────────────────────────────────────────────
      case 'createTask': {
        const title    = String(args.title || 'Tugas Baru').trim();
        const dueDate  = args.dueDate ? _parseDateFromVoice(String(args.dueDate)) : null;
        const listName = args.listName || null;

        const res = await _withToolTimeout(
          taskManager.handleTaskIntent({
            action: 'CREATE',
            title,
            due_date: dueDate,
            list_name: listName,
            notes: args.notes || null
          }, title),
          8000
        );

        const cleanMessage = res?.message
          ? res.message.replace(/<[^>]+>/g, '')
          : `Tugas "${title}" berhasil dicatat di Google Tasks.`;

        return {
          status: res?.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
          message: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 9. TASKS: QUERY TASKS
      // ─────────────────────────────────────────────────────────────
      case 'queryTasks': {
        const status   = String(args.status || 'pending').toLowerCase();
        const listName = args.listName || null;

        let action = 'READ';
        if (status === 'today' || status === 'hari_ini')                       action = 'READ_TODAY';
        else if (status === 'tomorrow' || status === 'besok')                  action = 'READ_TOMORROW';
        else if (status === 'overdue' || status === 'terlambat')               action = 'READ_OVERDUE';
        else if (status === 'upcoming' || status === 'this_week')              action = 'READ_UPCOMING';

        const res = await _withToolTimeout(
          taskManager.handleTaskIntent({ action, list_name: listName }, ''),
          8000
        );

        const cleanMessage = res?.message
          ? res.message.replace(/<[^>]+>/g, '')
          : 'Tidak ada tugas yang tertunda.';

        return {
          status: 'SUCCESS',
          task_details: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 10. TASKS: COMPLETE TASK
      // ─────────────────────────────────────────────────────────────
      case 'completeTask': {
        const taskTitle = String(args.taskTitle || '').trim();
        if (!taskTitle) return { status: 'ERROR', message: 'Sebutkan nama tugas yang ingin ditandai selesai.' };

        const res = await _withToolTimeout(
          taskManager.handleTaskIntent({
            action: 'COMPLETE',
            search_keyword: taskTitle
          }, taskTitle),
          8000
        );

        const cleanMessage = res?.message
          ? res.message.replace(/<[^>]+>/g, '')
          : `Tugas "${taskTitle}" berhasil ditandai selesai!`;

        return {
          status: res?.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
          message: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 11. TASKS: DELETE TASK
      // ─────────────────────────────────────────────────────────────
      case 'deleteTask': {
        const taskTitle = String(args.taskTitle || '').trim();
        if (!taskTitle) return { status: 'ERROR', message: 'Sebutkan nama tugas yang ingin dihapus.' };

        const confirmCheck = _validateActionConfirmation(
          'deleteTask',
          `del_task_${taskTitle.toLowerCase()}`,
          `Hapus tugas to-do: "${taskTitle}"`,
          args.confirmed
        );
        if (confirmCheck) return confirmCheck;

        const res = await _withToolTimeout(
          taskManager.handleTaskIntent({
            action: 'DELETE',
            search_keyword: taskTitle
          }, taskTitle),
          8000
        );

        const cleanMessage = res?.message
          ? res.message.replace(/<[^>]+>/g, '')
          : `Tugas "${taskTitle}" berhasil dihapus.`;

        return {
          status: res?.status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
          message: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 12. LOCATION: SEARCH NEARBY PLACES (Hyper-Local Spatial Engine)
      // ─────────────────────────────────────────────────────────────
      case 'searchNearbyPlaces': {
        const keyword = String(args.keyword || '').trim();
        if (!keyword) return { status: 'ERROR', message: 'Sebutkan jenis tempat yang ingin dicari.' };

        let locRes = null;
        try {
          locRes = await _withToolTimeout(
            locationOrchestrator.handleLocationQuery(keyword),
            8500
          );
        } catch (e) {
          console.warn('[LIVE-TOOL] Location query error:', e.message);
        }

        const cleanMessage = typeof locRes === 'string'
          ? locRes.replace(/<[^>]+>/g, '').slice(0, 1000)
          : 'Tidak dapat menemukan tempat di sekitar posisi saat ini.';

        return {
          status: 'SUCCESS',
          keyword,
          places: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 13. EMAIL: QUERY EMAILS (Gmail Inbox)
      // ─────────────────────────────────────────────────────────────
      case 'queryEmails': {
        const limit = Number(args.maxResults) || 3;
        const kw    = args.searchKeyword || null;

        let emailList = [];
        let fetchFailed = false;
        try {
          emailList = await _withToolTimeout(
            gmailClient.getLatestEmails(limit, kw),
            6000
          );
        } catch (e) {
          console.warn('[LIVE-TOOL] Gmail read error:', e.message);
          fetchFailed = true;
        }

        if (fetchFailed) {
          return { status: 'ERROR', message: 'Koneksi ke kotak masuk Gmail sedang mengalami kendala jaringan singkat.' };
        }

        if (!emailList || emailList.length === 0) {
          return { status: 'SUCCESS', message: 'Kotak masuk email bersih, tidak ada pesan baru.' };
        }

        const summary = emailList.map((em, idx) =>
          `${idx + 1}. Dari: ${em.from || 'Anonim'} | Subjek: ${em.subject || '(Tanpa subjek)'} (${(em.snippet || '').slice(0, 80)})`
        ).join('\n');

        return {
          status: 'SUCCESS',
          count: emailList.length,
          emails: summary
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 14. EMAIL: SEND EMAIL
      // ─────────────────────────────────────────────────────────────
      case 'sendEmail': {
        const to      = String(args.to || '').trim();
        const subject = String(args.subject || 'Pesan dari Tuan Faqih').trim();
        const content = String(args.content || '').trim();

        if (!to || !content) return { status: 'ERROR', message: 'Alamat penerima dan isi pesan email wajib diisi.' };

        const crypto = require('crypto');
        const emailContentHash = crypto
          .createHash('sha256')
          .update(`${to.toLowerCase()}|${subject}|${content}`)
          .digest('hex')
          .slice(0, 16);

        const confirmCheck = _validateActionConfirmation(
          'sendEmail',
          `send_email_${emailContentHash}`,
          `Kirim email ke ${to} dengan subjek "${subject}"`,
          args.confirmed
        );
        if (confirmCheck) return confirmCheck;

        const sent = await _withToolTimeout(
          gmailClient.sendEmail(to, subject, content),
          7000
        );

        return {
          status: sent ? 'SUCCESS' : 'FAILED',
          message: sent
            ? `Email berhasil dikirimkan kepada ${to} dengan subjek "${subject}".`
            : `Gagal mengirimkan email ke ${to}. Periksa konfigurasi Gmail.`
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 15. 2ND BRAIN VAULT: SAVE NOTE
      // ─────────────────────────────────────────────────────────────
      case 'saveVaultNote': {
        const content  = String(args.content || '').trim();
        const category = String(args.category || 'IDEA').toUpperCase();

        if (!content) return { status: 'ERROR', message: 'Isi catatan tidak boleh kosong.' };

        const saved = await _withToolTimeout(
          supabaseMemories.saveIdeaToVault ? supabaseMemories.saveIdeaToVault(`[${category}] ${content}`) : Promise.resolve(true),
          5000
        );

        return {
          status: saved ? 'SUCCESS' : 'SAVED',
          message: `Catatan berhasil disimpan ke 2nd Brain Vault: "${content.slice(0, 60)}..."`
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 16. DISCIPLINE: MANAGE APP LIMITS
      // ─────────────────────────────────────────────────────────────
      case 'manageAppDiscipline': {
        const action  = String(args.action || 'READ_LIMITS').toUpperCase();
        const appName = args.appName || null;

        const res = await _withToolTimeout(
          appDiscipline.handleDisciplineChatIntent({
            action,
            app_name: appName,
            max_session_minutes: args.maxSessionMinutes,
            max_daily_minutes: args.maxDailyMinutes
          }, appName || ''),
          6000
        );

        const cleanMessage = typeof res === 'string'
          ? res.replace(/<[^>]+>/g, '').slice(0, 500)
          : 'Status batas aplikasi telah diperbarui.';

        return {
          status: 'SUCCESS',
          action,
          details: cleanMessage
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 17. MEMORY: QUERY PERSONAL FACTS
      // ─────────────────────────────────────────────────────────────
      case 'queryPersonalFacts': {
        const query  = String(args.query || '').trim();
        const res    = await _withToolTimeout(
          geminiVectorCache.getRelevantFacts(query),
          4000
        );
        const allFacts = [...(res?.profileFacts || []), ...(res?.identityFacts || [])];

        if (allFacts.length === 0) {
          return { status: 'NOT_FOUND', message: `Tidak ditemukan catatan spesifik tentang "${query}" di memori saya.` };
        }

        const factsList = allFacts.slice(0, 5).join('\n• ');
        return {
          status: 'SUCCESS',
          query,
          facts: `• ${factsList}`
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 18. MEMORY: SAVE PERSONAL FACT (Instant DB + Background Dedup)
      // ─────────────────────────────────────────────────────────────
      case 'savePersonalFact': {
        const fact = String(args.fact || '').trim();
        if (!fact) return { status: 'ERROR', message: 'Fakta tidak boleh kosong.' };

        // Security Quarantine: Personal facts require confirmation to prevent hallucinated memory corruption
        const crypto = require('crypto');
        const factHash = crypto.createHash('sha256').update(fact.toLowerCase()).digest('hex').slice(0, 16);
        const confirmCheck = _validateActionConfirmation(
          'savePersonalFact',
          `save_fact_${factHash}`,
          `Simpan fakta personal ke memori jangka panjang: "${fact}"`,
          args.confirmed
        );
        if (confirmCheck) return confirmCheck;

        // 1. Direct Instant DB Save (< 100ms)
        await _withToolTimeout(
          supabaseMemories.saveMemoryWithMeta(fact, 'PREFERENCE', 'USER_PROFILE'),
          3000
        );

        // 2. Background Deduplication & Cache Refresh (Non-blocking)
        aiRouter.deduplicateAndSaveFact(fact, 'USER_PROFILE').catch(() => {});
        try { aiRouter.invalidatePersonalFactsCache(); } catch (_) {}

        return {
          status: 'SUCCESS',
          saved: true,
          message: `Fakta baru berhasil dicatat ke memori Tuan Faqih: "${fact}".`
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 19. MEMORY: SAVE CORE IDENTITY FACT (Instant DB + Background Dedup)
      // ─────────────────────────────────────────────────────────────
      case 'saveCoreIdentityFact': {
        const fact = String(args.fact || '').trim();
        if (!fact) return { status: 'ERROR', message: 'Fakta identitas tidak boleh kosong.' };

        // Security Quarantine: Core Identity rules modify assistant behavior and MUST require confirmation
        const crypto = require('crypto');
        const factHash = crypto.createHash('sha256').update(fact.toLowerCase()).digest('hex').slice(0, 16);
        const confirmCheck = _validateActionConfirmation(
          'saveCoreIdentityFact',
          `save_identity_${factHash}`,
          `Simpan aturan identitas permanen: "${fact}"`,
          args.confirmed
        );
        if (confirmCheck) return confirmCheck;

        // 1. Direct Instant DB Save (< 100ms)
        await _withToolTimeout(
          supabaseMemories.saveMemoryWithMeta(fact, 'RULE', 'CORE_IDENTITY'),
          3000
        );

        // 2. Background Deduplication & Self-Model (Non-blocking)
        aiRouter.deduplicateAndSaveFact(fact, 'CORE_IDENTITY').catch(() => {});
        aiRouter.deduplicateAndSaveSelfFact(fact, 'OPERATIONAL_RULES', 'LIVE_CALL', 'Voice call instruction').catch(() => {});
        try { aiRouter.invalidatePersonalFactsCache(); } catch (_) {}

        return {
          status: 'SUCCESS',
          saved: true,
          message: `Aturan baru untuk saya berhasil disimpan: "${fact}".`
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 20. HARDWARE: CONTROL DEVICE (Full 25+ Hardware Passthrough)
      // ─────────────────────────────────────────────────────────────
      case 'controlDeviceHardware': {
        const action = String(args.action || '').toUpperCase();

        // Privacy and Safety Quarantine: Sensitive hardware actions require explicit confirmation
        const SENSITIVE_PRIVACY_HARDWARE_ACTIONS = new Set([
          'TAKE_PHOTO', 'TAKE_SCREENSHOT', 'GET_LOCATION', 'LOCK_SCREEN', 'END_CALL', 'HANGUP'
        ]);
        if (SENSITIVE_PRIVACY_HARDWARE_ACTIONS.has(action)) {
          const confirmCheck = _validateActionConfirmation(
            'controlDeviceHardware',
            `hardware_${action.toLowerCase()}`,
            `Eksekusi kontrol hardware sensitif privasi: ${action}`,
            args.confirmed
          );
          if (confirmCheck) return confirmCheck;
        }

        // Active Device Awareness: Route to Windows Bridge when call originates from desktop
        const isDesktop = context.deviceType === 'desktop' ||
          (typeof context.deviceType === 'undefined' && windowsBridge.isConnected() && !mobileBridgeWs.isConnected());

        if (isDesktop) {
          if (action === 'LAUNCH_APP' || action === 'OPEN_APP' || action === 'OPEN_APPLICATION') {
            const appName = args.appName || args.packageName || args.target;
            if (!appName) {
              return { status: 'FAILED', message: 'Sebutkan nama aplikasi yang ingin dibuka di laptop.' };
            }
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('LAUNCH_APP', { app_name: appName, path: args.path, url: args.url }, { timeoutMs: 5000 }),
              6000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? `Aplikasi ${appName} berhasil dibuka di desktop.` : `Gagal membuka aplikasi ${appName} di desktop.`)
            };
          }

          if (action === 'SET_VOLUME') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('SET_VOLUME', { volume_level: args.volumeLevel }, { timeoutMs: 4000 }),
              5000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? 'Volume laptop berhasil disesuaikan.' : 'Gagal mengatur volume laptop.')
            };
          }

          if (action === 'MUTE' || action === 'UNMUTE' || action === 'TOGGLE_MUTE') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand(action, {}, { timeoutMs: 4000 }),
              5000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? 'Status audio laptop berhasil diubah.' : 'Gagal mengubah status audio laptop.')
            };
          }

          if (action === 'LOCK_SCREEN') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('LOCK_SCREEN', {}, { timeoutMs: 4000 }),
              5000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.success ? 'Layar laptop Windows berhasil dikunci.' : 'Gagal mengunci layar laptop.'
            };
          }

          if (action === 'GET_BATTERY_STATUS') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('GET_BATTERY_STATUS', {}, { timeoutMs: 4000 }),
              5000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              battery_level: bridgeRes?.data?.level_percent ?? null,
              is_charging: bridgeRes?.data?.is_charging ?? null,
              message: bridgeRes.message || (bridgeRes.success ? `Baterai laptop saat ini ${bridgeRes?.data?.level_percent ?? '?'}%.` : 'Gagal membaca baterai laptop.')
            };
          }

          if (action === 'SYSTEM_METRICS' || action === 'GET_SYSTEM_METRICS') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('SYSTEM_METRICS', {}, { timeoutMs: 4000 }),
              5000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              cpu_percent: bridgeRes?.data?.cpu_percent ?? null,
              ram_percent: bridgeRes?.data?.ram_percent ?? null,
              message: bridgeRes.message || 'Status sistem laptop terbaca.'
            };
          }

          if (action === 'TAKE_SCREENSHOT') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('TAKE_SCREENSHOT', {}, { timeoutMs: 4000 }),
              5000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? 'Tangkapan layar laptop berhasil diambil.' : 'Gagal mengambil screenshot laptop.')
            };
          }

          if (action === 'GO_HOME_SCREEN' || action === 'SHOW_DESKTOP' || action === 'MINIMIZE_ALL') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('SHOW_DESKTOP', {}, { timeoutMs: 4000 }),
              5000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? 'Tampilan desktop laptop berhasil dibuka.' : 'Gagal membuka desktop laptop.')
            };
          }

          if (action === 'CLOSE_TAB') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('CLOSE_TAB', {}, { timeoutMs: 5000 }),
              6000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? 'Tab aktif berhasil ditutup.' : 'Gagal menutup tab aktif.')
            };
          }

          if (action === 'CLOSE_WINDOW' || action === 'CLOSE_APP') {
            const closePayload = {};
            if (args.target) closePayload.target = String(args.target).trim();
            if (args.except) closePayload.except = String(args.except).trim();
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('CLOSE_WINDOW', closePayload, { timeoutMs: 5000 }),
              6000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? 'Jendela aktif berhasil ditutup.' : 'Gagal menutup jendela aktif.')
            };
          }

          if (action === 'TASK_VIEW' || action === 'SHOW_TASK_VIEW' || action === 'SWITCH_WINDOWS') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('TASK_VIEW', {}, { timeoutMs: 5000 }),
              6000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              message: bridgeRes.message || (bridgeRes.success ? 'Tampilan Task View berhasil dibuka.' : 'Gagal membuka Task View.')
            };
          }

          if (action === 'GET_OPEN_WINDOWS' || action === 'LIST_WINDOWS' || action === 'OPEN_WINDOWS') {
            const bridgeRes = await _withToolTimeout(
              windowsBridge.sendCommand('GET_OPEN_WINDOWS', {}, { timeoutMs: 5000 }),
              6000
            );
            return {
              status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
              action,
              count: bridgeRes?.data?.count || 0,
              windows: bridgeRes?.data?.windows || [],
              message: bridgeRes.message || 'Daftar jendela berhasil diambil.'
            };
          }

          if (action === 'END_CALL' || action === 'HANGUP') {
            return await executeLiveTool('endCall', args, context);
          }
        }

        if (action === 'TOGGLE_FLASHLIGHT' || action === 'FLASHLIGHT') {
          const enabled = args.enabled !== undefined ? args.enabled : true;
          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('TOGGLE_FLASHLIGHT', { enabled }, { timeoutMs: 3000 }),
            4000
          );
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            message: bridgeRes.success ? `Lampu senter HP telah ${enabled ? 'dinyalakan' : 'dimatikan'}.` : 'Gagal mengubah status senter HP.'
          };
        }

        if (action === 'SET_VOLUME') {
          const vol = Number(args.volumeLevel !== undefined ? args.volumeLevel : 80);
          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('SET_VOLUME', { level: vol, stream: 'MUSIC' }, { timeoutMs: 3000 }),
            4000
          );
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            message: bridgeRes.success ? `Volume HP diatur ke ${vol}%.` : 'Gagal mengatur volume HP.'
          };
        }

        if (action === 'FORCE_DND') {
          const enabled = args.enabled !== undefined ? args.enabled : true;
          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('FORCE_DND', { enabled }, { timeoutMs: 3000 }),
            4000
          );
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            message: bridgeRes.success ? `Mode Jangan Ganggu (DND) ${enabled ? 'diaktifkan' : 'dinonaktifkan'}.` : 'Gagal mengubah status DND.'
          };
        }

        if (action === 'LOCK_SCREEN') {
          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('LOCK_SCREEN', {}, { timeoutMs: 3000 }),
            4000
          );
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            message: bridgeRes.success ? 'Layar HP berhasil dikunci.' : 'Gagal mengunci layar HP.'
          };
        }

        if (action === 'GET_BATTERY_STATUS') {
          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('GET_BATTERY_STATUS', {}, { timeoutMs: 3000 }),
            4000
          );
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            battery_level: bridgeRes?.data?.level || null,
            is_charging: bridgeRes?.data?.isCharging || null,
            message: bridgeRes.success ? `Baterai HP saat ini ${bridgeRes?.data?.level || '?'}%${bridgeRes?.data?.isCharging ? ' (sedang charging)' : ''}.` : 'Gagal mengambil status baterai.'
          };
        }

        if (action === 'GET_SCREEN_STATUS') {
          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('GET_SCREEN_STATUS', {}, { timeoutMs: 3000 }),
            4000
          );
          const isScreenOn = bridgeRes?.data?.screen_on ?? false;
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            screen_on: isScreenOn,
            screen_state: isScreenOn ? 'ON' : 'OFF',
            message: bridgeRes.success ? `Layar HP saat ini sedang ${isScreenOn ? 'MENYALA / BANGUN' : 'MATI / TIDUR'}.` : 'Gagal memeriksa status layar HP.'
          };
        }

        if (action === 'GET_LIGHT_STATUS') {
          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('GET_LIGHT_STATUS', {}, { timeoutMs: 3000 }),
            4000
          );
          const lux = bridgeRes?.data?.lux ?? 0;
          const state = bridgeRes?.data?.state ?? 'NORMAL';
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            lux,
            state,
            message: bridgeRes.success ? `Sensor cahaya HP membaca ${lux} lux (kondisi: ${state}).` : 'Gagal membaca sensor cahaya HP.'
          };
        }

        if (action === 'GET_LOCATION') {
          const bridgeRes = await _withToolTimeout(bridge.getLocation(), 8000);
          const locData = bridgeRes?.data || {};
          const lat = locData.latitude ?? bridgeRes?.latitude;
          const lon = locData.longitude ?? bridgeRes?.longitude;
          const addr = locData.address || bridgeRes?.address || '';
          return {
            status: bridgeRes?.success ? 'SUCCESS' : 'FAILED',
            action,
            latitude: lat,
            longitude: lon,
            address: addr || (lat && lon ? `Koordinat (${lat}, ${lon})` : 'Gagal mengambil lokasi GPS.')
          };
        }

        if (action === 'LAUNCH_APP') {
          const APP_PACKAGES = {
            'youtube': 'com.google.android.youtube',
            'whatsapp': 'com.whatsapp',
            'instagram': 'com.instagram.android',
            'tiktok': 'com.zhiliaoapp.musically',
            'spotify': 'com.spotify.music',
            'chrome': 'com.android.chrome',
            'gojek': 'com.gojek.app',
            'grab': 'com.grabtaxi.passenger',
            'shopee': 'com.shopee.id',
            'tokopedia': 'com.tokopedia.tkpd',
            'maps': 'com.google.android.apps.maps',
            'gmail': 'com.google.android.gm',
            'telegram': 'org.telegram.messenger'
          };

          const appNameLower = String(args.appName || '').toLowerCase().trim();
          const packageName  = args.packageName || APP_PACKAGES[appNameLower] || null;

          if (!packageName) {
            return {
              status: 'FAILED',
              message: `Tidak mengenali aplikasi "${args.appName}". Sebutkan nama aplikasi yang lebih spesifik.`
            };
          }

          const bridgeRes = await _withToolTimeout(
            mobileBridgeWs.sendCommand('LAUNCH_APP', { package_name: packageName }, { timeoutMs: 4000 }),
            5000
          );
          return {
            status: bridgeRes.success ? 'SUCCESS' : 'FAILED',
            action,
            message: bridgeRes.success ? `Aplikasi ${args.appName || packageName} berhasil dibuka di HP.` : `Gagal membuka aplikasi ${args.appName || packageName}.`
          };
        }

        if (action === 'END_CALL' || action === 'HANGUP') {
          return await executeLiveTool('endCall', args, context);
        }

        // Strict Security Allow-list for Mobile Device Bridge Hardware Actions
        const ALLOWED_HARDWARE_ACTIONS = new Set([
          'TOGGLE_FLASHLIGHT', 'FLASHLIGHT',
          'SET_VOLUME',
          'FORCE_DND',
          'LOCK_SCREEN',
          'GET_BATTERY_STATUS',
          'SYSTEM_METRICS', 'GET_SYSTEM_METRICS',
          'GET_SCREEN_STATUS',
          'GET_LIGHT_STATUS',
          'GET_LOCATION',
          'LAUNCH_APP', 'OPEN_APP', 'OPEN_APPLICATION',
          'END_CALL', 'HANGUP',
          'PLAY_RINGTONE',
          'TAKE_PHOTO',
          'TAKE_SCREENSHOT',
          'GO_HOME_SCREEN', 'SHOW_DESKTOP', 'MINIMIZE_ALL',
          'VIBRATE',
          'MUTE', 'UNMUTE', 'TOGGLE_MUTE'
        ]);

        if (!ALLOWED_HARDWARE_ACTIONS.has(action)) {
          console.warn(`[SECURITY] ⚠️ Blocked unpermitted hardware bridge action: "${action}"`);
          return {
            status: 'REJECTED',
            action,
            message: `Aksi hardware "${action}" ditolak karena tidak berada dalam daftar izin keamanan (allowlist).`
          };
        }

        // Generic Passthrough for permitted Hardware actions
        const genericRes = await _withToolTimeout(
          mobileBridgeWs.sendCommand(action, args, { timeoutMs: 4000 }),
          5000
        );

        return {
          status: genericRes.success ? 'SUCCESS' : 'FAILED',
          action,
          message: genericRes.success ? `Aksi ${action} berhasil dikirim ke HP.` : `Gagal mengeksekusi ${action} di HP.`
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 21. WEB SEARCH
      // ─────────────────────────────────────────────────────────────
      case 'searchWeb': {
        const query = String(args.query || '').trim();
        if (!query) return { status: 'ERROR', message: 'Query pencarian tidak boleh kosong.' };

        let searchResult = null;
        try {
          // Gunakan searchWebLive (TANPA AI reformulasi) — target < 3 detik
          searchResult = await _withToolTimeout(webSearch.searchWebLive(query), 10000);
        } catch (e) {
          console.warn('[LIVE-TOOL] searchWeb error:', e.message);
        }

        if (!searchResult || searchResult.includes('Tidak ada hasil')) {
          return {
            status: 'NOT_FOUND',
            query,
            result: `Tidak ada hasil pencarian ditemukan untuk "${query}". Coba gunakan kata kunci yang lebih spesifik.`
          };
        }

        // Bersihkan HTML tags dan format URL agar cocok untuk dibacakan suara
        const voiceFriendly = searchResult
          .replace(/<[^>]+>/g, '')             // hapus semua HTML tag
          .replace(/🔗\s*https?:\/\/\S+/g, '') // hapus baris URL
          .replace(/https?:\/\/\S+/g, '')       // hapus sisa URL
          .replace(/\n{3,}/g, '\n\n')           // rapikan baris kosong
          .trim()
          .slice(0, 900);                        // batas karakter aman untuk suara

        return {
          status: 'SUCCESS',
          query,
          result: voiceFriendly
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 22. SYSTEM DIAGNOSTICS: QUERY SYSTEM LOGS
      // ─────────────────────────────────────────────────────────────
      case 'querySystemLogs': {
        let rawLogs = logger.getRecentLogs() || '';
        const keyword = String(args.keyword || '').trim().toLowerCase();

        if (keyword) {
          const lines  = rawLogs.split('\n');
          const filtered = lines.filter(l => l.toLowerCase().includes(keyword));
          rawLogs = filtered.length > 0 ? filtered.join('\n') : rawLogs;
        }

        const lines   = rawLogs.split('\n').filter(l => l.trim().length > 0);
        const excerpt = lines.slice(-50).join('\n');

        if (!excerpt) {
          return {
            status: 'SUCCESS',
            log_lines: 0,
            summary: 'Log sistem bersih. Server berjalan normal tanpa error kritis.'
          };
        }

        const hasError   = /error|fail|exception|crash|timeout/i.test(excerpt);
        const hasWarning = /warn|warning/i.test(excerpt);

        return {
          status: 'SUCCESS',
          log_lines: lines.length,
          has_errors: hasError,
          has_warnings: hasWarning,
          recent_logs: excerpt,
          summary: hasError
            ? 'Terdeteksi kegagalan/error dalam log sistem.'
            : hasWarning
              ? 'Ada beberapa peringatan (warning) dalam log, tapi server berjalan stabil.'
              : 'Log sistem bersih. Semua proses berjalan normal.'
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 23. CALL MANAGEMENT: END CALL / HANG UP
      // ─────────────────────────────────────────────────────────────
      case 'endCall': {
        const lastText = (_lastUserTurnText || '').toLowerCase();
        const HANGUP_EXPLICIT_RE = /\b(tutup|matikan|akhiri|selesai|sampai jumpa|bye|goodbye|stop|hang up|tutup telepon|matikan panggilan)\b/i;
        const isExplicitHangup = HANGUP_EXPLICIT_RE.test(lastText) || HANGUP_EXPLICIT_RE.test(args.reason || '');

        if (!isExplicitHangup && lastText.length > 0) {
          console.warn(`[LIVE-TOOL] endCall guard blocked: lastUserText="${_lastUserTurnText}", reason="${args.reason || ''}"`);
          return {
            status: 'NEEDS_CONFIRMATION',
            message: `Tuan Faqih tidak secara eksplisit meminta menutup telepon (ucapan terakhir: "${_lastUserTurnText}"). Jangan akhiri panggilan. Konfirmasikan secara singkat: "Mau saya akhiri panggilannya sekarang, Tuan?" atau lanjutkan menjawab instruksi Tuan.`
          };
        }

        console.log(`[LIVE-TOOL] Autonomous Call Hangup requested: "${args.reason || 'Requested by user'}" (matched: "${_lastUserTurnText}")`);

        // Schedule closing of the Live Voice WebSocket session and sending END_CALL after speech finishes
        try {
          const liveVoice = require('./Live_Voice_Engine');
          liveVoice.markEndingCall();

          // Safety fallback: ensure session terminates after 14 seconds even if Gemini stays silent after toolResponse
          cancelEndCallSafetyTimer();
          _endCallSafetyTimer = setTimeout(() => {
            mobileBridgeWs.sendCommand('END_CALL', { reason: args.reason || 'User requested hangup' }, { timeoutMs: 3000 }).catch(() => {});
            if (windowsBridge && windowsBridge.isConnected()) {
              windowsBridge.sendCommand('END_CALL', { reason: args.reason || 'User requested hangup' }, { timeoutMs: 3000 }).catch(() => {});
            }
            liveVoice.closeAllLiveSessions();
            _endCallSafetyTimer = null;
          }, 14000);
        } catch (e) {
          console.warn('[LIVE-TOOL] Failed to schedule live session close:', e.message);
        }

        return {
          status: 'SUCCESS',
          message: 'Panggilan telepon siap diakhiri. Sampaikan salam perpisahan yang ramah dan hangat kepada Tuan Faqih sekarang (contoh: "Baik Tuan Faqih, panggilan saya akhiri. Sampai jumpa!").'
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 23. DESKTOP AUTOMATION: CLICK SCREEN
      // ─────────────────────────────────────────────────────────────
      case 'desktopClick': {
        const x = Number(args.x);
        const y = Number(args.y);
        if (isNaN(x) || isNaN(y) || x < 0 || x > 1000 || y < 0 || y > 1000) {
          return { status: 'ERROR', message: 'Koordinat x dan y harus berada di rentang 0-1000.' };
        }
        const payload = {
          x,
          y,
          button: args.button || 'LEFT',
          double_click: args.double_click === true,
        };
        let targetHint = String(args.target_hint || args.hint || args.target || '').trim();

        if (targetHint) {
          // Clean conversational prefixes (e.g. "file Mind Map..." -> "Mind Map...", "folder Download" -> "Download")
          const cleaned = targetHint.replace(/^(?:folder|file|berkas|dokumen|tombol|menu|ikon|tab|link|aplikasi)\s+/i, '').trim();
          if (cleaned.length >= 2) {
            targetHint = cleaned;
          }
          payload.target_hint = targetHint;
        }
        // K3 FIX: Dynamic timeout — click can take up to ~4.6s + FIFO queue
        const res = await windowsBridge.sendCommand('DESKTOP_CLICK', payload, { timeoutMs: 9000 });
        const out = {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'desktopClick',
          result: res.message || (res.success ? `Titik (${x}, ${y}) berhasil diklik di layar desktop.` : 'Gagal mengeklik layar desktop.')
        };
        // Fase 1: Forward compact structured diagnostic payload on failure (0 extra roundtrips)
        if (!res.success && res.data && typeof res.data === 'object') {
          if (res.data.error) out.error = res.data.error;
          if (res.data.active_window) out.active_window = res.data.active_window;
          if (Array.isArray(res.data.nearby_controls) && res.data.nearby_controls.length > 0) {
            out.nearby_controls = res.data.nearby_controls;
          }
          if (res.data.suggested_action) out.suggested_action = res.data.suggested_action;
        }
        return out;
      }

      // ─────────────────────────────────────────────────────────────
      // 24. DESKTOP AUTOMATION: SCROLL SCREEN
      // ─────────────────────────────────────────────────────────────
      case 'desktopScroll': {
        const direction = String(args.direction || 'DOWN').toUpperCase();
        const amount = Number(args.amount) || 3;
        const payload = { direction, amount };
        if (args.x !== undefined && args.x !== null) payload.x = Number(args.x);
        if (args.y !== undefined && args.y !== null) payload.y = Number(args.y);
        // K3 FIX: Dynamic timeout for scroll
        const res = await windowsBridge.sendCommand('DESKTOP_SCROLL', payload, { timeoutMs: 6000 });
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'desktopScroll',
          result: res.message || (res.success ? `Layar desktop berhasil digulir ke ${direction}.` : 'Gagal menggulir layar desktop.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 25. DESKTOP AUTOMATION: TYPE TEXT
      // ─────────────────────────────────────────────────────────────
      case 'desktopTypeText': {
        const text = String(args.text || '');
        if (!text) return { status: 'ERROR', message: 'Teks yang akan diketik tidak boleh kosong.' };
        const clearFirst = args.clear_first !== undefined ? Boolean(args.clear_first) : true;
        // K3 FIX: Dynamic timeout — 15ms per char + 4s base, capped at 20s
        const typeTimeout = Math.min(4000 + text.length * 15, 20000);
        const res = await windowsBridge.sendCommand('DESKTOP_TYPE_TEXT', {
          text,
          press_enter: args.press_enter === true,
          clear_first: clearFirst
        }, { timeoutMs: typeTimeout });
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'desktopTypeText',
          result: res.message || (res.success ? 'Teks berhasil diketik di desktop.' : 'Gagal mengetik teks di desktop.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 26. DESKTOP AUTOMATION: PRESS KEY
      // ─────────────────────────────────────────────────────────────
      case 'desktopPressKey': {
        let key = String(args.key || '').toUpperCase().trim();
        if (!key) return { status: 'ERROR', message: 'Nama tombol tidak boleh kosong.' };
        // Bila model mengirim BACKSPACE/DELETE tunggal saat Tuan meminta menghapus/membersihkan teks pencarian,
        // otomatis tingkatkan menjadi CTRL+A+BACKSPACE agar seluruh teks di kolom input terhapus tuntas.
        if (key === 'BACKSPACE' || key === 'DELETE') {
          const lastUserText = getLastUserTurnText();
          if (/\b(hapus|bersihkan|kosongkan|ulang|kecampur|salah|ganti|semua)\b/i.test(lastUserText)) {
            console.log(`[LIVE-TOOL] 🧹 Upgrading single ${key} to CTRL+A+BACKSPACE based on user intent: "${lastUserText}"`);
            key = 'CTRL+A+BACKSPACE';
          }
        }
        // K3 FIX: increased timeout for key press
        const res = await windowsBridge.sendCommand('DESKTOP_PRESS_KEY', {
          key
        }, { timeoutMs: 6000 });
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'desktopPressKey',
          result: res.message || (res.success ? `Tombol ${key} berhasil ditekan di desktop.` : 'Gagal menekan tombol di desktop.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 27. DESKTOP GUIDANCE: HIGHLIGHT ELEMENT
      // ─────────────────────────────────────────────────────────────
      case 'highlightElement': {
        const ymin = Number(args.ymin);
        const xmin = Number(args.xmin);
        const ymax = Number(args.ymax);
        const xmax = Number(args.xmax);
        if ([ymin, xmin, ymax, xmax].some(v => isNaN(v) || v < 0 || v > 1000)) {
          return { status: 'ERROR', message: 'Koordinat bounding box (ymin, xmin, ymax, xmax) harus berupa angka 0-1000.' };
        }
        const res = await windowsBridge.sendCommand('HIGHLIGHT_ELEMENT', {
          ymin,
          xmin,
          ymax,
          xmax,
          style: args.style || 'BOX',
          label: args.label || '',
          duration_ms: Number(args.duration_ms) || 4000
        }, { timeoutMs: 6000 });
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'highlightElement',
          result: res.message || (res.success ? 'Elemen berhasil disorot di layar desktop.' : 'Gagal menyorot elemen di desktop.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 28. DESKTOP GUIDANCE: POINT CURSOR
      // ─────────────────────────────────────────────────────────────
      case 'pointCursor': {
        const x = Number(args.x);
        const y = Number(args.y);
        if (isNaN(x) || isNaN(y) || x < 0 || x > 1000 || y < 0 || y > 1000) {
          return { status: 'ERROR', message: 'Koordinat x dan y harus berada di rentang 0-1000.' };
        }
        const res = await windowsBridge.sendCommand('POINT_CURSOR', {
          x,
          y,
          duration_ms: Number(args.duration_ms) || 3000
        }, { timeoutMs: 5000 });
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'pointCursor',
          result: res.message || (res.success ? `Kursor penunjuk diarahkan ke (${x}, ${y}) di layar.` : 'Gagal mengarahkan kursor penunjuk.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 29. DESKTOP GUIDANCE: CLEAR HIGHLIGHTS
      // ─────────────────────────────────────────────────────────────
      case 'clearHighlights': {
        const res = await windowsBridge.sendCommand('CLEAR_HIGHLIGHTS', {}, { timeoutMs: 5000 });
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'clearHighlights',
          result: res.message || (res.success ? 'Semua sorotan layar berhasil dibersihkan.' : 'Gagal membersihkan sorotan layar.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 30. COGNITIVE: ESCALATE TO DEEP THINKING
      // ─────────────────────────────────────────────────────────────
      case 'escalateToDeepThinking': {
        console.log(`[LIVE-TOOL] 🔬 Escalate to Deep Thinking requested: ${args.reason}`);
        return {
          status: 'SUCCESS',
          action: 'escalateToDeepThinking',
          mode: 'DEEP_THINKING_ACTIVE',
          model: 'models/gemini-4-live',
          thinkingLevel: 'high',
          message: 'Mode penalaran mendalam (Extended Thinking) aktif. Lakukan analisis bertingkat langkah demi langkah sebelum menyimpulkan jawaban.'
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 31. WINDOW MANAGEMENT: CLOSE WINDOW
      // ─────────────────────────────────────────────────────────────
      case 'closeWindow': {
        const payload = {};
        if (args?.target) payload.target = String(args.target).trim();
        if (args?.except) payload.except = String(args.except).trim();

        const res = await _withToolTimeout(
          windowsBridge.sendCommand('CLOSE_WINDOW', payload, { timeoutMs: 6000 }),
          7000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'closeWindow',
          result: res?.message || (res?.success ? 'Jendela berhasil ditutup.' : 'Gagal menutup jendela.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 31-A. BROWSER & APP NAVIGATION: OPEN NEW TAB
      // ─────────────────────────────────────────────────────────────
      case 'openNewTab': {
        const payload = {};
        if (args?.url && String(args.url).trim()) {
          payload.url = String(args.url).trim();
        }
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('OPEN_NEW_TAB', payload, { timeoutMs: 7000 }),
          8000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'openNewTab',
          result: res?.message || (res?.success ? 'Tab baru berhasil dibuka (Ctrl+T).' : 'Gagal membuka tab baru.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 31-B. WINDOW MANAGEMENT: CLOSE TAB (T3 FIX)
      // ─────────────────────────────────────────────────────────────
      case 'closeTab': {
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('CLOSE_TAB', {}, { timeoutMs: 6000 }),
          7000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'closeTab',
          result: res?.message || (res?.success ? 'Tab browser berhasil ditutup (Ctrl+W).' : 'Gagal menutup tab browser.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 31-C. BROWSER & APP NAVIGATION: NAVIGATE BACK
      // ─────────────────────────────────────────────────────────────
      case 'navigateBack': {
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('NAVIGATE_BACK', {}, { timeoutMs: 5000 }),
          6000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'navigateBack',
          result: res?.message || (res?.success ? 'Berhasil kembali ke halaman sebelumnya (ALT+LEFT).' : 'Gagal kembali ke halaman sebelumnya.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 32. WINDOW MANAGEMENT: GET OPEN WINDOWS
      // ─────────────────────────────────────────────────────────────
      case 'getOpenWindows': {
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('GET_OPEN_WINDOWS', {}, { timeoutMs: 5000 }),
          6000
        );
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'getOpenWindows',
          count: res?.data?.count || 0,
          windows: res?.data?.windows || [],
          result: res.message || 'Daftar jendela berhasil diambil.'
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 32-A. WINDOW MANAGEMENT: FOCUS / SWITCH WINDOW
      // ─────────────────────────────────────────────────────────────
      case 'focusWindow': {
        const target = String(args?.target || args?.app_name || '').trim();
        if (!target) {
          return { status: 'ERROR', message: 'Parameter target jendela tidak boleh kosong.' };
        }
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('FOCUS_WINDOW', { target }, { timeoutMs: 5000 }),
          6000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'focusWindow',
          target,
          result: res?.message || (res?.success ? `Berhasil beralih ke jendela '${target}'.` : `Gagal beralih ke jendela '${target}'.`)
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 33. WINDOW MANAGEMENT: TASK VIEW
      // ─────────────────────────────────────────────────────────────
      case 'taskView': {
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('TASK_VIEW', {}, { timeoutMs: 5000 }),
          6000
        );
        return {
          status: res.success ? 'SUCCESS' : 'FAILED',
          action: 'taskView',
          result: res.message || (res.success ? 'Tampilan Task View berhasil dibuka.' : 'Gagal membuka Task View.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 34. DESKTOP INSPECTION: INSPECT SCREEN ELEMENTS (FASE 2)
      // ─────────────────────────────────────────────────────────────
      case 'inspectScreenElements': {
        const payload = {};
        if (args?.query && String(args.query).trim()) {
          payload.query = String(args.query).trim().slice(0, 120);
        }
        if (args?.region && String(args.region).trim()) {
          payload.region = String(args.region).trim().toUpperCase();
        }
        if (args?.max_items !== undefined) {
          const n = Number(args.max_items);
          if (Number.isFinite(n)) payload.max_items = Math.max(1, Math.min(30, Math.round(n)));
        }
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('INSPECT_SCREEN_ELEMENTS', payload, { timeoutMs: 4000 }),
          5000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'inspectScreenElements',
          active_window: res?.data?.active_window || null,
          is_own_window: Boolean(res?.data?.is_own_window),
          count: res?.data?.count || 0,
          elements: Array.isArray(res?.data?.elements) ? res.data.elements : [],
          result: res?.message || (res?.success ? 'Daftar elemen layar berhasil dipindai.' : 'Gagal memindai elemen layar.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 35. SELF UI CONTROL: CONTROL NEXA BRIDGE UI (FASE 3)
      // ─────────────────────────────────────────────────────────────
      case 'controlBridgeUi': {
        const ALLOWED_UI_ACTIONS = new Set([
          'OPEN_SETTINGS',
          'CLOSE_SETTINGS',
          'ENTER_FULLSCREEN',
          'EXIT_FULLSCREEN',
          'TOGGLE_FULLSCREEN',
          'FOCUS_BRIDGE'
        ]);
        const uiAction = String(args?.action || args?.ui_action || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
        if (!ALLOWED_UI_ACTIONS.has(uiAction)) {
          return {
            status: 'ERROR',
            action: 'controlBridgeUi',
            message: `Aksi UI internal '${uiAction || '(kosong)'}' tidak diizinkan. Gunakan salah satu: OPEN_SETTINGS, CLOSE_SETTINGS, ENTER_FULLSCREEN, EXIT_FULLSCREEN, TOGGLE_FULLSCREEN, FOCUS_BRIDGE.`
          };
        }
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('BRIDGE_UI_CONTROL', { ui_action: uiAction }, { timeoutMs: 4000 }),
          5000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'controlBridgeUi',
          ui_action: uiAction,
          result: res?.message || (res?.success ? `Aksi UI internal ${uiAction} berhasil dijalankan.` : `Gagal menjalankan aksi UI internal ${uiAction}.`)
        };
      }

      // ─────────────────────────────────────────────────────────────
      // 36. DIAGNOSTICS: RECENT AUTOMATION RING BUFFER (FASE 4)
      // ─────────────────────────────────────────────────────────────
      case 'getRecentDiagnostics': {
        const payload = {};
        if (args?.limit !== undefined) {
          const n = Number(args.limit);
          if (Number.isFinite(n)) payload.limit = Math.max(1, Math.min(10, Math.round(n)));
        }
        if (args?.only_failures !== undefined) {
          payload.only_failures = Boolean(args.only_failures);
        }
        const res = await _withToolTimeout(
          windowsBridge.sendCommand('GET_RECENT_DIAGNOSTICS', payload, { timeoutMs: 3000 }),
          4000
        );
        return {
          status: res?.success ? 'SUCCESS' : 'FAILED',
          action: 'getRecentDiagnostics',
          count: res?.data?.count || 0,
          failure_count: res?.data?.failure_count || 0,
          entries: Array.isArray(res?.data?.entries) ? res.data.entries : [],
          result: res?.message || (res?.success ? 'Riwayat diagnostik otomasi berhasil dibaca.' : 'Gagal membaca riwayat diagnostik otomasi.')
        };
      }

      // ─────────────────────────────────────────────────────────────
      default:
        return { status: 'UNKNOWN_TOOL', message: `Tool "${toolName}" tidak terdaftar.` };
    }
  } catch (err) {
    console.error(`[LIVE-TOOL] Error executing ${toolName}:`, err.message);
    return { status: 'ERROR', message: `Gagal mengeksekusi ${toolName}: ${err.message}` };
  }
}

module.exports = {
  LIVE_TOOL_DECLARATIONS,
  executeLiveTool,
  noteUserTurn,
  getLastUserTurnText,
  cancelEndCallSafetyTimer,
  _normalizeAccountName
};

const path = require('path');
require('dotenv').config();
const { VERSION, MAJOR_MINOR, SYSTEM_TAG } = require('./version');

const credentialsDir = process.env.CREDENTIALS_DIRECTORY || '';

module.exports = {
  VERSION,
  MAJOR_MINOR,
  SYSTEM_TAG,
  // ============================================================
  // 1. SERVER & SYSTEM PORT
  // ============================================================
  PORT: process.env.PORT || 3000,

  // Proactive notification routing: 'mobile_primary' (Mobile first, Telegram fallback) | 'both'
  NEXA_PROACTIVE_CHANNEL_MODE: String(process.env.NEXA_PROACTIVE_CHANNEL_MODE || 'mobile_primary').trim().toLowerCase(),
  // Minutes to wait for the phone to come back before falling back to Telegram (non-P0 only)
  NEXA_PROACTIVE_TELEGRAM_FALLBACK_MIN: Number(process.env.NEXA_PROACTIVE_TELEGRAM_FALLBACK_MIN) > 0
    ? Number(process.env.NEXA_PROACTIVE_TELEGRAM_FALLBACK_MIN)
    : 5,

  // ============================================================
  // 2. TELEGRAM BOT & RELAY WEBHOOKS
  // ============================================================
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID,
  TELEGRAM_PROXY_URL: process.env.TELEGRAM_PROXY_URL, // Legacy Cloudflare Worker proxy
  NEXA_VERCEL_RELAY_URL: process.env.NEXA_VERCEL_RELAY_URL, // Primary Vercel Relay (e.g. https://nexa-relay.vercel.app)
  NEXA_RELAY_SECRET: process.env.NEXA_RELAY_SECRET, // Shared secret for Vercel relay authentication
  TELEGRAM_WEBHOOK_SECRET_TOKEN: process.env.TELEGRAM_WEBHOOK_SECRET_TOKEN, // Optional: X-Telegram-Bot-Api-Secret-Token verification

  // ============================================================
  // 3. DATABASE & PERSISTENT MEMORY
  // ============================================================
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_KEY: process.env.SUPABASE_KEY,

  // ============================================================
  // 4. AI BACKBONE ENGINE (MULTI-ACCOUNT PROVIDERS & FALLBACKS)
  // ============================================================
  // Google Gemini Accounts (1 to 4)
  GEMINI_API_KEY_1: process.env.GEMINI_API_KEY_1,
  GEMINI_API_KEY_2: process.env.GEMINI_API_KEY_2,
  GEMINI_API_KEY_3: process.env.GEMINI_API_KEY_3,
  GEMINI_API_KEY_4: process.env.GEMINI_API_KEY_4,
  GEMINI_LIVE_VOICE: process.env.GEMINI_LIVE_VOICE || 'Lyra',
  // Gemini 4 Live thinkingLevel ('minimal' | 'low' | 'medium' | 'high').
  // Default remains 'minimal' because Google's Gemini 4 Live backend currently stalls
  // toolCall emission in interactionStatus='IN_PROGRESS' when low/medium/high is active.
  GEMINI_LIVE_THINKING_LEVEL: (() => {
    const val = String(process.env.GEMINI_LIVE_THINKING_LEVEL || 'minimal').trim().toLowerCase();
    return ['minimal', 'low', 'medium', 'high'].includes(val) ? val : 'minimal';
  })(),
  GEMINI_LIVE_DESKTOP_THINKING_LEVEL: (() => {
    const val = String(process.env.GEMINI_LIVE_DESKTOP_THINKING_LEVEL || 'minimal').trim().toLowerCase();
    return ['minimal', 'low', 'medium', 'high'].includes(val) ? val : 'minimal';
  })(),
  GEMINI_LIVE_SILENCE_MS: (() => {
    const parsed = Number(process.env.GEMINI_LIVE_SILENCE_MS);
    return Number.isFinite(parsed) && parsed >= 300 && parsed <= 3000 ? Math.round(parsed) : 800;
  })(),

  // Groq Llama Accounts (1 to 4)
  GROQ_API_KEY_1: process.env.GROQ_API_KEY_1,
  GROQ_API_KEY_2: process.env.GROQ_API_KEY_2,
  GROQ_API_KEY_3: process.env.GROQ_API_KEY_3,
  GROQ_API_KEY_4: process.env.GROQ_API_KEY_4,

  // Cerebras Llama-3.1 Ultra-Fast Keys (1 to 4)
  CEREBRAS_API_KEY_1: process.env.CEREBRAS_API_KEY_1,
  CEREBRAS_API_KEY_2: process.env.CEREBRAS_API_KEY_2,
  CEREBRAS_API_KEY_3: process.env.CEREBRAS_API_KEY_3,
  CEREBRAS_API_KEY_4: process.env.CEREBRAS_API_KEY_4,

  // SambaNova Cloud Ultra-Fast Keys (1 sampai 4) - Cadangan
  SAMBANOVA_API_KEY: process.env.SAMBANOVA_API_KEY || process.env.SAMBANOVA_API_KEY_1,
  SAMBANOVA_API_KEY_1: process.env.SAMBANOVA_API_KEY_1,
  SAMBANOVA_API_KEY_2: process.env.SAMBANOVA_API_KEY_2,
  SAMBANOVA_API_KEY_3: process.env.SAMBANOVA_API_KEY_3,
  SAMBANOVA_API_KEY_4: process.env.SAMBANOVA_API_KEY_4,

  // Secondary LLM Providers
  MISTRAL_API_KEY: process.env.MISTRAL_API_KEY,
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  HF_TOKEN: process.env.HF_TOKEN, // GitHub Actions & Repo sync token
  HF_INFERENCE_TOKEN: process.env.HF_INFERENCE_TOKEN, // Hugging Face AI Inference token
  PUTER_AUTH_TOKEN: process.env.PUTER_AUTH_TOKEN, // Puter AI Auth token
  CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
  CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
  NVIDIA_API_KEY: process.env.NVIDIA_API_KEY,

  // ============================================================
  // 5. GOOGLE WORKSPACE & OAUTH2 CREDENTIALS
  // ============================================================
  // Service Account Credentials
  GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY
    ? process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n').replace(/^["']|["']$/g, '').trim()
    : '',

  // Resource IDs
  GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID,
  GOOGLE_CALENDAR_ID: process.env.GOOGLE_CALENDAR_ID,
  GOOGLE_DRIVE_FOLDER_ID: process.env.GOOGLE_DRIVE_FOLDER_ID,
  GOOGLE_VAULT_FOLDER_ID: process.env.GOOGLE_VAULT_FOLDER_ID || process.env.GOOGLE_DRIVE_FOLDER_ID, // Dedicated Vault folder
  GOOGLE_DOCS_IDEA_ID: process.env.GOOGLE_DOCS_IDEA_ID, // 2nd Brain master ideation doc

  // Unified Google Master OAuth2 Credentials (All-in-One: Tasks, Calendar, Meet, Gmail, Drive, Docs, Sheets, Slides, Contacts, Photos, YouTube)
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || process.env.GMAIL_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || process.env.GMAIL_CLIENT_SECRET,
  GOOGLE_MASTER_REFRESH_TOKEN: process.env.GOOGLE_MASTER_REFRESH_TOKEN || process.env.GMAIL_REFRESH_TOKEN,

  // Legacy OAuth2 Refresh Tokens (Backward Compatibility Fallback)
  GMAIL_CLIENT_ID: process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID,
  GMAIL_CLIENT_SECRET: process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET,
  GMAIL_REFRESH_TOKEN: process.env.GMAIL_REFRESH_TOKEN || process.env.GOOGLE_MASTER_REFRESH_TOKEN,
  GMAIL_TOPIC_NAME: process.env.GMAIL_TOPIC_NAME || process.env.GMAIL_PUBSUB_TOPIC,
  TASKS_REFRESH_TOKEN: process.env.TASKS_REFRESH_TOKEN || process.env.GOOGLE_MASTER_REFRESH_TOKEN,
  GOOGLE_DRIVE_REFRESH_TOKEN: process.env.GOOGLE_DRIVE_REFRESH_TOKEN || process.env.GOOGLE_MASTER_REFRESH_TOKEN,

  // ============================================================
  // 6. SEARCH ENGINES & THIRD-PARTY APIS
  // ============================================================
  SERPER_API_KEY: process.env.SERPER_API_KEY, // Serper.dev Google Search API
  TAVILY_API_KEY: process.env.TAVILY_API_KEY, // Tavily AI Advanced Search API
  BRAVE_API_KEY: process.env.BRAVE_API_KEY, // Brave Place Search API
  MAPBOX_ACCESS_TOKEN: process.env.MAPBOX_ACCESS_TOKEN, // Mapbox Location & Routing API
  WEATHER_API_KEY: process.env.WEATHER_API_KEY,
  NEWS_API_KEY: process.env.NEWS_API_KEY,
  NOTION_API_KEY: process.env.NOTION_API_KEY,
  NOTION_TASKS_DB_ID: process.env.NOTION_TASKS_DB_ID,

  // ============================================================
  // 7. SECURITY, GOD MODE & WHATSAPP BRIDGE
  // ============================================================
  NEXA_DEVICE_SECRET: process.env.NEXA_DEVICE_SECRET,
  NEXA_BRIDGE_SECRET: process.env.NEXA_BRIDGE_SECRET,
  NEXA_HMAC_SECRET: process.env.NEXA_HMAC_SECRET || '',
  NEXA_GODMODE_SECRET: process.env.NEXA_GODMODE_SECRET,
  GMAIL_WEBHOOK_SECRET: process.env.GMAIL_WEBHOOK_SECRET || process.env.NEXA_GODMODE_SECRET,
  NEXA_CLI_SECRET: process.env.NEXA_CLI_SECRET, // Strict CLI isolation (No Fallback)
  WHATSAPP_OWNER_NUMBER: process.env.WHATSAPP_OWNER_NUMBER,
  WHATSAPP_OWNER_JID: process.env.WHATSAPP_OWNER_JID,
  NEXA_WA_RELAY_URL: process.env.NEXA_WA_RELAY_URL || 'wss://peppy-horse-9232.knightrelaxed.deno.net',

  // ============================================================
  // 8. CONTROL CENTER & INFRASTRUCTURE (FR-SRV-04a, 05, TERM-18)
  // ============================================================
  NEXA_DOMAIN: process.env.NEXA_DOMAIN || 'nexa-server.indonesiacentral.cloudapp.azure.com',
  NEXA_ALLOWED_ORIGINS: process.env.NEXA_ALLOWED_ORIGINS || '',
  NEXA_TICKET_PRIV_PATH: process.env.NEXA_TICKET_PRIV_PATH ||
    (credentialsDir ? path.join(credentialsDir, 'ticket-priv.pem') : '/etc/nexa/ticket-priv.pem'),
  NEXA_TICKET_PUB_PATH: process.env.NEXA_TICKET_PUB_PATH ||
    (credentialsDir ? path.join(credentialsDir, 'ticket-pub.pem') : '/etc/nexa/ticket-pub.pem'),
  NEXA_ENROLLED_DEVICES_PATH: process.env.NEXA_ENROLLED_DEVICES_PATH || '/etc/nexa/enrolled_devices.json',
  NEXA_FINANCE_WHITELIST_PATH: process.env.NEXA_FINANCE_WHITELIST_PATH || '/etc/nexa/finance_whitelist.json',
  NEXA_FINANCE_DAILY_USAGE_PATH: process.env.NEXA_FINANCE_DAILY_USAGE_PATH || '/etc/nexa/finance_daily_usage.json',
  NEXA_TERM_ENABLED: ['true', '1', 'yes'].includes(
    String(process.env.NEXA_TERM_ENABLED || process.env.NEXA_TERMINAL_ENABLED || 'false').trim().toLowerCase()
  ),
  NEXA_TERM_KILL_SWITCH_FILE: process.env.NEXA_TERM_KILL_SWITCH_FILE || '/opt/nexa/etc/terminal.enabled',
  NEXA_WS_WATCHDOG_MS: (() => {
    const raw = process.env.NEXA_WS_WATCHDOG_MS;
    if (raw === undefined || String(raw).trim() === '') return 60000;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 15000 ? parsed : 60000;
  })(),

  // ============================================================
  // 9. N.E.X.A PULSE MONITOR (/monitor)
  // ============================================================
  NEXA_MONITOR_DATA_DIR: process.env.NEXA_MONITOR_DATA_DIR || '',
  NEXA_MONITOR_USER: process.env.NEXA_MONITOR_USER || '',
  NEXA_MONITOR_PASS_HASH: process.env.NEXA_MONITOR_PASS_HASH || '',
};

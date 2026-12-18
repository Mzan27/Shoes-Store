import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';
import { MOCK_PRODUCTS } from '../../../data/mockData';

const OFFLINE_SETTINGS_KEY = 'stepup_offline_settings';
const OFFLINE_TELEGRAM_KEY = 'stepup_offline_telegram_logs';

const DEFAULT_OFFLINE_SETTINGS = {
  storeName: 'StepUp Shoes Store',
  contactEmail: 'chhoyyeanseou5@gmail.com',
  contactPhone: '+855 12 345 678',
  telegramBotToken: '',
  telegramChatId: '',
  returnPolicyDays: 7,
};

function getOfflineSettings() {
  try {
    const raw = localStorage.getItem(OFFLINE_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_OFFLINE_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_OFFLINE_SETTINGS;
}

function getOfflineTelegramLogs() {
  try {
    const raw = localStorage.getItem(OFFLINE_TELEGRAM_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export async function fetchAdminDashboard() {
  const res = await httpClient.get(ENDPOINTS.ADMIN_DASHBOARD);
  if (res.networkError) {
    let products = MOCK_PRODUCTS;
    let orders = [];
    try {
      const pRaw = localStorage.getItem('stepup_offline_products');
      if (pRaw) products = JSON.parse(pRaw);
      const oRaw = localStorage.getItem('stepup_offline_orders');
      if (oRaw) orders = JSON.parse(oRaw);
    } catch {
      // ignore
    }
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount || o.grandTotal || 0), 0);
    return {
      success: true,
      data: {
        metrics: {
          totalRevenue,
          totalOrders: orders.length,
          totalProducts: products.length,
          pendingOrders: orders.filter((o) => o.status === 'pending').length,
        },
        recentOrders: orders.slice(0, 5),
      },
      offlineFallback: true,
    };
  }
  return res;
}

export async function fetchStoreSettings() {
  const adminRes = await httpClient.get(ENDPOINTS.ADMIN_SETTINGS);
  if (adminRes.success) return adminRes;
  const publicRes = await httpClient.get(ENDPOINTS.SETTINGS_PUBLIC, null, { auth: false });
  if (publicRes.networkError) {
    return { success: true, data: getOfflineSettings(), offlineFallback: true };
  }
  return publicRes;
}

export async function updateStoreSettings(settings) {
  const res = await httpClient.put(ENDPOINTS.ADMIN_SETTINGS, settings);
  if (res.networkError) {
    const next = { ...getOfflineSettings(), ...settings };
    try {
      localStorage.setItem(OFFLINE_SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    return { success: true, data: next, offlineFallback: true };
  }
  return res;
}

export async function fetchTelegramLogs() {
  const res = await httpClient.get(ENDPOINTS.ADMIN_TELEGRAM_LOGS);
  if (res.networkError) {
    return { success: true, data: getOfflineTelegramLogs(), offlineFallback: true };
  }
  return res;
}

export async function deleteTelegramLog(id) {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_TELEGRAM_LOG(id));
  if (res.networkError) {
    const next = getOfflineTelegramLogs().filter((l) => l.id !== id);
    try {
      localStorage.setItem(OFFLINE_TELEGRAM_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function clearTelegramLogs() {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_TELEGRAM_LOGS);
  if (res.networkError) {
    try {
      localStorage.setItem(OFFLINE_TELEGRAM_KEY, JSON.stringify([]));
    } catch {
      // ignore
    }
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function sendTestTelegram(overrideSettings = null) {
  const res = await httpClient.post(ENDPOINTS.ADMIN_TELEGRAM_TEST, overrideSettings || {});
  if (res.networkError) {
    const saved = getOfflineSettings();
    const botToken = String(overrideSettings?.telegramBotToken || saved.telegramBotToken || '').trim();
    const chatId = String(overrideSettings?.telegramChatId || saved.telegramChatId || '').trim();
    const logs = getOfflineTelegramLogs();

    if (botToken && chatId) {
      if (botToken.split(':')[0] === chatId) {
        return {
          success: false,
          delivered: false,
          message:
            'Chat ID មិនអាចដូច Bot ID បានទេ — សូមផ្ញើសារទៅ @userinfobot លើ Telegram ដើម្បីយក Chat ID ផ្ទាល់ខ្លួនរបស់អ្នក ហើយចុច /start លើ Bot ជាមុនសិន',
        };
      }
      try {
        const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: `✅ <b>StepUp Shoes Store</b>\nការភ្ជាប់ Telegram Notification ជោគជ័យ!`,
            parse_mode: 'HTML',
          }),
        });
        const tgData = await tgRes.json().catch(() => ({}));
        if (!tgRes.ok || !tgData.ok) {
          return {
            success: false,
            delivered: false,
            message: tgData.description || 'Telegram Bot Token ឬ Chat ID មិនត្រឹមត្រូវ',
          };
        }
        const entry = {
          id: `tg-${Date.now()}`,
          status: 'sent',
          message: 'Test alert sent directly to Telegram',
          createdAt: new Date().toISOString(),
        };
        try {
          localStorage.setItem(OFFLINE_TELEGRAM_KEY, JSON.stringify([entry, ...logs]));
        } catch {
          // ignore
        }
        return { success: true, delivered: true, data: entry, offlineFallback: true };
      } catch (err) {
        return { success: false, delivered: false, message: err?.message || 'មិនអាចផ្ញើសារទៅ Telegram បានទេ' };
      }
    }

    return {
      success: false,
      delivered: false,
      message: 'សូមបញ្ចូល Telegram Bot Token និង Telegram Chat ID ជាមុនសិន',
    };
  }
  return res;
}

export async function fetchDatabaseStatus() {
  const res = await httpClient.get(ENDPOINTS.ADMIN_DB_STATUS);
  if (res.networkError) {
    return {
      success: true,
      data: {
        provider: 'Static Demo (LocalStorage)',
        connected: true,
        projectId: 'stepup-shoes-demo',
      },
      offlineFallback: true,
    };
  }
  return res;
}

export async function testDatabaseConnection(config = {}) {
  const res = await httpClient.post(ENDPOINTS.ADMIN_DB_TEST, config);
  if (res.networkError) {
    return { success: true, data: { connected: true }, offlineFallback: true };
  }
  return res;
}

export async function uploadProductImage({ dataUrl, fileName }) {
  const res = await httpClient.post(ENDPOINTS.ADMIN_UPLOAD_IMAGE, { dataUrl, fileName });
  if (res.networkError) {
    return { success: true, data: { url: dataUrl }, offlineFallback: true };
  }
  return res;
}

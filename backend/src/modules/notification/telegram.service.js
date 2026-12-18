import { store } from '../../config/firestore.js';
import { env } from '../../config/env.js';

async function resolveTelegramConfig(overrideToken = '', overrideChatId = '') {
  const settings = (await store.get('settings', 'store')) || {};
  return {
    contactEmail: settings.contactEmail || 'chhoyyeanseou5@gmail.com',
    botToken: String(overrideToken || settings.telegramBotToken || env.telegramBotToken || '').trim(),
    chatId: String(overrideChatId || settings.telegramChatId || env.telegramChatId || '').trim(),
  };
}

async function sendToTelegram(botToken, chatId, text) {
  if (!botToken || !chatId) {
    return {
      delivered: false,
      status: 'Not Configured (Missing Bot Token / Chat ID)',
      message: 'Please configure Telegram Bot Token and Chat ID in Admin Settings or backend .env first.',
    };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.ok === true) {
      return {
        delivered: true,
        status: 'Delivered (Telegram Bot API)',
        message: 'Notification delivered to Telegram successfully.',
      };
    }
    const desc = data.description || `HTTP ${response.status}`;
    return {
      delivered: false,
      status: `Failed (${desc})`,
      message: `Telegram API error: ${desc}`,
    };
  } catch (err) {
    return {
      delivered: false,
      status: `Failed (${err.message})`,
      message: `Telegram connection error: ${err.message}`,
    };
  }
}

export const telegramService = {
  async dispatchOrderAlert(order, eventType = 'NEW_ORDER') {
    const config = await resolveTelegramConfig();
    const items = Array.isArray(order.items) ? order.items : [];
    const itemsText = items
      .map((item, idx) => {
        const name = item.name || 'Item';
        const size = item.size || '40';
        const qty = Number(item.quantity ?? item.qty ?? 1);
        const price = item.price ? ` — $${(Number(item.price) * qty).toFixed(2)}` : '';
        return `${idx + 1}. ${name} (EU ${size}) x${qty}${price}`;
      })
      .join('\n');

    let text = '';
    if (eventType === 'STATUS_UPDATE') {
      text = [
        '🚚 [បច្ចុប្បន្នភាពដឹកជញ្ជូន - StepUp Shoes]',
        `📦 លេខកូដ: #${order.id}`,
        `🔄 ស្ថានភាពថ្មី: ${order.orderStatus}`,
        `👤 អតិថិជន: ${order.customerName} (${order.customerPhone})`,
      ].join('\n');
    } else {
      const addr = order.shippingAddress || {};
      const location = [addr.streetAddress, addr.district, addr.province].filter(Boolean).join(', ');
      text = [
        '🔔 [ការបញ្ជាទិញថ្មី - StepUp Shoes]',
        `📦 លេខកូដ: #${order.id}`,
        `👤 អតិថិជន: ${order.customerName} (${order.customerPhone})`,
        `📍 ទីតាំង: ${location || 'Phnom Penh'}`,
        `👟 ទំនិញ:\n${itemsText}`,
        `💰 សរុប: $${Number(order.totalAmount || 0).toFixed(2)} [${order.paymentMethod}]`,
        `⏰ កាលបរិច្ឆេទ: ${new Date().toISOString()}`,
      ].join('\n');
    }

    const result = await sendToTelegram(config.botToken, config.chatId, text);
    const id = `tg-${Date.now()}`;
    const now = new Date().toISOString();
    await store.set('telegram_logs', id, {
      orderId: order.id,
      recipient: config.chatId || config.contactEmail,
      message: text,
      status: result.status,
      timestamp: now,
      createdAt: now,
    });
    return { id, orderId: order.id, status: result.status, delivered: result.delivered };
  },

  async sendTestAlert(overrideToken = '', overrideChatId = '') {
    const config = await resolveTelegramConfig(overrideToken, overrideChatId);
    const testOrderId = `TEST-${String(Date.now()).slice(-4)}`;
    const text = `✅ [TEST DISPATCH - StepUp Shoes]\nBot Status: Connected\nTest ID: #${testOrderId}\nTime: ${new Date().toISOString()}`;

    const result = await sendToTelegram(config.botToken, config.chatId, text);
    const id = `tg-${Date.now()}`;
    const now = new Date().toISOString();
    const log = await store.set('telegram_logs', id, {
      orderId: testOrderId,
      recipient: config.chatId || config.contactEmail,
      message: text,
      status: result.status,
      timestamp: now,
      createdAt: now,
    });

    return { delivered: result.delivered, message: result.message, log };
  },

  async getLogs() {
    const logs = await store.list('telegram_logs');
    return logs.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  deleteLog(id) {
    return store.remove('telegram_logs', id);
  },

  clearLogs() {
    return store.clear('telegram_logs');
  },
};

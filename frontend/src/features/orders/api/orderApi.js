import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

const OFFLINE_ORDERS_KEY = 'stepup_offline_orders';

function getOfflineOrders() {
  try {
    const raw = localStorage.getItem(OFFLINE_ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveOfflineOrders(orders) {
  try {
    localStorage.setItem(OFFLINE_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore
  }
}

async function sendOfflineTelegramOrderAlert(order) {
  try {
    const rawSettings = localStorage.getItem('stepup_offline_settings');
    const settings = rawSettings ? JSON.parse(rawSettings) : {};
    const botToken = String(settings.telegramBotToken || import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '').trim();
    let chatId = String(settings.telegramChatId || import.meta.env.VITE_TELEGRAM_CHAT_ID || '5405390858').trim();
    if (!botToken) {
      return { sent: false };
    }

    if (!chatId || botToken.split(':')[0] === chatId) {
      try {
        const updRes = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates`);
        const updData = await updRes.json().catch(() => ({}));
        const updates = Array.isArray(updData?.result) ? updData.result : [];
        for (let i = updates.length - 1; i >= 0; i -= 1) {
          const u = updates[i];
          const chat = u?.message?.chat || u?.edited_message?.chat || u?.my_chat_member?.chat || u?.channel_post?.chat;
          if (chat?.id) {
            chatId = String(chat.id);
            localStorage.setItem(
              'stepup_offline_settings',
              JSON.stringify({ ...settings, telegramBotToken: botToken, telegramChatId: chatId })
            );
            break;
          }
        }
      } catch {
        // ignore auto-detect failure
      }
    }

    if (!chatId || botToken.split(':')[0] === chatId) {
      return { sent: false };
    }

    const items = Array.isArray(order.items) ? order.items : [];
    const itemsText = items
      .map(
        (item, idx) =>
          `${idx + 1}. <b>${item.name || item.title || 'Shoe'}</b>\n` +
          `   Size: ${item.size || '-'} | Color: ${item.color || '-'} | Qty: x${item.quantity || item.qty || 1} — <b>$${(
            Number(item.price || 0) * Number(item.quantity || item.qty || 1)
          ).toFixed(2)}</b>`
      )
      .join('\n');

    const total = Number(order.totalAmount || order.grandTotal || 0).toFixed(2);
    const text = [
      '🛒 <b>មានការបញ្ជាទិញថ្មី! (New Order)</b>',
      '━━━━━━━━━━━━━━━━━━━━',
      `🆔 <b>លេខកូដ:</b> <code>${order.orderCode}</code>`,
      `👤 <b>អតិថិជន:</b> ${order.customerName || 'Guest'} (${order.customerPhone || order.phone || '-'})`,
      `📍 <b>អាសយដ្ឋាន:</b> ${order.shippingAddress || '-'}`,
      `💳 <b>ទូទាត់:</b> ${order.paymentMethod || '-'} (${order.paymentStatus || 'unpaid'})`,
      itemsText ? `\n👟 <b>ទំនិញ (${items.length}):</b>\n${itemsText}` : '',
      `\n💰 <b>សរុប: $${total}</b>`,
    ]
      .filter(Boolean)
      .join('\n');

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    });
    const tgData = await tgRes.json().catch(() => ({}));
    const sent = Boolean(tgRes.ok && tgData.ok);

    try {
      const logsRaw = localStorage.getItem('stepup_offline_telegram_logs');
      const logs = logsRaw ? JSON.parse(logsRaw) : [];
      const entry = {
        id: `tg-${Date.now()}`,
        orderCode: order.orderCode,
        status: sent ? 'sent' : 'failed',
        message: sent ? `Order ${order.orderCode} alert sent` : tgData.description || 'Failed',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('stepup_offline_telegram_logs', JSON.stringify([entry, ...logs]));
    } catch {
      // ignore
    }

    return { sent };
  } catch {
    return { sent: false };
  }
}

export async function createOrder(orderData) {
  const res = await httpClient.post(ENDPOINTS.ORDERS, orderData);
  if (res.networkError) {
    const now = new Date();
    const dateCode = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const created = {
      ...orderData,
      id: `ord-${Date.now()}`,
      orderCode: orderData.orderCode || `#ORD-${dateCode}-${rand}`,
      status: orderData.status || 'pending',
      paymentStatus: orderData.paymentStatus || (orderData.paymentMethod === 'khqr' ? 'paid' : 'unpaid'),
      createdAt: now.toISOString(),
    };
    saveOfflineOrders([created, ...getOfflineOrders()]);
    const telegramAlert = await sendOfflineTelegramOrderAlert(created);
    return { success: true, data: created, telegramAlert, offlineFallback: true };
  }
  return res;
}

export async function trackOrder(queryStr) {
  const res = await httpClient.get(ENDPOINTS.ORDER_TRACK(queryStr), null, { auth: false });
  if (res.networkError) {
    const q = String(queryStr || '').trim().toLowerCase();
    const matches = getOfflineOrders().filter(
      (o) =>
        String(o.orderCode || '').toLowerCase().includes(q) ||
        String(o.customerPhone || o.phone || '').toLowerCase().includes(q)
    );
    return { success: true, data: matches, offlineFallback: true };
  }
  return res;
}

export async function fetchAdminOrders(status = 'all', search = '') {
  const res = await httpClient.get(ENDPOINTS.ADMIN_ORDERS, { status, search });
  if (res.networkError) {
    let list = getOfflineOrders();
    if (status && status !== 'all') {
      list = list.filter((o) => o.status === status);
    }
    if (search) {
      const q = String(search).trim().toLowerCase();
      list = list.filter(
        (o) =>
          String(o.orderCode || '').toLowerCase().includes(q) ||
          String(o.customerName || '').toLowerCase().includes(q) ||
          String(o.customerPhone || o.phone || '').toLowerCase().includes(q)
      );
    }
    return { success: true, data: list, offlineFallback: true };
  }
  return res;
}

export async function updateOrderStatus(orderId, status, note = '', paymentStatus = null) {
  const res = await httpClient.put(ENDPOINTS.ADMIN_ORDER_STATUS(orderId), {
    status,
    note,
    paymentStatus,
  });
  if (res.networkError) {
    let updated = null;
    const next = getOfflineOrders().map((o) => {
      if (o.id === orderId || o.orderCode === orderId) {
        updated = {
          ...o,
          status: status || o.status,
          paymentStatus: paymentStatus || o.paymentStatus,
          statusNote: note || o.statusNote,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      }
      return o;
    });
    saveOfflineOrders(next);
    return updated
      ? { success: true, data: updated, offlineFallback: true }
      : { success: false, status: 404, message: 'Order not found' };
  }
  return res;
}

export async function deleteOrder(orderId) {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_ORDER(orderId));
  if (res.networkError) {
    saveOfflineOrders(getOfflineOrders().filter((o) => o.id !== orderId && o.orderCode !== orderId));
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function clearAllOrders() {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_ORDERS);
  if (res.networkError) {
    saveOfflineOrders([]);
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function verifyKHQR(amount, orderId = null) {
  const res = await httpClient.post(ENDPOINTS.VERIFY_KHQR, { amount, orderId, currency: 'USD' }, { auth: false });
  if (res.networkError) {
    return {
      success: true,
      data: { verified: true, amount, orderId, currency: 'USD', verifiedAt: new Date().toISOString() },
      offlineFallback: true,
    };
  }
  return res;
}

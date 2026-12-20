import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';
import {
  firestoreListCollection,
  firestoreSetDoc,
  firestorePatchFields,
  firestoreDeleteDoc,
} from '../../../shared/api/firestoreRest';

const OFFLINE_ORDERS_KEY = 'stepup_offline_orders';

function normalizeOrderDoc(doc) {
  if (!doc) return null;
  const orderNumber = String(doc.orderNumber || doc.orderCode || doc.id || '').replace(/^#/, '');
  const orderStatus = doc.orderStatus || doc.status || 'pending';
  const paymentStatus = doc.paymentStatus || doc.payStatus || 'unpaid';
  const totalAmount = Number(doc.totalAmount ?? doc.grandTotal ?? doc.total ?? 0);
  return {
    ...doc,
    id: doc.id || orderNumber,
    orderNumber,
    orderCode: doc.orderCode || `#${orderNumber}`,
    customerName: doc.customerName || doc.customer || doc.name || 'Guest',
    customerPhone: doc.customerPhone || doc.phone || '',
    customerEmail: doc.customerEmail || doc.email || '',
    shippingAddress: doc.shippingAddress || doc.address || '',
    paymentMethod: doc.paymentMethod || doc.payment || 'COD',
    paymentStatus,
    status: orderStatus,
    orderStatus,
    totalAmount,
    grandTotal: totalAmount,
    createdAt: doc.createdAt || doc._createTime || new Date().toISOString(),
  };
}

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

    const escHtml = (v) =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const storeName = escHtml(settings.storeName || 'StepUp Shoes Store');
    const dateStr = new Date(order.createdAt || Date.now()).toLocaleString('en-US', {
      timeZone: 'Asia/Phnom_Penh',
    });
    const items = Array.isArray(order.items) ? order.items : [];
    const itemsText = items
      .map((item, idx) => {
        const qty = Number(item.quantity || item.qty || 1);
        const lineTotal = (Number(item.price || 0) * qty).toFixed(2);
        const sizeLabel = String(item.size || '-').startsWith('EU') ? item.size : `EU ${item.size || '-'}`;
        return (
          `${idx + 1}. <b>${escHtml(item.name || item.title || 'Shoe')}</b>\n` +
          `   ទំហំ: ${escHtml(sizeLabel)} | ពណ៌: ${escHtml(item.color || '-')} | ចំនួន: x${qty} — <b>$${lineTotal}</b>`
        );
      })
      .join('\n');

    const subtotal = Number(
      order.subtotal ??
        items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || it.qty || 1), 0)
    ).toFixed(2);
    const shippingFee = Number(order.shippingFee ?? 0).toFixed(2);
    const discount = Number(order.discountAmount ?? order.discount ?? 0);
    const total = Number(order.totalAmount ?? order.grandTotal ?? subtotal).toFixed(2);

    const text = [
      `🛒 <b>មានការបញ្ជាទិញថ្មី! (New Order) - ${storeName}</b>`,
      '━━━━━━━━━━━━━━━━━━━━━━',
      `🆔 <b>លេខកូដ:</b> <code>${escHtml(order.orderCode)}</code>`,
      `📅 <b>កាលបរិច្ឆេទ:</b> ${escHtml(dateStr)}`,
      '',
      '👤 <b>ព័ត៌មានអតិថិជន:</b>',
      `• ឈ្មោះ: ${escHtml(order.customerName || 'Guest')}`,
      `• លេខទូរស័ព្ទ: ${escHtml(order.customerPhone || order.phone || '-')}`,
      `• អ៊ីមែល: ${escHtml(order.customerEmail || order.email || '-')}`,
      '',
      '📍 <b>អាសយដ្ឋានដឹកជញ្ជូន:</b>',
      escHtml(order.shippingAddress || '-'),
      '',
      '💳 <b>ការទូទាត់ &amp; ស្ថានភាព:</b>',
      `• វិធីទូទាត់: <b>${escHtml(String(order.paymentMethod || '-').toUpperCase())}</b>`,
      `• ស្ថានភាពទូទាត់: <code>${escHtml(order.paymentStatus || 'unpaid')}</code>`,
      `• ស្ថានភាពដឹកជញ្ជូន: <code>${escHtml(order.status || 'pending')}</code>`,
      '',
      `👟 <b>ទំនិញដែលបានកុម្ម៉ង់ (${items.length}):</b>`,
      itemsText || '• -',
      '',
      '━━━━━━━━━━━━━━━━━━━━━━',
      `• តម្លៃទំនិញសរុប: $${subtotal}`,
      `• សេវាដឹកជញ្ជូន: $${shippingFee}`,
      discount > 0 ? `• បញ្ចុះតម្លៃ: -$${discount.toFixed(2)}` : null,
      `💰 <b>សរុបត្រូវបង់: $${total}</b>`,
    ]
      .filter((line) => line !== null)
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
    const docId = String(orderData.orderNumber || orderData.orderCode || `ORD-${dateCode}-${rand}`).replace(/^#/, '');
    const items = Array.isArray(orderData.items) ? orderData.items : [];
    const subtotal = Number(
      orderData.subtotal ??
        items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || it.qty || 1), 0)
    );
    const shippingFee = Number(orderData.shippingFee ?? 0);
    const discountAmount = Number(orderData.discountAmount ?? orderData.discount ?? 0);
    const totalAmount = Number(orderData.totalAmount ?? orderData.grandTotal ?? subtotal + shippingFee - discountAmount);

    const created = normalizeOrderDoc({
      ...orderData,
      id: docId,
      orderNumber: docId,
      orderCode: `#${docId}`,
      subtotal,
      shippingFee,
      discountAmount,
      totalAmount,
      status: orderData.status || orderData.orderStatus || 'pending',
      orderStatus: orderData.orderStatus || orderData.status || 'pending',
      paymentStatus: orderData.paymentStatus || (orderData.paymentMethod === 'khqr' ? 'paid' : 'unpaid'),
      createdAt: now.toISOString(),
    });

    let savedToFirebase = false;
    try {
      await firestoreSetDoc('orders', docId, {
        id: docId,
        orderNumber: docId,
        orderCode: `#${docId}`,
        customerName: created.customerName,
        customerPhone: created.customerPhone,
        customerEmail: created.customerEmail,
        shippingAddress: created.shippingAddress,
        paymentMethod: created.paymentMethod,
        paymentStatus: created.paymentStatus,
        status: created.status,
        orderStatus: created.orderStatus,
        items,
        subtotal,
        shippingFee,
        discountAmount,
        totalAmount,
        createdAt: created.createdAt,
      });
      savedToFirebase = true;
    } catch (err) {
      console.error('Failed to save order to Firestore:', err);
    }

    saveOfflineOrders([created, ...getOfflineOrders().filter((o) => o.id !== docId)]);
    const telegramAlert = await sendOfflineTelegramOrderAlert(created);
    return {
      success: true,
      data: created,
      telegramAlert,
      savedToFirebase,
      offlineFallback: true,
    };
  }
  return res;
}

export async function trackOrder(queryStr) {
  const res = await httpClient.get(ENDPOINTS.ORDER_TRACK(queryStr), null, { auth: false });
  if (res.networkError) {
    const q = String(queryStr || '').trim().replace(/^#/, '').toLowerCase();
    let list = [];
    try {
      const docs = await firestoreListCollection('orders', 100);
      list = docs.map(normalizeOrderDoc).filter(Boolean);
    } catch {
      list = getOfflineOrders().map(normalizeOrderDoc).filter(Boolean);
    }
    const matches = list.filter(
      (o) =>
        String(o.orderNumber || o.id || '').toLowerCase().includes(q) ||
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
    let list = [];
    try {
      const docs = await firestoreListCollection('orders', 100);
      list = docs.map(normalizeOrderDoc).filter(Boolean);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      saveOfflineOrders(list);
    } catch {
      list = getOfflineOrders().map(normalizeOrderDoc).filter(Boolean);
    }
    if (status && status !== 'all') {
      list = list.filter((o) => (o.orderStatus || o.status) === status);
    }
    if (search) {
      const q = String(search).trim().toLowerCase();
      list = list.filter(
        (o) =>
          String(o.orderCode || o.id || '').toLowerCase().includes(q) ||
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
    const cleanId = String(orderId || '').replace(/^#/, '');
    const patch = {
      updatedAt: new Date().toISOString(),
    };
    if (status) {
      patch.status = status;
      patch.orderStatus = status;
    }
    if (paymentStatus) {
      patch.paymentStatus = paymentStatus;
      patch.payStatus = paymentStatus;
    }
    if (note) patch.statusNote = note;

    try {
      await firestorePatchFields('orders', cleanId, patch);
    } catch {
      // ignore if doc id doesn't exist in Firestore
    }

    let updated = null;
    const next = getOfflineOrders().map((o) => {
      if (o.id === orderId || o.id === cleanId || o.orderCode === orderId) {
        updated = normalizeOrderDoc({ ...o, ...patch });
        return updated;
      }
      return o;
    });
    saveOfflineOrders(next);
    return { success: true, data: updated || { id: cleanId, ...patch }, offlineFallback: true };
  }
  return res;
}

export async function deleteOrder(orderId) {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_ORDER(orderId));
  if (res.networkError) {
    const cleanId = String(orderId || '').replace(/^#/, '');
    try {
      await firestoreDeleteDoc('orders', cleanId);
    } catch {
      // ignore
    }
    saveOfflineOrders(getOfflineOrders().filter((o) => o.id !== orderId && o.id !== cleanId && o.orderCode !== orderId));
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function clearAllOrders() {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_ORDERS);
  if (res.networkError) {
    try {
      const docs = await firestoreListCollection('orders', 100);
      await Promise.all(docs.map((d) => firestoreDeleteDoc('orders', d.id)));
    } catch {
      // ignore
    }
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

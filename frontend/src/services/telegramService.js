import { collection, addDoc, doc, getDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatMoney(amount) {
  const num = Number(amount) || 0;
  return `$${num.toFixed(2)}`;
}

function formatPhnomPenhDate(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  return d.toLocaleString('en-US', { timeZone: 'Asia/Phnom_Penh' });
}

function resolveAddressText(order) {
  const addr = order?.shippingAddress;
  if (typeof addr === 'string' && addr.trim()) return addr.trim();
  if (addr && typeof addr === 'object') {
    return [addr.streetAddress, addr.district, addr.province]
      .filter(Boolean)
      .join(', ');
  }
  return [order?.streetAddress, order?.district, order?.province]
    .filter(Boolean)
    .join(', ');
}

/**
 * Load Telegram Bot Token & Chat ID from override settings, Firestore settings/store, or Vite env vars.
 * Note: When server-side TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID are configured (.env / Vercel),
 * /api/telegram uses them directly so credentials stay off the client.
 */
export async function getTelegramConfig(overrideSettings = null) {
  let settingsData = overrideSettings;

  if (!settingsData) {
    try {
      const snap = await getDoc(doc(db, 'settings', 'store'));
      if (snap.exists()) {
        settingsData = snap.data();
      }
    } catch (err) {
      console.warn('Could not read settings/store for Telegram config:', err);
    }
  }

  const botToken = (
    settingsData?.telegramBotToken ||
    import.meta.env.VITE_TELEGRAM_BOT_TOKEN ||
    ''
  ).trim();

  const chatId = String(
    settingsData?.telegramChatId ||
    import.meta.env.VITE_TELEGRAM_CHAT_ID ||
    ''
  ).trim();

  const storeName = (settingsData?.storeName || 'StepUp Shoes Store').trim();

  return { botToken, chatId, storeName };
}

/**
 * Build a clean Khmer/English HTML + plain-text Telegram message for a new order.
 */
export function formatOrderTelegramMessage(order, storeName = 'StepUp Shoes Store') {
  const rawOrderCode = order.orderId || order.orderNumber || order.id || 'N/A';
  const orderCode = String(rawOrderCode).startsWith('#') ? rawOrderCode : `#${rawOrderCode}`;
  const dateStr = order.date || formatPhnomPenhDate(order.createdAt);

  const customerName = order.customer?.name || order.customerName || 'អតិថិជន';
  const customerPhone = order.customer?.phone || order.customerPhone || 'N/A';
  const customerEmail = order.customer?.email || order.customerEmail || 'N/A';
  const addressText = resolveAddressText(order) || 'ភ្នំពេញ (Phnom Penh)';
  const notes = order.deliveryNotes || order.shippingAddress?.deliveryNotes || '';
  const items = Array.isArray(order.items) ? order.items : [];
  const paymentMethod = String(order.paymentMethod || 'COD').toUpperCase();
  const paymentStatus = order.paymentStatus || 'unpaid';
  const shippingStatus = order.shippingStatus || order.status || order.orderStatus || 'pending';
  const subtotal = Number(order.subtotal) || 0;
  const discount = Number(order.discountAmount) || 0;
  const shipping = Number(order.shippingFee) || 0;
  const total = Number(order.grandTotal ?? order.totalAmount) || 0;

  const itemLinesHtml = items.length > 0
    ? items.map((item, idx) => {
        const name = escapeHtml(item.name || item.khmerName || 'Shoe');
        const size = escapeHtml(item.size ? `EU ${item.size}` : 'N/A');
        const color = escapeHtml(item.color || 'Default');
        const qty = Number(item.qty ?? item.quantity) || 1;
        const lineTotal = formatMoney((Number(item.price) || 0) * qty);
        return (
          `${idx + 1}. <b>${name}</b>\n` +
          `   ទំហំ: ${size} | ពណ៌: ${color} | ចំនួន: x${qty} — <b>${lineTotal}</b>`
        );
      }).join('\n')
    : '• គ្មានមុខទំនិញ';

  const itemLinesPlain = items.length > 0
    ? items.map((item, idx) => {
        const name = item.name || item.khmerName || 'Shoe';
        const size = item.size ? `EU ${item.size}` : 'N/A';
        const color = item.color || 'Default';
        const qty = Number(item.qty ?? item.quantity) || 1;
        const lineTotal = formatMoney((Number(item.price) || 0) * qty);
        return `${idx + 1}. ${name}\n   ទំហំ: ${size} | ពណ៌: ${color} | ចំនួន: x${qty} — ${lineTotal}`;
      }).join('\n')
    : '• គ្មានមុខទំនិញ';

  const htmlLines = [
    `🛒 <b>មានការបញ្ជាទិញថ្មី! (New Order) - ${escapeHtml(storeName)}</b>`,
    '━━━━━━━━━━━━━━━━━━━━',
    `🆔 <b>លេខកូដ:</b> <code>${escapeHtml(orderCode)}</code>`,
    `📅 <b>កាលបរិច្ឆេទ:</b> ${escapeHtml(dateStr)}`,
    '',
    '👤 <b>ព័ត៌មានអតិថិជន:</b>',
    `• ឈ្មោះ: ${escapeHtml(customerName)}`,
    `• លេខទូរស័ព្ទ: ${escapeHtml(customerPhone)}`,
    `• អ៊ីមែល: ${escapeHtml(customerEmail)}`,
    '',
    '📍 <b>អាសយដ្ឋានដឹកជញ្ជូន:</b>',
    escapeHtml(addressText),
    ...(notes ? [`📝 កំណត់សម្គាល់: ${escapeHtml(notes)}`] : []),
    '',
    '💳 <b>ការទូទាត់ & ស្ថានភាព:</b>',
    `• វិធីទូទាត់: <b>${escapeHtml(paymentMethod)}</b>`,
    `• ស្ថានភាពទូទាត់: <code>${escapeHtml(paymentStatus)}</code>`,
    `• ស្ថានភាពដឹកជញ្ជូន: <code>${escapeHtml(shippingStatus)}</code>`,
    '',
    `👟 <b>ទំនិញដែលបានកុម្ម៉ង់ (${items.length}):</b>`,
    itemLinesHtml,
    '',
    '━━━━━━━━━━━━━━━━━━━━',
    `• តម្លៃទំនិញសរុប: ${formatMoney(subtotal)}`,
    ...(discount > 0 ? [`• បញ្ចុះតម្លៃ${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ''}: -${formatMoney(discount)}`] : []),
    `• សេវាដឹកជញ្ជូន: ${formatMoney(shipping)}`,
    `💰 <b>សរុបត្រូវបង់: ${formatMoney(total)}</b>`
  ];

  const plainLines = [
    `🛒 មានការបញ្ជាទិញថ្មី! (New Order) - ${storeName}`,
    '━━━━━━━━━━━━━━━━━━━━',
    `🆔 លេខកូដ: ${orderCode}`,
    `📅 កាលបរិច្ឆេទ: ${dateStr}`,
    `👤 អតិថិជន: ${customerName} | ${customerPhone} | ${customerEmail}`,
    `📍 អាសយដ្ឋានដឹកជញ្ជូន: ${addressText}`,
    ...(notes ? [`📝 កំណត់សម្គាល់: ${notes}`] : []),
    `💳 ការទូទាត់: ${paymentMethod} (${paymentStatus}) • ដឹកជញ្ជូន: ${shippingStatus}`,
    '',
    `👟 ទំនិញដែលបានកុម្ម៉ង់ (${items.length}):`,
    itemLinesPlain,
    '━━━━━━━━━━━━━━━━━━━━',
    `• តម្លៃទំនិញសរុប: ${formatMoney(subtotal)}`,
    ...(discount > 0 ? [`• បញ្ចុះតម្លៃ: -${formatMoney(discount)}`] : []),
    `• សេវាដឹកជញ្ជូន: ${formatMoney(shipping)}`,
    `💰 សរុបត្រូវបង់: ${formatMoney(total)}`
  ];

  return {
    html: htmlLines.join('\n'),
    plain: plainLines.join('\n')
  };
}

/**
 * Build a Telegram message when Admin updates an order status.
 */
export function formatStatusUpdateTelegramMessage(order, newStatus, note = '', storeName = 'StepUp Shoes Store') {
  const rawOrderCode = order.orderId || order.orderNumber || order.id || 'N/A';
  const orderCode = String(rawOrderCode).startsWith('#') ? rawOrderCode : `#${rawOrderCode}`;
  const customerName = order.customer?.name || order.customerName || 'អតិថិជន';
  const customerPhone = order.customer?.phone || order.customerPhone || 'N/A';
  const total = formatMoney(order.grandTotal ?? order.totalAmount);
  const timestamp = formatPhnomPenhDate();

  const html = [
    `🚚 <b>បច្ចុប្បន្នភាពការបញ្ជាទិញ - ${escapeHtml(storeName)}</b>`,
    '━━━━━━━━━━━━━━━━━━━━',
    `🆔 <b>លេខកូដ:</b> <code>${escapeHtml(orderCode)}</code>`,
    `🔄 <b>ស្ថានភាពថ្មី:</b> <b>${escapeHtml(newStatus)}</b>`,
    `👤 <b>អតិថិជន:</b> ${escapeHtml(customerName)} (${escapeHtml(customerPhone)})`,
    `💰 <b>សរុបត្រូវបង់:</b> ${total}`,
    ...(note ? [`📝 <b>កំណត់សម្គាល់:</b> ${escapeHtml(note)}`] : []),
    `📅 <b>កាលបរិច្ឆេទ:</b> ${escapeHtml(timestamp)}`
  ].join('\n');

  const plain = [
    `🚚 បច្ចុប្បន្នភាពការបញ្ជាទិញ - ${storeName}`,
    `🆔 លេខកូដ: ${orderCode}`,
    `🔄 ស្ថានភាពថ្មី: ${newStatus}`,
    `👤 អតិថិជន: ${customerName} (${customerPhone})`,
    `💰 សរុបត្រូវបង់: ${total}`,
    ...(note ? [`📝 កំណត់សម្គាល់: ${note}`] : []),
    `📅 កាលបរិច្ឆេទ: ${timestamp}`
  ].join('\n');

  return { html, plain };
}

async function saveTelegramLog(logEntry) {
  try {
    const ref = await addDoc(collection(db, 'telegram_logs'), logEntry);
    return { id: ref.id, ...logEntry };
  } catch (err) {
    console.warn('Could not persist telegram_logs entry:', err);
    return { id: `tg-${Date.now()}`, ...logEntry };
  }
}

/**
 * Dispatch Telegram alert via server-side /api/telegram first (Vercel Serverless / Vite dev middleware),
 * falling back to direct Telegram Bot API only if /api/telegram is unavailable and Admin Settings has credentials.
 */
export async function dispatchTelegramMessage({
  htmlText,
  plainText,
  orderId = 'SYSTEM',
  eventType = 'NEW_ORDER',
  order = null,
  status = null,
  note = '',
  overrideSettings = null
}) {
  const { botToken, chatId, storeName } = await getTelegramConfig(overrideSettings);
  const timestamp = new Date().toISOString();

  // 1. Prefer server-side /api/telegram (reads server TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID from .env / Vercel)
  try {
    const serverRes = await fetch('/api/telegram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        order,
        status,
        note,
        storeName,
        htmlText,
        // Pass Admin Settings credentials only when present (server .env takes precedence when omitted)
        ...(botToken ? { botToken } : {}),
        ...(chatId ? { chatId } : {})
      })
    });

    const contentType = serverRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const serverData = await serverRes.json();

      if (serverRes.ok && serverData.delivered) {
        const log = await saveTelegramLog({
          orderId,
          eventType,
          chatId: chatId || 'Server Env Chat ID',
          message: plainText || htmlText,
          status: 'Delivered (Telegram Bot API via Server)',
          delivered: true,
          telegramMessageId: serverData.telegramMessageId || null,
          timestamp
        });

        return {
          success: true,
          delivered: true,
          configured: true,
          telegramMessageId: serverData.telegramMessageId || null,
          message: serverData.message || 'ដំណឹងត្រូវបានបញ្ជូនទៅ Telegram របស់ម្ចាស់ហាងរួចរាល់',
          log
        };
      }

      // Server responded cleanly with not-configured or Telegram API error
      const reason = serverData.message || `HTTP ${serverRes.status}`;
      const log = await saveTelegramLog({
        orderId,
        eventType,
        chatId: chatId || 'Not configured',
        message: plainText || htmlText,
        status: serverData.configured === false
          ? 'Not Configured (Missing Bot Token / Chat ID)'
          : `Failed (${reason})`,
        delivered: false,
        error: reason,
        timestamp
      });

      return {
        success: false,
        delivered: false,
        configured: Boolean(serverData.configured),
        message: reason,
        log
      };
    }
  } catch (proxyErr) {
    console.warn('/api/telegram endpoint unavailable, falling back to direct Bot API:', proxyErr);
  }

  // 2. Fallback for static-only previews without /api/telegram route
  if (!botToken || !chatId) {
    const missingParts = [];
    if (!botToken) missingParts.push('Bot Token');
    if (!chatId) missingParts.push('Chat ID');

    const reason = `មិនទាន់បានកំណត់ Telegram ${missingParts.join(' និង ')} ក្នុង .env ឬ Admin Settings`;
    const log = await saveTelegramLog({
      orderId,
      eventType,
      chatId: chatId || 'Not configured',
      message: plainText || htmlText,
      status: `Not Configured (Missing ${missingParts.join(' & ')})`,
      delivered: false,
      error: reason,
      timestamp
    });

    return {
      success: false,
      delivered: false,
      configured: false,
      message: reason,
      log
    };
  }

  try {
    const apiUrl = `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok && data.ok) {
      const log = await saveTelegramLog({
        orderId,
        eventType,
        chatId,
        message: plainText || htmlText,
        status: 'Delivered (Telegram Bot API)',
        delivered: true,
        telegramMessageId: data.result?.message_id || null,
        timestamp
      });

      return {
        success: true,
        delivered: true,
        configured: true,
        telegramMessageId: data.result?.message_id || null,
        message: 'ដំណឹងត្រូវបានបញ្ជូនទៅ Telegram របស់ម្ចាស់ហាងរួចរាល់',
        log
      };
    }

    const errDesc = data.description || `HTTP ${response.status}`;
    const log = await saveTelegramLog({
      orderId,
      eventType,
      chatId,
      message: plainText || htmlText,
      status: `Failed (${errDesc})`,
      delivered: false,
      error: errDesc,
      timestamp
    });

    return {
      success: false,
      delivered: false,
      configured: true,
      message: `Telegram API Error: ${errDesc}`,
      log
    };
  } catch (error) {
    const errMsg = error?.message || 'Network error';
    const log = await saveTelegramLog({
      orderId,
      eventType,
      chatId,
      message: plainText || htmlText,
      status: `Failed (${errMsg})`,
      delivered: false,
      error: errMsg,
      timestamp
    });

    return {
      success: false,
      delivered: false,
      configured: true,
      message: `មិនអាចភ្ជាប់ទៅ Telegram API បានទេ: ${errMsg}`,
      log
    };
  }
}

/**
 * Send order confirmation alert to shop owner's Telegram.
 */
export async function sendOrderTelegramAlert(order) {
  const { storeName } = await getTelegramConfig();
  const { html, plain } = formatOrderTelegramMessage(order, storeName);
  return dispatchTelegramMessage({
    htmlText: html,
    plainText: plain,
    orderId: order.orderNumber || order.id || 'ORDER',
    eventType: 'NEW_ORDER',
    order
  });
}

/**
 * Send order status update alert to shop owner's Telegram.
 */
export async function sendOrderStatusTelegramAlert(order, newStatus, note = '') {
  const { storeName } = await getTelegramConfig();
  const { html, plain } = formatStatusUpdateTelegramMessage(order, newStatus, note, storeName);
  return dispatchTelegramMessage({
    htmlText: html,
    plainText: plain,
    orderId: order.orderNumber || order.id || 'ORDER',
    eventType: 'STATUS_UPDATE',
    order,
    status: newStatus,
    note
  });
}

/**
 * Send a real test alert via Telegram Bot API.
 */
export async function sendTestTelegramAlert(overrideSettings = null) {
  const { storeName } = await getTelegramConfig(overrideSettings);
  const nowStr = formatPhnomPenhDate();
  const testCode = `TEST-${String(Date.now()).slice(-4)}`;

  const html = [
    `✅ <b>សាកល្បងការតភ្ជាប់ Telegram Bot - ${escapeHtml(storeName)}</b>`,
    '━━━━━━━━━━━━━━━━━━━━',
    `🧪 <b>លេខកូដសាកល្បង:</b> <code>#${testCode}</code>`,
    '🤖 <b>ស្ថានភាព Bot:</b> តភ្ជាប់ជោគជ័យ (Connected)',
    '📲 ប្រព័ន្ធរួចរាល់សម្រាប់ផ្ញើដំណឹងការបញ្ជាទិញថ្មីភ្លាមៗ (Real-time)។',
    `📅 <b>កាលបរិច្ឆេទ:</b> ${escapeHtml(nowStr)}`
  ].join('\n');

  const plain = [
    `✅ សាកល្បងការតភ្ជាប់ Telegram Bot - ${storeName}`,
    `🧪 លេខកូដសាកល្បង: #${testCode}`,
    '🤖 ស្ថានភាព Bot: តភ្ជាប់ជោគជ័យ (Connected)',
    `📅 កាលបរិច្ឆេទ: ${nowStr}`
  ].join('\n');

  return dispatchTelegramMessage({
    htmlText: html,
    plainText: plain,
    orderId: testCode,
    eventType: 'TEST',
    overrideSettings
  });
}

/**
 * Fetch Telegram dispatch logs from Firestore ordered newest-first.
 */
export async function getTelegramLogs() {
  try {
    const snap = await getDocs(collection(db, 'telegram_logs'));
    const logs = [];
    snap.forEach(docSnap => {
      logs.push({ id: docSnap.id, ...docSnap.data() });
    });
    logs.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
    return { success: true, data: logs };
  } catch (error) {
    console.error('Failed to fetch telegram_logs:', error);
    return { success: false, data: [], message: error.message };
  }
}

/**
 * Delete a single Telegram log entry from Firestore.
 */
export async function deleteTelegramLog(id) {
  try {
    if (!id) return { success: false, message: 'Invalid log ID' };
    await deleteDoc(doc(db, 'telegram_logs', id));
    return { success: true, message: 'Telegram log deleted' };
  } catch (error) {
    console.error('Failed to delete telegram log:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Clear all Telegram notification logs in Firestore.
 */
export async function clearTelegramLogs() {
  try {
    const snap = await getDocs(collection(db, 'telegram_logs'));
    await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
    return {
      success: true,
      deletedCount: snap.size,
      message: 'Telegram history cleared successfully'
    };
  } catch (error) {
    console.error('Failed to clear telegram_logs:', error);
    return { success: false, message: error.message };
  }
}

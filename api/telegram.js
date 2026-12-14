/**
 * Server-side Telegram Bot API endpoint (Vercel Serverless Function + Local Vite middleware).
 * Keeps TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID securely on the server.
 */

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatMoney(value) {
  const num = Number(value) || 0;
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

function buildOrderMessage(order, storeName = 'StepUp Shoes Store') {
  const rawOrderId = order.orderId || order.orderNumber || order.id || 'N/A';
  const orderId = String(rawOrderId).startsWith('#') ? rawOrderId : `#${rawOrderId}`;
  const dateStr = order.date || formatPhnomPenhDate(order.createdAt);

  const customerName = order.customer?.name || order.customerName || 'អតិថិជន';
  const customerPhone = order.customer?.phone || order.customerPhone || 'N/A';
  const customerEmail = order.customer?.email || order.customerEmail || 'N/A';
  const shippingAddress = resolveAddressText(order) || 'ភ្នំពេញ (Phnom Penh)';
  const deliveryNotes = order.deliveryNotes || order.shippingAddress?.deliveryNotes || '';

  const paymentMethod = String(order.paymentMethod || 'COD').toUpperCase();
  const paymentStatus = order.paymentStatus || 'unpaid';
  const shippingStatus = order.shippingStatus || order.status || order.orderStatus || 'pending';

  const items = Array.isArray(order.items) ? order.items : [];
  const subtotal = Number(order.subtotal) || 0;
  const discountAmount = Number(order.discountAmount) || 0;
  const shippingFee = Number(order.shippingFee) || 0;
  const grandTotal = Number(order.grandTotal ?? order.totalAmount) || 0;

  const itemsText = items.length > 0
    ? items.map((item, index) => {
        const qty = Number(item.qty ?? item.quantity) || 1;
        const price = Number(item.price) || 0;
        const name = escapeHtml(item.name || item.khmerName || 'Shoe');
        const size = escapeHtml(item.size ? `EU ${item.size}` : 'N/A');
        const color = escapeHtml(item.color || 'Default');
        return (
          `${index + 1}. <b>${name}</b>\n` +
          `   ទំហំ: ${size} | ពណ៌: ${color} | ចំនួន: x${qty} — <b>${formatMoney(price * qty)}</b>`
        );
      }).join('\n')
    : '• គ្មានមុខទំនិញ';

  const lines = [
    `🛒 <b>មានការបញ្ជាទិញថ្មី! (New Order) - ${escapeHtml(storeName)}</b>`,
    '━━━━━━━━━━━━━━━━━━━━',
    `🆔 <b>លេខកូដ:</b> <code>${escapeHtml(orderId)}</code>`,
    `📅 <b>កាលបរិច្ឆេទ:</b> ${escapeHtml(dateStr)}`,
    '',
    '👤 <b>ព័ត៌មានអតិថិជន:</b>',
    `• ឈ្មោះ: ${escapeHtml(customerName)}`,
    `• លេខទូរស័ព្ទ: ${escapeHtml(customerPhone)}`,
    `• អ៊ីមែល: ${escapeHtml(customerEmail)}`,
    '',
    '📍 <b>អាសយដ្ឋានដឹកជញ្ជូន:</b>',
    escapeHtml(shippingAddress),
    ...(deliveryNotes ? [`📝 កំណត់សម្គាល់: ${escapeHtml(deliveryNotes)}`] : []),
    '',
    '💳 <b>ការទូទាត់ & ស្ថានភាព:</b>',
    `• វិធីទូទាត់: <b>${escapeHtml(paymentMethod)}</b>`,
    `• ស្ថានភាពទូទាត់: <code>${escapeHtml(paymentStatus)}</code>`,
    `• ស្ថានភាពដឹកជញ្ជូន: <code>${escapeHtml(shippingStatus)}</code>`,
    '',
    `👟 <b>ទំនិញដែលបានកុម្ម៉ង់ (${items.length}):</b>`,
    itemsText,
    '',
    '━━━━━━━━━━━━━━━━━━━━',
    `• តម្លៃទំនិញសរុប: ${formatMoney(subtotal)}`,
    ...(discountAmount > 0
      ? [`• បញ្ចុះតម្លៃ${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ''}: -${formatMoney(discountAmount)}`]
      : []),
    `• សេវាដឹកជញ្ជូន: ${formatMoney(shippingFee)}`,
    `💰 <b>សរុបត្រូវបង់: ${formatMoney(grandTotal)}</b>`
  ];

  return lines.join('\n').trim();
}

function buildStatusMessage(order, newStatus, note = '', storeName = 'StepUp Shoes Store') {
  const rawOrderId = order?.orderId || order?.orderNumber || order?.id || 'N/A';
  const orderId = String(rawOrderId).startsWith('#') ? rawOrderId : `#${rawOrderId}`;
  const customerName = order?.customer?.name || order?.customerName || 'អតិថិជន';
  const customerPhone = order?.customer?.phone || order?.customerPhone || 'N/A';
  const grandTotal = Number(order?.grandTotal ?? order?.totalAmount) || 0;

  return [
    `🚚 <b>បច្ចុប្បន្នភាពការបញ្ជាទិញ - ${escapeHtml(storeName)}</b>`,
    '━━━━━━━━━━━━━━━━━━━━',
    `🆔 <b>លេខកូដ:</b> <code>${escapeHtml(orderId)}</code>`,
    `🔄 <b>ស្ថានភាពថ្មី:</b> <b>${escapeHtml(newStatus)}</b>`,
    `👤 <b>អតិថិជន:</b> ${escapeHtml(customerName)} (${escapeHtml(customerPhone)})`,
    `💰 <b>សរុបត្រូវបង់:</b> ${formatMoney(grandTotal)}`,
    ...(note ? [`📝 <b>កំណត់សម្គាល់:</b> ${escapeHtml(note)}`] : []),
    `📅 <b>កាលបរិច្ឆេទ:</b> ${escapeHtml(formatPhnomPenhDate())}`
  ].join('\n').trim();
}

function buildTestMessage(storeName = 'StepUp Shoes Store') {
  const testId = `#TEST-${String(Date.now()).slice(-4)}`;
  return [
    `✅ <b>សាកល្បងការតភ្ជាប់ Telegram Bot - ${escapeHtml(storeName)}</b>`,
    '━━━━━━━━━━━━━━━━━━━━',
    `🧪 <b>លេខកូដសាកល្បង:</b> <code>${testId}</code>`,
    '🤖 <b>ស្ថានភាព Bot:</b> តភ្ជាប់ជោគជ័យ (Connected)',
    '📲 ប្រព័ន្ធរួចរាល់សម្រាប់ផ្ញើដំណឹងការបញ្ជាទិញថ្មីភ្លាមៗ (Real-time)។',
    `📅 <b>កាលបរិច្ឆេទ:</b> ${escapeHtml(formatPhnomPenhDate())}`
  ].join('\n').trim();
}

async function sendTelegramRequest(payload, env = process.env) {
  const botToken = String(env.TELEGRAM_BOT_TOKEN || payload?.botToken || '').trim();
  const chatId = String(env.TELEGRAM_CHAT_ID || payload?.chatId || '').trim();
  const storeName = String(payload?.storeName || 'StepUp Shoes Store').trim();

  if (!botToken || !chatId) {
    const missing = [];
    if (!botToken) missing.push('TELEGRAM_BOT_TOKEN');
    if (!chatId) missing.push('TELEGRAM_CHAT_ID');
    return {
      statusCode: 400,
      body: {
        success: false,
        delivered: false,
        configured: false,
        message: `មិនទាន់បានកំណត់ ${missing.join(' និង ')}`
      }
    };
  }

  let htmlText = payload?.htmlText;
  if (!htmlText) {
    const eventType = payload?.eventType || 'NEW_ORDER';
    if (eventType === 'STATUS_UPDATE') {
      htmlText = buildStatusMessage(payload?.order || {}, payload?.status || 'updated', payload?.note || '', storeName);
    } else if (eventType === 'TEST') {
      htmlText = buildTestMessage(storeName);
    } else {
      htmlText = buildOrderMessage(payload?.order || {}, storeName);
    }
  }

  const url = `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`;
  const response = await fetch(url, {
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
  if (!response.ok || !data.ok) {
    const errDesc = data.description || `HTTP ${response.status}`;
    return {
      statusCode: 502,
      body: {
        success: false,
        delivered: false,
        configured: true,
        message: `Telegram Error: ${errDesc}`
      }
    };
  }

  return {
    statusCode: 200,
    body: {
      success: true,
      delivered: true,
      configured: true,
      telegramMessageId: data.result?.message_id || null,
      message: 'ដំណឹងត្រូវបានបញ្ជូនទៅ Telegram របស់ម្ចាស់ហាងរួចរាល់'
    }
  };
}

async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const result = await sendTelegramRequest(body, process.env);
    return res.status(result.statusCode).json(result.body);
  } catch (error) {
    console.error('Telegram serverless handler error:', error);
    return res.status(500).json({
      success: false,
      delivered: false,
      configured: true,
      message: error?.message || 'Telegram server error'
    });
  }
}

handler.sendTelegramRequest = sendTelegramRequest;
handler.buildOrderMessage = buildOrderMessage;
handler.buildStatusMessage = buildStatusMessage;
handler.buildTestMessage = buildTestMessage;

module.exports = handler;

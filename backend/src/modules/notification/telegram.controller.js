import { telegramService } from './telegram.service.js';
import { sendError, sendSuccess } from '../../shared/utils/apiResponse.js';

export const telegramController = {
  async logs(_req, res) {
    const logs = await telegramService.getLogs();
    return sendSuccess(res, logs);
  },

  async test(req, res) {
    const result = await telegramService.sendTestAlert(
      req.body?.telegramBotToken || req.body?.botToken || '',
      req.body?.telegramChatId || req.body?.chatId || ''
    );
    return res.json({
      success: result.delivered,
      delivered: result.delivered,
      message: result.message,
      log: result.log,
    });
  },

  async destroy(req, res) {
    const deleted = await telegramService.deleteLog(req.params.id);
    if (!deleted) return sendError(res, 'Telegram log not found', 404);
    return sendSuccess(res, null, 'Telegram log deleted');
  },

  async clear(_req, res) {
    await telegramService.clearLogs();
    return sendSuccess(res, null, 'All Telegram logs cleared');
  },
};

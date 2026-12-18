import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

export async function fetchAdminDashboard() {
  return httpClient.get(ENDPOINTS.ADMIN_DASHBOARD);
}

export async function fetchStoreSettings() {
  // Try admin settings first if logged in, fallback to public storefront settings
  const adminRes = await httpClient.get(ENDPOINTS.ADMIN_SETTINGS);
  if (adminRes.success) return adminRes;
  return httpClient.get(ENDPOINTS.SETTINGS_PUBLIC, null, { auth: false });
}

export async function updateStoreSettings(settings) {
  return httpClient.put(ENDPOINTS.ADMIN_SETTINGS, settings);
}

export async function fetchTelegramLogs() {
  return httpClient.get(ENDPOINTS.ADMIN_TELEGRAM_LOGS);
}

export async function deleteTelegramLog(id) {
  return httpClient.delete(ENDPOINTS.ADMIN_TELEGRAM_LOG(id));
}

export async function clearTelegramLogs() {
  return httpClient.delete(ENDPOINTS.ADMIN_TELEGRAM_LOGS);
}

export async function sendTestTelegram(overrideSettings = null) {
  return httpClient.post(ENDPOINTS.ADMIN_TELEGRAM_TEST, overrideSettings || {});
}

export async function fetchDatabaseStatus() {
  return httpClient.get(ENDPOINTS.ADMIN_DB_STATUS);
}

export async function testDatabaseConnection(config = {}) {
  return httpClient.post(ENDPOINTS.ADMIN_DB_TEST, config);
}

export async function uploadProductImage({ dataUrl, fileName }) {
  return httpClient.post(ENDPOINTS.ADMIN_UPLOAD_IMAGE, { dataUrl, fileName });
}

import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

const OFFLINE_REVIEWS_KEY = 'stepup_offline_reviews';

function getOfflineReviews() {
  try {
    const raw = localStorage.getItem(OFFLINE_REVIEWS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveOfflineReviews(reviews) {
  try {
    localStorage.setItem(OFFLINE_REVIEWS_KEY, JSON.stringify(reviews));
  } catch {
    // ignore
  }
}

export async function fetchReviews() {
  const res = await httpClient.get(ENDPOINTS.REVIEWS, null, { auth: false });
  if (res.networkError) {
    return { success: true, data: getOfflineReviews(), offlineFallback: true };
  }
  return res;
}

export async function submitReview(reviewData) {
  const res = await httpClient.post(ENDPOINTS.REVIEWS, reviewData);
  if (res.networkError) {
    const created = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    saveOfflineReviews([created, ...getOfflineReviews()]);
    return { success: true, data: created, offlineFallback: true };
  }
  return res;
}

export async function deleteReview(id) {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_REVIEW(id));
  if (res.networkError) {
    saveOfflineReviews(getOfflineReviews().filter((r) => r.id !== id));
    return { success: true, offlineFallback: true };
  }
  return res;
}

import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

export async function fetchReviews() {
  return httpClient.get(ENDPOINTS.REVIEWS, null, { auth: false });
}

export async function submitReview(reviewData) {
  return httpClient.post(ENDPOINTS.REVIEWS, reviewData);
}

export async function deleteReview(id) {
  return httpClient.delete(ENDPOINTS.ADMIN_REVIEW(id));
}

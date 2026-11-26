import { CATEGORIES } from '../data/catalog.js';
const BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw body;
  return body;
}
export const api = {
  getModel: () => request('/api/model'),
  getTrainingProducts: ({ page = 1, pageSize = 20, search = '', category = '' } = {}) => {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize), search, category });
    return request('/api/model/products?' + params.toString());
  },
  analyze: (url, scope, signal) => request('/api/recommend', { method: 'POST', body: JSON.stringify({ url, scope }), signal }),
  listAds: () => request('/api/ads'),
  getAd: (id) => request(`/api/ads/${id}`),
  saveAd: (data, id) => request(id ? `/api/ads/${id}` : '/api/ads', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }),
  deleteAd: (id) => request(`/api/ads/${id}`, { method: 'DELETE' })
};
export { CATEGORIES };

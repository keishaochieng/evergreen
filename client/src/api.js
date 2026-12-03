const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const CATEGORIES = ['Vegetables', 'Fruits', 'Grains', 'Dairy', 'Bakery', 'Other'];

export const money = (price) => (price === 0 ? 'Free' : 'KES ' + price);

export const day = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data && data.message;
    throw new Error(Array.isArray(message) ? message.join(', ') : message || 'Something went wrong');
  }
  return data;
}

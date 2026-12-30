import axios from 'axios';

// Small message at the top of the screen that disappears by itself
export function notify(message, isError = false) {
  const box = document.createElement('div');
  box.textContent = message;
  box.setAttribute('role', 'status');
  box.style.cssText = `position:fixed;top:16px;right:16px;z-index:50;max-width:320px;
    padding:12px 16px;border-radius:12px;color:white;background:${isError ? '#b4532a' : '#5f7d5a'}`;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4000);
}

export const api = axios.create({ baseURL: '/api' });

api.interceptors.response.use((res) => res.data.data, (err) => {
  notify(err.response?.data?.error?.message ?? 'Cannot reach the server', true);
  return Promise.reject(err);
});

export const day = (d) => d.toLocaleDateString('en-CA');

export const monday = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7);
  return d;
};

export const input = 'w-full rounded-lg border border-sage/30 bg-white p-2';
export const button = 'rounded-lg bg-sage px-4 py-2 text-white';
export const card = 'rounded-2xl bg-white p-4 shadow-sm';
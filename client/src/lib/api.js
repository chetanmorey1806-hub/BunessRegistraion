import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rn_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('rn_token')) {
      localStorage.removeItem('rn_token');
      localStorage.removeItem('rn_user');
      const p = window.location.pathname;
      const area = p.startsWith('/admin') ? '/admin/login' : p.startsWith('/account') ? '/customer/login' : '/partner/login';
      if (!window.location.pathname.endsWith('/login')) window.location.href = area;
    }
    return Promise.reject(err);
  },
);

export const errMsg = (err) => err?.response?.data?.message || err?.message || 'Something went wrong.';

/** Download a protected file (sends auth header) and save it with its original name. */
export async function downloadFile(url, filename) {
  const res = await api.get(url, { responseType: 'blob' });
  const href = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(href);
}

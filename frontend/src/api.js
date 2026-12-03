// Empty in development (Vite proxies /api to Django). Set VITE_API_URL for production.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0, {});
  }

  let body = null;
  try { body = await res.json(); } catch { /* empty or non-JSON body */ }

  if (!res.ok) {
    const message =
      res.status === 429
        ? 'You have sent several enquiries recently. Please try again later.'
        : body?.detail || 'Something went wrong. Please try again.';
    throw new ApiError(message, res.status, body && typeof body === 'object' ? body : {});
  }
  return body;
}

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields; // field-level errors from Django REST Framework
  }
}

export const getSite = () => request('/api/site/');
export const sendEnquiry = (data) =>
  request('/api/enquiries/', { method: 'POST', body: JSON.stringify(data) });

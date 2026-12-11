const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function getToken() {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
}

async function request(endpoint, { method = 'GET', body, headers = {}, auth = true } = {}) {
  const token = auth ? getToken() : null;
  const config = {
    method,
    headers: {
      Accept: 'application/json',
      ...headers,
    },
  };

  if (body !== undefined) {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(body);
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, config);
  } catch {
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica que la API este en linea.',
      0
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `La solicitud fallo con el codigo ${response.status}`,
      response.status,
      payload?.errors
    );
  }

  return payload;
}

export const api = {
  request,
  health: () => request('/health', { auth: false }),
  get: (endpoint) => request(endpoint),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body }),
  put: (endpoint, body) => request(endpoint, { method: 'PUT', body }),
  remove: (endpoint) => request(endpoint, { method: 'DELETE' }),
};

export { API_URL };

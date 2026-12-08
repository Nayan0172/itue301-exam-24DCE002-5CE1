const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

const endpointPaths = {
  login: import.meta.env.VITE_API_AUTH_LOGIN_PATH,
  hubs: import.meta.env.VITE_API_HUBS_PATH,
  parcels: import.meta.env.VITE_API_PARCELS_PATH,
  cancelParcel: import.meta.env.VITE_API_CANCEL_PARCEL_PATH,
};

function endpointUrl(key, { optional = false, trackingId } = {}) {
  let path = endpointPaths[key]?.trim();
  if (!path) {
    if (optional) return null;
    throw new Error(`API endpoint "${key}" is not configured. Set its VITE_API_*_PATH value.`);
  }
  if (trackingId) path = path.replace('{trackingId}', encodeURIComponent(trackingId));
  return `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;
}

async function request(url, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || `Request failed (${response.status}).`);
  }
  return payload;
}

export function loginRequest(credentials) {
  return request(endpointUrl('login'), {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function getHubs(token) {
  const url = endpointUrl('hubs', { optional: true });
  return url ? request(url, { token }) : Promise.resolve(null);
}

export function getParcels(token) {
  return request(endpointUrl('parcels'), { token });
}

export function createParcel(parcel, token) {
  return request(endpointUrl('parcels'), {
    method: 'POST',
    body: JSON.stringify(parcel),
    token,
  });
}

export function cancelParcel(trackingId, token) {
  return request(endpointUrl('cancelParcel', { trackingId }), {
    method: 'PATCH',
    body: JSON.stringify({ status: 'cancelled' }),
    token,
  });
}

export function extractList(payload, key) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.[key])) return payload[key];
  if (Array.isArray(payload?.data)) return payload.data;
  throw new Error(`The API response did not contain a ${key} list.`);
}

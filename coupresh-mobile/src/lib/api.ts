import { getToken } from './storage';

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  auth?: boolean;
  body?: unknown;
};

type ApiErrorPayload = {
  message?: unknown;
  error?: unknown;
};

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!baseUrl) {
    throw new ApiError('The API URL is not configured. Set EXPO_PUBLIC_API_URL.', 0);
  }

  return baseUrl.replace(/\/+$/, '');
}

export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', auth = true, body } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/${path.replace(/^\/+/, '')}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError('Could not connect to the server. Check your connection and try again.', 0);
  }

  const responseText = await response.text();
  let data: unknown;
  if (responseText) {
    try {
      data = JSON.parse(responseText) as unknown;
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const payload = data && typeof data === 'object' ? (data as ApiErrorPayload) : undefined;
    const message = [payload?.message, payload?.error].find(
      (value): value is string => typeof value === 'string' && value.length > 0,
    );
    throw new ApiError(message ?? `Request failed (${response.status}). Please try again.`, response.status);
  }

  return data as T;
}

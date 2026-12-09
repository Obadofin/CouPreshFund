import { api, ApiError } from './api';
import { clearSession, saveToken } from './storage';

export type EmailActionResult = {
  message?: string;
  emailSent?: boolean;
  verificationRequired?: boolean;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  phone: string; // can be empty
  password: string;
};

// Accept common token names at the top level or inside a response envelope.
function pickToken(data: unknown, depth = 0): string | null {
  if (!data || typeof data !== 'object' || depth > 4) return null;

  const record = data as Record<string, unknown>;
  for (const key of ['token', 'accessToken', 'access_token']) {
    const value = record[key];
    if (typeof value === 'string' && value.length > 0) return value;
  }

  for (const value of Object.values(record)) {
    if (value && typeof value === 'object') {
      const nestedToken = pickToken(value, depth + 1);
      if (nestedToken) return nestedToken;
    }
  }

  return null;
}

// Describe field names and value types only; never include response values or tokens.
function describeResponseShape(data: unknown, depth = 0): string {
  if (Array.isArray(data)) return 'array(' + data.length + ')';
  if (!data || typeof data !== 'object') return typeof data;
  if (depth >= 2) return 'object';

  const record = data as Record<string, unknown>;
  const fields = Object.entries(record)
    .slice(0, 12)
    .map(([key, value]) => key + ': ' + describeResponseShape(value, depth + 1));
  const more = Object.keys(record).length > 12 ? ', …' : '';
  return '{ ' + fields.join(', ') + more + ' }';
}

// POST /auth/register: the server emails a verification code. No login yet.
export async function register(payload: RegisterPayload): Promise<EmailActionResult> {
  const body = {
    fullName: payload.fullName,
    email: payload.email,
    password: payload.password,
    ...(payload.phone ? { phone: payload.phone } : {}),
  };
  return api<EmailActionResult>('/auth/register', { method: 'POST', auth: false, body });
}

// POST /auth/verify-email: the student types the code from their inbox.
export async function verifyEmail(email: string, code: string) {
  const data = await api<unknown>('/auth/verify-email', { method: 'POST', auth: false, body: { email, code } });
  const token = pickToken(data);
  if (token) await saveToken(token);
  return { authenticated: Boolean(token) };
}

// POST /auth/resend-verification: sends a fresh code.
export async function resendVerification(email: string): Promise<EmailActionResult> {
  return api<EmailActionResult>('/auth/resend-verification', { method: 'POST', auth: false, body: { email } });
}

// POST /auth/login: saves the token so every later request is signed in.
export async function login(email: string, password: string): Promise<{ verificationRequired: boolean }> {
  const data = await api<unknown>('/auth/login', { method: 'POST', auth: false, body: { email, password } });

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const response = data as Record<string, unknown>;
    if (response.verificationRequired === true) {
      return { verificationRequired: true };
    }
  }

  const token = pickToken(data);
  if (!token) {
    throw new ApiError('Login returned success, but no token was found. Response fields: ' + describeResponseShape(data) + '. The backend should return a token.', 0);
  }
  await saveToken(token);
  return { verificationRequired: false };
}

export async function logout() {
  await clearSession();
}

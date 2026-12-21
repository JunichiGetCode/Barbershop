export const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:30',
  '19:30',
  '20:30',
] as const;

export const OPENING_TIME = '09:00';
export const CLOSING_TIME = '21:00';

export const ALLOWED_PAYMENT_METHODS = ['Tunai', 'QRIS', 'Transfer'] as const;

export const ACTIVE_BOOKING_STATUSES = ['Menunggu Konfirmasi', 'Dikonfirmasi'] as const;

export const VALID_BOOKING_STATUSES = [
  'Menunggu Konfirmasi',
  'Dikonfirmasi',
  'Selesai',
  'Dibatalkan',
] as const;

export function getCookieBaseOptions() {
  const isSecure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax' as const,
    path: '/',
  };
}

export function parsePositiveIntId(raw: string | number | undefined | null): number | null {
  if (raw === undefined || raw === null) return null;
  const num = typeof raw === 'number' ? raw : Number(String(raw).trim());
  if (!Number.isInteger(num) || num <= 0 || num > 2147483647) return null;
  return num;
}

export function isValidEmail(email: string): boolean {
  const clean = email.trim();
  return clean.length >= 5 && clean.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-+()]/g, '');
  return /^\d{9,15}$/.test(digits);
}

export function isValidDateStr(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === dateStr;
}

export function getTodayWibDateStr(): string {
  const now = new Date();
  const wibOffsetMs = 7 * 60 * 60 * 1000;
  return new Date(now.getTime() + wibOffsetMs).toISOString().slice(0, 10);
}

export function normalizeTimeInput(raw: string): string | null {
  const cleaned = raw.trim().replace('.', ':');
  const match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function isValidTimeSlot(jam: string): boolean {
  const normalized = normalizeTimeInput(jam);
  if (!normalized) return false;
  return normalized >= OPENING_TIME && normalized <= CLOSING_TIME;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

// Lightweight in-memory sliding-window rate limiter for auth endpoints
interface RateEntry {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateEntry>();

export function checkRateLimit(
  key: string,
  maxRequests = 15,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateBuckets.get(key);

  // Periodic cleanup if map grows large
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }

  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

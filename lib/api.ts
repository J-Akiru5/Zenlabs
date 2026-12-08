import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, getSessionUser, type SessionUser } from './auth';

export function jsonError(status: number, error: string, details?: unknown) {
  return NextResponse.json({ error, details }, { status });
}

export async function currentUser(req: NextRequest): Promise<SessionUser | null> {
  return getSessionUser(req.cookies.get(SESSION_COOKIE)?.value);
}

export function clientIp(req: NextRequest): string | null {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || null;
  return req.headers.get('x-real-ip');
}

/**
 * Best-effort in-process rate limiter. It resets on restart and does not span
 * multiple instances; it exists to blunt accidental double submits and trivial
 * form abuse on a single-instance deployment.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= limit) return false;

  entry.count += 1;
  return true;
}

/** Trims a string, enforces a maximum length, returns null when unusable. */
export function asString(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}

export function asOptionalString(value: unknown, maxLength: number): string | null {
  if (value === undefined || value === null || value === '') return null;
  return asString(value, maxLength);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function asEmail(value: unknown): string | null {
  const email = asString(value, 254);
  if (!email || !EMAIL_PATTERN.test(email)) return null;
  return email.toLowerCase();
}

export async function readJson(req: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

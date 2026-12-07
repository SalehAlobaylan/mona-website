/**
 * Zero-dependency in-memory rate limiter for /api/admin/auth/login.
 * Protects against both single-IP and distributed brute-force attacks.
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes lockout
const MAX_ATTEMPTS_PER_IP = 5;
const MAX_GLOBAL_ATTEMPTS = 25;

interface Bucket {
  attempts: number[];
  lockedUntil: number;
}

const ipBuckets = new Map<string, Bucket>();
let globalAttempts: number[] = [];
let globalLockedUntil = 0;

function pruneOld(timestamps: number[], now: number): number[] {
  return timestamps.filter((t) => now - t < WINDOW_MS);
}

function cleanupStaleBuckets(now: number) {
  if (ipBuckets.size < 200) return;
  for (const [key, bucket] of ipBuckets.entries()) {
    const fresh = pruneOld(bucket.attempts, now);
    if (fresh.length === 0 && bucket.lockedUntil <= now) {
      ipBuckets.delete(key);
    }
  }
}

export function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  return "unknown";
}

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  const now = Date.now();
  cleanupStaleBuckets(now);

  // Global distributed brute-force shield
  if (globalLockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((globalLockedUntil - now) / 1000)),
      remainingAttempts: 0,
    };
  }

  const bucket = ipBuckets.get(ip);
  if (bucket && bucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1000)),
      remainingAttempts: 0,
    };
  }

  const recent = bucket ? pruneOld(bucket.attempts, now) : [];
  return {
    allowed: true,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, MAX_ATTEMPTS_PER_IP - recent.length),
  };
}

export function recordFailedLogin(ip: string): {
  locked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  const now = Date.now();

  // Track global failures
  globalAttempts = pruneOld(globalAttempts, now);
  globalAttempts.push(now);
  if (globalAttempts.length >= MAX_GLOBAL_ATTEMPTS) {
    globalLockedUntil = now + LOCKOUT_MS;
  }

  // Track per-IP failures
  const existing = ipBuckets.get(ip);
  const recent = existing ? pruneOld(existing.attempts, now) : [];
  recent.push(now);

  if (recent.length >= MAX_ATTEMPTS_PER_IP) {
    const lockedUntil = now + LOCKOUT_MS;
    ipBuckets.set(ip, { attempts: recent, lockedUntil });
    return {
      locked: true,
      retryAfterSeconds: Math.ceil(LOCKOUT_MS / 1000),
      remainingAttempts: 0,
    };
  }

  ipBuckets.set(ip, { attempts: recent, lockedUntil: 0 });
  return {
    locked: false,
    retryAfterSeconds: 0,
    remainingAttempts: MAX_ATTEMPTS_PER_IP - recent.length,
  };
}

export function clearLoginFailures(ip: string): void {
  ipBuckets.delete(ip);
}

import { Redis } from '@upstash/redis';

function isPlaceholderOrInvalid(url?: string): boolean {
  if (!url) return true;
  const lower = url.toLowerCase().trim();
  return (
    lower.includes('placeholder') ||
    lower.includes('example') ||
    lower.includes('localhost') ||
    !url.startsWith('https://')
  );
}

// In-memory rate limiting map for fallback when Upstash is unconfigured or unreachable
const memoryStore = new Map<string, { count: number; expiresAt: number }>();

export class SafeRedisFallback {
  async incr(key: string): Promise<number> {
    const now = Date.now();
    const entry = memoryStore.get(key);
    if (!entry || entry.expiresAt <= now) {
      memoryStore.set(key, { count: 1, expiresAt: now + 900000 }); // default 15 min TTL
      return 1;
    }
    entry.count += 1;
    return entry.count;
  }

  async expire(key: string, seconds: number): Promise<number> {
    const entry = memoryStore.get(key);
    if (entry) {
      entry.expiresAt = Date.now() + seconds * 1000;
      return 1;
    }
    return 0;
  }

  async get<T = any>(key: string): Promise<T | null> {
    const now = Date.now();
    const entry = memoryStore.get(key);
    if (!entry || entry.expiresAt <= now) {
      memoryStore.delete(key);
      return null;
    }
    return entry.count as unknown as T;
  }

  async set(key: string, value: any, options?: { ex?: number }): Promise<'OK'> {
    const ttl = typeof options?.ex === 'number' ? options.ex * 1000 : 900000;
    memoryStore.set(key, { count: Number(value) || 1, expiresAt: Date.now() + ttl });
    return 'OK';
  }

  async del(key: string): Promise<number> {
    return memoryStore.delete(key) ? 1 : 0;
  }

  async zrange<T = any>(
    _key: string,
    _start: number,
    _stop: number,
    _options?: { rev?: boolean; withScores?: boolean }
  ): Promise<T> {
    return [] as unknown as T;
  }

  async zrevrank(_key: string, _member: string): Promise<number | null> {
    return null;
  }

  async zscore(_key: string, _member: string): Promise<number | null> {
    return null;
  }

  async zadd(_key: string, ..._args: any[]): Promise<number> {
    return 1;
  }
}

const createRedisClient = (): Redis => {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token && !isPlaceholderOrInvalid(url)) {
    try {
      return new Redis({ url, token });
    } catch (err) {
      console.warn('[Redis] Failed to initialize Upstash client, falling back to memory:', err);
    }
  }

  // Safe fallback to in-memory rate limiting with Redis interface
  return new SafeRedisFallback() as unknown as Redis;
};

const globalForRedis = globalThis as unknown as {
  redisGlobal: Redis | undefined;
};

export const redis: Redis = globalForRedis.redisGlobal ?? createRedisClient();

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redisGlobal = redis;
}

export default redis;

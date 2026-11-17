import { Redis } from '@upstash/redis';

const createRedisClient = (): Redis => {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    return new Redis({ url, token });
  }

  try {
    return Redis.fromEnv();
  } catch {
    // Fallback instance for build-time or environments without configured Upstash credentials
    return new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL || 'https://placeholder.upstash.io',
      token: process.env.UPSTASH_REDIS_REST_TOKEN || 'placeholder_token',
    });
  }
};

const globalForRedis = globalThis as unknown as {
  redisGlobal: Redis | undefined;
};

export const redis = globalForRedis.redisGlobal ?? createRedisClient();

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redisGlobal = redis;
}

export default redis;

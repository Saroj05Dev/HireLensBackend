import { createClient, RedisClientType } from 'redis';

let _redis: RedisClientType | null = null;

function getRedisClient(): RedisClientType {
  if (!_redis) {
    _redis = createClient({
      url: process.env.REDIS_URL,
      pingInterval: 30000,
      socket: {
        connectTimeout: 10000,
        keepAlive: true,
        reconnectStrategy: (retries) => Math.min(retries * 500, 5000),
      },
    }) as RedisClientType;

    _redis.on("error", (error) => {
      console.error("[Redis] Client error:", error);
    });
  }
  return _redis;
}

// Proxy so existing imports of `redis` keep working
export const redis = new Proxy({} as RedisClientType, {
  get(_target, prop) {
    return (getRedisClient() as any)[prop];
  },
});

export const connectRedis = async (): Promise<void> => {
  const client = getRedisClient();
  if (!client.isOpen) {
    try {
      await client.connect();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(
        `Redis connection failed. Check REDIS_URL and Redis availability. ${message}`,
        { cause: error }
      );
    }
    console.log("[Redis] Connected successfully.");
  }
};

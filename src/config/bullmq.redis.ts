import { Redis } from "ioredis";

let _bullmqConnection: Redis | null = null;

export function getBullmqConnection(): Redis {
  if (!_bullmqConnection) {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

    _bullmqConnection = new Redis(redisUrl, {
      connectTimeout: 10000,
      keepAlive: 10000,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      retryStrategy: (times) => Math.min(times * 500, 5000),
      tls: redisUrl.startsWith('rediss://') ? {} : undefined,
    });

    _bullmqConnection.on("error", (error: Error) => {
      console.error("[BullMQ Redis] connection error: ", error);
    });
  }
  return _bullmqConnection;
}

// Keep named export for backward compat — accessed lazily via getter
export const bullmqConnection = new Proxy({} as Redis, {
  get(_target, prop) {
    return (getBullmqConnection() as any)[prop];
  },
});

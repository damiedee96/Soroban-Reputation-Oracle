import Redis from 'ioredis';

export const cache = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD,
  lazyConnect: true,
  retryStrategy: (times) => Math.min(times * 50, 2000),
});

cache.on('error', (err) => {
  console.error('Redis error:', err);
});

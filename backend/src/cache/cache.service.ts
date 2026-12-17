import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { createHash } from 'crypto';

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly redis: Redis;
  private isEnabled: boolean = true;

  constructor() {
    const redisUrl = process.env.REDIS_URL;

    const options = {
      lazyConnect: true,
      retryStrategy: (times: number) => (times > 3 ? null : 500),
    };

    if (redisUrl) {
      
      this.redis = new Redis(redisUrl, options);
    } else {
      
      this.redis = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        ...options,
      });
    }

    this.redis.on('error', (err) => {
      console.warn('[CacheService] Redis error:', err.message);
    });

    this.redis.connect().catch(() => {
      console.warn('[CacheService] Redis not available, cache disabled');
      this.isEnabled = false;
    });
  }

  private makeKey(prefix: string, payload: unknown): string {
    const raw = JSON.stringify(payload);
    const hash = createHash('md5').update(raw).digest('hex');
    return prefix + ':' + hash;
  }

  async get<T>(prefix: string, payload: unknown): Promise<T | null> {
    if (!this.isEnabled) return null;
    try {
      const key = this.makeKey(prefix, payload);
      const data = await this.redis.get(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }

  async set(prefix: string, payload: unknown, value: unknown, ttlSeconds = 60): Promise<void> {
    if (!this.isEnabled) return;
    try {
      const key = this.makeKey(prefix, payload);
      await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch {
      
    }
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    if (!this.isEnabled) return;
    try {
      const keys: string[] = [];
      let cursor = '0';
      do {
        const [next, batch] = await this.redis.scan(cursor, 'MATCH', prefix + ':*', 'COUNT', 100);
        cursor = next;
        keys.push(...batch);
      } while (cursor !== '0');
      if (keys.length) await this.redis.del(...keys);
    } catch {
      
    }
  }

  async onModuleDestroy() {
    try {
      await this.redis.quit();
    } catch {}
  }
}
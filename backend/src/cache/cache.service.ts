import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { createHash } from 'crypto';

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly redis: Redis;
  private readonly isEnabled: boolean;

  constructor() {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = parseInt(process.env.REDIS_PORT || '6379', 10);
    const password = process.env.REDIS_PASSWORD;

    // Если на Render и Redis не подключён — отключаем кэш, но не падаем
    this.isEnabled = process.env.NODE_ENV !== 'production' || host !== 'localhost';

    this.redis = new Redis({
      host,
      port,
      password,
      lazyConnect: true,
      retryStrategy: (times) => (times > 3 ? null : 500),
    });

    this.redis.on('error', (err) => {
      // Не падаем, просто логируем
      console.warn('[CacheService] Redis error (cached skipped):', err.message);
    });

    if (this.isEnabled) {
      this.redis.connect().catch(() => {
        console.warn('[CacheService] Redis not available, cache disabled');
        (this as any).isEnabled = false;
      });
    }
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
      // Игнорируем ошибки кэша — запрос всё равно вернёт данные из БД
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
      // Игнорируем
    }
  }

  async onModuleDestroy() {
    try {
      await this.redis.quit();
    } catch {}
  }
}
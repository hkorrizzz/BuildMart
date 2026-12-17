import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { createHash } from 'crypto';

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
    });
  }

  private makeKey(prefix: string, payload: unknown): string {
    const raw = JSON.stringify(payload);
    const hash = createHash('md5').update(raw).digest('hex');
    return prefix + ':' + hash;
  }

  async get<T>(prefix: string, payload: unknown): Promise<T | null> {
    const key = this.makeKey(prefix, payload);
    const data = await this.redis.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  async set(prefix: string, payload: unknown, value: unknown, ttlSeconds = 60): Promise<void> {
    const key = this.makeKey(prefix, payload);
    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    const keys: string[] = [];
    let cursor = '0';
    do {
      const [next, batch] = await this.redis.scan(cursor, 'MATCH', prefix + ':*', 'COUNT', 100);
      cursor = next;
      keys.push(...batch);
    } while (cursor !== '0');
    if (keys.length) await this.redis.del(...keys);
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }
}
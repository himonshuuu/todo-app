import Redis from 'ioredis';

import type { LoggerService } from '../logger/logger.service';

export interface CacheOptions {
  ttl?: number;
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  keyPrefix?: string;
}

export const CacheKeys = {
  user: (userId: string) => `user:${userId}`,
  userProfile: (userId: string) => `user:${userId}:profile`,
  userSettings: (userId: string) => `user:${userId}:settings`,

  task: (taskId: string) => `task:${taskId}`,
  taskList: (userId: string, queryHash?: string) =>
    queryHash ? `tasks:${userId}:${queryHash}` : `tasks:${userId}`,
  taskUpcoming: (userId: string, days: number) => `tasks:${userId}:upcoming:${days}`,
  taskOverdue: (userId: string) => `tasks:${userId}:overdue`,

  folder: (folderId: string) => `folder:${folderId}`,
  folderList: (userId: string) => `folders:${userId}`,

  team: (teamId: string) => `team:${teamId}`,
  teamList: (userId: string) => `teams:${userId}`,
  teamMembers: (teamId: string) => `team:${teamId}:members`,
  teamStats: (teamId: string) => `team:${teamId}:stats`,

  session: (sessionId: string) => `session:${sessionId}`,

  activities: (userId: string) => `activities:${userId}`,
  teamActivities: (teamId: string) => `team:${teamId}:activities`,

  notifications: (userId: string) => `notifications:${userId}`,
  notificationCount: (userId: string) => `notifications:${userId}:count`,
};

export const TTL = {
  VERY_SHORT: 30,
  SHORT: 60,
  MEDIUM: 300,
  LONG: 900,
  VERY_LONG: 3600,
  DAY: 86400,
};

export class CacheService {
  private static instance: CacheService | null = null;
  private client: Redis;
  private readonly keyPrefix: string;
  private ready: boolean = false;

  constructor(
    private readonly config: RedisConfig,
    private readonly logger: LoggerService,
  ) {
    this.keyPrefix = config.keyPrefix || 'todoapp:';
    this.client = new Redis({
      host: config.host,
      port: config.port,
      password: config.password,
      db: config.db || 0,
      retryStrategy: (times) => {
        if (times > 3) {
          this.logger.error('Redis connection failed after 3 retries');
          return null;
        }
        return Math.min(times * 200, 2000);
      },
      // tls: {},
      lazyConnect: false,
    });

    this.client.on('connect', () => {
      this.ready = true;
      this.logger.debug('Redis connected');
    });

    this.client.on('error', (err) => {
      this.ready = false;
      this.logger.error('Redis error', err);
    });

    this.client.on('close', () => {
      this.ready = false;
      this.logger.debug('Redis connection closed');
    });
  }

  static getInstance(config: RedisConfig, logger: LoggerService): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService(config, logger);
    }
    return CacheService.instance;
  }

  static resetInstance(): void {
    CacheService.instance = null;
  }

  private prefixKey(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  async connect(): Promise<void> {
    if (!this.ready) {
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Redis connection timeout')), 10000);
        this.client.once('ready', () => {
          clearTimeout(timeout);
          resolve();
        });
        this.client.once('error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      });
    }
  }

  async disconnect(): Promise<void> {
    await this.client.quit();
    this.ready = false;
  }

  isReady(): boolean {
    return this.ready;
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.ready) return null;
    try {
      const data = await this.client.get(this.prefixKey(key));
      return data ? JSON.parse(data) : null;
    } catch (error) {
      this.logger.warn('Cache get error', { key, error });
      return null;
    }
  }

  async set<T>(key: string, value: T, options?: CacheOptions): Promise<void> {
    if (!this.ready) return;
    try {
      const serialized = JSON.stringify(value);
      if (options?.ttl) {
        await this.client.setex(this.prefixKey(key), options.ttl, serialized);
      } else {
        await this.client.set(this.prefixKey(key), serialized);
      }
    } catch (error) {
      this.logger.warn('Cache set error', { key, error });
    }
  }

  async del(key: string): Promise<void> {
    if (!this.ready) return;
    try {
      await this.client.del(this.prefixKey(key));
    } catch (error) {
      this.logger.warn('Cache del error', { key, error });
    }
  }

  async delPattern(pattern: string): Promise<void> {
    if (!this.ready) return;
    try {
      const keys = await this.client.keys(this.prefixKey(pattern));
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch (error) {
      this.logger.warn('Cache delPattern error', { pattern, error });
    }
  }

  async has(key: string): Promise<boolean> {
    if (!this.ready) return false;
    try {
      return (await this.client.exists(this.prefixKey(key))) === 1;
    } catch {
      return false;
    }
  }

  async getOrSet<T>(key: string, factory: () => Promise<T>, options?: CacheOptions): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }
    const value = await factory();
    await this.set(key, value, options);
    return value;
  }

  async batchDel(keys: string[]): Promise<void> {
    await Promise.all(keys.map((key) => this.del(key)));
  }

  async clear(): Promise<void> {
    if (!this.ready) return;
    try {
      const keys = await this.client.keys(`${this.keyPrefix}*`);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch (error) {
      this.logger.warn('Cache clear error', { error });
    }
  }

  async healthCheck(): Promise<{ status: 'up' | 'down'; type: string; latencyMs?: number }> {
    const start = Date.now();
    try {
      await this.client.ping();
      return {
        status: 'up',
        type: 'redis',
        latencyMs: Date.now() - start,
      };
    } catch {
      return { status: 'down', type: 'redis' };
    }
  }
}

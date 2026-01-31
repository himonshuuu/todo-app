import 'dotenv/config';

import type { LoggerService } from '../logger/logger.service';
import { PrismaClient } from './client/client';

interface PrismaEventQuery {
  query: string;
  params: string;
  duration: number;
}

interface PrismaEventError {
  message: string;
}

export class DatabaseService {
  private static instance: DatabaseService | null = null;
  private readonly client: PrismaClient;
  private connected: boolean = false;

  constructor(private readonly logger: LoggerService) {
    this.client = new PrismaClient({
      log: [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'event' },
        { level: 'warn', emit: 'event' },
      ],
    });

    (
      this.client as unknown as {
        $on: (event: string, callback: (e: PrismaEventQuery) => void) => void;
      }
    ).$on('query', (e: PrismaEventQuery) => {
      if (e.duration > 100) {
        this.logger.warn('Slow query detected', {
          query: e.query,
          duration: e.duration,
          params: e.params,
        });
      }
    });

    (
      this.client as unknown as {
        $on: (event: string, callback: (e: PrismaEventError) => void) => void;
      }
    ).$on('error', (e: PrismaEventError) => {
      this.logger.error('Prisma error', new Error(e.message));
    });
  }

  static getInstance(logger: LoggerService): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService(logger);
    }
    return DatabaseService.instance;
  }

  static resetInstance(): void {
    DatabaseService.instance = null;
  }

  get prisma(): PrismaClient {
    return this.client;
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    try {
      await this.client.$connect();
      this.connected = true;
      this.logger.info('Database connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to database', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.connected) {
      return;
    }

    try {
      await this.client.$disconnect();
      this.connected = false;
      this.logger.info('Database disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting from database', error);
      throw error;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  async healthCheck(): Promise<{ status: 'up' | 'down'; latencyMs?: number; error?: string }> {
    const start = Date.now();
    try {
      await this.client.$runCommandRaw({ ping: 1 });
      return {
        status: 'up',
        latencyMs: Date.now() - start,
      };
    } catch (error) {
      const err = error as Error;
      return {
        status: 'down',
        error: err.message,
      };
    }
  }

  async transaction<T>(fn: (tx: PrismaClient) => Promise<T>): Promise<T> {
    const result = await this.client.$transaction(
      fn as Parameters<typeof this.client.$transaction>[0],
    );
    return result as T;
  }
}

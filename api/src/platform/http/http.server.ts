import cors from '@koa/cors';
import type Router from '@koa/router';
import Koa, { type Middleware } from 'koa';
import bodyParser from 'koa-bodyparser';

import type { ConfigService } from '@platform/config/config.service';
import type { LoggerService } from '@platform/logger/logger.service';

/**
 * HTTP Server class managing Koa application lifecycle
 */
export class HttpServer {
  private static instance: HttpServer | null = null;
  private readonly app: Koa;
  private server: ReturnType<Koa['listen']> | null = null;

  constructor(
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.app = new Koa();
    this.setupBaseMiddleware();
  }

  static getInstance(config: ConfigService, logger: LoggerService): HttpServer {
    if (!HttpServer.instance) {
      HttpServer.instance = new HttpServer(config, logger);
    }
    return HttpServer.instance;
  }

  static resetInstance(): void {
    HttpServer.instance = null;
  }

  private setupBaseMiddleware(): void {
    this.app.use(
      cors({
        origin: this.config.corsOrigin,
        credentials: true,
      }),
    );

    this.app.use(
      bodyParser({
        jsonLimit: '10mb',
        formLimit: '10mb',
        textLimit: '10mb',
      }),
    );
  }

  use(middleware: Middleware): this {
    this.app.use(middleware);
    return this;
  }

  useAll(...middlewares: Middleware[]): this {
    for (const middleware of middlewares) {
      this.app.use(middleware);
    }
    return this;
  }

  registerRoutes(router: Router): this {
    for (const layer of router.stack) {
      this.logger.debug('Registering route', { path: layer.path });
    }
    this.app.use(router.routes()).use(router.allowedMethods());
    return this;
  }

  async start(): Promise<void> {
    return new Promise((resolve) => {
      this.server = this.app.listen(this.config.port, () => {
        this.logger.info('HTTP server started', {
          port: this.config.port,
          environment: this.config.nodeEnv,
        });
        resolve();
      });

      this.server.on('error', (error) => {
        this.logger.error('HTTP server error', error);
      });
    });
  }

  async stop(): Promise<void> {
    if (!this.server) return;

    return new Promise((resolve, reject) => {
      this.server?.close((err) => {
        if (err) {
          this.logger.error('Error closing HTTP server', err);
          reject(err);
        } else {
          this.logger.info('HTTP server stopped');
          resolve();
        }
      });
    });
  }

  getApp(): Koa {
    return this.app;
  }

  onError(handler: (err: Error, ctx: Koa.Context) => void): this {
    this.app.on('error', handler);
    return this;
  }
}

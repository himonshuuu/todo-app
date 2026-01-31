import Router from '@koa/router';
import type { Middleware } from 'koa';

import {
  ActivitiesController,
  ActivitiesRepository,
  ActivitiesService,
  createActivitiesRoutes,
} from '@modules/activities';
import { AuthController, AuthRepository, AuthService, createAuthRoutes } from '@modules/auth';
import {
  CommentsController,
  CommentsRepository,
  CommentsService,
  createCommentsRoutes,
} from '@modules/comments';
import {
  createFoldersRoutes,
  FoldersController,
  FoldersRepository,
  FoldersService,
} from '@modules/folders';
import { createHealthRoutes, HealthController } from '@modules/health';
import {
  createInvitationsRoutes,
  InvitationsController,
  InvitationsRepository,
  InvitationsService,
} from '@modules/invitations';
import {
  createNotificationsRoutes,
  NotificationsController,
  NotificationsRepository,
  NotificationsService,
} from '@modules/notifications';
import { createTasksRoutes, TasksController, TasksRepository, TasksService } from '@modules/tasks';
import {
  createTeamMembersRoutes,
  TeamMembersController,
  TeamMembersRepository,
  TeamMembersService,
} from '@modules/team-members';
import { createTeamsRoutes, TeamsController, TeamsRepository, TeamsService } from '@modules/teams';
import { createUsersRoutes, UsersController, UsersRepository, UsersService } from '@modules/users';
import { RBACService, setRBACService } from '@shared/rbac';
import { CacheService } from '../cache';
import { ConfigService } from '../config/config.service';
import { DatabaseService } from '../database/database.service';
import { EmailService } from '../email/email.service';
import { createAuthMiddleware, createErrorHandler, createRequestLogger, HttpServer } from '../http';
import { LoggerService } from '../logger/logger.service';
import { PushService } from '../push/push.service';
import { QueueService } from '../queue/queue.service';
import { NotificationWorker } from '../queue/worker';
import { Container, container, ServiceKeys } from './container';

export class Application {
  private static instance: Application | null = null;
  private initialized: boolean = false;
  private shutdownInProgress: boolean = false;

  private config!: ConfigService;
  private logger!: LoggerService;
  private database!: DatabaseService;
  private cache!: CacheService;
  private httpServer!: HttpServer;
  private rbacService!: RBACService;
  private queueService!: QueueService;
  private emailService!: EmailService;
  private pushService!: PushService;
  private notificationWorker!: NotificationWorker;

  static getInstance(): Application {
    if (!Application.instance) {
      Application.instance = new Application();
    }
    return Application.instance;
  }

  static resetInstance(): void {
    Application.instance = null;
  }

  async bootstrap(): Promise<void> {
    if (this.initialized) {
      throw new Error('Application already initialized');
    }

    try {
      await this.initializeConfig();
      await this.initializeLogger();
      await this.initializeDatabase();
      await this.initializeCache();
      await this.initializeRBAC();
      await this.initializeNotificationsInfrastructure();
      await this.initializeHttpServer();
      await this.registerModules();
      await this.httpServer.start();

      this.initialized = true;
      this.logger.info('Application started successfully', this.config.toSafeObject());
    } catch (error) {
      console.error('Failed to bootstrap application:', error);
      throw error;
    }
  }

  async shutdown(signal?: string): Promise<void> {
    if (this.shutdownInProgress) return;
    this.shutdownInProgress = true;

    this.logger?.info('Shutdown initiated', { signal });

    try {
      if (this.httpServer) await this.httpServer.stop();
      if (this.cache) await this.cache.disconnect();
      if (this.database) await this.database.disconnect();
      this.logger?.info('Shutdown complete');
    } catch (error) {
      this.logger?.error('Error during shutdown', error);
    }

    process.exit(0);
  }

  getContainer(): Container {
    return container;
  }

  private async initializeConfig(): Promise<void> {
    this.config = ConfigService.getInstance();
    container.register(ServiceKeys.CONFIG, this.config);
  }

  private async initializeLogger(): Promise<void> {
    this.logger = LoggerService.getInstance(this.config);
    container.register(ServiceKeys.LOGGER, this.logger);
  }

  private async initializeDatabase(): Promise<void> {
    this.database = DatabaseService.getInstance(this.logger);
    await this.database.connect();
    container.register(ServiceKeys.DATABASE, this.database);
  }

  private async initializeCache(): Promise<void> {
    this.cache = CacheService.getInstance(this.config.redisConfig, this.logger);
    await this.cache.connect();
    container.register(ServiceKeys.CACHE, this.cache);

    const health = await this.cache.healthCheck();
    this.logger.info('Redis cache initialized', { status: health.status });
  }

  private async initializeRBAC(): Promise<void> {
    this.rbacService = RBACService.getInstance(this.database, this.cache, this.logger);
    setRBACService(this.rbacService);
    container.register(ServiceKeys.RBAC, this.rbacService);
    this.logger.debug('RBAC service initialized');
  }

  private async initializeNotificationsInfrastructure(): Promise<void> {
    this.queueService = QueueService.getInstance(this.config, this.logger);
    container.register(ServiceKeys.QUEUE, this.queueService);

    this.emailService = EmailService.getInstance(this.config, this.logger);
    container.register(ServiceKeys.EMAIL, this.emailService);

    this.pushService = PushService.getInstance(this.config, this.logger);
    container.register(ServiceKeys.PUSH, this.pushService);

    const tasksRepository = new TasksRepository(this.database);
    const usersRepository = new UsersRepository(this.database);
    const notificationsRepository = new NotificationsRepository(this.database);
    const notificationsService = new NotificationsService(
      notificationsRepository,
      this.cache,
      this.logger,
    );

    this.notificationWorker = new NotificationWorker(
      this.config,
      this.logger,
      this.emailService,
      this.pushService,
      notificationsService,
      tasksRepository,
      usersRepository,
    );

    this.logger.info('Notification infrastructure initialized');
  }

  private async initializeHttpServer(): Promise<void> {
    this.httpServer = HttpServer.getInstance(this.config, this.logger);
    this.httpServer.use(createErrorHandler(this.logger)).use(createRequestLogger(this.logger));

    this.httpServer.onError((err, ctx) => {
      this.logger.error('Unhandled application error', err, {
        method: ctx.method,
        url: ctx.url,
      });
    });

    container.register(ServiceKeys.HTTP_SERVER, this.httpServer);
  }

  private async registerModules(): Promise<void> {
    const mainRouter = new Router();
    const authMiddleware: Middleware = createAuthMiddleware(
      this.database,
      this.cache,
      this.config,
      this.logger,
    );

    const healthController = new HealthController(this.database, this.cache);
    mainRouter.use(createHealthRoutes(healthController).routes());

    const authRepository = new AuthRepository(this.database);
    const authService = new AuthService(authRepository, this.logger);
    const authController = new AuthController(authService);
    mainRouter.use(createAuthRoutes(authController, authMiddleware).routes());

    const usersRepository = new UsersRepository(this.database);
    const usersService = new UsersService(usersRepository, this.cache, this.logger);
    const usersController = new UsersController(usersService);
    mainRouter.use(createUsersRoutes(usersController, authMiddleware).routes());

    const teamsRepository = new TeamsRepository(this.database);
    const teamsService = new TeamsService(
      teamsRepository,
      this.cache,
      this.logger,
      this.rbacService,
    );
    const teamsController = new TeamsController(teamsService);
    mainRouter.use(createTeamsRoutes(teamsController, authMiddleware).routes());

    const teamMembersRepository = new TeamMembersRepository(this.database);
    const teamMembersService = new TeamMembersService(
      teamMembersRepository,
      this.cache,
      this.logger,
      this.rbacService,
    );
    const teamMembersController = new TeamMembersController(teamMembersService);
    mainRouter.use(createTeamMembersRoutes(teamMembersController, authMiddleware).routes());

    const tasksRepository = new TasksRepository(this.database);
    const tasksService = new TasksService(
      tasksRepository,
      this.cache,
      this.logger,
      this.rbacService,
      this.queueService,
    );
    const tasksController = new TasksController(tasksService);
    mainRouter.use(createTasksRoutes(tasksController, authMiddleware).routes());

    const foldersRepository = new FoldersRepository(this.database);
    const foldersService = new FoldersService(
      foldersRepository,
      this.cache,
      this.logger,
      this.rbacService,
    );
    const foldersController = new FoldersController(foldersService);
    mainRouter.use(createFoldersRoutes(foldersController, authMiddleware).routes());

    const commentsRepository = new CommentsRepository(this.database);
    const commentsService = new CommentsService(
      commentsRepository,
      this.cache,
      this.logger,
      this.rbacService,
    );
    const commentsController = new CommentsController(commentsService);
    mainRouter.use(createCommentsRoutes(commentsController, authMiddleware).routes());

    const activitiesRepository = new ActivitiesRepository(this.database);
    const activitiesService = new ActivitiesService(
      activitiesRepository,
      this.cache,
      this.logger,
      this.rbacService,
    );
    const activitiesController = new ActivitiesController(activitiesService);
    mainRouter.use(createActivitiesRoutes(activitiesController, authMiddleware).routes());

    const notificationsRepository = new NotificationsRepository(this.database);
    const notificationsService = new NotificationsService(
      notificationsRepository,
      this.cache,
      this.logger,
    );
    const notificationsController = new NotificationsController(notificationsService);
    mainRouter.use(createNotificationsRoutes(notificationsController, authMiddleware).routes());

    const invitationsRepository = new InvitationsRepository(this.database);
    const invitationsService = new InvitationsService(
      invitationsRepository,
      this.cache,
      this.logger,
      this.rbacService,
    );
    const invitationsController = new InvitationsController(invitationsService, notificationsService);
    mainRouter.use(createInvitationsRoutes(invitationsController, authMiddleware).routes());

    this.httpServer.registerRoutes(mainRouter);
    this.logger.debug('All routes registered');
  }
}

import { Queue } from 'bullmq';
import { ConfigService } from '@platform/config/config.service';
import { LoggerService } from '@platform/logger/logger.service';

export class QueueService {
  private static instance: QueueService | null = null;
  private notificationQueue: Queue;
  public static readonly NOTIFICATION_QUEUE_NAME = 'task-notifications';

  constructor(
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.notificationQueue = new Queue(QueueService.NOTIFICATION_QUEUE_NAME, {
      connection: {
        host: this.config.redisHost,
        port: this.config.redisPort,
        password: this.config.redisPassword,
        db: this.config.redisDb,
      },
    });

    this.notificationQueue.on('error', (err) => {
      this.logger.error('Queue error', err, { queue: QueueService.NOTIFICATION_QUEUE_NAME });
    });
  }

  static getInstance(config: ConfigService, logger: LoggerService): QueueService {
    if (!QueueService.instance) {
      QueueService.instance = new QueueService(config, logger);
    }
    return QueueService.instance;
  }

  /**
   * schedule a notification for a task
   * @param taskId Task ID
   * @param dueDate Due Date
   */
  async scheduleTaskNotification(taskId: string, dueDate: Date) {
    const now = new Date().getTime();
    const delay = Math.max(0, dueDate.getTime() - now);

    await this.notificationQueue.add(
      'task-due',
      { taskId },
      {
        jobId: taskId,
        delay,
        removeOnComplete: true,
        removeOnFail: false, // keep failed jobs for inspection
      },
    );

    this.logger.debug('Scheduled task notification', { taskId, dueDate, delay });
  }

  /**
   * remove a scheduled notification
   * @param taskId Task ID
   */
  async removeTaskNotification(taskId: string) {
    const job = await this.notificationQueue.getJob(taskId);
    if (job) {
      await job.remove();
      this.logger.debug('Removed task notification', { taskId });
    }
  }
}

import { Job, Worker } from 'bullmq';
import { NotificationsService } from '@modules/notifications/notifications.service';
import { TasksRepository } from '@modules/tasks/tasks.repository';
import { UsersRepository } from '@modules/users/users.repository'; // To get user email/push tokens if not in task
import { ConfigService } from '@platform/config/config.service';
import { EmailService } from '@platform/email/email.service';
import { LoggerService } from '@platform/logger/logger.service';
import { PushService } from '@platform/push/push.service';
import { QueueService } from './queue.service';

export class NotificationWorker {
  private worker: Worker;

  constructor(
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
    private readonly emailService: EmailService,
    private readonly pushService: PushService,
    private readonly notificationsService: NotificationsService,
    private readonly tasksRepository: TasksRepository,
    private readonly usersRepository: UsersRepository,
  ) {
    this.worker = new Worker(QueueService.NOTIFICATION_QUEUE_NAME, this.processJob.bind(this), {
      connection: {
        host: this.config.redisHost,
        port: this.config.redisPort,
        password: this.config.redisPassword,
        db: this.config.redisDb,
      },
    });

    this.worker.on('completed', (job) => {
      this.logger.debug('Job completed', { jobId: job.id });
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error('Job failed', err, { jobId: job?.id });
    });
  }

  async processJob(job: Job<{ taskId: string }>) {
    const { taskId } = job.data;
    this.logger.debug('Processing notification job', { taskId });

    const task = await this.tasksRepository.findByIdSystem(taskId);
    if (!task) {
      this.logger.warn('Task not found for notification', { taskId });
      return;
    }

    if (task.completed) {
      this.logger.debug('Task already completed, skipping notification', { taskId });
      return;
    }

    // const user = await this.usersRepository.findById(task.createdById);
    // // Assuming createdBy is who we notify, or assignedTo?
    // // Logic: Notify assignedTo if exists, otherwise createdBy?
    // // For simple Todo app, let's notify the owner/creator if assignedTo is null, or assignedTo.

    const targetUserId = task.assignedToId || task.createdById;
    const targetUser = await this.usersRepository.findById(targetUserId);

    if (!targetUser) {
      this.logger.warn('User not found for notification', { userId: targetUserId });
      return;
    }

    const title = 'Task Due';
    const message = `Task "${task.title}" is due now!`;

    await this.notificationsService.createNotification({
      type: 'TASK_DUE',
      title,
      message,
      userId: targetUserId,
      data: { taskId },
    });

    const settings = (targetUser.settings as Record<string, unknown>) || {};

    const emailOpted = settings['emailNotificationOpted'] !== false;

    if (emailOpted && targetUser.email) {
      await this.emailService.sendEmail(
        targetUser.email,
        title,
        `<p>Hello ${targetUser.name},</p><p>${message}</p>`,
      );
    }

    const pushOpted = settings['mobilePushNotificationOpted'] === true;
    const pushToken = settings['mobilePushNotificationToken'] as string | undefined;

    if (pushOpted && pushToken) {
      await this.pushService.sendPushNotifications([pushToken], title, message, { taskId });
    }
  }
}

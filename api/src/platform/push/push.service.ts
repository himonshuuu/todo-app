import { Expo } from 'expo-server-sdk';
import { ConfigService } from '@platform/config/config.service';
import { LoggerService } from '@platform/logger/logger.service';

export class PushService {
  private static instance: PushService | null = null;
  private expo: Expo;

  constructor(
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
  ) {
    this.expo = new Expo({ accessToken: this.config.expoAccessToken });
  }

  static getInstance(config: ConfigService, logger: LoggerService): PushService {
    if (!PushService.instance) {
      PushService.instance = new PushService(config, logger);
    }
    return PushService.instance;
  }

  async sendPushNotifications(
    tokens: string[],
    title: string,
    body: string,
    data?: Record<string, unknown>,
  ) {
    const validTokens = tokens.filter((token) => Expo.isExpoPushToken(token));

    if (validTokens.length === 0) {
      return;
    }

    const messages = validTokens.map((to) => ({
      to,
      sound: 'default' as const,
      title,
      body,
      data,
    }));

    const chunks = this.expo.chunkPushNotifications(messages);
    const tickets = [];

    for (const chunk of chunks) {
      try {
        const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        this.logger.error('Failed to send push notification chunk', error);
      }
    }

    this.logger.info('Push notifications sent', { count: validTokens.length });
  }
}

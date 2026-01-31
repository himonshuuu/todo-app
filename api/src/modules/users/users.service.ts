import { CacheKeys, invalidateUserCache, TTL } from '@platform/cache';
import type { CacheService } from '@platform/cache/cache.service';
import type { LoggerService } from '@platform/logger/logger.service';
import { AuthenticationError, ConflictError, NotFoundError } from '@shared/errors';
import { hashPassword, verifyPassword } from '@shared/utils/auth';
import { UsersRepository } from './users.repository';
import type { UpdatePasswordDTO, UpdateUserDTO } from './users.validator';

/**
 * Users service handling business logic
 */
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cache: CacheService,
    private readonly logger: LoggerService,
  ) {}

  async getProfile(userId: string) {
    const cacheKey = CacheKeys.userProfile(userId);
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) {
      return { user: cached, fromCache: true };
    }

    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    await this.cache.set(cacheKey, user, { ttl: TTL.MEDIUM });
    return { user, fromCache: false };
  }

  async getPublicProfile(username: string) {
    const user = await this.usersRepository.findByUsername(username);
    if (!user) {
      throw new NotFoundError('User');
    }
    return user;
  }

  async updateProfile(userId: string, data: UpdateUserDTO) {
    if (data.username) {
      const existing = await this.usersRepository.findByUsername(data.username);
      if (existing && existing.id !== userId) {
        throw new ConflictError('Username already taken');
      }
    }

    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.username !== undefined) updateData.username = data.username;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (data.timezone !== undefined) updateData.timezone = data.timezone;
    if (data.settings !== undefined) updateData.settings = data.settings;

    const user = await this.usersRepository.update(userId, updateData);
    await invalidateUserCache(this.cache, userId);

    this.logger.debug('User profile updated', { userId });
    return user;
  }

  async updatePassword(userId: string, data: UpdatePasswordDTO) {
    const user = await this.usersRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    if (!user.passwordHash) {
      throw new AuthenticationError('User has no password set');
    }

    const isValid = await verifyPassword(user.passwordHash, data.currentPassword);
    if (!isValid) {
      throw new AuthenticationError('Current password is incorrect');
    }

    const newHash = await hashPassword(data.newPassword);
    await this.usersRepository.updatePassword(userId, newHash);

    this.logger.debug('User password updated', { userId });
    return { success: true, message: 'Password updated successfully' };
  }

  async deleteAccount(userId: string) {
    await this.usersRepository.delete(userId);
    await invalidateUserCache(this.cache, userId);

    this.logger.debug('User account deleted', { userId });
    return { success: true, message: 'Account deleted successfully' };
  }

  async getStats(userId: string) {
    const cacheKey = `user:${userId}:stats`;
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) {
      return { stats: cached, fromCache: true };
    }

    const stats = await this.usersRepository.getStats(userId);
    await this.cache.set(cacheKey, stats, { ttl: TTL.SHORT });

    return { stats, fromCache: false };
  }
}

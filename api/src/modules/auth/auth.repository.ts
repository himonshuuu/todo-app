import type { DatabaseService } from '@platform/database/database.service';

/**
 * Auth repository for database operations
 */
export class AuthRepository {
  constructor(private readonly db: DatabaseService) {}

  async findUserByEmail(email: string) {
    return this.db.prisma.user.findUnique({
      where: { email },
    });
  }

  async findUserByUsername(username: string) {
    return this.db.prisma.user.findUnique({
      where: { username },
    });
  }

  async createUser(data: { name: string; username: string; email: string; passwordHash: string }) {
    return this.db.prisma.user.create({
      data,
    });
  }

  async updateLastActive(userId: string) {
    return this.db.prisma.user.update({
      where: { id: userId },
      data: { lastActiveAt: new Date() },
    });
  }
}

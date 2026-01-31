import type { LoggerService } from '@platform/logger/logger.service';
import { AuthenticationError, ConflictError } from '@shared/errors';
import { generateToken, hashPassword, verifyPassword } from '@shared/utils/auth';
import { AuthRepository } from './auth.repository';
import type { LoginDTO, RegisterDTO } from './auth.validator';

interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    username: string;
    avatar: string | null;
  };
  token: string;
}

/**
 * Auth service handling authentication business logic
 */
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly logger: LoggerService,
  ) {}

  async login(data: LoginDTO): Promise<AuthResponse> {
    const user = await this.authRepository.findUserByEmail(data.email);

    if (!user) {
      this.logger.debug('Login attempt with non-existent email', { email: data.email });
      throw new AuthenticationError('Invalid credentials');
    }

    if (!user.passwordHash) {
      this.logger.debug('Login attempt for user without password', { userId: user.id });
      throw new AuthenticationError('User has no password set');
    }

    const isValid = await verifyPassword(user.passwordHash, data.password);
    if (!isValid) {
      this.logger.debug('Login attempt with invalid password', { userId: user.id });
      throw new AuthenticationError('Invalid credentials');
    }
    await this.authRepository.updateLastActive(user.id);

    const token = generateToken(user);
    this.logger.debug('User logged in successfully', { userId: user.id });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        avatar: user.avatar,
      },
      token,
    };
  }

  async register(data: RegisterDTO): Promise<AuthResponse> {
    const existingEmail = await this.authRepository.findUserByEmail(data.email);
    if (existingEmail) {
      throw new ConflictError('Email already exists');
    }

    const existingUsername = await this.authRepository.findUserByUsername(data.username);
    if (existingUsername) {
      throw new ConflictError('Username already exists');
    }

    const hashedPassword = await hashPassword(data.password);
    const newUser = await this.authRepository.createUser({
      name: data.name,
      username: data.username,
      email: data.email,
      passwordHash: hashedPassword,
    });

    const token = generateToken(newUser);
    this.logger.debug('New user registered', { userId: newUser.id, email: newUser.email });

    return {
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        username: newUser.username,
        avatar: newUser.avatar,
      },
      token,
    };
  }

  async logout(userId?: string): Promise<{ message: string }> {
    this.logger.debug('User logged out', { userId });
    return { message: 'Logged out successfully' };
  }
}

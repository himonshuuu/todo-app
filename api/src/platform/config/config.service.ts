import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();


const configSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('debug'),
    PORT: z.string().default('4000').transform(Number),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    JWT_EXPIRES_IN: z.string().default('7d'),

    CORS_ORIGIN: z.string().default('http://localhost:5173'),

    REDIS_HOST: z.string().optional().default('localhost'),
    REDIS_PORT: z
        .string()
        .optional()
        .default('6379')
        .transform(Number),
    REDIS_PASSWORD: z.string().optional(),
    REDIS_DB: z
        .string()
        .optional()
        .default('0')
        .transform(Number),
    REDIS_KEY_PREFIX: z.string().optional().default('todoapp:'),

    RESEND_API_KEY: z.string().optional(),
    EXPO_ACCESS_TOKEN: z.string().optional(),
});

type ConfigSchema = z.infer<typeof configSchema>;


export class ConfigService {
    private static instance: ConfigService | null = null;
    private readonly config: ConfigSchema;

    private constructor() {
        try {
            this.config = configSchema.parse(process.env);
        } catch (error) {
            if (error instanceof z.ZodError) {
                console.error('Invalid environment configuration:');
                error.issues.forEach((err) => {
                    console.error(`  - ${err.path.join('.')}: ${err.message}`);
                });
                process.exit(1);
            }
            throw error;
        }
    }

    static getInstance(): ConfigService {
        if (!ConfigService.instance) {
            ConfigService.instance = new ConfigService();
        }
        return ConfigService.instance;
    }

    static resetInstance(): void {
        ConfigService.instance = null;
    }

    get nodeEnv(): 'development' | 'production' | 'test' {
        return this.config.NODE_ENV;
    }

    get isProduction(): boolean {
        return this.config.NODE_ENV === 'production';
    }

    get isDevelopment(): boolean {
        return this.config.NODE_ENV === 'development';
    }

    get isTest(): boolean {
        return this.config.NODE_ENV === 'test';
    }

    get port(): number {
        return this.config.PORT;
    }

    get corsOrigin(): string {
        return this.config.CORS_ORIGIN;
    }

    get databaseUrl(): string {
        return this.config.DATABASE_URL;
    }

    get jwtSecret(): string {
        return this.config.JWT_SECRET;
    }

    get jwtExpiresIn(): string {
        return this.config.JWT_EXPIRES_IN;
    }

    get logLevel(): 'debug' | 'info' | 'warn' | 'error' {
        return this.config.LOG_LEVEL;
    }

    get redisHost(): string {
        return this.config.REDIS_HOST;
    }

    get redisPort(): number {
        return this.config.REDIS_PORT;
    }

    get redisPassword(): string | undefined {
        return this.config.REDIS_PASSWORD;
    }

    get redisDb(): number {
        return this.config.REDIS_DB;
    }

    get redisKeyPrefix(): string {
        return this.config.REDIS_KEY_PREFIX;
    }

    get redisConfig() {
        return {
            host: this.redisHost,
            port: this.redisPort,
            password: this.redisPassword,
            db: this.redisDb,
            keyPrefix: this.redisKeyPrefix,
        };
    }

    get resendApiKey(): string | undefined {
        return this.config.RESEND_API_KEY;
    }

    get expoAccessToken(): string | undefined {
        return this.config.EXPO_ACCESS_TOKEN;
    }

    toSafeObject(): Record<string, unknown> {
        return {
            nodeEnv: this.nodeEnv,
            port: this.port,
            logLevel: this.logLevel,
            redisHost: this.redisHost,
            redisPort: this.redisPort,
            corsOrigin: this.corsOrigin,
        };
    }
}


export const config = ConfigService.getInstance();

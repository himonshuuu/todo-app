import winston, { format, Logger, transports } from 'winston';

import type { ConfigService } from '../config/config.service';

interface LogMeta {
    [key: string]: unknown;
}


export class LoggerService {
    private static instance: LoggerService | null = null;
    private logger: Logger;
    private readonly serviceName: string = 'todo-api';

    constructor(private readonly config: ConfigService) {
        this.logger = this.createLogger();
    }

    static getInstance(config: ConfigService): LoggerService {
        if (!LoggerService.instance) {
            LoggerService.instance = new LoggerService(config);
        }
        return LoggerService.instance;
    }

    static resetInstance(): void {
        LoggerService.instance = null;
    }

    private createLogger(): Logger {
        const isProduction = this.config.isProduction;

        const baseFormat = format.combine(
            format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            format.errors({ stack: true })
        );

        const productionFormat = format.combine(
            baseFormat,
            format.json()
        );

        const developmentFormat = format.combine(
            baseFormat,
            format.colorize({ all: true }),
            format.printf(({ level, message, timestamp, service: _service, ...meta }) => {
                const formatValue = (value: unknown): string => {
                    if (typeof value === 'string') return `"${value}"`;
                    if (typeof value === 'object' && value !== null) {
                        return JSON.stringify(value);
                    }
                    return String(value);
                };

                const metaEntries = Object.entries(meta);
                const metaStr = metaEntries.length
                    ? ' \x1b[90m│\x1b[0m ' + metaEntries
                        .map(([key, val]) => `\x1b[36m${key}\x1b[0m=${formatValue(val)}`)
                        .join(' ')
                    : '';

                return `${timestamp} [${level}]: ${message}${metaStr}`;
            })
        );

        return winston.createLogger({
            level: this.config.logLevel,
            defaultMeta: { service: this.serviceName },
            format: isProduction ? productionFormat : developmentFormat,
            transports: [
                new transports.Console({
                    handleExceptions: true,
                    handleRejections: true,
                }),
            ],
            exitOnError: false,
        });
    }

    info(message: string, meta?: LogMeta): void {
        this.logger.info(message, meta);
    }

    error(message: string, error?: Error | unknown, meta?: LogMeta): void {
        if (error instanceof Error) {
            this.logger.error(message, {
                ...meta,
                error: {
                    name: error.name,
                    message: error.message,
                    stack: error.stack,
                },
            });
        } else if (error) {
            this.logger.error(message, { ...meta, error });
        } else {
            this.logger.error(message, meta);
        }
    }

    warn(message: string, meta?: LogMeta): void {
        this.logger.warn(message, meta);
    }

    debug(message: string, meta?: LogMeta): void {
        this.logger.debug(message, meta);
    }

    child(meta: LogMeta): LoggerService {
        const childLogger = new LoggerService(this.config);
        (childLogger as LoggerService).logger = this.logger.child(meta);
        return childLogger;
    }


    logRequest(
        method: string,
        url: string,
        statusCode: number,
        durationMs: number,
        meta?: LogMeta
    ): void {
        const level = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info';
        this.logger.log(level, `${method} ${url} ${statusCode}`, {
            ...meta,
            http: {
                method,
                url,
                statusCode,
                durationMs,
            },
        });
    }

    getWinstonLogger(): Logger {
        return this.logger;
    }
}

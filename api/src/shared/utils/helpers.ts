import crypto from 'crypto';

/**
 * Generate a cryptographic hash for query strings (for cache keys)
 */
export function generateQueryHash(query: Record<string, unknown>): string {
    const sorted = Object.keys(query)
        .sort()
        .reduce((acc, key) => {
            acc[key] = query[key];
            return acc;
        }, {} as Record<string, unknown>);
    return crypto.createHash('md5').update(JSON.stringify(sorted)).digest('hex').substring(0, 12);
}

/**
 * Generate a random token for invitations, etc.
 */
export function generateRandomToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
}

/**
 * Parse boolean from string query parameter
 */
export function parseBoolean(value: string | undefined): boolean | undefined {
    if (value === undefined) return undefined;
    return value === 'true' || value === '1';
}

/**
 * Parse number from string query parameter
 */
export function parseNumber(value: string | undefined, defaultValue?: number): number | undefined {
    if (value === undefined) return defaultValue;
    const num = parseInt(value, 10);
    return isNaN(num) ? defaultValue : num;
}

/**
 * Omit keys from an object
 */
export function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    const result = { ...obj };
    for (const key of keys) {
        delete result[key];
    }
    return result;
}

/**
 * Pick keys from an object
 */
export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
    const result = {} as Pick<T, K>;
    for (const key of keys) {
        if (key in obj) {
            result[key] = obj[key];
        }
    }
    return result;
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Check if a string is a valid MongoDB ObjectId
 */
export function isValidObjectId(id: string): boolean {
    return /^[a-f\d]{24}$/i.test(id);
}

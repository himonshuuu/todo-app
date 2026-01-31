/**
 * simple dependency injection container
 * manages service instances and their dependencies
 */
export class Container {
    private static instance: Container | null = null;
    private services: Map<string, unknown> = new Map();
    private factories: Map<string, () => unknown> = new Map();

    static getInstance(): Container {
        if (!Container.instance) {
            Container.instance = new Container();
        }
        return Container.instance;
    }

    static resetInstance(): void {
        Container.instance = null;
    }

    register<T>(key: string, instance: T): this {
        this.services.set(key, instance);
        return this;
    }

    registerFactory<T>(key: string, factory: () => T): this {
        this.factories.set(key, factory);
        return this;
    }


    resolve<T>(key: string): T {
        if (this.services.has(key)) {
            return this.services.get(key) as T;
        }

        if (this.factories.has(key)) {
            const factory = this.factories.get(key)!;
            const instance = factory();
            this.services.set(key, instance);
            return instance as T;
        }

        throw new Error(`Service not found: ${key}`);
    }

    tryResolve<T>(key: string): T | undefined {
        try {
            return this.resolve<T>(key);
        } catch {
            return undefined;
        }
    }


    has(key: string): boolean {
        return this.services.has(key) || this.factories.has(key);
    }

    clear(): void {
        this.services.clear();
        this.factories.clear();
    }

    keys(): string[] {
        return [...new Set([...this.services.keys(), ...this.factories.keys()])];
    }
}

/**
 * service keys for dependency injection
 */
export const ServiceKeys = {
    CONFIG: 'config',
    LOGGER: 'logger',
    DATABASE: 'database',
    CACHE: 'cache',
    HTTP_SERVER: 'httpServer',

    RBAC: 'rbac',

    AUTH_SERVICE: 'authService',
    USERS_SERVICE: 'usersService',
    TEAMS_SERVICE: 'teamsService',
    TEAM_MEMBERS_SERVICE: 'teamMembersService',
    TASKS_SERVICE: 'tasksService',
    FOLDERS_SERVICE: 'foldersService',
    COMMENTS_SERVICE: 'commentsService',
    ACTIVITIES_SERVICE: 'activitiesService',
    NOTIFICATIONS_SERVICE: 'notificationsService',
    INVITATIONS_SERVICE: 'invitationsService',

    QUEUE: 'queue',
    EMAIL: 'email',
    PUSH: 'push',
} as const;


export const container = Container.getInstance();

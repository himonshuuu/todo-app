import Router from '@koa/router';

import type { HealthController } from './health.controller';

/**
 * Create health routes
 */
export function createHealthRoutes(controller: HealthController): Router {
    const router = new Router();

    router.get('/health', controller.check);
    router.get('/health/ready', controller.readiness);
    router.get('/health/live', controller.liveness);

    return router;
}

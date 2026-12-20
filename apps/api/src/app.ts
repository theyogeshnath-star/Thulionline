import { Hono } from 'hono';
import type { HonoAppEnv } from './lib/workerTypes';
import { apiErrorHandler } from './middleware/errorHandler';
import { piiSafeLoggerMiddleware } from './middleware/piiSafeLogger';
import { requestContextMiddleware } from './middleware/requestId';
import { createAuthenticationRoutes } from './modules/authentication';
import { createInventoryRoutes } from './modules/inventory';
import { createAdminOrderRoutes, createPublicOrderRoutes } from './modules/orders';
import { createPaymentRoutes } from './modules/payments';
import { createProductsRoutes } from './modules/products';
import { createShippingRoutes } from './modules/shipping';
import { createTrackingRoutes } from './modules/tracking';

export function createApp(): Hono<HonoAppEnv> {
  const app = new Hono<HonoAppEnv>();

  app.use('*', requestContextMiddleware);
  app.use('*', piiSafeLoggerMiddleware);
  app.onError(apiErrorHandler);

  app.get('/api/v1/health', (c) => {
    const envConfig = c.get('envConfig');
    return c.json({
      ok: true,
      service: 'thuli-api',
      env: envConfig.appEnv,
      paytmMode: envConfig.paytmMode,
    });
  });

  app.route('/api/v1', createAuthenticationRoutes());
  app.route('/api/v1', createProductsRoutes());
  app.route('/api/v1/shipping', createShippingRoutes());
  app.route('/api/v1/orders', createTrackingRoutes());
  app.route('/api/v1/orders', createPublicOrderRoutes());
  app.route('/api/v1/payments', createPaymentRoutes());
  app.route('/api/v1/admin/orders', createAdminOrderRoutes());
  app.route('/api/v1', createInventoryRoutes());

  app.all('*', async (c) => {
    if (c.req.path.startsWith('/api/')) {
      return c.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: 'API endpoint not found.',
          },
        },
        404,
      );
    }

    if (c.env.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }

    return c.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Route not found.',
        },
      },
      404,
    );
  });

  return app;
}

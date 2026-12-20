import { updateBundleSchema } from '@thuli/schemas';
import { Hono } from 'hono';
import { AppError } from '../../lib/errors';
import type { HonoAppEnv } from '../../lib/workerTypes';
import { requireAdminAuth, requireCsrf } from '../authentication';
import {
  getActiveProducts,
  getAdminCostingSummary,
  getAllBundlesAdmin,
  getProductByIdOrSlug,
  getPublishedBundles,
  updateBundleAdmin,
} from './products.service';

export function createProductsRoutes(): Hono<HonoAppEnv> {
  const router = new Hono<HonoAppEnv>();

  router.get('/products', async (c) => {
    const products = await getActiveProducts(c.env.DB);
    return c.json({ products });
  });

  router.get('/products/:slug', async (c) => {
    const product = await getProductByIdOrSlug(c.env.DB, c.req.param('slug'));
    return c.json({ product });
  });

  router.get('/bundles', async (c) => {
    const bundles = await getPublishedBundles(c.env.DB);
    return c.json({ bundles });
  });

  router.get('/admin/products', requireAdminAuth, async (c) => {
    const products = await getActiveProducts(c.env.DB);
    return c.json({ products });
  });

  router.get('/admin/bundles', requireAdminAuth, async (c) => {
    const bundles = await getAllBundlesAdmin(c.env.DB);
    return c.json({ bundles });
  });

  router.patch('/admin/bundles/:id', requireAdminAuth, requireCsrf, async (c) => {
    const raw = await c.req.json().catch(() => null);
    const parsed = updateBundleSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid bundle update payload.', {
        issues: parsed.error.issues,
      });
    }
    const admin = c.get('adminUser')!;
    const d = parsed.data;
    const bundle = await updateBundleAdmin(
      c.env.DB,
      c.req.param('id'),
      {
        ...(d.sellingPricePaise !== undefined ? { sellingPricePaise: d.sellingPricePaise } : {}),
        ...(d.regularPricePaise !== undefined ? { regularPricePaise: d.regularPricePaise } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      },
      admin.id,
    );
    return c.json({ bundle });
  });

  router.get('/admin/costing', requireAdminAuth, async (c) => {
    const costing = await getAdminCostingSummary(c.env.DB);
    return c.json(costing);
  });

  return router;
}

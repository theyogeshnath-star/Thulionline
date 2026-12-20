import type {
  BundleDto,
  CostingSummaryDto,
  ShippingWeightSlabDto,
} from '@thuli/types';
import { useEffect, useState } from 'react';
import {
  fetchAdminBundlesApi,
  fetchAdminCostingApi,
  fetchAdminShippingSlabsApi,
  fetchProductsApi,
} from '../../lib/apiClient';
import { AdminLayout } from './AdminLayout';
import {
  ADMIN_SETTINGS_PREVIEW,
  formatPaiseInr,
  type AdminSettingsPreview,
} from './adminStore';

export interface AdminSettingsPageProps {
  readonly settings?: AdminSettingsPreview;
  readonly withLayout?: boolean;
}

export function AdminSettingsPage({
  settings = ADMIN_SETTINGS_PREVIEW,
  withLayout = true,
}: AdminSettingsPageProps) {
  const [liveProduct, setLiveProduct] = useState(settings.product);
  const [bundles, setBundles] = useState<BundleDto[]>([]);
  const [costing, setCosting] = useState<CostingSummaryDto | null>(null);
  const [weightSlabs, setWeightSlabs] = useState<ShippingWeightSlabDto[]>([]);

  useEffect(() => {
    let active = true;
    fetchProductsApi()
      .then((products) => {
        if (active && products[0]) {
          setLiveProduct(products[0]);
        }
      })
      .catch(() => {});

    Promise.all([
      fetchAdminBundlesApi(),
      fetchAdminCostingApi(),
      fetchAdminShippingSlabsApi(),
    ])
      .then(([b, c, s]) => {
        if (active) {
          setBundles(b);
          setCosting(c);
          setWeightSlabs(s.proposedWeightSlabs);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const product = liveProduct;
  const { merchantPlaceholders } = settings;

  const content = (
    <div>
      <h1 className="thuli-page-title">Catalog, Shipping &amp; Store Settings</h1>
      <p className="thuli-page-lead">
        Read-only Phase 1 preview of active catalog pricing, stock level, Tamil Nadu shipping slabs,
        and merchant configuration placeholders.
      </p>

      <div style={{ display: 'grid', gap: '24px' }}>
        <section className="thuli-card" aria-labelledby="catalog-settings-heading">
          <h2 id="catalog-settings-heading" className="thuli-section-title">
            Active Product Catalog
          </h2>
          <dl className="thuli-dl">
            <dt>Product Name</dt>
            <dd>{product.name}</dd>

            <dt>Bottle Size</dt>
            <dd>{product.volumeMl} ml</dd>

            <dt>Price</dt>
            <dd>{formatPaiseInr(product.pricePaise)}</dd>

            <dt>Available Stock</dt>
            <dd>{product.stockCount} bottles</dd>

            <dt>Store Status</dt>
            <dd>
              <span
                className={
                  product.isActive
                    ? 'thuli-badge thuli-badge-success'
                    : 'thuli-badge thuli-badge-danger'
                }
              >
                {product.isActive ? 'Active on Storefront' : 'Paused'}
              </span>
            </dd>

            <dt>Label Disclaimer</dt>
            <dd>{product.disclaimer}</dd>
          </dl>
        </section>

        <section className="thuli-card" aria-labelledby="shipping-settings-heading">
          <h2 id="shipping-settings-heading" className="thuli-section-title">
            Tamil Nadu Shipping Slabs
          </h2>
          <p className="caption">
            Active: ₹60 flat for 1–2 bottles. Proposed weight slabs (origin 625531, 110 g/bottle)
            remain inactive until Gate 3 courier &amp; packed-weight approval.
          </p>
          {weightSlabs.length > 0 && (
            <dl className="thuli-dl" style={{ marginTop: '12px' }}>
              {weightSlabs.map((slab) => (
                <div key={slab.id} style={{ display: 'contents' }}>
                  <dt>Up to {slab.maxWeightGrams}g ({slab.originPin})</dt>
                  <dd>
                    {formatPaiseInr(slab.ratePaise)} ·{' '}
                    <span className="thuli-badge thuli-badge-warn">
                      {slab.isActive ? 'Active' : 'Pending Gate 3'}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {bundles.length > 0 && (
          <section className="thuli-card" aria-labelledby="bundles-settings-heading">
            <h2 id="bundles-settings-heading" className="thuli-section-title">
              Virtual Bundles (100 ml Single SKU)
            </h2>
            <dl className="thuli-dl">
              {bundles.map((b) => (
                <div key={b.id} style={{ display: 'contents' }}>
                  <dt>{b.name} ({b.bottleCount} bottles)</dt>
                  <dd>
                    {formatPaiseInr(b.sellingPricePaise)} (Ref {formatPaiseInr(b.regularPricePaise)}) ·{' '}
                    {b.isPublished ? 'Published' : 'Unpublished'}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {costing && (
          <section className="thuli-card" aria-labelledby="costing-settings-heading">
            <h2 id="costing-settings-heading" className="thuli-section-title">
              Internal Costing &amp; Estimated Contribution Profit (Admin Only)
            </h2>
            <p className="caption">
              18% GST planning assumption. Estimated contribution profit excludes payment gateway
              fees, outer carton variance, and return reserves — not final net profit.
            </p>
            <dl className="thuli-dl">
              <dt>Manufacturing Total / bottle</dt>
              <dd>
                {formatPaiseInr(costing.manufacturingTotalPaise)} (Oil ₹44 + Raw ₹20 + Pkg ₹25 + Labour ₹25)
              </dd>
              <dt>Marketing Allocation / bottle</dt>
              <dd>{formatPaiseInr(costing.marketingCostPaise)}</dd>
              <dt>Total Allocated Cost / bottle</dt>
              <dd><strong>{formatPaiseInr(costing.allocatedTotalPaise)}</strong></dd>
              {costing.packEstimates.map((est) => (
                <div key={est.bundleId} style={{ display: 'contents' }}>
                  <dt>{est.name} Est. Contribution</dt>
                  <dd>
                    {formatPaiseInr(est.estimatedContributionProfitPaise)} ({est.estimatedContributionMarginPct}% of selling price)
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="thuli-card" aria-labelledby="merchant-settings-heading">
          <h2 id="merchant-settings-heading" className="thuli-section-title">
            Merchant Contact &amp; Compliance Placeholders
          </h2>
          <div className="thuli-callout thuli-callout-warn">
            These values are managed via environment secrets and verified business records — never
            hardcoded in frontend code.
          </div>
          <dl className="thuli-dl">
            <dt>Brand Name</dt>
            <dd>{merchantPlaceholders.brandName}</dd>

            <dt>Support Phone</dt>
            <dd>{merchantPlaceholders.supportPhonePlaceholder}</dd>

            <dt>Support Email</dt>
            <dd>{merchantPlaceholders.supportEmailPlaceholder}</dd>

            <dt>Merchant UPI ID</dt>
            <dd>{merchantPlaceholders.upiIdPlaceholder}</dd>

            <dt>GSTIN / Tax</dt>
            <dd>{merchantPlaceholders.gstinPlaceholder}</dd>
          </dl>
        </section>
      </div>
    </div>
  );

  return withLayout ? <AdminLayout>{content}</AdminLayout> : content;
}

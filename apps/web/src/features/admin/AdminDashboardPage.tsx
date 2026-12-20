import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { OrderSummaryDto } from '@thuli/types';
import { ApiClientError, listAdminOrdersApi } from '../../lib/apiClient';
import { AdminLayout } from './AdminLayout';
import {
  formatAdminDateTime,
  formatPaiseInr,
  INITIAL_SYNTHETIC_ORDERS,
  needsDispatch,
  needsPrintAndPack,
  needsUpiVerification,
} from './adminStore';

export interface AdminDashboardPageProps {
  readonly orders?: readonly OrderSummaryDto[];
  readonly withLayout?: boolean;
}

interface ActionQueueItem {
  readonly order: OrderSummaryDto;
  readonly stepLabel: string;
  readonly badgeClass: string;
  readonly actionText: string;
}

function buildActionQueue(orders: readonly OrderSummaryDto[]): ActionQueueItem[] {
  const items: ActionQueueItem[] = [];
  for (const order of orders) {
    if (needsUpiVerification(order)) {
      items.push({
        order,
        stepLabel: 'Step 1: Verify Direct UPI',
        badgeClass: 'thuli-badge thuli-badge-warn',
        actionText: 'Verify Bank Credit',
      });
    } else if (needsPrintAndPack(order)) {
      items.push({
        order,
        stepLabel: 'Step 2: Print & Pack',
        badgeClass: 'thuli-badge thuli-badge-info',
        actionText: 'Print Slip & Pack',
      });
    } else if (needsDispatch(order)) {
      items.push({
        order,
        stepLabel: 'Step 3: Dispatch',
        badgeClass: 'thuli-badge thuli-badge-success',
        actionText: 'Enter Tracking & Dispatch',
      });
    }
  }
  return items;
}

export function AdminDashboardPage({
  orders: ordersProp,
  withLayout = true,
}: AdminDashboardPageProps) {
  const navigate = useNavigate();
  const [liveOrders, setLiveOrders] = useState<readonly OrderSummaryDto[]>(
    ordersProp ?? INITIAL_SYNTHETIC_ORDERS,
  );

  useEffect(() => {
    if (ordersProp) {
      setLiveOrders(ordersProp);
      return;
    }
    let active = true;
    listAdminOrdersApi()
      .then((fetched) => {
        if (active) {
          setLiveOrders(fetched);
        }
      })
      .catch((err) => {
        if (active && err instanceof ApiClientError && err.status === 401) {
          navigate('/admin/login');
        }
      });
    return () => {
      active = false;
    };
  }, [ordersProp, navigate]);

  const orders = ordersProp ?? liveOrders;
  const verifyCount = orders.filter(needsUpiVerification).length;
  const printPackCount = orders.filter(needsPrintAndPack).length;
  const dispatchCount = orders.filter(needsDispatch).length;
  const queueItems = buildActionQueue(orders);

  const content = (
    <div>
      <h1 className="thuli-page-title">Today&apos;s Action Queue</h1>
      <p className="thuli-page-lead">
        Follow the three simple steps in order: Verify payment → Print &amp; Pack → Dispatch.
      </p>

      <section aria-label="Order action counts" className="thuli-kpi-grid">
        <article className="thuli-card thuli-card-yellow">
          <h2 className="thuli-section-title" style={{ marginBottom: '4px' }}>
            1. Verify Direct UPI
          </h2>
          <p className="thuli-kpi-count" aria-label={`${verifyCount} orders waiting for UPI check`}>
            {verifyCount}
          </p>
          <p style={{ margin: '0 0 16px' }}>Check bank app for credit before marking paid.</p>
          <Link to="/admin/orders?filter=verify_upi" className="thuli-btn thuli-btn-block">
            Open UPI Verification ({verifyCount})
          </Link>
        </article>

        <article className="thuli-card">
          <h2 className="thuli-section-title" style={{ marginBottom: '4px' }}>
            2. Print &amp; Pack
          </h2>
          <p className="thuli-kpi-count" aria-label={`${printPackCount} orders ready to print and pack`}>
            {printPackCount}
          </p>
          <p style={{ margin: '0 0 16px' }}>Print packing slip &amp; pack bottles safely.</p>
          <Link to="/admin/orders?filter=print_pack" className="thuli-btn thuli-btn-block">
            Open Print &amp; Pack ({printPackCount})
          </Link>
        </article>

        <article className="thuli-card">
          <h2 className="thuli-section-title" style={{ marginBottom: '4px' }}>
            3. Dispatch
          </h2>
          <p className="thuli-kpi-count" aria-label={`${dispatchCount} orders ready to dispatch`}>
            {dispatchCount}
          </p>
          <p style={{ margin: '0 0 16px' }}>Enter courier name &amp; tracking ID.</p>
          <Link to="/admin/orders?filter=dispatch" className="thuli-btn thuli-btn-block">
            Open Ready to Dispatch ({dispatchCount})
          </Link>
        </article>
      </section>

      <section aria-labelledby="queue-list-heading" className="thuli-card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <h2 id="queue-list-heading" className="thuli-section-title" style={{ margin: 0 }}>
            Orders Needing Action ({queueItems.length})
          </h2>
          <Link to="/admin/orders" className="thuli-btn">
            View All Orders
          </Link>
        </div>

        {queueItems.length === 0 ? (
          <div className="thuli-callout thuli-callout-success" role="status">
            All caught up! No pending orders require action right now.
          </div>
        ) : (
          <ul className="thuli-order-list">
            {queueItems.map(({ order, stepLabel, badgeClass, actionText }) => (
              <li key={order.orderId}>
                <div
                  className="thuli-card thuli-card-alt"
                  style={{
                    boxShadow: '3px 3px 0 #111111',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
                      <span className={badgeClass}>{stepLabel}</span>
                      <strong>{order.orderId}</strong>
                    </div>
                    <p style={{ margin: '0 0 4px', fontWeight: 700, fontSize: '20px' }}>
                      {order.customerName} — {order.city} ({order.pinCode})
                    </p>
                    <p style={{ margin: 0 }}>
                      {order.quantity} {order.quantity === 1 ? 'bottle' : 'bottles'} • Total{' '}
                      <strong>{formatPaiseInr(order.totalPaise)}</strong> •{' '}
                      {formatAdminDateTime(order.createdAt)}
                    </p>
                  </div>

                  <Link
                    to={`/admin/orders?orderId=${encodeURIComponent(order.orderId)}`}
                    className="thuli-btn thuli-btn-primary"
                  >
                    {actionText}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );

  return withLayout ? <AdminLayout>{content}</AdminLayout> : content;
}

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { OrderSummaryDto } from '@thuli/types';
import {
  ApiClientError,
  dispatchOrderApi,
  fetchAdminSessionApi,
  listAdminOrdersApi,
  packOrderApi,
  verifyUpiOrderApi,
} from '../../lib/apiClient';
import { AdminLayout } from './AdminLayout';
import {
  formatAdminDateTime,
  formatPaiseInr,
  getFulfillmentStatusLabel,
  getPaymentStatusLabel,
  INITIAL_SYNTHETIC_ORDERS,
  needsDispatch,
  needsPrintAndPack,
  needsUpiVerification,
} from './adminStore';

type OrderFilter = 'all' | 'verify_upi' | 'print_pack' | 'dispatch' | 'dispatched';

export interface AdminOrdersPageProps {
  readonly initialOrders?: readonly OrderSummaryDto[];
  readonly withLayout?: boolean;
  readonly onVerifyDirectUpi?: (orderId: string, utrReference: string) => void;
  readonly onMarkPacked?: (orderId: string) => void;
  readonly onDispatchOrder?: (orderId: string, courierName: string, trackingId: string) => void;
}

function parseFilterParam(raw: string | null): OrderFilter {
  switch (raw) {
    case 'verify_upi':
    case 'print_pack':
    case 'dispatch':
    case 'dispatched':
      return raw;
    default:
      return 'all';
  }
}

function matchesFilter(order: OrderSummaryDto, filter: OrderFilter): boolean {
  switch (filter) {
    case 'verify_upi':
      return needsUpiVerification(order);
    case 'print_pack':
      return needsPrintAndPack(order);
    case 'dispatch':
      return needsDispatch(order);
    case 'dispatched':
      return order.fulfillmentStatus === 'dispatched' || order.fulfillmentStatus === 'delivered';
    case 'all':
      return true;
  }
}

export function AdminOrdersPage({
  initialOrders,
  withLayout = true,
  onVerifyDirectUpi,
  onMarkPacked,
  onDispatchOrder,
}: AdminOrdersPageProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState<readonly OrderSummaryDto[]>(
    initialOrders ?? INITIAL_SYNTHETIC_ORDERS,
  );
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  useEffect(() => {
    if (initialOrders) {
      return;
    }
    let active = true;
    Promise.all([fetchAdminSessionApi(), listAdminOrdersApi()])
      .then(([session, fetchedOrders]) => {
        if (!active) {
          return;
        }
        if (!session.authenticated) {
          navigate('/admin/login');
          return;
        }
        setCsrfToken(session.csrfToken);
        setOrders(fetchedOrders);
      })
      .catch((err) => {
        if (active && err instanceof ApiClientError && err.status === 401) {
          navigate('/admin/login');
        }
      });
    return () => {
      active = false;
    };
  }, [initialOrders, navigate]);

  const activeFilter = parseFilterParam(searchParams.get('filter'));
  const requestedOrderId = searchParams.get('orderId');

  const filteredOrders = orders.filter((order) => matchesFilter(order, activeFilter));

  const [selectedOrderId, setSelectedOrderId] = useState<string>(() => {
    if (requestedOrderId && orders.some((o) => o.orderId === requestedOrderId)) {
      return requestedOrderId;
    }
    return orders[0]?.orderId ?? '';
  });

  // Sync selection when query params change
  useEffect(() => {
    if (requestedOrderId && orders.some((o) => o.orderId === requestedOrderId)) {
      setSelectedOrderId(requestedOrderId);
    }
  }, [requestedOrderId, orders]);

  const selectedOrder =
    orders.find((o) => o.orderId === selectedOrderId) ?? filteredOrders[0] ?? null;

  // Form states for selected order
  const [utrInput, setUtrInput] = useState<string>('');
  const [amountConfirmed, setAmountConfirmed] = useState<boolean>(false);
  const [courierInput, setCourierInput] = useState<string>('');
  const [trackingIdInput, setTrackingIdInput] = useState<string>('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reset form inputs when selected order changes
  useEffect(() => {
    if (!selectedOrder) {
      return;
    }
    setUtrInput(selectedOrder.utrReference ?? '');
    setAmountConfirmed(false);
    setCourierInput(selectedOrder.courierName ?? '');
    setTrackingIdInput(selectedOrder.courierTrackingId ?? '');
    setErrorMessage(null);
  }, [selectedOrder?.orderId]);

  const handleFilterChange = (nextFilter: OrderFilter) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextFilter === 'all') {
      nextParams.delete('filter');
    } else {
      nextParams.set('filter', nextFilter);
    }
    setSearchParams(nextParams);
  };

  const handleSelectOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setFeedbackMessage(null);
    setErrorMessage(null);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('orderId', orderId);
    setSearchParams(nextParams);
  };

  const handleVerifyUpiSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedOrder) {
      return;
    }
    const cleanedUtr = utrInput.trim();
    if (cleanedUtr.length < 6) {
      setErrorMessage('Enter the bank-credit UTR / Reference Number (at least 6 characters).');
      return;
    }
    if (!amountConfirmed) {
      setErrorMessage(
        `Please confirm that ${formatPaiseInr(selectedOrder.totalPaise)} is credited in the bank account.`,
      );
      return;
    }

    if (csrfToken) {
      try {
        const updated = await verifyUpiOrderApi(
          selectedOrder.orderId,
          cleanedUtr,
          selectedOrder.totalPaise,
          csrfToken,
        );
        setOrders((prev) =>
          prev.map((order) => (order.orderId === updated.orderId ? updated : order)),
        );
        onVerifyDirectUpi?.(selectedOrder.orderId, cleanedUtr);
        setErrorMessage(null);
        setFeedbackMessage(
          `Order ${updated.orderId} marked Paid & Verified (UTR: ${cleanedUtr}, Invoice: ${updated.invoiceNumber ?? 'Issued'}).`,
        );
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to verify UPI payment.');
      }
      return;
    }

    const generatedInvoice =
      selectedOrder.invoiceNumber ??
      `THULI-2026-${String(orders.length + 40).padStart(4, '0')}`;

    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === selectedOrder.orderId
          ? {
              ...order,
              paymentStatus: 'paid_verified',
              utrReference: cleanedUtr,
              invoiceNumber: generatedInvoice,
            }
          : order,
      ),
    );
    onVerifyDirectUpi?.(selectedOrder.orderId, cleanedUtr);
    setErrorMessage(null);
    setFeedbackMessage(
      `Order ${selectedOrder.orderId} marked Paid & Verified (UTR: ${cleanedUtr}, Invoice: ${generatedInvoice}).`,
    );
  };

  const handleMarkPacked = async () => {
    if (!selectedOrder) {
      return;
    }
    if (csrfToken) {
      try {
        const updated = await packOrderApi(selectedOrder.orderId, csrfToken);
        setOrders((prev) =>
          prev.map((order) => (order.orderId === updated.orderId ? updated : order)),
        );
        onMarkPacked?.(selectedOrder.orderId);
        setErrorMessage(null);
        setFeedbackMessage(`Order ${updated.orderId} marked as Packed.`);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to mark order as packed.');
      }
      return;
    }
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === selectedOrder.orderId
          ? { ...order, fulfillmentStatus: 'packed' }
          : order,
      ),
    );
    onMarkPacked?.(selectedOrder.orderId);
    setErrorMessage(null);
    setFeedbackMessage(`Order ${selectedOrder.orderId} marked as Packed.`);
  };

  const handleDispatchSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedOrder) {
      return;
    }
    const cleanedCourier = courierInput.trim();
    const cleanedTracking = trackingIdInput.trim();
    if (cleanedCourier.length < 2) {
      setErrorMessage('Enter the courier name (for example, India Post or ST Courier).');
      return;
    }
    if (cleanedTracking.length < 4) {
      setErrorMessage('Enter a genuine courier tracking ID before marking dispatched.');
      return;
    }

    if (csrfToken) {
      try {
        const updated = await dispatchOrderApi(
          selectedOrder.orderId,
          { courierName: cleanedCourier, courierTrackingId: cleanedTracking },
          csrfToken,
        );
        setOrders((prev) =>
          prev.map((order) => (order.orderId === updated.orderId ? updated : order)),
        );
        onDispatchOrder?.(selectedOrder.orderId, cleanedCourier, cleanedTracking);
        setErrorMessage(null);
        setFeedbackMessage(
          `Order ${updated.orderId} marked Dispatched via ${cleanedCourier} (${cleanedTracking}).`,
        );
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Unable to dispatch order.');
      }
      return;
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === selectedOrder.orderId
          ? {
              ...order,
              fulfillmentStatus: 'dispatched',
              courierName: cleanedCourier,
              courierTrackingId: cleanedTracking,
            }
          : order,
      ),
    );
    onDispatchOrder?.(selectedOrder.orderId, cleanedCourier, cleanedTracking);
    setErrorMessage(null);
    setFeedbackMessage(
      `Order ${selectedOrder.orderId} marked Dispatched via ${cleanedCourier} (${cleanedTracking}).`,
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const filterButtons: ReadonlyArray<{ readonly id: OrderFilter; readonly label: string; readonly count: number }> = [
    { id: 'all', label: 'All Orders', count: orders.length },
    { id: 'verify_upi', label: 'Verify UPI', count: orders.filter(needsUpiVerification).length },
    { id: 'print_pack', label: 'Print & Pack', count: orders.filter(needsPrintAndPack).length },
    { id: 'dispatch', label: 'Ready to Dispatch', count: orders.filter(needsDispatch).length },
    {
      id: 'dispatched',
      label: 'Dispatched',
      count: orders.filter(
        (o) => o.fulfillmentStatus === 'dispatched' || o.fulfillmentStatus === 'delivered',
      ).length,
    },
  ];

  const content = (
    <div>
      <div className="no-print">
        <h1 className="thuli-page-title">Orders &amp; Fulfillment</h1>
        <p className="thuli-page-lead">
          Select an order on the left to verify bank credit, print the packing slip, or enter
          dispatch tracking.
        </p>

        <div className="thuli-filter-bar" role="group" aria-label="Filter orders by step">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              className={
                activeFilter === btn.id ? 'thuli-btn thuli-btn-primary' : 'thuli-btn'
              }
              aria-pressed={activeFilter === btn.id}
              onClick={() => handleFilterChange(btn.id)}
            >
              {btn.label} ({btn.count})
            </button>
          ))}
        </div>

        {feedbackMessage ? (
          <div className="thuli-callout thuli-callout-success" role="status" aria-live="polite">
            {feedbackMessage}
          </div>
        ) : null}

        {errorMessage ? (
          <div className="thuli-callout thuli-callout-danger" role="alert">
            {errorMessage}
          </div>
        ) : null}
      </div>

      <div className="thuli-orders-layout">
        {/* Left column: Order list */}
        <section aria-labelledby="order-list-heading" className="no-print">
          <h2 id="order-list-heading" className="thuli-section-title">
            Orders ({filteredOrders.length})
          </h2>

          {filteredOrders.length === 0 ? (
            <div className="thuli-card">
              <p style={{ margin: 0 }}>No orders match this filter.</p>
            </div>
          ) : (
            <ul className="thuli-order-list">
              {filteredOrders.map((order) => {
                const isSelected = selectedOrder?.orderId === order.orderId;
                return (
                  <li key={order.orderId}>
                    <button
                      type="button"
                      className={
                        isSelected ? 'thuli-order-row-btn is-selected' : 'thuli-order-row-btn'
                      }
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => handleSelectOrder(order.orderId)}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '6px',
                        }}
                      >
                        <strong>{order.orderId}</strong>
                        <strong>{formatPaiseInr(order.totalPaise)}</strong>
                      </div>
                      <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                        {order.customerName} • {order.city}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        <span
                          className={
                            order.paymentStatus === 'paid_verified'
                              ? 'thuli-badge thuli-badge-success'
                              : 'thuli-badge thuli-badge-warn'
                          }
                        >
                          {getPaymentStatusLabel(order.paymentStatus)}
                        </span>
                        <span className="thuli-badge thuli-badge-info">
                          {getFulfillmentStatusLabel(order.fulfillmentStatus)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right column: Selected Order Detail + Actions + Printable Slip */}
        <section aria-labelledby="order-detail-heading">
          {!selectedOrder ? (
            <div className="thuli-card no-print">
              <h2 id="order-detail-heading" className="thuli-section-title">
                Order Details
              </h2>
              <p style={{ margin: 0 }}>Select an order from the list to view details.</p>
            </div>
          ) : (
            <div className="thuli-card">
              <div className="no-print">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '18px',
                  }}
                >
                  <h2 id="order-detail-heading" className="thuli-section-title" style={{ margin: 0 }}>
                    Order {selectedOrder.orderId}
                  </h2>
                  <button
                    type="button"
                    className="thuli-btn thuli-btn-primary"
                    onClick={handlePrint}
                  >
                    Print Order &amp; Label
                  </button>
                </div>

                <dl className="thuli-dl">
                  <dt>Customer</dt>
                  <dd>{selectedOrder.customerName}</dd>

                  <dt>Mobile</dt>
                  <dd>{selectedOrder.mobile}</dd>

                  <dt>Address</dt>
                  <dd>
                    {selectedOrder.addressLine}, {selectedOrder.city}, {selectedOrder.state} —{' '}
                    {selectedOrder.pinCode}
                  </dd>

                  <dt>Order Date</dt>
                  <dd>{formatAdminDateTime(selectedOrder.createdAt)}</dd>

                  <dt>Payment Method</dt>
                  <dd>
                    {selectedOrder.paymentMethod === 'direct_upi'
                      ? 'Direct UPI'
                      : 'Paytm Gateway'}
                  </dd>

                  <dt>Payment Status</dt>
                  <dd>{getPaymentStatusLabel(selectedOrder.paymentStatus)}</dd>

                  <dt>Fulfillment</dt>
                  <dd>{getFulfillmentStatusLabel(selectedOrder.fulfillmentStatus)}</dd>

                  <dt>Total Amount</dt>
                  <dd>{formatPaiseInr(selectedOrder.totalPaise)}</dd>
                </dl>

                {/* Step 1: Verify Direct UPI */}
                {selectedOrder.paymentMethod === 'direct_upi' &&
                selectedOrder.paymentStatus === 'awaiting_verification' ? (
                  <form
                    onSubmit={handleVerifyUpiSubmit}
                    className="thuli-card thuli-card-alt"
                    style={{ boxShadow: 'none', marginBottom: '20px' }}
                    aria-labelledby="verify-upi-heading"
                  >
                    <h3 id="verify-upi-heading" className="thuli-section-title">
                      Step 1: Verify Direct UPI Bank Credit
                    </h3>

                    <div className="thuli-callout thuli-callout-warn">
                      <strong>Important:</strong> A WhatsApp screenshot alone is{' '}
                      <strong>NOT proof of payment</strong>. Open your bank or UPI merchant app and
                      confirm <strong>{formatPaiseInr(selectedOrder.totalPaise)}</strong> is
                      credited before marking this order paid.
                    </div>

                    <div className="thuli-field">
                      <label htmlFor="utr-reference-input" className="thuli-label">
                        Bank-Credit UTR / Reference Number (Required)
                      </label>
                      <input
                        id="utr-reference-input"
                        type="text"
                        className="thuli-input"
                        value={utrInput}
                        onChange={(e) => setUtrInput(e.target.value)}
                        placeholder="Enter 12-digit UTR / bank reference"
                        required
                      />
                    </div>

                    <label className="thuli-checkbox-row" htmlFor="confirm-amount-checkbox">
                      <input
                        id="confirm-amount-checkbox"
                        type="checkbox"
                        checked={amountConfirmed}
                        onChange={(e) => setAmountConfirmed(e.target.checked)}
                      />
                      <span>
                        I have checked the bank account and confirm{' '}
                        <strong>{formatPaiseInr(selectedOrder.totalPaise)}</strong> is credited.
                      </span>
                    </label>

                    <button type="submit" className="thuli-btn thuli-btn-primary thuli-btn-block">
                      Confirm Bank Credit &amp; Mark Paid
                    </button>
                  </form>
                ) : null}

                {/* Step 2: Mark as Packed */}
                {selectedOrder.paymentStatus === 'paid_verified' &&
                selectedOrder.fulfillmentStatus === 'pending' ? (
                  <div
                    className="thuli-card thuli-card-alt"
                    style={{ boxShadow: 'none', marginBottom: '20px' }}
                  >
                    <h3 className="thuli-section-title">Step 2: Print &amp; Pack</h3>
                    <p style={{ marginTop: 0 }}>
                      Use <strong>Print Order &amp; Label</strong> above to print the packing slip,
                      pack {selectedOrder.quantity}{' '}
                      {selectedOrder.quantity === 1 ? 'bottle' : 'bottles'}, then mark as packed.
                    </p>
                    <button
                      type="button"
                      className="thuli-btn thuli-btn-primary thuli-btn-block"
                      onClick={handleMarkPacked}
                    >
                      Mark as Packed
                    </button>
                  </div>
                ) : null}

                {/* Step 3: Pack & Dispatch */}
                {selectedOrder.paymentStatus === 'paid_verified' &&
                (selectedOrder.fulfillmentStatus === 'packed' ||
                  selectedOrder.fulfillmentStatus === 'pending') ? (
                  <form
                    onSubmit={handleDispatchSubmit}
                    className="thuli-card thuli-card-alt"
                    style={{ boxShadow: 'none', marginBottom: '20px' }}
                    aria-labelledby="dispatch-heading"
                  >
                    <h3 id="dispatch-heading" className="thuli-section-title">
                      Step 3: Dispatch Order
                    </h3>

                    <div className="thuli-field">
                      <label htmlFor="courier-name-input" className="thuli-label">
                        Courier Name (Required)
                      </label>
                      <input
                        id="courier-name-input"
                        type="text"
                        className="thuli-input"
                        value={courierInput}
                        onChange={(e) => setCourierInput(e.target.value)}
                        placeholder="e.g., India Post Speed Post / ST Courier"
                        required
                      />
                    </div>

                    <div className="thuli-field">
                      <label htmlFor="tracking-id-input" className="thuli-label">
                        Genuine Tracking ID (Required)
                      </label>
                      <input
                        id="tracking-id-input"
                        type="text"
                        className="thuli-input"
                        value={trackingIdInput}
                        onChange={(e) => setTrackingIdInput(e.target.value)}
                        placeholder="Enter courier tracking number"
                        required
                      />
                    </div>

                    <button type="submit" className="thuli-btn thuli-btn-dark thuli-btn-block">
                      Save Tracking &amp; Mark Dispatched
                    </button>
                  </form>
                ) : null}

                {selectedOrder.fulfillmentStatus === 'dispatched' ? (
                  <div className="thuli-callout thuli-callout-success">
                    <strong>Dispatched:</strong> {selectedOrder.courierName} — Tracking ID:{' '}
                    <strong>{selectedOrder.courierTrackingId}</strong>
                  </div>
                ) : null}
              </div>

              {/* Printable Packing Slip & Invoice Summary */}
              <section
                className="thuli-print-sheet"
                aria-label="Printable invoice and packing sheet"
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    borderBottom: '3px solid #111111',
                    paddingBottom: '12px',
                    marginBottom: '16px',
                    gap: '12px',
                  }}
                >
                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '24px', fontWeight: 800 }}>
                      THULI — Authentic Aroma
                    </h3>
                    <p style={{ margin: 0, fontSize: '16px' }}>Packing Slip &amp; Order Invoice</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: '0 0 4px' }}>
                      <strong>Invoice:</strong>{' '}
                      {selectedOrder.invoiceNumber ?? 'Pending Payment Verification'}
                    </p>
                    <p style={{ margin: '0 0 4px' }}>
                      <strong>Order ID:</strong> {selectedOrder.orderId}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Date:</strong> {formatAdminDateTime(selectedOrder.createdAt)}
                    </p>
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <p style={{ margin: '0 0 4px', fontWeight: 800, textTransform: 'uppercase' }}>
                    Ship To:
                  </p>
                  <p style={{ margin: '0 0 4px', fontSize: '20px', fontWeight: 800 }}>
                    {selectedOrder.customerName}
                  </p>
                  <p style={{ margin: '0 0 4px' }}>Phone: {selectedOrder.mobile}</p>
                  <p style={{ margin: 0 }}>
                    {selectedOrder.addressLine}, {selectedOrder.city}, {selectedOrder.state} —{' '}
                    <strong>{selectedOrder.pinCode}</strong>
                  </p>
                </div>

                <table className="thuli-print-table">
                  <thead>
                    <tr>
                      <th scope="col">Item</th>
                      <th scope="col">Qty</th>
                      <th scope="col">Unit Price</th>
                      <th scope="col">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Authentic Aroma Hair Growth Oil (100 ml)</td>
                      <td>{selectedOrder.quantity}</td>
                      <td>{formatPaiseInr(selectedOrder.unitPricePaise)}</td>
                      <td>{formatPaiseInr(selectedOrder.subtotalPaise)}</td>
                    </tr>
                    <tr>
                      <td colSpan={3}>Tamil Nadu Shipping</td>
                      <td>{formatPaiseInr(selectedOrder.shippingPaise)}</td>
                    </tr>
                    <tr>
                      <th colSpan={3} scope="row">
                        Total
                      </th>
                      <th>{formatPaiseInr(selectedOrder.totalPaise)}</th>
                    </tr>
                  </tbody>
                </table>

                <p style={{ margin: '8px 0 0', fontSize: '16px' }}>
                  <strong>Payment Status:</strong>{' '}
                  {getPaymentStatusLabel(selectedOrder.paymentStatus)} (
                  {selectedOrder.paymentMethod === 'direct_upi' ? 'Direct UPI' : 'Paytm Gateway'})
                  {selectedOrder.utrReference
                    ? ` • Verified Ref / UTR: ${selectedOrder.utrReference}`
                    : ' • Ref: Pending'}
                </p>
              </section>
            </div>
          )}
        </section>
      </div>
    </div>
  );

  return withLayout ? <AdminLayout>{content}</AdminLayout> : content;
}

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { PublicTrackingDto } from '@thuli/types';
import { trackOrderApi } from '../../lib/apiClient';
import { formatDateTime } from '../../lib/format';
import { PHASE1_SIMULATION_NOTICE } from '../../lib/mockApi';
import { ScooterTrackScene, useCinematicNavigation } from '../../motion';

export function TrackPage() {
  const { transitionPhase } = useCinematicNavigation();
  const isScooterHandoffHidden =
    transitionPhase === 'PREPARING' || transitionPhase === 'ANIMATING';
  const [searchParams, setSearchParams] = useSearchParams();
  const initialToken = searchParams.get('token') ?? 'trk_demo_001_opaque_token';

  const [query, setQuery] = useState(initialToken);
  const [result, setResult] = useState<PublicTrackingDto | null>(null);
  const [notFound, setNotFound] = useState(false);

  const loadTracking = async (token: string) => {
    const trimmed = token.trim();
    if (!trimmed) {
      setResult(null);
      setNotFound(true);
      return;
    }
    try {
      const live = await trackOrderApi(trimmed);
      setResult(live);
      setNotFound(false);
    } catch {
      setResult(null);
      setNotFound(true);
    }
  };

  useEffect(() => {
    const tokenParam = searchParams.get('token') ?? 'trk_demo_001_opaque_token';
    setQuery(tokenParam);
    void loadTracking(tokenParam);
  }, [searchParams]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setResult(null);
      setNotFound(true);
      return;
    }
    setSearchParams({ token: trimmed });
  };

  const isPaymentDone = result?.paymentStatus === 'paid_verified';
  const isPacked =
    result?.fulfillmentStatus === 'packed' ||
    result?.fulfillmentStatus === 'dispatched' ||
    result?.fulfillmentStatus === 'delivered';
  const isDispatched =
    result?.fulfillmentStatus === 'dispatched' ||
    result?.fulfillmentStatus === 'delivered';
  const isDelivered = result?.fulfillmentStatus === 'delivered';

  return (
    <main id="main-content" className="wrap screen">
      <h1>Where&apos;s my parcel?</h1>
      <div className="layout">
        <div>
          <form className="panel form" onSubmit={handleSubmit}>
            <label>
              Tracking Token or Sample Order ID
              <input
                className="trackinput"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="trk_... or AA-DEMO-001"
              />
            </label>
            <button className="btn" type="submit">
              Track parcel
            </button>
          </form>

          {notFound && (
            <div className="panel" role="status">
              <h3>Parcel not found</h3>
              <p className="caption">
                No simulated order matched that tracking token. Try{' '}
                <code>AA-DEMO-001</code> or place a new sample order.
              </p>
            </div>
          )}

          {result && (
            <div className="panel" aria-live="polite">
              <h3>Order · {result.orderId}</h3>
              <div className="status">
                <div>
                  <strong>Order placed</strong>
                  <p className="caption">
                    Recorded on {formatDateTime(result.updatedAt)}.
                  </p>
                </div>

                <div className={isPaymentDone ? '' : 'pending'}>
                  <strong>Payment</strong>
                  <p className="caption">
                    {isPaymentDone
                      ? 'Payment verified.'
                      : 'Awaiting UPI verification.'}
                  </p>
                </div>

                <div className={isPacked ? '' : 'pending'}>
                  <strong>Packed</strong>
                  <p className="caption">
                    {isPacked
                      ? 'Packed and ready for courier handover.'
                      : 'Pending packing.'}
                  </p>
                </div>

                <div className={isDispatched ? '' : 'pending'}>
                  <strong>Dispatched</strong>
                  <p className="caption">
                    {isDispatched && result.courierName && result.courierTrackingId
                      ? `${result.courierName} · ${result.courierTrackingId}`
                      : 'Awaiting courier tracking ID.'}
                  </p>
                </div>

                <div className={isDelivered ? '' : 'pending'}>
                  <strong>Delivered</strong>
                  <p className="caption">
                    {isDelivered ? 'Delivered.' : 'Pending delivery.'}
                  </p>
                </div>
              </div>

              <p className="notice warn" style={{ marginTop: '18px' }}>
                {PHASE1_SIMULATION_NOTICE}. Public tracking displays order
                status only — personal details are never exposed.
              </p>
            </div>
          )}
        </div>

        <div>
          <div className="hero-art">
            <span className="bubble">On the way!</span>
            <div
              className={`thuli-track-scene-handoff${isScooterHandoffHidden ? ' is-hidden' : ''}`}
            >
              <ScooterTrackScene ariaLabel="Decorative illustration of Paati riding a yellow scooter through a Tamil town with a parcel" />
            </div>
          </div>
          <p className="caption" style={{ marginTop: '10px' }}>
            Decorative illustration only — it does not represent live courier
            GPS or unverified delivery status.
          </p>
        </div>
      </div>
    </main>
  );
}

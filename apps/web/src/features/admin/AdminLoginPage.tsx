import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { devLoginApi } from '../../lib/apiClient';
import type { AdminSessionUser } from './adminStore';
import './admin.css';

export interface AdminLoginPageProps {
  readonly isLocalDevEnabled?: boolean;
  readonly onGoogleSignIn?: () => void;
  readonly onLocalDevSignIn?: (user: AdminSessionUser) => void;
}

export function AdminLoginPage({
  isLocalDevEnabled = true,
  onGoogleSignIn,
  onLocalDevSignIn,
}: AdminLoginPageProps) {
  const navigate = useNavigate();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleGoogleLogin = () => {
    if (onGoogleSignIn) {
      onGoogleSignIn();
      return;
    }
    setStatusMessage(
      'Google OIDC sign-in will redirect to the server /api/v1/auth/google/start endpoint once connected. In local preview, use the Local Dev Only button below.',
    );
  };

  const handleLocalDevLogin = async () => {
    if (!isLocalDevEnabled) {
      setStatusMessage('Local Synthetic Dev Login is disabled in Staging and Production.');
      return;
    }
    try {
      const session = await devLoginApi('owner@thuli.local');
      if (session.authenticated && session.user) {
        const devUser: AdminSessionUser = {
          email: session.user.email,
          displayName: session.user.name,
          authMode: 'local_synthetic_dev',
        };
        if (onLocalDevSignIn) {
          onLocalDevSignIn(devUser);
        }
        navigate('/admin');
        return;
      }
      setStatusMessage('Unable to create local dev admin session.');
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Local dev login failed.',
      );
    }
  };

  return (
    <div className="thuli-admin-root">
      <a href="#admin-login-main" className="thuli-skip-link">
        Skip to sign in form
      </a>

      <header className="thuli-admin-header">
        <div className="thuli-admin-header-inner">
          <div className="thuli-admin-brand">
            <span className="thuli-admin-brand-mark" aria-hidden="true">
              THULI
            </span>
            <div>
              <p className="thuli-admin-brand-title">THULI Owner Desk</p>
              <p className="thuli-admin-brand-subtitle">Authorized Store Owner Access</p>
            </div>
          </div>

          <Link to="/" className="thuli-btn">
            Back to Store
          </Link>
        </div>
      </header>

      <main id="admin-login-main" className="thuli-admin-main" tabIndex={-1}>
        <div style={{ maxWidth: '580px', margin: '24px auto' }}>
          <section className="thuli-card" aria-labelledby="admin-login-heading">
            <h1 id="admin-login-heading" className="thuli-page-title">
              Admin Sign In
            </h1>
            <p className="thuli-page-lead">
              Sign in with your allow-listed Google account to verify Direct UPI payments, print
              packing slips, and dispatch orders.
            </p>

            {statusMessage ? (
              <div className="thuli-callout thuli-callout-warn" role="status" aria-live="polite">
                {statusMessage}
              </div>
            ) : null}

            <div style={{ marginBottom: '28px' }}>
              <button
                type="button"
                className="thuli-btn thuli-btn-primary thuli-btn-block"
                onClick={handleGoogleLogin}
              >
                Sign in with Google (Allow-Listed Owner)
              </button>
              <p style={{ fontSize: '16px', marginTop: '10px', marginBottom: 0 }}>
                Only pre-approved owner email addresses can access order records.
              </p>
            </div>

            <hr style={{ border: 'none', borderTop: '3px solid #111111', margin: '24px 0' }} />

            <section
              aria-labelledby="local-dev-heading"
              className="thuli-card thuli-card-alt"
              style={{ boxShadow: 'none' }}
            >
              <h2 id="local-dev-heading" className="thuli-section-title" style={{ fontSize: '20px' }}>
                Local Synthetic Dev Login
              </h2>
              <p style={{ fontSize: '16px', marginTop: 0, marginBottom: '16px' }}>
                For local testing only. This button is hard-disabled in Staging and Production
                environments.
              </p>
              <button
                type="button"
                className="thuli-btn thuli-btn-dark thuli-btn-block"
                onClick={handleLocalDevLogin}
                disabled={!isLocalDevEnabled}
              >
                Local Dev Only (Disabled in Staging/Production)
              </button>
            </section>
          </section>
        </div>
      </main>
    </div>
  );
}

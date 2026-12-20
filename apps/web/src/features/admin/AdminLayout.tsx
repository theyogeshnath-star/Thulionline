import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { AdminSessionUser } from './adminStore';
import './admin.css';

export interface AdminLayoutProps {
  readonly children: ReactNode;
  readonly user?: AdminSessionUser | null;
  readonly onSignOut?: () => void;
  readonly environmentLabel?: string;
}

const DEFAULT_ADMIN_USER: AdminSessionUser = {
  email: 'owner@thuli.online',
  displayName: 'Store Owner',
  authMode: 'local_synthetic_dev',
};

export function AdminLayout({
  children,
  user = DEFAULT_ADMIN_USER,
  onSignOut,
  environmentLabel = 'LOCAL DEV',
}: AdminLayoutProps) {
  return (
    <div className="thuli-admin-root">
      <a href="#admin-main-content" className="thuli-skip-link">
        Skip to main content
      </a>

      <header className="thuli-admin-header no-print">
        <div className="thuli-admin-header-inner">
          <div className="thuli-admin-brand">
            <span className="thuli-admin-brand-mark" aria-hidden="true">
              THULI
            </span>
            <div>
              <p className="thuli-admin-brand-title">THULI Owner Desk</p>
              <p className="thuli-admin-brand-subtitle">
                Verify → Print → Pack → Dispatch ({environmentLabel})
              </p>
            </div>
          </div>

          <div className="thuli-admin-header-actions">
            {user ? (
              <span className="thuli-admin-user-pill" aria-label="Signed in account">
                {user.displayName} ({user.email})
              </span>
            ) : null}

            <Link to="/" className="thuli-btn">
              Back to Store
            </Link>

            {onSignOut ? (
              <button type="button" className="thuli-btn thuli-btn-dark" onClick={onSignOut}>
                Sign out
              </button>
            ) : (
              <Link to="/admin/login" className="thuli-btn thuli-btn-dark">
                Sign out
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav aria-label="Admin navigation" className="thuli-admin-nav-bar no-print">
        <ul className="thuli-admin-nav-list">
          <li>
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                isActive ? 'thuli-admin-nav-link is-active' : 'thuli-admin-nav-link'
              }
            >
              Queue
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/orders"
              className={({ isActive }) =>
                isActive ? 'thuli-admin-nav-link is-active' : 'thuli-admin-nav-link'
              }
            >
              Orders
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                isActive ? 'thuli-admin-nav-link is-active' : 'thuli-admin-nav-link'
              }
            >
              Settings
            </NavLink>
          </li>
        </ul>
      </nav>

      <main id="admin-main-content" className="thuli-admin-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}

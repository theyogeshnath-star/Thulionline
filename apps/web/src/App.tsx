import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
  AdminDashboardPage,
  AdminLoginPage,
  AdminOrdersPage,
  AdminSettingsPage,
} from './features/admin';
import { CartProvider } from './features/storefront/CartContext';
import { CartPage } from './features/storefront/CartPage';
import { CheckoutPage } from './features/storefront/CheckoutPage';
import { CombosPage } from './features/storefront/CombosPage';
import { ConfirmationPage } from './features/storefront/ConfirmationPage';
import { HomePage } from './features/storefront/HomePage';
import { PolicyPage } from './features/storefront/PolicyPage';
import { ProductPage } from './features/storefront/ProductPage';
import { StoryPage } from './features/storefront/StoryPage';
import { TrackPage } from './features/storefront/TrackPage';
import {
  CinematicNavigationProvider,
  SuperheroOpening,
  useCinematicNavigation,
} from './motion';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const [introReplayOpen, setIntroReplayOpen] = useState(false);
  const { isTransitioning, motionViewportRef, outgoingHostRef, pageStageRef } =
    useCinematicNavigation();

  const handleReplayIntro = useCallback(() => {
    setIntroReplayOpen(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroReplayOpen(false);
  }, []);

  return (
    <>
      <ScrollToTop />
      {!isAdminRoute && (
        <SuperheroOpening
          forceOpen={introReplayOpen}
          onComplete={handleIntroComplete}
        />
      )}
      {!isAdminRoute && <Header />}
      <div
        ref={motionViewportRef}
        className={`thuli-motion-viewport${isTransitioning ? ' is-transitioning' : ''}`}
      >
        <div
          ref={outgoingHostRef}
          className="thuli-outgoing-host"
          aria-hidden="true"
        />
        <div ref={pageStageRef} className="thuli-page-stage">
          <Routes>
            {/* Customer Storefront Routes */}
            <Route path="/" element={<HomePage onReplayIntro={handleReplayIntro} />} />
            <Route path="/product/authentic-aroma" element={<ProductPage />} />
            <Route path="/combos" element={<CombosPage />} />
            <Route path="/our-story" element={<StoryPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order/confirmation" element={<ConfirmationPage />} />
            <Route path="/track" element={<TrackPage />} />
            <Route path="/privacy" element={<PolicyPage policy="privacy" />} />
            <Route path="/terms" element={<PolicyPage policy="terms" />} />
            <Route path="/shipping" element={<PolicyPage policy="shipping" />} />
            <Route path="/refunds" element={<PolicyPage policy="refunds" />} />

            {/* Senior-Friendly Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />

            <Route path="*" element={<HomePage onReplayIntro={handleReplayIntro} />} />
          </Routes>
          {!isAdminRoute && <Footer />}
        </div>
      </div>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <CinematicNavigationProvider>
          <AppShell />
        </CinematicNavigationProvider>
      </CartProvider>
    </BrowserRouter>
  );
}

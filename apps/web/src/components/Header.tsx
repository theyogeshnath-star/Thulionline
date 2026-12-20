import { useLocation } from 'react-router-dom';
import { useCart } from '../features/storefront/CartContext';
import { CinematicLink } from '../motion';

export function Header() {
  const { cartQuantity } = useCart();
  const { pathname } = useLocation();

  return (
    <header>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="wrap nav">
        <CinematicLink className="logo" to="/" aria-label="Thuli home">
          thuli<span>.</span>
        </CinematicLink>

        <nav className="links" aria-label="Primary navigation">
          <CinematicLink
            to="/"
            aria-current={pathname === '/' ? 'page' : undefined}
          >
            Home
          </CinematicLink>
          <CinematicLink
            to="/product/authentic-aroma"
            aria-current={
              pathname === '/product/authentic-aroma' ? 'page' : undefined
            }
          >
            Shop
          </CinematicLink>
          <CinematicLink
            to="/combos"
            aria-current={pathname === '/combos' ? 'page' : undefined}
          >
            Combos
          </CinematicLink>
          <CinematicLink
            to="/our-story"
            aria-current={pathname === '/our-story' ? 'page' : undefined}
          >
            Our story
          </CinematicLink>
          <CinematicLink
            to="/track"
            aria-current={pathname === '/track' ? 'page' : undefined}
          >
            Track parcel
          </CinematicLink>
        </nav>

        <CinematicLink
          className="btn white"
          to="/cart"
          data-thuli-bag="true"
          aria-label={`Bag with ${cartQuantity} items`}
        >
          Bag (<span id="bag">{cartQuantity}</span>)
        </CinematicLink>
      </div>
    </header>
  );
}

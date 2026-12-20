import { Link } from 'react-router-dom';
import { CinematicLink } from '../motion';

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Link className="logo" to="/" aria-label="Thuli home">
          thuli<span>.</span>
        </Link>
        <span className="caption">
          Authentic Aroma · Phase 1 Local Mock · Working brand name
        </span>
        <nav className="footer-links" aria-label="Footer navigation">
          <CinematicLink to="/track">Track parcel</CinematicLink>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/shipping">Shipping</Link>
          <Link to="/refunds">Refunds</Link>
        </nav>
      </div>
    </footer>
  );
}

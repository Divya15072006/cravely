import { Link } from 'react-router-dom';
import { LOCATIONS } from '../data/mockData';
import './Footer.css';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="footer-wordmark">
              cravely<span>.</span>
            </Link>
            <p className="footer-tagline">Good food. Great cravings.</p>
            <p className="footer-about">
              An editorial food discovery and online ordering table dedicated to
              thoughtful kitchens, honest ingredients, and unhurried craft.
            </p>
          </div>

          <div>
            <h3 className="footer-col-title">Discover</h3>
            <ul className="footer-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/explore">Explore Cuisines</Link>
              </li>
              <li>
                <Link to="/restaurants">Curated Kitchens</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Your Table</h3>
            <ul className="footer-links">
              <li>
                <Link to="/cart">Order Bag</Link>
              </li>
              <li>
                <Link to="/checkout">Checkout</Link>
              </li>
              <li>
                <Link to="/profile">Saved &amp; Past Orders</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Neighbourhoods</h3>
            <ul className="footer-links">
              {LOCATIONS.map((loc) => (
                <li key={loc}>{loc}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} cravely. Demonstration Frontend Build.</span>
          <span>Chocolate, Ivory &amp; Caramel Edition</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
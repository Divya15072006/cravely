import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingBag,
  User,
  Sun,
  Moon,
  Menu,
  X,
  Compass,
  UtensilsCrossed,
  Home as HomeIcon,
} from 'lucide-react';
import { LOCATIONS } from '../data/mockData';
import './Navbar.css';

function Navbar({
  selectedLocation,
  onLocationChange,
  cartCount,
  theme,
  onToggleTheme,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Left: Wordmark & Location Selector */}
        <div className="navbar-left">
          <Link
            to="/"
            className="brand-wordmark"
            aria-label="Cravely Home"
            onClick={closeMobileMenu}
          >
            cravely<span>.</span>
          </Link>

          <div className="location-pill">
            <MapPin size={15} strokeWidth={1.75} />
            <select
              aria-label="Select delivery location"
              className="location-select"
              value={selectedLocation}
              onChange={(e) => onLocationChange(e.target.value)}
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Center: Elevated Navigation Tray */}
        <nav aria-label="Main navigation">
          <ul className="navbar-nav-group">
            <li>
              <NavLink to="/" end className="nav-link">
                <HomeIcon size={15} strokeWidth={1.8} />
                <span>Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/explore" className="nav-link">
                <Compass size={15} strokeWidth={1.8} />
                <span>Explore</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/restaurants" className="nav-link">
                <UtensilsCrossed size={15} strokeWidth={1.8} />
                <span>Restaurants</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Right: Search, Theme Switcher, Profile, Cart & Mobile Menu */}
        <div className="navbar-actions">
          <Link
            to="/explore"
            className="icon-btn"
            aria-label="Search dishes and restaurants"
            title="Search"
          >
            <Search size={18} strokeWidth={1.75} />
          </Link>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'light' ? (
              <>
                <Moon size={15} strokeWidth={1.8} />
                <span className="theme-label-text">Dark</span>
              </>
            ) : (
              <>
                <Sun size={15} strokeWidth={1.8} />
                <span className="theme-label-text">Light</span>
              </>
            )}
          </button>

          <Link
            to="/profile"
            className="icon-btn"
            aria-label="User account"
            title="Saved & Orders"
          >
            <User size={18} strokeWidth={1.75} />
          </Link>

          <Link to="/cart" className="icon-btn cart-btn" aria-label="Shopping cart">
            <ShoppingBag size={17} strokeWidth={1.75} />
            <span>Cart</span>
            <span className="cart-count">{cartCount}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <div className={`mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <ul className="mobile-drawer-links">
          <li>
            <NavLink
              to="/"
              end
              className="mobile-drawer-link"
              onClick={closeMobileMenu}
            >
              Home
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/explore"
              className="mobile-drawer-link"
              onClick={closeMobileMenu}
            >
              Explore
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/restaurants"
              className="mobile-drawer-link"
              onClick={closeMobileMenu}
            >
              Restaurants
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/profile"
              className="mobile-drawer-link"
              onClick={closeMobileMenu}
            >
              Saved Kitchens &amp; Orders
            </NavLink>
          </li>
        </ul>

        <div>
          <label
            htmlFor="mobile-loc-select"
            style={{
              display: 'block',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--text-muted)',
              marginBottom: '0.4rem',
            }}
          >
            Delivery Neighbourhood
          </label>
          <select
            id="mobile-loc-select"
            className="location-select"
            style={{
              width: '100%',
              border: '1px solid var(--border-subtle)',
              padding: '0.6rem 0.75rem',
            }}
            value={selectedLocation}
            onChange={(e) => onLocationChange(e.target.value)}
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
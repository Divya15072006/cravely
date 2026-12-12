import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight,Star } from 'lucide-react';
import EditorialTilt from '../components/EditorialTilt';
import { CATEGORIES, RESTAURANTS } from '../data/mockData';
import './Home.css';

const HERO_SHOWCASE = [
  {
    id: 'forno-antico',
    label: 'Wood-Fired Margherita',
    kicker: 'Featured Table',
    dishTitle: 'Wood-Fired Sourdough & Fresh Pasta',
    kitchenMeta: 'Forno Antico · Pali Hill',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=85',
    alt: 'Wood-fired artisan pizza with melted mozzarella and fresh basil',
  },
  {
    id: 'saffron-and-ember',
    label: '24-Hour Dal Bukhara',
    kicker: 'Slow-Simmered Classic',
    dishTitle: '24-Hour Dal Bukhara & Truffle Naan',
    kitchenMeta: 'Saffron & Ember · Bandra West',
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=85',
    alt: 'Slow-cooked North Indian dishes served in warm copper bowls',
  },
  {
    id: 'atelier-cacao',
    label: '70% Dark Chocolate Tart',
    kicker: 'Single-Origin Cacao',
    dishTitle: '70% Dark Chocolate & Caramel Tart',
    kitchenMeta: 'Atelier Cacao & Crumb · Khar West',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1400&q=85',
    alt: 'Rich dark chocolate ganache tart with glossy finish',
  },
];

function Home({ selectedLocation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const navigate = useNavigate();

  const activeShowcase = HERO_SHOWCASE[activeSlideIndex];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  return (
    <div>
      {/* 1. FULL-BLEED EDITORIAL LUXURY HERO WITH 3D TILT & LIVE DISH PREVIEW */}
      <section className="hero">
        <div className="hero-split">
          {/* Left Column: Editorial Typography & Interactive Dish Switcher */}
          <div className="hero-content">
            <span className="hero-eyebrow">Curated in {selectedLocation}</span>

            <h1 className="hero-title">
              Where serious <em>appetite</em> meets unforgettable craft.
            </h1>

            <p className="hero-tagline">Good food. Great cravings.</p>

            <p className="hero-description">
              Slow-simmered gravies, 48-hour blistered sourdough, and single-origin
              cacao tarts—handpicked from kitchens that cook with patience.
            </p>

            <form className="hero-search-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="hero-search-input"
                placeholder="What are you craving tonight?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search dishes or restaurants"
              />
              <button type="submit" className="hero-search-btn">
                Explore Menu
              </button>
            </form>

            <div className="hero-cravings">
              <span className="hero-cravings-label">Preview Tonight’s Cravings:</span>
              {HERO_SHOWCASE.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`craving-pill-btn ${
                    idx === activeSlideIndex ? 'active' : ''
                  }`}
                  onClick={() => setActiveSlideIndex(idx)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive 3D-Tilting Full-Bleed Food Photography */}
          <EditorialTilt maxTilt={3.5} className="hero-visual">
            <img
              key={activeShowcase.image}
              src={activeShowcase.image}
              alt={activeShowcase.alt}
              className="hero-main-img animate-swap"
            />

            <div className="hero-overlay-deck">
              <div className="hero-featured-card">
                <span className="spotlight-kicker">{activeShowcase.kicker}</span>
                <p className="spotlight-dish">{activeShowcase.dishTitle}</p>
                <p className="spotlight-kitchen">{activeShowcase.kitchenMeta}</p>
                <Link
                  to={`/restaurant/${activeShowcase.id}`}
                  className="spotlight-cta"
                >
                  Explore Kitchen <ArrowUpRight size={15} />
                </Link>
              </div>

              <Link to="/restaurant/atelier-cacao" className="hero-secondary-dish">
                <img
                  src="https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
                  alt="70% Dark Chocolate and Caramel Tart"
                  className="hero-secondary-img"
                />
                <div className="hero-secondary-caption">
                  <span>After Dinner</span>
                  <strong>70% Dark Cacao Tart</strong>
                </div>
              </Link>
            </div>
          </EditorialTilt>
        </div>

        {/* Full-Width Kitchen Index Strip */}
        <div className="editorial-strip">
          <div className="container editorial-strip-inner">
            {RESTAURANTS.map((rest) => (
              <Link
                key={rest.id}
                to={`/restaurant/${rest.id}`}
                className="strip-item"
              >
                <span className="strip-label">{rest.collection}</span>
                <span className="strip-title">{rest.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. EXPLORE BY CATEGORY (Asymmetrical Lookbook with 3D Tilt Plates) */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-kicker">Explore by Cuisine</p>
              <h2>Follow your palate.</h2>
            </div>
            <Link to="/explore" className="text-link">
              View all cuisines <ArrowRight size={16} />
            </Link>
          </div>

          <div className="categories-editorial-grid">
            {CATEGORIES.map((category, index) => (
              <Link
                key={category.id}
                to={`/explore?category=${encodeURIComponent(category.name)}`}
                className="category-tile"
              >
                <EditorialTilt maxTilt={5} className="category-img-wrap">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="category-thumb"
                    loading="lazy"
                  />
                  <span className="category-index-tag">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </EditorialTilt>

                <div className="category-header-row">
                  <h3 className="category-name">{category.name}</h3>
                  <ArrowUpRight size={18} className="category-arrow" />
                </div>

                <p className="category-sub">{category.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CURATED RESTAURANT COLLECTIONS */}
      <section className="collections-band">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="section-kicker">Curated Collections</p>
              <h2>Kitchens worth the craving.</h2>
            </div>
            <Link
              to="/restaurants"
              className="text-link"
              style={{ color: 'var(--color-ivory)', borderColor: 'var(--color-caramel)' }}
            >
              All restaurants <ArrowRight size={16} />
            </Link>
          </div>

          <div className="collections-grid">
            {RESTAURANTS.map((restaurant) => (
              <Link
                key={restaurant.id}
                to={`/restaurant/${restaurant.id}`}
                className="restaurant-feature"
              >
                <div className="restaurant-meta-top">
                  <span>{restaurant.collection}</span>
                  <span>{restaurant.cuisine}</span>
                </div>

                <EditorialTilt maxTilt={4.5} className="restaurant-img-wrap">
                  <img
                    src={restaurant.heroImage}
                    alt={restaurant.name}
                    className="restaurant-img"
                    loading="lazy"
                  />
                </EditorialTilt>

                <div className="restaurant-title-row">
                  <h3>{restaurant.name}</h3>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
  <Star size={15} fill="var(--color-caramel)" color="var(--color-caramel)" />
  {restaurant.rating.toFixed(1)}
</span>
                </div>

                <p className="restaurant-desc">{restaurant.description}</p>

                <div className="restaurant-footer-meta">
                  {restaurant.neighborhood} &middot; {restaurant.deliveryTime}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
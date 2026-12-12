import { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, Plus, Minus, X ,Star } from 'lucide-react';
import { RESTAURANTS } from '../data/mockData';
import './RestaurantDetails.css';
import CravelyMap from '../components/CravelyMap';

function RestaurantDetails({ savedIds, onToggleSave, onAddToCart }) {
  const { id } = useParams();
  const restaurant = RESTAURANTS.find((r) => r.id === id);

  // Dish Customization Modal State
  const [selectedDish, setSelectedDish] = useState(null);
  const [dishQty, setDishQty] = useState(1);
  const [kitchenNote, setKitchenNote] = useState('');

  // Group menu items by their category (e.g., Mains, Tandoor, Breads)
  const groupedMenu = useMemo(() => {
    if (!restaurant) return {};
    return restaurant.menu.reduce((groups, item) => {
      const cat = item.category || 'Menu';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
      return groups;
    }, {});
  }, [restaurant]);

  if (!restaurant) {
    return (
      <div className="container" style={{ paddingBlock: '5rem' }}>
        <h2>Kitchen not found</h2>
        <p style={{ marginTop: '0.75rem', marginBottom: '1.5rem' }}>
          The restaurant you are looking for may have moved or is unavailable.
        </p>
        <Link to="/restaurants" className="customize-btn">
          Back to all kitchens
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(restaurant.id);
  const menuCategories = Object.keys(groupedMenu);

  const openDishModal = (dish) => {
    setSelectedDish(dish);
    setDishQty(1);
    setKitchenNote('');
  };

  const handleConfirmAdd = () => {
    if (!selectedDish) return;
    onAddToCart(
      {
        ...selectedDish,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        deliveryFee: restaurant.deliveryFee,
      },
      dishQty,
      kitchenNote.trim()
    );
    setSelectedDish(null);
  };

  return (
    <div>
      {/* 1. RESTAURANT EDITORIAL HEADER */}
      <section className="rest-detail-hero">
        <div className="container">
          <Link to="/restaurants" className="back-nav-link">
            <ArrowLeft size={16} /> Back to Kitchens
          </Link>

          <div className="rest-detail-grid">
            <div>
              <p className="rest-detail-kicker">
                {restaurant.collection} &middot; {restaurant.cuisine}
              </p>
              <h1 className="rest-detail-title">{restaurant.name}</h1>
              <p className="rest-detail-desc">{restaurant.description}</p>

              <div className="rest-specs-bar">
                <div>
                  <span className="spec-label">Neighbourhood</span>
                  <span>{restaurant.neighborhood}</span>
                </div>
                <div>
                  <span className="spec-label">Estimated Time</span>
                  <span>{restaurant.deliveryTime}</span>
                </div>
                <div>
               <span className="spec-label">Rating</span>
               <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 500 }}>
                 <Star size={15} fill="var(--color-caramel)" color="var(--color-caramel)" />
                 {restaurant.rating.toFixed(1)}
               </span>
             </div>
                <div>
                  <span className="spec-label">Delivery Fee</span>
                  <span>₹{restaurant.deliveryFee}</span>
                </div>
              </div>

              <button
                type="button"
                className={`rest-save-action ${isSaved ? 'saved' : ''}`}
                onClick={() => onToggleSave(restaurant.id)}
              >
                <Bookmark
                  size={15}
                  fill={isSaved ? 'currentColor' : 'none'}
                  strokeWidth={1.75}
                />
                <span>{isSaved ? 'Saved to Shortlist' : 'Save Kitchen'}</span>
              </button>

            </div>
            {restaurant.coords && (
  <div style={{ marginTop: '1.75rem', maxWidth: '540px' }}>
    <CravelyMap
      center={restaurant.coords}
      zoom={15}
      height="175px"
      interactive={false}
      hintText={`${restaurant.name} · ${restaurant.neighborhood}`}
    />
  </div>
)}

            <div className="rest-detail-img-wrap">
              <img
                src={restaurant.heroImage}
                alt={restaurant.name}
                className="rest-detail-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. STICKY MENU CATEGORY BAR */}
      <nav className="menu-nav-strip" aria-label="Menu sections">
        <div className="container menu-nav-inner">
          {menuCategories.map((cat) => (
            <a
              key={cat}
              href={`#section-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              className="menu-cat-link"
            >
              {cat}
            </a>
          ))}
        </div>
      </nav>

      {/* 3. CATEGORIZED MENU LIST */}
      <section className="menu-body">
        <div className="container">
          {menuCategories.map((cat) => (
            <div
              key={cat}
              id={`section-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              className="menu-section-group"
            >
              <h2 className="menu-section-heading">{cat}</h2>

              <div className="menu-items-grid">
                {groupedMenu[cat].map((dish) => (
                  <article key={dish.id} className="menu-dish-row">
                    <div>
                      <h3 className="menu-dish-title">{dish.name}</h3>
                      <p className="menu-dish-price">₹{dish.price}</p>
                      <p className="menu-dish-desc">{dish.description}</p>

                      <div className="menu-dish-actions">
                        <button
                          type="button"
                          className="customize-btn"
                          onClick={() => openDishModal(dish)}
                        >
                          Select &amp; Customize
                        </button>
                      </div>
                    </div>

                    <div
                      className="menu-dish-thumb-wrap"
                      onClick={() => openDishModal(dish)}
                    >
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="menu-dish-thumb"
                        loading="lazy"
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. DISH DETAILS & CUSTOMIZATION MODAL */}
      {selectedDish && (
        <div
          className="dish-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-dish-title"
          onClick={() => setSelectedDish(null)}
        >
          <div className="dish-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dish-modal-media">
              <img
                src={selectedDish.image}
                alt={selectedDish.name}
                className="dish-modal-img"
              />
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close dish details"
                onClick={() => setSelectedDish(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="dish-modal-body">
              <div className="dish-modal-header">
                <h3 id="modal-dish-title">{selectedDish.name}</h3>
                <span>₹{selectedDish.price}</span>
              </div>

              <p className="dish-modal-desc">{selectedDish.description}</p>

              <label htmlFor="kitchen-note" className="kitchen-note-label">
                Kitchen Note (Optional)
              </label>
              <input
                id="kitchen-note"
                type="text"
                className="kitchen-note-input"
                placeholder="e.g., Less spicy, extra crisp crust, cutlery needed..."
                value={kitchenNote}
                onChange={(e) => setKitchenNote(e.target.value)}
              />

              <div className="dish-modal-footer">
                <div className="qty-stepper">
                  <button
                    type="button"
                    className="qty-step-btn"
                    aria-label="Decrease quantity"
                    onClick={() => setDishQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={15} />
                  </button>
                  <span className="qty-step-val">{dishQty}</span>
                  <button
                    type="button"
                    className="qty-step-btn"
                    aria-label="Increase quantity"
                    onClick={() => setDishQty((q) => q + 1)}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="modal-add-btn"
                  onClick={handleConfirmAdd}
                >
                  Add to Bag &middot; ₹{selectedDish.price * dishQty}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RestaurantDetails;
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';
import { RESTAURANTS } from '../data/mockData';
import './Cart.css';

const FREE_DELIVERY_THRESHOLD = 800;
const NOTE_PRESETS = ['Less spicy', 'Extra crisp', 'Serve piping hot'];

function formatINR(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function Cart({
  cart,
  onUpdateQuantity,
  onUpdateNote,
  onRemoveItem,
  onClearCart,
  onAddToCart,
}) {
  const [includeCutlery, setIncludeCutlery] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  // Group cart items by their restaurant while preserving each item's original index
  const groupedKitchens = useMemo(() => {
    const groups = new Map();

    cart.forEach((item, originalIndex) => {
      const restId = item.restaurantId || 'other';
      if (!groups.has(restId)) {
        const restInfo = RESTAURANTS.find((r) => r.id === restId);
        groups.set(restId, {
          restaurantId: restId,
          restaurantName: item.restaurantName || restInfo?.name || 'Kitchen',
          neighborhood: restInfo?.neighborhood || '',
          deliveryTime: restInfo?.deliveryTime || '30–40 min',
          items: [],
        });
      }
      groups.get(restId).items.push({ ...item, originalIndex });
    });

    return Array.from(groups.values());
  }, [cart]);

  // Calculate Totals
  const totalDishCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const baseDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    const uniqueFees = new Map();
    cart.forEach((item) => {
      uniqueFees.set(item.restaurantId, item.deliveryFee || 40);
    });
    return Array.from(uniqueFees.values()).reduce((sum, fee) => sum + fee, 0);
  }, [cart]);

  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryCharge = qualifiesFreeDelivery ? 0 : baseDeliveryFee;
  const packagingFee = cart.length > 0 ? 25 : 0;
  const discountAmount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const finalTotal = Math.max(0, subtotal + deliveryCharge + packagingFee - discountAmount);

  const deliveryProgressPercent = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'CRAVELY10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('Try code CRAVELY10 for 10% off your table.');
    }
  };

  // Smart Pairings: Suggest dishes from the same kitchens currently in the bag
  const suggestedPairings = useMemo(() => {
    if (cart.length === 0) return [];
    const kitchenIdsInCart = new Set(cart.map((item) => item.restaurantId));
    const itemIdsInCart = new Set(cart.map((item) => item.id));

    return RESTAURANTS.filter((rest) => kitchenIdsInCart.has(rest.id))
      .flatMap((rest) =>
        rest.menu.map((dish) => ({
          ...dish,
          restaurantId: rest.id,
          restaurantName: rest.name,
          deliveryFee: rest.deliveryFee,
        }))
      )
      .filter((dish) => !itemIdsInCart.has(dish.id))
      .slice(0, 2);
  }, [cart]);

  return (
    <section className="cart-page">
      <div className="container">
        <div className="cart-top-bar">
          <Link to="/explore" className="cart-back-link">
            <ArrowLeft size={16} /> Continue Exploring
          </Link>

          {cart.length > 0 && (
            <button
              type="button"
              className="clear-bag-btn"
              onClick={onClearCart}
            >
              Clear Bag
            </button>
          )}
        </div>

        <div className="cart-header">
          <div>
            <p className="cart-kicker">Your Order Bag</p>
            <h1>Review your table.</h1>
          </div>

          {cart.length > 0 && (
            <p className="cart-header-meta">
              {totalDishCount} {totalDishCount === 1 ? 'dish' : 'dishes'} across{' '}
              {groupedKitchens.length}{' '}
              {groupedKitchens.length === 1 ? 'kitchen' : 'kitchens'}
            </p>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart-box">
            <h2>Your bag is currently empty.</h2>
            <p>
              Explore slow-simmered mains, wood-fired sourdough, and single-origin
              desserts to start your order.
            </p>
            <Link to="/explore" className="browse-menu-btn">
              Explore Dishes <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Left Column: Framed Kitchen Groups + Smart Pairings */}
            <div>
              {groupedKitchens.map((group) => (
                <div key={group.restaurantId} className="kitchen-group">
                  <div className="kitchen-group-header">
                    <Link
                      to={`/restaurant/${group.restaurantId}`}
                      className="kitchen-group-name"
                    >
                      {group.restaurantName}
                    </Link>
                    <span className="kitchen-group-meta">
                      {group.neighborhood && `${group.neighborhood} · `}Est.{' '}
                      {group.deliveryTime}
                    </span>
                  </div>

                  {group.items.map((item) => (
                    <article
                      key={`${item.id}-${item.originalIndex}`}
                      className="cart-item-row"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-item-img"
                      />

                      <div>
                        {item.dietaryTag && (
                          <span className="cart-item-tag">{item.dietaryTag}</span>
                        )}
                        <h2 className="cart-item-name">{item.name}</h2>
                        {item.description && (
                          <p className="cart-item-desc">{item.description}</p>
                        )}
                        <p className="cart-unit-price">
                          {formatINR(item.price)} each &times; {item.quantity}
                        </p>

                        <div className="inline-note-box">
                          <input
                            type="text"
                            className="inline-note-input"
                            placeholder="Add a kitchen note (spice level, allergies...)"
                            value={item.note || ''}
                            onChange={(e) =>
                              onUpdateNote(item.originalIndex, e.target.value)
                            }
                            aria-label={`Kitchen note for ${item.name}`}
                          />
                          <div className="note-presets">
                            {NOTE_PRESETS.map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                className="note-chip"
                                onClick={() =>
                                  onUpdateNote(item.originalIndex, preset)
                                }
                              >
                                + {preset}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="cart-item-controls">
                          <div className="cart-qty-box">
                            <button
                              type="button"
                              className="cart-qty-btn"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                onUpdateQuantity(item.originalIndex, item.quantity - 1)
                              }
                            >
                              <Minus size={14} />
                            </button>
                            <span className="cart-qty-num">{item.quantity}</span>
                            <button
                              type="button"
                              className="cart-qty-btn"
                              aria-label="Increase quantity"
                              onClick={() =>
                                onUpdateQuantity(item.originalIndex, item.quantity + 1)
                              }
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="cart-remove-btn"
                            onClick={() => onRemoveItem(item.originalIndex)}
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-total">
                        {formatINR(item.price * item.quantity)}
                      </div>
                    </article>
                  ))}
                </div>
              ))}

              {/* Smart Pairings ("Complete the Table") */}
              {suggestedPairings.length > 0 && (
                <div className="pairings-section">
                  <h3 className="pairings-title">Complete the table</h3>
                  <p className="pairings-sub">
                    Recommended accompaniments from the same kitchen.
                  </p>

                  <div className="pairings-grid">
                    {suggestedPairings.map((pairing) => (
                      <div key={pairing.id} className="pairing-card">
                        <img
                          src={pairing.image}
                          alt={pairing.name}
                          className="pairing-thumb"
                        />
                        <div className="pairing-info">
                          <p className="pairing-name">{pairing.name}</p>
                          <p className="pairing-meta">
                            {formatINR(pairing.price)} &middot; {pairing.restaurantName}
                          </p>
                          <button
                            type="button"
                            className="pairing-add-btn"
                            onClick={() => onAddToCart(pairing)}
                          >
                            + Add to Bag
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Price Breakdown, Delivery Progress & Tasting Code */}
            <aside className="cart-summary-box" aria-label="Order summary">
              <h2 className="summary-heading">Order Summary</h2>

              <div className="delivery-progress-box">
                <p className="delivery-progress-text">
                  {qualifiesFreeDelivery
                    ? `Complimentary delivery unlocked (orders over ${formatINR(FREE_DELIVERY_THRESHOLD)}).`
                    : `Add ${formatINR(FREE_DELIVERY_THRESHOLD - subtotal)} more for complimentary delivery.`}
                </p>
                <div className="delivery-progress-track">
                  <div
                    className="delivery-progress-fill"
                    style={{ width: `${deliveryProgressPercent}%` }}
                  />
                </div>
              </div>

              <form className="promo-form" onSubmit={handleApplyPromo}>
                <input
                  type="text"
                  className="promo-input"
                  placeholder="Tasting code (try CRAVELY10)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  aria-label="Enter tasting code"
                />
                <button type="submit" className="promo-apply-btn">
                  Apply
                </button>
              </form>
              {promoError && (
                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--color-caramel)',
                    marginTop: '-0.85rem',
                    marginBottom: '1rem',
                  }}
                >
                  {promoError}
                </p>
              )}

              <div className="summary-line">
                <span>Item Subtotal ({totalDishCount})</span>
                <span>{formatINR(subtotal)}</span>
              </div>

              <div className="summary-line">
                <span>Restaurant Packaging</span>
                <span>{formatINR(packagingFee)}</span>
              </div>

              <div className="summary-line">
                <span>Delivery Charges</span>
                <span>
                  {deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}
                </span>
              </div>

              {promoApplied && (
                <div className="summary-line discount">
                  <span>Tasting Privilege (CRAVELY10)</span>
                  <span>&minus;{formatINR(discountAmount)}</span>
                </div>
              )}

              <label className="cutlery-toggle">
                <input
                  type="checkbox"
                  checked={includeCutlery}
                  onChange={(e) => setIncludeCutlery(e.target.checked)}
                />
                <span>
                  Include wooden cutlery &amp; napkins (leave unchecked to reduce
                  packaging waste)
                </span>
              </label>

              <div className="summary-total-row">
                <span className="summary-total-label">Final Total</span>
                <span className="summary-total-amount">{formatINR(finalTotal)}</span>
              </div>

              <Link to="/checkout" className="checkout-cta-btn">
                Proceed to Checkout <ArrowRight size={17} />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}

export default Cart;
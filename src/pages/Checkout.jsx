import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, LocateFixed } from 'lucide-react';
import { LOCATION_COORDS } from '../data/mockData';
import CravelyMap from '../components/CravelyMap';
import { checkoutSchema, formatZodErrors } from '../utils/validationSchemas';
import { apiRequest } from '../services/api';
import './Checkout.css';

const FREE_DELIVERY_THRESHOLD = 800;

function formatINR(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function Checkout({ cart, selectedLocation, onPlaceOrder, currentUser }) {
  const defaultCoords = LOCATION_COORDS[selectedLocation] || {
    lat: 19.0596,
    lng: 72.8295,
  };

  const [customerName, setCustomerName] = useState(
    currentUser && !currentUser.isGuest ? currentUser.name : ''
  );
  const [phone, setPhone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [deliveryWindow, setDeliveryWindow] = useState('Deliver Now (30–40 min)');
  const [deliveryCoords, setDeliveryCoords] = useState(defaultCoords);
  const [locatingGps, setLocatingGps] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [orderError, setOrderError] = useState('');
  const [isPlacing, setIsPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Auto-fill name if user logs in before completing checkout
  useEffect(() => {
    if (currentUser && !currentUser.isGuest && !customerName) {
      setCustomerName(currentUser.name);
    }
  }, [currentUser, customerName]);

  // Sync map center if user switches neighbourhood in the Navbar
  useEffect(() => {
    if (LOCATION_COORDS[selectedLocation]) {
      setDeliveryCoords(LOCATION_COORDS[selectedLocation]);
    }
  }, [selectedLocation]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const baseDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    const uniqueFees = new Map();
    cart.forEach((item) => {
      uniqueFees.set(item.restaurantId, item.deliveryFee || 40);
    });
    return Array.from(uniqueFees.values()).reduce((sum, fee) => sum + fee, 0);
  }, [cart]);

  const deliveryCharge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : baseDeliveryFee;
  const packagingFee = cart.length > 0 ? 25 : 0;
  const finalTotal = subtotal + deliveryCharge + packagingFee;

  // Reverse-geocode clicked/dragged map coordinates into a readable street address
  const handlePinChange = async (newCoords) => {
    setDeliveryCoords(newCoords);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${newCoords.lat}&lon=${newCoords.lng}`
      );
      const data = await res.json();
      if (data?.display_name) {
        const shortAddress = data.display_name.split(',').slice(0, 3).join(',');
        setStreetAddress(shortAddress);
        if (fieldErrors.streetAddress) {
          setFieldErrors((prev) => ({ ...prev, streetAddress: '' }));
        }
      }
    } catch {
      // Keep manual text if offline
    }
  };

  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) return;
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        handlePinChange(coords);
        setLocatingGps(false);
      },
      () => {
        setLocatingGps(false);
      }
    );
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0 || isPlacing) return;

    const validation = checkoutSchema.safeParse({
      customerName,
      phone,
      streetAddress,
      landmark,
    });

    if (!validation.success) {
      setFieldErrors(formatZodErrors(validation.error));
      return;
    }

    setFieldErrors({});
    setOrderError('');

    const newOrder = {
      orderId: `CRV-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      customerName: validation.data.customerName,
      phone: validation.data.phone,
      address: `${validation.data.streetAddress}${
        validation.data.landmark ? `, ${validation.data.landmark}` : ''
      }, ${selectedLocation}`,
      deliveryCoords,
      deliveryWindow,
      items: [...cart],
      subtotal,
      packagingFee,
      deliveryCharge,
      finalTotal,
    };

    const isAuthenticatedUser =
      currentUser &&
      !currentUser.isGuest &&
      Boolean(localStorage.getItem('cravely_token'));

    if (!isAuthenticatedUser) {
      onPlaceOrder(newOrder);
      setConfirmedOrder(newOrder);
      return;
    }

    setIsPlacing(true);
    try {
      const apiPayload = {
        ...newOrder,
        orderCode: newOrder.orderId,
        deliveryAddress: newOrder.address,
        totalAmount: newOrder.finalTotal,
      };

      const savedOrder = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify(apiPayload),
      });

      const finalOrder = {
        ...newOrder,
        ...savedOrder,
        orderId: savedOrder.orderCode || newOrder.orderId,
        address: savedOrder.deliveryAddress || newOrder.address,
        finalTotal: savedOrder.totalAmount ?? newOrder.finalTotal,
        date: savedOrder.date || newOrder.date,
      };

      onPlaceOrder(finalOrder);
      setConfirmedOrder(finalOrder);
    } catch (err) {
      setOrderError(err.message || 'Could not place order. Please try again.');
    } finally {
      setIsPlacing(false);
    }
  };

  // Order Confirmation View with Live Kitchen-to-Table Route Map
  if (confirmedOrder) {
    const kitchenOrigin = confirmedOrder.items[0]?.coords || {
      lat: 19.0607,
      lng: 72.8362,
    };

    return (
      <section className="checkout-page">
        <div className="container">
          <div className="confirmation-spread">
            {/* Left Column: Live Status Timeline, Route Map & Receipt */}
            <div className="confirmation-box">
              <div>
                <div className="confirmation-badge">
                  <CheckCircle2 size={16} /> Order Confirmed &middot;{' '}
                  {confirmedOrder.orderId}
                </div>
                <h1 className="confirmation-title">
                  Your table is being prepared.
                </h1>
                <p className="confirmation-lead">
                  Thank you, {confirmedOrder.customerName}. Your order has been sent
                  to the kitchen for delivery to{' '}
                  <strong>{confirmedOrder.address}</strong>.
                </p>

                <div style={{ marginBottom: '1.75rem' }}>
                  <CravelyMap
                    center={confirmedOrder.deliveryCoords}
                    secondaryPoint={kitchenOrigin}
                    height="195px"
                    interactive={false}
                    hintText="Live Kitchen-to-Table Route"
                  />
                </div>

                <div className="status-timeline">
                  <div className="timeline-step active">
                    <strong>01. Order Received</strong>
                    <span>Confirmed on {confirmedOrder.date}</span>
                  </div>
                  <div className="timeline-step active">
                    <strong>02. Kitchen Preparing</strong>
                    <span>Freshly cooked to order</span>
                  </div>
                  <div className="timeline-step">
                    <strong>03. On the Way</strong>
                    <span>{confirmedOrder.deliveryWindow}</span>
                  </div>
                </div>

                <div className="confirmation-receipt-summary">
                  <p style={{ marginBottom: '0.5rem' }}>
                    <strong>Total Paid (Demo):</strong>{' '}
                    {formatINR(confirmedOrder.finalTotal)}
                  </p>
                  <p>
                    <strong>Dishes:</strong>{' '}
                    {confirmedOrder.items
                      .map((item) => `${item.quantity}× ${item.name}`)
                      .join(', ')}
                  </p>
                </div>
              </div>

              <div className="confirmation-actions">
                <Link to="/profile" className="confirm-primary-btn">
                  View in Order History
                </Link>
                <Link to="/explore" className="confirm-secondary-btn">
                  Back to Explore
                </Link>
              </div>
            </div>

            {/* Right Column: Compact Thank-You Card */}
            <aside className="thankyou-editorial-card" aria-label="Thank you note">
              <div>
                <p className="thankyou-kicker">A Note From Our Table</p>
                <h2 className="thankyou-heading">
                  Thank you for dining with <em>cravely.</em>
                </h2>
                <p className="thankyou-note">
                  Every dish in your order is prepared in small batches—never
                  rushed, packed in insulated containers to preserve texture, and
                  dispatched the moment it leaves the pass.
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.75rem',
                    paddingBlock: '1.1rem',
                    borderTop: '1px solid rgba(246, 238, 229, 0.16)',
                    borderBottom: '1px solid rgba(246, 238, 229, 0.16)',
                    marginBottom: '1.35rem',
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.68rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.14em',
                        color: 'var(--color-caramel)',
                        marginBottom: '0.2rem',
                      }}
                    >
                      Craft
                    </span>
                    <strong
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 400,
                        fontSize: '0.95rem',
                        color: 'var(--color-ivory)',
                      }}
                    >
                      Made to Order
                    </strong>
                  </div>

                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.68rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.14em',
                        color: 'var(--color-caramel)',
                        marginBottom: '0.2rem',
                      }}
                    >
                      Thermal Care
                    </span>
                    <strong
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 400,
                        fontSize: '0.95rem',
                        color: 'var(--color-ivory)',
                      }}
                    >
                      Sealed &amp; Warm
                    </strong>
                  </div>

                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.68rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.14em',
                        color: 'var(--color-caramel)',
                        marginBottom: '0.2rem',
                      }}
                    >
                      Dispatch
                    </span>
                    <strong
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 400,
                        fontSize: '0.95rem',
                        color: 'var(--color-ivory)',
                      }}
                    >
                      Direct Pass
                    </strong>
                  </div>
                </div>

                <div className="thankyou-privilege-box">
                  <span>For Your Next Craving</span>
                  <p>
                    Use code <strong>CRAVELY10</strong> at your bag summary for 10%
                    off your next evening table.
                  </p>
                </div>
              </div>

              <div className="thankyou-signature">
                <strong>cravely.</strong>
                <span>Good food. Great cravings.</span>
              </div>
            </aside>
          </div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="checkout-page">
        <div className="container empty-cart-box">
          <h2>Nothing to check out yet.</h2>
          <p>Add a few dishes to your bag before proceeding to delivery details.</p>
          <Link to="/explore" className="browse-menu-btn">
            Explore Menu
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="container">
        <Link
          to="/cart"
          className="cart-back-link"
          style={{ marginBottom: '1.5rem' }}
        >
          <ArrowLeft size={16} /> Back to Order Bag
        </Link>

        <div className="checkout-header">
          <p className="checkout-kicker">Final Step</p>
          <h1>Delivery &amp; Confirmation.</h1>
          {!currentUser && (
            <p
              style={{
                marginTop: '0.5rem',
                fontSize: '0.88rem',
                color: 'var(--text-muted)',
              }}
            >
              Have an account?{' '}
              <Link
                to="/auth"
                state={{ from: '/checkout' }}
                style={{
                  color: 'var(--text-accent)',
                  borderBottom: '1px solid var(--text-accent)',
                  fontWeight: 500,
                }}
              >
                Sign in to auto-fill your details
              </Link>
              .
            </p>
          )}
        </div>

        <form className="checkout-grid" onSubmit={handleSubmitOrder} noValidate>
          {/* Left Column: Delivery Form + Interactive Pin Map */}
          <div>
            <div className="form-section">
              <h2 className="form-section-title">
                1. Contact &amp; Delivery Address
              </h2>

              <div className="field-row">
                <div className="form-field">
                  <label htmlFor="cust-name" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    className="field-input"
                    placeholder="e.g., Aarav Mehta"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (fieldErrors.customerName) {
                        setFieldErrors((prev) => ({ ...prev, customerName: '' }));
                      }
                    }}
                  />
                  {fieldErrors.customerName && (
                    <p
                      style={{
                        color: 'var(--text-accent)',
                        fontSize: '0.8rem',
                        marginTop: '0.35rem',
                      }}
                    >
                      {fieldErrors.customerName}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="cust-phone" className="field-label">
                    Phone Number
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    className="field-input"
                    placeholder="e.g., +91 98200 12345"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) {
                        setFieldErrors((prev) => ({ ...prev, phone: '' }));
                      }
                    }}
                  />
                  {fieldErrors.phone && (
                    <p
                      style={{
                        color: 'var(--text-accent)',
                        fontSize: '0.8rem',
                        marginTop: '0.35rem',
                      }}
                    >
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Interactive Map & GPS Auto-Fill */}
              <div className="form-field">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.5rem',
                  }}
                >
                  <span className="field-label" style={{ marginBottom: 0 }}>
                    Pin Exact Delivery Location
                  </span>
                  <button
                    type="button"
                    onClick={handleUseCurrentGPS}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.825rem',
                      fontWeight: 600,
                      color: 'var(--text-accent)',
                    }}
                  >
                    <LocateFixed size={14} />
                    {locatingGps ? 'Detecting GPS...' : 'Use Current GPS'}
                  </button>
                </div>

                <CravelyMap
                  center={deliveryCoords}
                  height="230px"
                  onLocationSelect={handlePinChange}
                  hintText="Click map or drag pin to auto-fill street address"
                />
              </div>

              <div className="form-field">
                <label htmlFor="cust-address" className="field-label">
                  Flat / Building / Street Address ({selectedLocation})
                </label>
                <input
                  id="cust-address"
                  type="text"
                  className="field-input"
                  placeholder="e.g., 402 Sea Breeze, Chapel Road"
                  value={streetAddress}
                  onChange={(e) => {
                    setStreetAddress(e.target.value);
                    if (fieldErrors.streetAddress) {
                      setFieldErrors((prev) => ({ ...prev, streetAddress: '' }));
                    }
                  }}
                />
                {fieldErrors.streetAddress && (
                  <p
                    style={{
                      color: 'var(--text-accent)',
                      fontSize: '0.8rem',
                      marginTop: '0.35rem',
                    }}
                  >
                    {fieldErrors.streetAddress}
                  </p>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="cust-landmark" className="field-label">
                  Landmark or Delivery Instruction (Optional)
                </label>
                <input
                  id="cust-landmark"
                  type="text"
                  className="field-input"
                  placeholder="e.g., Ring bell at main gate"
                  value={landmark}
                  onChange={(e) => {
                    setLandmark(e.target.value);
                    if (fieldErrors.landmark) {
                      setFieldErrors((prev) => ({ ...prev, landmark: '' }));
                    }
                  }}
                />
                {fieldErrors.landmark && (
                  <p
                    style={{
                      color: 'var(--text-accent)',
                      fontSize: '0.8rem',
                      marginTop: '0.35rem',
                    }}
                  >
                    {fieldErrors.landmark}
                  </p>
                )}
              </div>
            </div>

            <div className="form-section">
              <h2 className="form-section-title">2. Delivery Window</h2>
              <div className="timing-options">
                <button
                  type="button"
                  className={`timing-card ${
                    deliveryWindow === 'Deliver Now (30–40 min)' ? 'selected' : ''
                  }`}
                  onClick={() => setDeliveryWindow('Deliver Now (30–40 min)')}
                >
                  <strong>Deliver Now</strong>
                  <span>Estimated 30–40 min</span>
                </button>

                <button
                  type="button"
                  className={`timing-card ${
                    deliveryWindow === 'Evening Table (8:00 PM – 8:30 PM)'
                      ? 'selected'
                      : ''
                  }`}
                  onClick={() =>
                    setDeliveryWindow('Evening Table (8:00 PM – 8:30 PM)')
                  }
                >
                  <strong>Schedule Evening Table</strong>
                  <span>8:00 PM – 8:30 PM slot</span>
                </button>
              </div>
            </div>

            <div className="form-section">
              <h2 className="form-section-title">3. Demonstration Order Notice</h2>
              <p className="demo-payment-notice">
                Cravely is currently running in demonstration mode. No real
                payment is processed—submitting this form places your order and
                saves it to your account history.
              </p>
            </div>
          </div>

          {/* Right Column: Final Summary */}
          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            <div className="checkout-items-mini">
              {cart.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="mini-item-line">
                  <span className="mini-item-name">
                    <span className="mini-item-qty">{item.quantity}&times;</span>
                    {item.name}
                  </span>
                  <span>{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="summary-line">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>

            <div className="summary-line">
              <span>Packaging</span>
              <span>{formatINR(packagingFee)}</span>
            </div>

            <div className="summary-line">
              <span>Delivery</span>
              <span>
                {deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}
              </span>
            </div>

            <div className="summary-total-row">
              <span className="summary-total-label">Amount Payable</span>
              <span className="summary-total-amount">{formatINR(finalTotal)}</span>
            </div>

            {orderError && (
              <p
                style={{
                  color: 'var(--text-accent)',
                  fontSize: '0.82rem',
                  marginBottom: '0.75rem',
                }}
              >
                {orderError}
              </p>
            )}

            <button
              type="submit"
              className="place-order-btn"
              disabled={isPlacing}
            >
              {isPlacing ? 'Placing Order...' : 'Confirm & Place Order'}
            </button>
          </aside>
        </form>
      </div>
    </section>
  );
}

export default Checkout;
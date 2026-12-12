import { Link, useNavigate } from 'react-router-dom';
import { RotateCcw, ArrowUpRight, LogOut, UserCheck } from 'lucide-react';
import { RESTAURANTS } from '../data/mockData';
import './Profile.css';

function formatINR(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function Profile({
  savedIds,
  onToggleSave,
  orders,
  onReorder,
  currentUser,
  onLogout,
}) {
  const navigate = useNavigate();
  const savedRestaurants = RESTAURANTS.filter((r) => savedIds.includes(r.id));

  const handleReorderClick = (orderItems) => {
    onReorder(orderItems);
    navigate('/cart');
  };

  const handleSignOutClick = () => {
    if (onLogout) {
      onLogout();
    }
    navigate('/auth');
  };

  return (
    <section className="profile-page">
      <div className="container">
        <div
          className="profile-header"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
          }}
        >
          <div>
            <p className="profile-kicker">
              {currentUser
                ? currentUser.isGuest
                  ? 'Guest Session'
                  : `Member · ${currentUser.email}`
                : 'Personal Table'}
            </p>
            <h1>
              {currentUser
                ? `${currentUser.name}’s Table.`
                : 'Saved kitchens & past orders.'}
            </h1>
          </div>

          {currentUser ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)',
                }}
              >
                <UserCheck size={15} />
                {currentUser.isGuest
                  ? 'Guest Access'
                  : `Joined ${currentUser.joinedDate}`}
              </span>

              <button
                type="button"
                className="reorder-btn"
                onClick={handleSignOutClick}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="reorder-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              Sign In or Create Account
            </Link>
          )}
        </div>

        <div className="profile-grid">
          {/* Left Column: Saved Kitchens Shortlist */}
          <div>
            <h2 className="profile-section-title">
              Saved Kitchens ({savedRestaurants.length})
            </h2>

            {savedRestaurants.length === 0 ? (
              <p style={{ color: 'var(--color-chocolate-soft)' }}>
                You haven’t bookmarked any kitchens yet.{' '}
                <Link
                  to="/restaurants"
                  style={{ borderBottom: '1px solid var(--color-chocolate)' }}
                >
                  Browse kitchens
                </Link>
                .
              </p>
            ) : (
              <div className="saved-list">
                {savedRestaurants.map((rest) => (
                  <div key={rest.id} className="saved-kitchen-card">
                    <img
                      src={rest.heroImage}
                      alt={rest.name}
                      className="saved-kitchen-thumb"
                    />
                    <div className="saved-kitchen-info">
                      <Link
                        to={`/restaurant/${rest.id}`}
                        className="saved-kitchen-name"
                      >
                        {rest.name}
                      </Link>
                      <p className="saved-kitchen-meta">
                        {rest.cuisine} &middot; {rest.neighborhood}
                      </p>
                      <div
                        style={{
                          display: 'flex',
                          gap: '1rem',
                          fontSize: '0.825rem',
                        }}
                      >
                        <Link
                          to={`/restaurant/${rest.id}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            borderBottom: '1px solid var(--color-chocolate)',
                          }}
                        >
                          Open Menu <ArrowUpRight size={14} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => onToggleSave(rest.id)}
                          style={{ color: 'var(--color-taupe)' }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Order History with One-Click Reorder */}
          <div>
            <h2 className="profile-section-title">
              Past Orders ({orders.length})
            </h2>

            {orders.length === 0 ? (
              <p style={{ color: 'var(--color-chocolate-soft)' }}>
                No orders placed yet. Once you complete a checkout, your order
                receipts and one-click reorder options will appear here.
              </p>
            ) : (
              <div className="past-orders-list">
                {orders.map((order) => (
                  <article key={order.orderId} className="past-order-card">
                    <div className="past-order-top">
                      <span className="past-order-id">{order.orderId}</span>
                      <span className="past-order-date">{order.date}</span>
                    </div>

                    <p className="past-order-items">
                      {order.items
                        .map((item) => `${item.quantity}× ${item.name}`)
                        .join(', ')}
                    </p>

                    <p className="past-order-address">
                      Delivered to {order.address}
                    </p>

                    <div className="past-order-footer">
                      <strong>{formatINR(order.finalTotal)}</strong>
                      <button
                        type="button"
                        className="reorder-btn"
                        onClick={() => handleReorderClick(order.items)}
                      >
                        <RotateCcw size={14} /> Reorder Meal
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Profile;
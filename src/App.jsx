import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import Home from './pages/Home';
import Explore from './pages/Explore';
import RestaurantDetails from './pages/RestaurantDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import { LOCATIONS } from './data/mockData';
import { apiRequest } from './services/api';
import './App.css';

function normalizeOrder(order) {
  return {
    ...order,
    orderId: order.orderCode || order.orderId,
    address: order.deliveryAddress || order.address,
    finalTotal: order.totalAmount ?? order.finalTotal,
    date:
      order.date ||
      (order.createdAt
        ? new Date(order.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : ''),
  };
}

function App() {
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('cravely_theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cravely_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const [toastMessage, setToastMessage] = useState('');

  // Persistent User Session
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cravely_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Persistent Cart State
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('cravely_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persistent Saved Kitchens
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('cravely_saved');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Persistent Order History
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('cravely_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cravely_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cravely_current_user');
    }
  }, [currentUser]);

  // Fetch order history from MongoDB when a real user is signed in
  useEffect(() => {
    const token = localStorage.getItem('cravely_token');
    if (!currentUser || currentUser.isGuest || !token) return;

    let isCancelled = false;

    apiRequest('/api/orders')
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          setOrders(data.map(normalizeOrder));
        }
      })
      .catch(() => {
        // Keep local fallback if offline
      });

    return () => {
      isCancelled = true;
    };
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('cravely_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('cravely_saved', JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem('cravely_orders', JSON.stringify(orders));
  }, [orders]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 2800);
  };

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    showToast(`Welcome, ${userData.name.split(' ')[0]}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('cravely_token');
    localStorage.removeItem('cravely_orders');
    setCurrentUser(null);
    setOrders([]);
    showToast('Signed out');
  };

  const handleAddToCart = (item, quantity = 1, note = '') => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.id === item.id && (entry.note || '') === note
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { ...item, quantity, note }];
    });
    showToast(`Added ${item.name} to your bag`);
  };

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(index);
      return;
    }
    setCart((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleUpdateNote = (index, noteText) => {
    setCart((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, note: noteText } : item
      )
    );
  };

  const handleRemoveItem = (index) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleToggleSave = (restaurantId) => {
    setSavedIds((prev) =>
      prev.includes(restaurantId)
        ? prev.filter((id) => id !== restaurantId)
        : [...prev, restaurantId]
    );
  };

  const handlePlaceOrder = (newOrder) => {
    setOrders((prev) => [normalizeOrder(newOrder), ...prev]);
    setCart([]);
  };

  const handleReorder = (orderItems) => {
    setCart(orderItems);
    showToast('Previous order restored to your bag');
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BrowserRouter>
      <Navbar
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        cartCount={totalCartItems}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        currentUser={currentUser}
      />

      <main>
        <Routes>
          <Route path="/" element={<Home selectedLocation={selectedLocation} />} />
          <Route
            path="/explore"
            element={
              <Explore
                selectedLocation={selectedLocation}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onAddToCart={handleAddToCart}
              />
            }
          />
          <Route
            path="/restaurants"
            element={
              <Explore
                selectedLocation={selectedLocation}
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onAddToCart={handleAddToCart}
                isRestaurantsView
              />
            }
          />
          <Route
            path="/restaurant/:id"
            element={
              <RestaurantDetails
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                onAddToCart={handleAddToCart}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <Cart
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onUpdateNote={handleUpdateNote}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                onAddToCart={handleAddToCart}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <Checkout
                cart={cart}
                selectedLocation={selectedLocation}
                onPlaceOrder={handlePlaceOrder}
                currentUser={currentUser}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <Profile
                savedIds={savedIds}
                onToggleSave={handleToggleSave}
                orders={orders}
                onReorder={handleReorder}
                currentUser={currentUser}
                onLogout={handleLogout}
              />
            }
          />
          <Route
            path="/auth"
            element={<Auth onLogin={handleLogin} />}
          />
        </Routes>
      </main>

      <Footer />

      <ChatWidget />

      {toastMessage && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '5.25rem',
            right: '1.75rem',
            backgroundColor: 'var(--color-chocolate)',
            color: 'var(--color-ivory)',
            border: '1px solid var(--color-caramel)',
            padding: '0.9rem 1.35rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            fontSize: '0.9rem',
            zIndex: 100,
          }}
        >
          <span>{toastMessage}</span>
          <Link
            to="/cart"
            style={{
              color: 'var(--color-caramel)',
              borderBottom: '1px solid var(--color-caramel)',
              fontWeight: 500,
            }}
          >
            View Bag
          </Link>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
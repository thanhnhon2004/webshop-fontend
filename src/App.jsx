import React, { useState, useEffect } from 'react';
import './styles/global.css';
import './App.css';
import Banner from './components/Banner';
import Collections from './components/Collections';
import Deals from './components/Deals';
import Reviews from './components/Reviews';
import FeaturedProducts from './components/FeaturedProducts';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ContactPage from './pages/ContactPage';
import ProductsPage from './pages/ProductsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import { cartAPI } from './services/api';
import { getUser, isLoggedIn, clearAuth } from './utils/auth';

export default function App() {
  const [user, setUser] = useState(getUser());
  const [page, setPage] = useState('home');
  const [checkoutData, setCheckoutData] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);


  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setShowLoginModal(false);
    setPage('products');
  };

  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setShowLoginModal(false);
    setPage('products');
  };

  const handleAddToCart = async (productId, productName, price, quantity = 1, retries = 3, delay = 1000) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    try {
      await cartAPI.add(user._id, { productId, quantity });
      alert(`✅ Đã thêm ${quantity} ${productName} vào giỏ hàng`);
    } catch (err) {
      // Handle rate limiting with retry
      if (err.response?.status === 429 && retries > 0) {
        console.warn(`Rate limited on add to cart. Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return handleAddToCart(productId, productName, price, quantity, retries - 1, delay * 2);
      }
      console.error('Add to cart error:', err.response?.status, err.message);
      alert('❌ Lỗi: ' + (err.response?.data?.message || 'Không thể thêm vào giỏ hàng'));
    }
  };

  const handleCheckout = (cartItems, total) => {
    setCheckoutData({ cartItems, total });
    setPage('checkout');
  };

  const handleCheckoutSuccess = (order) => {
    alert('✅ Đơn hàng đã được tạo: ' + order.orderCode);
    setCheckoutData(null);
    setPage('orders');
  };

  const handleLogout = () => {
    clearAuth();
    setUser(null);
    setPage('products');
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <div className="header-brand" onClick={() => setPage('home')}>
            <div className="header-brand-icon">🎮</div>
            <span>LOL Figures</span>
          </div>

          <nav className="header-nav">
            <button
              className={page === 'home' ? 'active' : ''}
              onClick={() => setPage('home')}
            >
              Trang chủ
            </button>
            <button
              className={page === 'products' ? 'active' : ''}
              onClick={() => setPage('products')}
            >
              Sản phẩm
            </button>
            <button
              className={page === 'cart' ? 'active' : ''}
              onClick={() => (user ? setPage('cart') : setPage('login'))}
            >
              Giỏ hàng
            </button>
            <button
              className={page === 'contact' ? 'active' : ''}
              onClick={() => setPage('contact')}
            >
              Liên hệ
            </button>
          </nav>

          <div className="header-actions">
            {user ? (
              <>
                {user?.role !== 'admin' && (
                  <>
                    <button
                      className="pill-btn"
                      onClick={() => setPage('cart')}
                    >
                      Giỏ hàng
                    </button>
                    <button
                      className="pill-btn"
                      onClick={() => setPage('profile')}
                    >
                      Profile
                    </button>
                  </>
                )}
                {user?.role === 'admin' && (
                  <button
                    className="pill-btn"
                    onClick={() => setPage('admin')}
                  >
                    Quản trị
                  </button>
                )}
                <div className="user-chip">👤 {user.name}</div>
                <button className="pill-btn secondary" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <button
                  className="pill-btn"
                  onClick={() => setPage('login')}
                >
                  Đăng nhập
                </button>
                <button
                  className="pill-btn secondary"
                  onClick={() => setPage('register')}
                >
                  Đăng ký
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {showLoginModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3>Yêu cầu đăng nhập</h3>
            <p style={{ color: '#4a5568', margin: '0.75rem 0 1rem' }}>
              Bạn cần đăng nhập trước khi thêm sản phẩm vào giỏ hàng.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button className="pill-btn" onClick={() => setShowLoginModal(false)}>
                Để sau
              </button>
              <button
                className="pill-btn secondary"
                onClick={() => {
                  setShowLoginModal(false);
                  setPage('login');
                }}
              >
                Đăng nhập
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="container-lg">
        {page === 'home' && (
          <>
            <Banner onNavigate={setPage} />
            <FeaturedProducts onNavigate={setPage} />
            <Collections onNavigate={setPage} />
            <Deals onNavigate={setPage} />
            <Reviews />
            <section style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <h1 style={{ fontSize: '2.2rem', marginBottom: '1rem', color: '#2d3748' }}>
                Bộ sưu tập figure LOL chính hãng
              </h1>
              <p style={{ color: '#4a5568', marginBottom: '1.5rem' }}>
                Khám phá các nhân vật yêu thích với ưu đãi vận chuyển và mã giảm giá hấp dẫn.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                className="pill-btn secondary"
                onClick={() => setPage('products')}
              >
                Xem sản phẩm
              </button>
              <button
                className="pill-btn"
                onClick={() => setPage('contact')}
              >
                Liên hệ ngay
              </button>
            </div>
          </section>
          </>
        )}

        {page === 'contact' && <ContactPage />}

        {page === 'login' && <LoginPage onLoginSuccess={handleLoginSuccess} />}

  {page === 'register' && <RegisterPage onRegisterSuccess={handleRegisterSuccess} />}

        {page === 'products' && <ProductsPage onAddToCart={handleAddToCart} />}

        {page === 'cart' && user && isLoggedIn() ? (
          <CartPage onCheckout={handleCheckout} onNavigate={setPage} />
        ) : (
          page === 'cart' && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ marginBottom: '1rem' }}>Vui lòng đăng nhập để xem giỏ hàng</p>
              <button
                onClick={() => setPage('login')}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Đi tới Đăng Nhập
              </button>
            </div>
          )
        )}

        {page === 'checkout' && user && checkoutData && (
          <CheckoutPage
            cart={checkoutData.cartItems}
            total={checkoutData.total}
            onCheckoutSuccess={handleCheckoutSuccess}
            onNavigate={setPage}
          />
        )}

        

        {page === 'profile' && user && user?.role !== 'admin' && (
          <ProfilePage user={user} setUser={setUser} />
        )}


        {page === 'admin' && user?.role === 'admin' && <AdminPage />}
      </main>

      <footer className="footer">
        <p>© 2026 LOL Figures Store. All rights reserved.</p>
      </footer>
    </div>
  );
}

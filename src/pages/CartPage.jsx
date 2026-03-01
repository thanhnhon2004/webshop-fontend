import React, { useState, useEffect, useRef } from 'react';
import { cartAPI } from '../services/api';
import { getUser, isLoggedIn, clearAuth } from '../utils/auth';
import { calculateCartTotal, formatPrice } from '../utils/helpers';
import './CartPage.css';

export default function CartPage({ onCheckout, onNavigate }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const user = getUser();


  // Only fetch cart once after mount and user is available
  const hasFetchedCart = useRef(false);
  useEffect(() => {
    if (!hasFetchedCart.current && user && isLoggedIn()) {
      fetchCart();
      hasFetchedCart.current = true;
    } else if (user && !isLoggedIn()) {
      // Có user nhưng thiếu token -> về login
      clearAuth();
      onNavigate?.('login');
    }
  }, [user]);

  const fetchCart = async (retries = 3, delay = 1000, isRetry = false) => {
    if (!user) return;
    
    // Only set loading to true on initial call, not on retries
    if (!isRetry) setLoading(true);
    
    try {
      const { data } = await cartAPI.get(user._id);
      const items = data.data.items || [];
      setCart(items);
      // Select all items by default
      setSelectedItems(items.map(item => item.productId._id || item.productId));
      setLoading(false); // Clear loading on success
    } catch (err) {
      if (err.response?.status === 401) {
        // Token hết hạn hoặc không hợp lệ: dọn dẹp và chuyển về đăng nhập
        clearAuth();
        alert('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        onNavigate?.('login');
        setLoading(false);
        return;
      }
      // Handle rate limiting (429) with exponential backoff
      if (err.response?.status === 429 && retries > 0) {
        console.warn(`Rate limited. Retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return fetchCart(retries - 1, delay * 2, true); // isRetry = true
      }
      console.error('Lỗi khi lấy giỏ hàng:', err.response?.status, err.message);
      setLoading(false); // Clear loading on error
    }
  };

  const handleUpdateQuantity = async (productId, newQty, retries = 3, delay = 1000) => {
    if (!user) return;
    if (newQty < 1) {
      handleRemoveItem(productId);
      return;
    }
    try {
      await cartAPI.update(user._id, productId, { quantity: newQty });
      setCart((prev) =>
        prev.map((item) => {
          const itemProductId = item.productId._id || item.productId;
          return itemProductId === productId ? { ...item, quantity: newQty } : item;
        })
      );
    } catch (err) {
      // Handle rate limiting with retry
      if (err.response?.status === 429 && retries > 0) {
        console.warn(`Rate limited on update. Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return handleUpdateQuantity(productId, newQty, retries - 1, delay * 2);
      }
      console.error('Update cart error:', err.response?.status, err.message);
      alert('Lỗi khi cập nhật giỏ hàng: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleRemoveItem = async (productId, retries = 3, delay = 1000) => {
    if (!user) return;
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
    try {
      await cartAPI.remove(user._id, productId);
      setCart((prev) => prev.filter((item) => {
        const itemProductId = item.productId._id || item.productId;
        return itemProductId !== productId;
      }));
      setSelectedItems((prev) => prev.filter(id => id !== productId));
    } catch (err) {
      // Handle rate limiting with retry
      if (err.response?.status === 429 && retries > 0) {
        console.warn(`Rate limited on remove. Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return handleRemoveItem(productId, retries - 1, delay * 2);
      }
      console.error('Remove item error:', err.response?.status, err.message);
      alert('Lỗi khi xóa sản phẩm: ' + (err.response?.data?.message || err.message));
    }
  };

  const toggleSelectItem = (productId) => {
    setSelectedItems(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === cart.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cart.map(item => {
        const productId = item.productId._id || item.productId;
        return productId;
      }));
    }
  };

  const getProductId = (productIdField) => {
    if (!productIdField) return null;
    return productIdField._id || productIdField;
  };

  const getProductDetails = (productIdField) => {
    return typeof productIdField === 'object' ? productIdField : { _id: productIdField };
  };

  const selectedCart = cart.filter(item => {
    if (!item.productId) return false;
    const productId = getProductId(item.productId);
    if (!productId) return false;
    return selectedItems.includes(productId);
  });
  const total = calculateCartTotal(selectedCart);
  const subtotal = total;
  const shipping = selectedCart.length > 0 ? 30000 : 0;
  const finalTotal = subtotal + shipping;

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-header">
          <h1 className="cart-title">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            Giỏ Hàng
          </h1>
          <p className="cart-subtitle">Bạn có {cart.length} sản phẩm trong giỏ hàng</p>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Đang tải giỏ hàng...</p>
          </div>
        ) : cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon">
              <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            </div>
            <h2>Giỏ hàng trống</h2>
            <p>Bạn chưa có sản phẩm nào trong giỏ hàng</p>
            <a href="/products" className="btn-continue-shopping">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
              Tiếp tục mua sắm
            </a>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {/* Select All */}
              <div className="select-all-bar">
                <label className="checkbox-wrapper">
                  <input
                    type="checkbox"
                    checked={selectedItems.length === cart.length && cart.length > 0}
                    onChange={toggleSelectAll}
                  />
                  <span className="checkbox-label">Chọn tất cả ({cart.length} sản phẩm)</span>
                </label>
                {selectedItems.length > 0 && (
                  <button className="btn-delete-selected">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                    Xóa đã chọn ({selectedItems.length})
                  </button>
                )}
              </div>

              {/* Cart Items List */}
              
            </div>

            {/* Cart Summary */}
            <div className="cart-summary">
              <div className="summary-card">
                <h2 className="summary-title text-black">Tóm Tắt Đơn Hàng</h2>
                
                <div className="summary-details">  
                  <div className="cart-list">
                {cart.map((item) => {
                  const productId = getProductId(item.productId);
                  const productDetails = getProductDetails(item.productId);
                  if (!productDetails) return null;
                  return (
                  <div key={productId} className={`cart-item ${selectedItems.includes(productId) ? 'selected' : ''}`}>
                    <label className="item-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(productId)}
                        onChange={() => toggleSelectItem(productId)}
                      />
                    </label>

                    <div className="item-image">
                      <img src={productDetails.image ? productDetails.image : 'https://via.placeholder.com/120x120?text=Product'} alt={productDetails.name || item.productName || 'Product'} />
                    </div>

                    <div className="item-details">
                      <h3 className="item-name">{productDetails.name || item.productName || 'Sản phẩm đã xóa'}</h3>
                      {productDetails.category && (
                        <span className="item-category">{productDetails.category}</span>
                      )}
                      {productDetails.champion && (
                        <p className="item-champion">🎮 {productDetails.champion}</p>
                      )}
                    </div>

                    <div className="item-price">
                      <span className="current-price">{formatPrice(item.price)}</span>
                      {productDetails.originalPrice && (
                        <span className="original-price">{formatPrice(productDetails.originalPrice)}</span>
                      )}
                    </div>

                    <div className="item-quantity">
                      <button
                        className="qty-btn"
                        onClick={() => handleUpdateQuantity(productId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="5" y1="12" x2="19" y2="12"/>
                        </svg>
                      </button>
                      <input
                        type="number"
                        className="qty-input"
                        value={item.quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          handleUpdateQuantity(productId, val);
                        }}
                        min="1"
                      />
                      <button
                        className="qty-btn"
                        onClick={() => handleUpdateQuantity(productId, item.quantity + 1)}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="12" y1="5" x2="12" y2="19"/>
                          <line x1="5" y1="12" x2="19" y2="12"/>
                        </svg>
                      </button>
                    </div>

                    <div className="item-subtotal">
                      <span className="subtotal-label">Tổng:</span>
                      <span className="subtotal-value">{formatPrice(item.price * item.quantity)}</span>
                    </div>

                    <button
                      className="item-remove"
                      onClick={() => handleRemoveItem(productId)}
                      aria-label="Xóa sản phẩm"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        <line x1="10" y1="11" x2="10" y2="17"/>
                        <line x1="14" y1="11" x2="14" y2="17"/>
                      </svg>
                    </button>
                  </div>
                );
                })}
              </div>    
                  <div className="summary-row">
                    
                    <span className="summary-label">Phí vận chuyển:</span>
                    <span className="summary-value">{shipping > 0 ? formatPrice(shipping) : 'Miễn phí'}</span>
                  </div>
                  <div className="summary-row summary-total">
                    <span className="summary-label">Tổng cộng:</span>
                    <span className="summary-value">{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                <button
                  className="btn-checkout"
                  onClick={() => onCheckout(selectedCart, finalTotal)}
                  disabled={selectedItems.length === 0}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                    <line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                  Thanh Toán ({selectedItems.length})
                </button>

                <button className="btn-continue" onClick={() => onNavigate('products')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 18 9 12 15 6"/>
                  </svg>
                  Tiếp tục mua sắm
                </button>
              </div>
              {/* Promo/Voucher Section */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

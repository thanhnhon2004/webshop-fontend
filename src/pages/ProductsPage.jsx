import React, { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import { formatPrice } from '../utils/helpers';
import { cartAPI } from '../services/api';
import { getUser, isLoggedIn } from '../utils/auth';
import './ProductsPage.css';


const BACKEND_URL = 'https://webshop-backend-3-z4be.onrender.com';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [detailId, setDetailId] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);

  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');

  const [cartMessage, setCartMessage] = useState('');

  const categories = [
    { value: 'all', label: 'Tất cả' },
    { value: 'Figrue', label: 'Figrue' },
    { value: 'Mô hình', label: 'Mô hình' },
    { value: 'Poster', label: 'Poster' },
    { value: 'Phụ kiện', label: 'Phụ kiện' },
  ];

  const priceRanges = [
    { value: 'all', label: 'Tất cả giá' },
    { value: '0-200000', label: 'Dưới 200k' },
    { value: '200000-500000', label: '200k - 500k' },
    { value: '500000-1000000', label: '500k - 1tr' },
    { value: '1000000-999999999', label: 'Trên 1tr' },
  ];

  const handleAddToCart = async (product) => {
    setCartMessage('');
    if (!isLoggedIn()) {
      setCartMessage('Bạn cần đăng nhập để thêm vào giỏ hàng!');
      return;
    }
    const user = getUser();
    if (!user || !user._id) {
      setCartMessage('Không xác định được tài khoản người dùng!');
      return;
    }
    try {
      await cartAPI.add(user._id, { productId: product._id, quantity: 1 });
      setCartMessage('Đã thêm vào giỏ hàng!');
    } catch (err) {
      setCartMessage(err.response?.data?.message || 'Thêm vào giỏ hàng thất bại!');
    }
  };

  // Load danh sách sản phẩm
  useEffect(() => {
    setLoading(true);
    setError(null);
    productAPI.getAll()
      .then(res => {
        const items = res.data?.data?.items || [];
        setProducts(items);
        setLoading(false);
      })
      .catch(() => {
        setError('Lỗi khi tải sản phẩm');
        setProducts([]);
        setLoading(false);
      });
  }, []);

  // Load chi tiết sản phẩm
  useEffect(() => {
    if (!detailId) return;
    setDetailLoading(true);
    setDetailError(null);
    setDetailProduct(null);
    productAPI.getDetail(detailId)
      .then(res => {
        setDetailProduct(res.data?.data || null);
        setDetailLoading(false);
      })
      .catch(() => {
        setDetailError('Lỗi khi tải chi tiết sản phẩm');
        setDetailLoading(false);
      });
  }, [detailId]);

  // Lọc sản phẩm
  const filteredProducts = products.filter(product => {
    if (searchText && !product.name.toLowerCase().includes(searchText.toLowerCase())) return false;
    if (category !== 'all' && product.category !== category) return false;
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number);
      if (product.price < min || product.price > max) return false;
    }
    return true;
  });

  const totalProducts = filteredProducts.length;

  return (
    <div className="products-page">
      <div className="banner-products">
  <div className="banner-overlay">  <div className="banner-content">
    <h1 >LOL Figures</h1>
    <p>Ưu đãi dịp Tết</p>
  </div></div>

  
</div>
      <div className="products-header">
        <div className="header-content">
          <h1 className="page-title">Sản Phẩm</h1>
          <p className="page-subtitle">
            Khám phá {totalProducts} sản phẩm figure League of Legends chính hãng
          </p>
        </div>
      </div>

      {/* Thanh tìm kiếm và bộ lọc */}
      <div className="products-filter-bar">
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{marginRight: '20px' ,padding:'8px 16px',borderRadius:8,border:'1px solid #ccc',minWidth:180}}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={{padding:'8px',borderRadius:8}}>
          {categories.map(cat => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
        <select value={priceRange} onChange={e => setPriceRange(e.target.value)} style={{padding:'8px',borderRadius:8 ,marginLeft: '20px'}}>
          {priceRanges.map(range => (
            <option key={range.value} value={range.value}>{range.label}</option>
          ))}
        </select>
      </div>

      {/* Danh sách sản phẩm */}
      <div className="products-main">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Đang tải sản phẩm...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h3>{error}</h3>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>Không tìm thấy sản phẩm</h3>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <article key={product._id} className="product-card">
                <div className="card-image-wrapper">
                  <img
                    src={
                      product.image
                        ? product.image.startsWith('http')
                          ? product.image.includes('localhost')
                            ? product.image.replace('http://localhost:2004', BACKEND_URL)
                            : product.image
                          : `${BACKEND_URL}${product.image.startsWith('/') ? '' : '/'}${product.image}`
                        : 'https://via.placeholder.com/300x300?text=LOL+Figure'
                    }
                    alt={product.name}
                    className="card-image"
                  />
                  {product.discount && (
                    <div className="discount-badge">-{product.discount}%</div>
                  )}
                  {product.stock === 0 && (
                    <div className="out-of-stock-badge">Hết hàng</div>
                  )}
                  {product.stock > 0 && product.stock < 5 && (
                    <div className="low-stock-badge">Sắp hết</div>
                  )}
                </div>
                <div className="card-body">
                  <h3 className="card-title">{product.name}</h3>
                  {product.rating > 0 && (
                    <div className="card-rating">
                      {[...Array(5)].map((_, index) => (
                        <svg
                          key={index}
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill={index < Math.floor(product.rating) ? '#fbbf24' : 'none'}
                          stroke="#fbbf24"
                          strokeWidth="1"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                      ))}
                      <span className="rating-value">({product.rating.toFixed(1)})</span>
                    </div>
                  )}
                  <div className="card-price-section">
                    <span className="price">{formatPrice(product.price)}</span>
                    {product.originalPrice && (
                      <span className="original-price">{formatPrice(product.originalPrice)}</span>
                    )}
                  </div>
                  <div style={{display:'flex',gap:8,marginTop:8}}>
                    <button className="btn-detail" onClick={e => {e.stopPropagation(); setDetailId(product._id);}}>
                      Xem thêm
                    </button>
                    <button className="btn-addcart" onClick={e => {e.stopPropagation(); handleAddToCart(product);}}>
                      🛒 Thêm giỏ hàng
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Thông báo thêm giỏ hàng */}
      {cartMessage && (
        <div style={{color: cartMessage.includes('thất bại') || cartMessage.includes('đăng nhập') ? 'red' : 'green', margin:'12px 0', textAlign:'center'}}>
          {cartMessage}
        </div>
      )}

      {/* Modal hiển thị chi tiết sản phẩm */}
      {detailId && (
        <div className="modal-overlay" onClick={() => setDetailId(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setDetailId(null)} title="Đóng">×</button>
            {detailLoading ? (
              <div className="modal-loading">Đang tải chi tiết sản phẩm...</div>
            ) : detailError ? (
              <div className="modal-error">{detailError}</div>
            ) : detailProduct ? (
              <div className="modal-body">
                <div className="modal-img-wrap">
                  <img
                    src={
                      detailProduct.image
                        ? detailProduct.image.startsWith('http')
                          ? detailProduct.image.includes('localhost')
                            ? detailProduct.image.replace('http://localhost:2004', BACKEND_URL)
                            : detailProduct.image
                          : `${BACKEND_URL}${detailProduct.image.startsWith('/') ? '' : '/'}${detailProduct.image}`
                        : 'https://via.placeholder.com/300x300?text=LOL+Figure'
                    }
                    alt={detailProduct.name}
                    className="modal-img"
                  />
                </div>
                <h2 className="modal-title">{detailProduct.name}</h2>
                <div className="modal-info"><span className="modal-label">Giá:</span> <span className="modal-value">{formatPrice(detailProduct.price)}</span></div>
                {detailProduct.description && (
                  <div className="modal-info"><span className="modal-label">Mô tả:</span> <span className="modal-value">{detailProduct.description}</span></div>
                )}
                <div className="modal-info"><span className="modal-label">Kho:</span> <span className="modal-value">{detailProduct.stock}</span></div>
                <div className="modal-info"><span className="modal-label">Danh mục:</span> <span className="modal-value">{detailProduct.category}</span></div>
                <div className="modal-info"><span className="modal-label">Đánh giá:</span> <span className="modal-value">{detailProduct.rating}</span></div>
                <div className="modal-info"><span className="modal-label">Ngày tạo:</span> <span className="modal-value">{new Date(detailProduct.createdAt).toLocaleString()}</span></div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

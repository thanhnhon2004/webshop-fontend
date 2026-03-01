import React from 'react';
import './FeaturedProducts.css';

export default function FeaturedProducts({ onNavigate }) {
  return (
    <section className="featured-products">
      <div className="container">
        <div className="featured-content">
          {/* Left: Text Content */}
          <div className="featured-text">
            <h2 className="featured-title">Sản Phẩm Nổi Bật</h2>
            <p className="featured-subtitle">Những bộ sưu tập được yêu thích nhất</p>
            <p className="featured-description">
              Khám phá những nhân vật huyền thoại từ League of Legends với chất lượng cao cấp, 
              chi tiết tuyệt vời và giá tốt nhất. Mỗi mô hình là một tác phẩm nghệ thuật độc đáo 
              cho bộ sưu tập của bạn.
            </p>
            <ul className="featured-features">
              <li>✨ Chất lượng cao cấp, chi tiết tinh xảo</li>
              <li>🎯 Nhân vật từ LMHT chính thức</li>
              <li>🚚 Giao hàng nhanh toàn quốc</li>
            </ul>
            <button className="featured-btn" onClick={() => onNavigate('products')}>Xem Tất Cả Sản Phẩm →</button>
          </div>

          {/* Right: Product Images */}
          <div className="featured-images">
            <div className="image-grid">
              <div className="image-item square">
                <img
                  src="/images/banners/home1.jpg"
                  alt="Product 1"
                />
                <div className="image-overlay" onClick={() => onNavigate('products')} role="button">
                  <span className="overlay-text">Xem thêm</span>
                </div>
              </div>
              <div className="image-item square">
                <img
                  src="/images/banners/home2.jpg"
                  alt="Product 2"
                />
                <div className="image-overlay" onClick={() => onNavigate('products')} role="button">
                  <span className="overlay-text">Xem thêm</span>
                </div>
              </div>
              <div className="image-item rectangle">
                <img
                  src="/images/banners/home3.png"
                  alt="Product 3"
                />
                <div className="image-overlay" onClick={() => onNavigate('products')} role="button">
                  <span className="overlay-text">Xem thêm</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

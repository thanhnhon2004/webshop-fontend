import React from 'react';
import './Deals.css';

export default function Deals({ onNavigate }) {
  return (
    <section className="deals-section">
      <div className="container">
        <header className="deals-header">
          <h2 className="deals-title">Giảm Giá Ưu Đãi Hấp Dẫn</h2>
          <p className="deals-subtitle">Săn sale chính hãng • Số lượng có hạn • Đổi trả dễ dàng</p>
        </header>

        <div className="deals-content">
          {/* Left: Images collage */}
          <div className="deals-media">
            <figure className="media-main">
              <img src="/images/banners/home7.jpg" alt="Khuyến mãi nổi bật" />
              <div className="discount-badge">
                <span className="badge-top">Giảm đến</span>
                <span className="badge-number">40%</span>
              </div>
            </figure>
          </div>

          {/* Right: Text + CTA */}
          <div className="deals-text">
            <h3 className="text-headline">Săn ưu đãi mỗi ngày</h3>
            <p className="text-desc">
              Ưu đãi theo mùa cho các mẫu figure được yêu thích nhất. Hàng chính hãng,
              bảo hành 1 đổi 1 nếu có lỗi nhà sản xuất. Nhiều mã giảm giá kết hợp phí ship tiết kiệm.
            </p>
            <ul className="text-features">
              <li>✓ Giảm sâu cho bộ sưu tập hot</li>
              <li>✓ Mã freeship cho đơn từ 299k</li>
              <li>✓ Tích điểm thành viên lên đến 5%</li>
            </ul>
            <div className="cta-group">
              <button className="cta primary" onClick={() => onNavigate('products')}>mua sắm ngay</button>
            </div>
            <div className="trust-row">
              <span className="trust-item">Giao nhanh 24-48h</span>
              <span className="dot" />
              <span className="trust-item">Thanh toán COD</span>
              <span className="dot" />
              <span className="trust-item">Chính hãng 100%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

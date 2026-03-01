import React from 'react';
import './Banner.css';

export default function Banner({ onNavigate }) {
  return (
    <section className="banner">
      <div className="banner-bg">
        <img
          src="/images/banners/banner-default.jpg"
          alt="LOL Figures"
          className="banner-image"
        />
        <div className="banner-overlay"></div>
      </div>

      <div className="banner-content">
        <div className="banner-text">
          <h2 className="banner-title">
            <span >CHIẾN BINH</span>
            <span >LIÊN MINH</span>
          </h2>
          <p className="banner-subtitle">Bộ sưu tập mô hình cao cấp</p>
          <p className="banner-description">
            Khám phá những nhân vật yêu thích với chất lượng hoàn hảo
          </p>
          <button className="banner-btn" onClick={() => onNavigate('products')}>
            Khám Phá Ngay
            <span className="btn-icon">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}

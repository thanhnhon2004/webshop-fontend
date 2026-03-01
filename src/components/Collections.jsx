import React from 'react';
import './Collections.css';

export default function Collections({ onNavigate }) {
  const collections = [
    {
      id: 'assassins',
      title: 'Bộ Sưu Tập Sát Thủ',
      desc: 'Những nhân vật nhanh nhẹn, sát thương bùng nổ dành cho người chơi thích áp sát.',
      image: '/images/banners/home4.webp',
    },
    {
      id: 'fighters',
      title: 'Bộ Sưu Tập Đấu Sĩ',
      desc: 'Cân bằng giữa tấn công và phòng thủ, phù hợp giao tranh cận chiến.',
      image: '/images/banners/home5.webp',
    },
    {
      id: 'marksmen',
      title: 'Bộ Sưu Tập Xạ Thủ',
      desc: 'Tốc độ đánh cao, gây sát thương tầm xa ổn định trong giao tranh.',
      image: '/images/banners/home6.jpg',
    },
  ];

  return (
    <section className="collections">
      <div className="container">
        <header className="collections-header">
          <h2 className="collections-title">Bộ Sưu Tập Nổi Tiếng</h2>
          <p className="collections-subtitle">Khám phá những nhóm nhân vật được yêu thích nhất từ cộng đồng</p>
        </header>

        <div className="collections-grid">
          {collections.map((c) => (
            <article key={c.id} className="collection-card" role="article">
              <div className="card-media">
                <img src={c.image} alt={c.title} />
              </div>
              <div className="card-body">
                <h3 className="card-title">{c.title}</h3>
                <p className="card-desc">{c.desc}</p>
                <button className="card-action" onClick={() => onNavigate('products')}>Xem bộ sưu tập →</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

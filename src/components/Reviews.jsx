import React from 'react';
import './Reviews.css';

export default function Reviews() {
  const reviews = [
    {
      id: 1,
      name: 'Nguyễn Minh Anh',
      avatar: 'https://i.pravatar.cc/150?img=1',
      rating: 5,
      comment: 'Sản phẩm chất lượng cao, chi tiết tuyệt vời! Đóng gói cẩn thận, giao hàng nhanh. Mình rất hài lòng với bộ sưu tập Yasuo.',
      date: '2 ngày trước',
    },
    {
      id: 2,
      name: 'Trần Văn Hùng',
      avatar: 'https://i.pravatar.cc/150?img=12',
      rating: 5,
      comment: 'Mua figure Ahri về rất đẹp, giống hình 100%. Shop tư vấn nhiệt tình, giá cả hợp lý. Sẽ tiếp tục ủng hộ!',
      date: '5 ngày trước',
    },
    {
      id: 3,
      name: 'Lê Thị Thu',
      avatar: 'https://i.pravatar.cc/150?img=5',
      rating: 5,
      comment: 'Chất lượng vượt mong đợi! Màu sắc sống động, chi tiết sắc nét. Đây là lần thứ 3 mình mua và lần nào cũng hài lòng.',
      date: '1 tuần trước',
    },
    {
      id: 4,
      name: 'Phạm Quốc Bảo',
      avatar: 'https://i.pravatar.cc/150?img=14',
      rating: 4,
      comment: 'Figure đẹp, đóng gói kỹ. Giao hàng hơi chậm nhưng sản phẩm ok. Giá tốt so với các shop khác.',
      date: '1 tuần trước',
    },
    {
      id: 5,
      name: 'Hoàng Minh Tuấn',
      avatar: 'https://i.pravatar.cc/150?img=8',
      rating: 5,
      comment: 'Lần đầu mua figure online nhưng rất ưng. Chi tiết chuẩn, màu sắc đẹp. Shop hỗ trợ tốt, sẽ giới thiệu bạn bè!',
      date: '2 tuần trước',
    },
    {
      id: 6,
      name: 'Võ Thị Lan',
      avatar: 'https://i.pravatar.cc/150?img=9',
      rating: 5,
      comment: 'Bộ sưu tập Jinx cực đẹp! Nhân viên tư vấn nhiệt tình. Freeship nhanh chóng. 10 điểm cho shop!',
      date: '3 tuần trước',
    },
  ];

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <span key={i} className={`star ${i < rating ? 'filled' : ''}`}>★</span>
    ));
  };

  return (
    <section className="reviews-section">
      <div className="container">
        <header className="reviews-header">
          <h2 className="reviews-title">Đánh Giá Của Khách Hàng</h2>
          <p className="reviews-subtitle">Hơn 5,000+ khách hàng hài lòng đã tin tưởng chúng tôi</p>
        </header>

        <div className="reviews-grid">
          {reviews.map((review) => (
            <article key={review.id} className="review-card">
              <div className="review-header">
                <img src={review.avatar} alt={review.name} className="reviewer-avatar" />
                <div className="reviewer-info">
                  <h3 className="reviewer-name">{review.name}</h3>
                  <div className="review-rating">{renderStars(review.rating)}</div>
                </div>
              </div>
              <p className="review-comment">{review.comment}</p>
              <time className="review-date">{review.date}</time>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

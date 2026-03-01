import React, { useState } from 'react';
import { orderAPI, shippingAPI, voucherAPI } from '../services/api';
import {
  calculateFinalPrice,
  formatPrice,
} from '../utils/helpers';
import { getUser } from '../utils/auth';
import './CheckoutPage.css';
import { cartAPI } from '../services/api';
export default function CheckoutPage({ cart, total, onCheckoutSuccess, onNavigate }) {
  const user = getUser();
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    email: user?.email || '',
    address: '',
    district: '',
    province: '',
  });
  const [voucherCode, setVoucherCode] = useState('');
  const [weight, setWeight] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');

  const [shippingFee, setShippingFee] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  // Tính phí vận chuyển
  const handleCalculateShipping = async () => {
    const province = (address.province || '').trim();
    const district = (address.district || '').trim();
    const w = Number(weight) || 1;
    if (!province || !district) {
      setError('Vui lòng chọn tỉnh/huyện');
      return;
    }
    try {
      // Chỉ gửi province, district, weight, không gửi address
      const { data } = await shippingAPI.calculate({
        province,
        district,
        weight: w,
      });
      setShippingFee(data.data.totalFee);
      setError('');
    } catch (err) {
      // Nếu lỗi 400 (Bad Request) từ BE, luôn fallback sang phí mặc định 5000đ/kg
      const status = err.response?.status;
      if (status === 400) {
        const defaultFee = 5000 * w;
        setShippingFee(defaultFee);
        setError('Địa chỉ không có phí ship đặc biệt, áp dụng phí mặc định 5000đ/kg');
      } else {
        setError('Không thể tính phí vận chuyển');
      }
    }
  };

  // Kiểm tra voucher
  const handleValidateVoucher = async () => {
    if (!voucherCode) {
      setError('Vui lòng nhập mã giảm giá');
      return;
    }
    try {
      const { data } = await voucherAPI.validate({
        code: voucherCode,
        orderAmount: total,
      });
      setDiscountAmount(data.data.discountAmount);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Mã giảm giá không hợp lệ');
      setDiscountAmount(0);
    }
  };

  // Đặt hàng
  const handleCheckout = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    // Log dữ liệu gửi lên BE
    const checkoutPayload = {
      paymentMethod,
      shippingAddress: address,
      voucherCode: voucherCode || null,
      weight,
    };
    console.log('Checkout payload gửi lên BE:', checkoutPayload);

    if (!address.fullName || !address.phone || !address.email || !address.address || !address.province || !address.district) {
      setError('Vui lòng điền đầy đủ thông tin, bao gồm địa chỉ.');
      setLoading(false);
      return;
    }

    try {
      const { data } = await orderAPI.checkout(user._id, {
        paymentMethod,
        shippingAddress: address,
        voucherCode: voucherCode || null,
        weight,
      });

      const orderId = data.data._id;
      const orderCode = data.data.orderCode;

      // Clear cart and redirect
      await cartAPI.clear(user._id);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        // Reset form
        setAddress({
          fullName: user?.name || '',
          phone: '',
          email: user?.email || '',
          address: '',
          district: '',
          province: '',
        });
        setVoucherCode('');
        setWeight(1);
        setPaymentMethod('credit_card');
        setShippingFee(0);
        setDiscountAmount(0);
        // Chuyển hướng về trang chủ
        if (onNavigate) onNavigate('home');
      }, 2000);
      if (onCheckoutSuccess) onCheckoutSuccess(data.data);
    } catch (err) {
      // Ưu tiên hiển thị message chi tiết từ BE nếu có
      // backend returns { success:false, error:{ message } }
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        err.message ||
        'Lỗi thanh toán';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const finalPrice = calculateFinalPrice(total, shippingFee, discountAmount);

  return (
    <div className="checkout-container">
      <h1>💳 Thanh Toán</h1>

      {error && <div className="error-box">{error}</div>}

      {showSuccess && (
        <div style={{
          position: 'fixed',
          top: 80,
          left: 0,
          right: 0,
          zIndex: 9999,
          display: 'flex',
          justifyContent: 'center',
        }}>
          <div style={{
            background: '#4ade80',
            color: '#fff',
            padding: '18px 32px',
            borderRadius: 12,
            fontSize: 22,
            fontWeight: 600,
            boxShadow: '0 2px 12px rgba(0,0,0,0.15)'
          }}>
            🎉 Thanh toán thành công! Đang chuyển về giỏ hàng...
          </div>
        </div>
      )}

      <div className="checkout-layout">
        {/* Form */}
        <form onSubmit={handleCheckout} className="checkout-form">
          {/* Địa chỉ */}
          <section>
            <h2>📍 Địa Chỉ Giao Hàng</h2>
            <input
              type="text"
              name="fullName"
              placeholder="Họ tên"
              value={address.fullName}
              onChange={handleAddressChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={address.email}
              onChange={handleAddressChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Điện thoại"
              value={address.phone}
              onChange={handleAddressChange}
              required
            />
            <input
              type="text"
              name="address"
              placeholder="Địa chỉ (số nhà, đường, ... )"
              value={address.address}
              onChange={handleAddressChange}
              required
            />
            
            <input
              type="text"
              name="province"
              placeholder="Tỉnh/Thành phố"
              value={address.province}
              onChange={handleAddressChange}
              required
            />
            <input
              type="text"
              name="district"
              placeholder="Quận/Huyện"
              value={address.district}
              onChange={handleAddressChange}
              required
            />
          </section>

          {/* Vận chuyển */}
          <section>
            <h2>🚚 Vận Chuyển</h2>
            <div>
              <label>Cân nặng (kg):</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 1)}
                min="0.5"
                step="0.5"
              />
            </div>
            <button type="button" onClick={handleCalculateShipping}>
              Tính phí vận chuyển
            </button>
            {shippingFee > 0 && (
              <p>Phí vận chuyển: {formatPrice(shippingFee)}</p>
            )}
          </section>

          {/* Voucher */}
          <section>
            <h2>🎟️ Mã Giảm Giá</h2>
            <div className="voucher-group">
              <input
                type="text"
                placeholder="Nhập mã giảm giá"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
              />
              <button type="button" onClick={handleValidateVoucher}>
                Áp dụng
              </button>
            </div>
            {discountAmount > 0 && (
              <p className="discount">
                Giảm giá: {formatPrice(discountAmount)}
              </p>
            )}
          </section>

          {/* Thanh toán */}
          <section>
            <h2>💰 Phương Thức Thanh Toán</h2>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="credit_card">Thẻ tín dụng</option>
              <option value="bank_transfer">Chuyển khoản</option>
              <option value="cash_on_delivery">Thanh toán khi nhận</option>
            </select>
          </section>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Đang xử lý...' : '✅ Hoàn Tất Đơn Hàng'}
          </button>
        </form>

        {/* Tóm tắt đơn hàng */}
        <div className="order-summary">
          <h2>📋 Tóm Tắt</h2>
          <div className="summary-item">
            <span>Tạm tính:</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="summary-item">
            <span>Vận chuyển:</span>
            <span>{formatPrice(shippingFee)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="summary-item discount-row">
              <span>Giảm giá:</span>
              <span>-{formatPrice(discountAmount)}</span>
            </div>
          )}
          <div className="summary-total">
            <span>Tổng cộng:</span>
            <span>{formatPrice(finalPrice)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

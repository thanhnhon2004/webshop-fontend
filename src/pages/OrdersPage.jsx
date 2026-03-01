import React, { useState, useEffect } from 'react';
import { orderAPI } from '../services/api';
import { formatPrice, formatDate } from '../utils/helpers';
import { getUser } from '../utils/auth';
import './OrdersPage.css';

export default function OrdersPage() {
  const user = getUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchOrders = async (start = '', end = '') => {
    setLoading(true);
    try {
      const { data } = await orderAPI.getUserOrders(user._id, {
        startDate: start || undefined,
        endDate: end || undefined,
      });
      setOrders(data.data?.items || data.data || []);
    } catch (err) {
      console.error('Lỗi khi lấy đơn hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) fetchOrders();
  }, []);

  const handleFilter = () => fetchOrders(startDate, endDate);

  const openDetail = async (orderId) => {
    setDetailLoading(true);
    try {
      const { data } = await orderAPI.getDetail(user._id, orderId);
      setSelectedOrder(data.data);
    } catch (err) {
      console.error('Lỗi khi lấy chi tiết đơn:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => setSelectedOrder(null);

  return (
    <div className="orders-container">
      <h1>📦 Lịch Sử Đơn Hàng</h1>

      <div className="filters">
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <button onClick={handleFilter}>🔍 Lọc</button>
      </div>

      {loading ? (
        <p>Đang tải...</p>
      ) : orders.length === 0 ? (
        <p className="empty">Chưa có đơn hàng</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card" onClick={() => openDetail(order._id)}>
              <div className="order-header">
                <span className="order-code">{order.orderCode}</span>
                <span className={`status ${order.status}`}>{order.status}</span>
              </div>
              <div className="order-details">
                <p>
                  <strong>Ngày:</strong> {formatDate(order.createdAt)}
                </p>
                <p>
                  <strong>Địa chỉ:</strong> {order.shippingAddress?.address}, {order.shippingAddress?.district}, {order.shippingAddress?.province}
                </p>
              </div>
              <div className="order-total">
                <div>
                  <span>Tổng cộng:</span>
                  <span>{formatPrice(order.finalPrice)}</span>
                </div>
                <div className="order-payment">
                  <span>
                    💳 {order.paymentMethod} - {order.paymentStatus}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="order-modal-overlay" onClick={closeDetail}>
          <div className="order-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeDetail}>
              ×
            </button>
            <h3>Đơn hàng {selectedOrder.orderCode}</h3>
            {detailLoading ? (
              <p>Đang tải chi tiết...</p>
            ) : (
              <>
                <p><strong>Ngày:</strong> {formatDate(selectedOrder.createdAt)}</p>
                <p><strong>Trạng thái:</strong> {selectedOrder.status}</p>
                <p>
                  <strong>Địa chỉ:</strong> {selectedOrder.shippingAddress?.address}, {selectedOrder.shippingAddress?.district}, {selectedOrder.shippingAddress?.province}
                </p>
                <div className="order-items">
                  <strong>Sản phẩm:</strong>
                  <ul>
                    {selectedOrder.items?.map((item, idx) => (
                      <li key={idx}>
                        {item.productName} x{item.quantity} = {formatPrice(item.subtotal)}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="order-total">
                  <div>
                    <span>Tạm tính:</span>
                    <span>{formatPrice(selectedOrder.totalPrice)}</span>
                  </div>
                  <div>
                    <span>Phí ship:</span>
                    <span>{formatPrice(selectedOrder.shippingFee || 0)}</span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div>
                      <span>Giảm giá:</span>
                      <span>-{formatPrice(selectedOrder.discountAmount)}</span>
                    </div>
                  )}
                  <div className="final">
                    <span>Tổng cộng:</span>
                    <span>{formatPrice(selectedOrder.finalPrice)}</span>
                  </div>
                </div>
                <div className="order-payment">
                  <span>
                    💳 {selectedOrder.paymentMethod} - {selectedOrder.paymentStatus}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
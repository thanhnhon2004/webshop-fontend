// Tính tổng tiền giỏ hàng
export const calculateCartTotal = (items) => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

// Tính giá cuối (sau ship và discount)
export const calculateFinalPrice = (totalPrice, shippingFee, discountAmount) => {
  return Math.max(0, totalPrice + shippingFee - discountAmount);
};

// Format tiền VND
export const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
};

// Format ngày
export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('vi-VN');
};

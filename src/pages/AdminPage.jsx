import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiClient } from '../services/api';
  // Modal update sản phẩm
import {
  productAPI,
  voucherAPI,
  shippingAPI,
  orderAPI,
  userAdminAPI,
  authAPI,
} from '../services/api';
import './AdminPage.css';

export default function AdminPage() {
  const [editProduct, setEditProduct] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', price: '', image: '', stock: '', category: '' });

  const openEditModal = (product) => {
    setEditProduct(product);
    setEditForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      image: product.image || '',
      stock: product.stock || '',
      category: product.category || '',
    });
  };

  const closeEditModal = () => {
    setEditProduct(null);
    setEditForm({ name: '', description: '', price: '', image: '', stock: '', category: '' });
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    resetStatus();
    if (!editProduct) return;
    try {
      await productAPI.update(editProduct._id, {
        name: editForm.name,
        description: editForm.description,
        price: Number(editForm.price),
        image: editForm.image,
        stock: Number(editForm.stock),
        category: editForm.category,
      });
      setMessage('Cập nhật sản phẩm thành công');
      setProducts((prev) => prev.map((p) => p._id === editProduct._id ? { ...p, ...editForm, price: Number(editForm.price), stock: Number(editForm.stock) } : p));
      closeEditModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật sản phẩm thất bại');
    }
  };
  const [tab, setTab] = useState('orders');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [shippings, setShippings] = useState([]);

  // Dashboard stats
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
  });

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '', // sẽ lưu url sau khi upload
    stock: '',
    category: '',
  });

  const [voucherForm, setVoucherForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    maxUses: '',
    expiryDate: '',
    minOrderAmount: '',
    categories: '',
  });

  const [shippingForm, setShippingForm] = useState({
    province: '',
    district: '',
    baseFee: '',
    perKgFee: '',
    estimatedDays: '',
  });

  const [orderFilter, setOrderFilter] = useState({ startDate: '', endDate: '' });

  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [userMessage, setUserMessage] = useState('');
  const [userError, setUserError] = useState('');

  const resetStatus = () => {
    setMessage('');
    setError('');
  };

  useEffect(() => {
    loadTab(tab);
  }, [tab]);

  const loadTab = async (currentTab) => {
    resetStatus();
    setLoading(true);
    try {
      if (currentTab === 'orders') {
        const { data } = await orderAPI.adminGetAll({ limit: 100 });
        const ordersList = data.data?.items || data.data || [];
        setOrders(ordersList);
        // Calculate stats
        const pending = ordersList.filter(o => o.status === 'pending').length;
        const completed = ordersList.filter(o => o.status === 'completed').length;
        const revenue = ordersList.reduce((sum, o) => sum + (o.finalPrice || 0), 0);
        setStats({
          totalOrders: ordersList.length,
          pendingOrders: pending,
          completedOrders: completed,
          totalRevenue: revenue,
        });
      }
      if (currentTab === 'products') {
        const { data } = await productAPI.getAll({ limit: 100 });
        setProducts(data.data?.items || data.data || []);
      }
      if (currentTab === 'users') {
        const { data } = await userAdminAPI.list({ limit: 100 });
        setUsers(data.data?.items || data.data || []);
      }
      if (currentTab === 'vouchers') {
        const { data } = await voucherAPI.listAdmin();
        setVouchers(data.data || []);
      }
      if (currentTab === 'shipping') {
        const { data } = await shippingAPI.listAdmin();
        setShippings(data.data || []);
      }
    } catch (err) {
  console.error("Lỗi chi tiết:", err);
  console.error("Response:", err.response);
  console.error("Data:", err.response?.data);
  console.error("Status:", err.response?.status);
  setError(err.response?.data?.message || err.message || 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    resetStatus();
    // Kiểm tra dữ liệu rỗng
    if (!productForm.name.trim() || !productForm.description.trim() || !productForm.price || !productForm.stock || !productForm.category) {
      setError('Vui lòng nhập đầy đủ thông tin sản phẩm!');
      return;
    }
    try {
      await productAPI.create({
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        image: productForm.image,
        stock: Number(productForm.stock),
        category: productForm.category,
      });
      setMessage('Tạo sản phẩm thành công');
      setProductForm({ name: '', description: '', price: '', image: '', stock: '', category: '' });
      loadTab('products');
    } catch (err) {
      setError(err.response?.data?.message || 'Tạo sản phẩm thất bại');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Xóa sản phẩm này?')) return;
    resetStatus();
    try {
      await productAPI.remove(id);
      setMessage('Đã xóa sản phẩm');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Xóa thất bại');
    }
  };

  const handleUpdateStock = async (id, stock) => {
    resetStatus();
    try {
      await productAPI.updateStock(id, { stock: Number(stock) });
      setMessage('Cập nhật tồn kho thành công');
      setProducts((prev) => prev.map((p) => (p._id === id ? { ...p, stock } : p)));
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật tồn kho thất bại');
    }
  };

  const handleVoucherSubmit = async (e) => {
    e.preventDefault();
    resetStatus();
    // Kiểm tra dữ liệu rỗng
    if (!voucherForm.code.trim() || !voucherForm.discountType || !voucherForm.discountValue || !voucherForm.maxUses || !voucherForm.expiryDate) {
      setError('Vui lòng nhập đầy đủ thông tin voucher!');
      return;
    }
    try {
      await voucherAPI.createAdmin({
        code: voucherForm.code,
        discountType: voucherForm.discountType,
        discountValue: Number(voucherForm.discountValue),
        maxUses: Number(voucherForm.maxUses),
        expiryDate: voucherForm.expiryDate,
        minOrderAmount: Number(voucherForm.minOrderAmount || 0),
        categories: voucherForm.categories
          ? voucherForm.categories.split(',').map((c) => c.trim()).filter(Boolean)
          : [],
      });
      setMessage('Tạo voucher thành công');
      setVoucherForm({
        code: '',
        discountType: 'percentage',
        discountValue: '',
        maxUses: '',
        expiryDate: '',
        minOrderAmount: '',
        categories: '',
      });
      loadTab('vouchers');
    } catch (err) {
      setError(err.response?.data?.message || 'Tạo voucher thất bại');
    }
  };

  const handleDeleteVoucher = async (id) => {
    if (!window.confirm('Xóa voucher này?')) return;
    resetStatus();
    try {
      await voucherAPI.deleteAdmin(id);
      setMessage('Đã xóa voucher');
      setVouchers((prev) => prev.filter((v) => v._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Xóa thất bại');
    }
  };

  const handleShippingSubmit = async (e) => {
    e.preventDefault();
    resetStatus();
    // Kiểm tra dữ liệu rỗng
    if (!shippingForm.province.trim() || !shippingForm.district.trim() || !shippingForm.baseFee || !shippingForm.perKgFee || !shippingForm.estimatedDays) {
      setError('Vui lòng nhập đầy đủ thông tin phí vận chuyển!');
      return;
    }
    try {
      await shippingAPI.createAdmin({
        province: shippingForm.province,
        district: shippingForm.district,
        baseFee: Number(shippingForm.baseFee),
        perKgFee: Number(shippingForm.perKgFee),
        estimatedDays: Number(shippingForm.estimatedDays),
      });
      setMessage('Tạo phí vận chuyển thành công');
      setShippingForm({ province: '', district: '', baseFee: '', perKgFee: '', estimatedDays: '' });
      loadTab('shipping');
    } catch (err) {
      setError(err.response?.data?.message || 'Tạo phí vận chuyển thất bại');
    }
  };

  const handleOrderFilter = async () => {
    resetStatus();
    setLoading(true);
    try {
      const { data } = await orderAPI.adminGetAll({
        startDate: orderFilter.startDate || undefined,
        endDate: orderFilter.endDate || undefined,
        limit: 50,
      });
      setOrders(data.data?.items || data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể lọc đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    resetStatus();
    try {
      await orderAPI.adminUpdateStatus(orderId, { status });
      setMessage('Cập nhật trạng thái đơn hàng thành công');
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật trạng thái thất bại');
    }
  };
  const handleLockUser = async (userId, isLocked) => {
    resetStatus();
    try {
      await userAdminAPI.lockToggle(userId, isLocked);
      setMessage(isLocked ? 'Đã khóa tài khoản' : 'Đã mở khóa');
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isLocked } : u)));
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật trạng thái người dùng thất bại');
    }
  };

  const [editUser, setEditUser] = useState(null);
  const [editUserRole, setEditUserRole] = useState('user');

  const openEditUserRoleModal = (user) => {
    setEditUser(user);
    setEditUserRole(user.role || 'user');
  };
  const closeEditUserRoleModal = () => {
    setEditUser(null);
    setEditUserRole('user');
  };
  const handleUpdateUserRole = async (e) => {
    e.preventDefault();
    try {
      await userAdminAPI.updateRole(editUser._id, editUserRole);
      setUsers((prev) => prev.map((u) => u._id === editUser._id ? { ...u, role: editUserRole } : u));
      closeEditUserRoleModal();
    } catch (err) {
      alert('Cập nhật phân quyền thất bại: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserMessage('');
    setUserError('');
    // Kiểm tra dữ liệu rỗng
    if (!newUserForm.name.trim() || !newUserForm.email.trim() || !newUserForm.password.trim()) {
      setUserError('Vui lòng nhập đầy đủ thông tin tài khoản!');
      return;
    }
    try {
      await authAPI.adminCreateUser({
        name: newUserForm.name,
        email: newUserForm.email,
        password: newUserForm.password,
        role: newUserForm.role,
      });
      setUserMessage('Tạo tài khoản thành công');
      setNewUserForm({ name: '', email: '', password: '', role: 'user' });
      loadTab('users');
    } catch (err) {
      console.error('Tạo tài khoản lỗi:', err, err.response?.data);
      setUserError(err.response?.data?.message || 'Tạo tài khoản thất bại');
    }
  };
  const renderProducts = () => (
    <div className="content-section">
      <div className="section-header">
        <h2>📦 Quản lý Sản phẩm</h2>
      </div>

      <form className="admin-form">
        <div className="form-grid">
          <div className="form-group">
            <label >Tên sản phẩm</label>
            <input
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              placeholder="Nhập tên sản phẩm..."
              required
            />
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <textarea
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              placeholder="Mô tả sản phẩm..."
              rows={2}
              required
            />
          </div>
          <div className="form-group">
            <label>Giá (₫)</label>
            <input
              type="number"
              value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
              placeholder="0"
              min="0"
              required
            />
          </div>
          <div className="form-group">
            <label>Ảnh sản phẩm</label>
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const formData = new FormData();
                formData.append('file', file);
                try {
                  // Gọi API upload ảnh
                  const res = await apiClient.post('/upload/product-image', formData);
                  const imageUrl = res.data?.image; // Lấy đúng trường image từ backend
                  setProductForm((prev) => ({ ...prev, image: imageUrl }));
                } catch (err) {
                  alert('Lỗi upload ảnh: ' + (err.response?.data?.message || err.message));
                }
              }}
            />
            {productForm.image && (
              <img src={productForm.image} alt="preview" style={{ maxWidth: 120, marginTop: 8 }} />
            )}
          </div>
          <div className="form-group">
            <label>Tồn kho</label>
            <input
              type="number"
              value={productForm.stock}
              onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
              placeholder="0"
              min="0"
              required
            />
          </div>
          <div className="form-group">
            <label>Loại sản phẩm</label>
            <select
              value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
              required
            >
              <option value="">Chọn loại sản phẩm</option>
              <option value="Mô hình">Mô hình</option>
              <option value="Figrue">Figrue</option>
              <option value="Poster">Poster</option>
              <option value="Phụ kiện">Phụ kiện</option>
            </select>
          </div>
          {/* Đã xóa trường Champion */}
        </div>
        <button className="btn-primary" type="button" onClick={handleProductSubmit}>
          ➕ Thêm sản phẩm
        </button>
      </form>
      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Danh sách sản phẩm</h3>
      {loading ? (
        <div className="loading">Đang tải...</div>
      ) : (
        <div className="products-table">
          <div className="table-header">
            <div>Ảnh</div>
            <div>Tên sản phẩm</div>
            <div>Mô tả</div>
            <div>Loại</div>
            <div>Giá</div>
            <div>Tồn kho</div>
            <div>Hành động</div>
          </div>
          {products.map((p) => (
            <div key={p._id} className="table-row" style={{ gridTemplateColumns: '100px 1fr 2fr 1fr 1fr 1fr 1fr' }}>
              <div>
                {p.image && <img src={p.image} alt={p.name} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }} />}
              </div>
              <div>{p.name}</div>
              <div style={{ maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.description}</div>
              <div>{p.category}</div>
              <div className="cell-price">{p.price?.toLocaleString()}₫</div>
              <div>
                <input
                  type="number"
                  defaultValue={p.stock}
                  min="0"
                  style={{ width: '100px', padding: '8px', borderRadius: '6px', border: '1px solid #e2e8f0' }}
                  onBlur={(e) => handleUpdateStock(p._id, e.target.value)}
                />
              </div>
              <div className='abc'>
                <button className="action-btn edit" onClick={() => openEditModal(p)}>
                  ✏️ Sửa
                </button>
                <button className="action-btn delete" onClick={() => handleDeleteProduct(p._id)}>
                  🗑️ Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal chỉnh sửa sản phẩm */}
      {editProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Chỉnh sửa sản phẩm</h3>
            <form className="admin-form" onSubmit={handleEditProduct}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Tên sản phẩm</label>
                  <input
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Giá (₫)</label>
                  <input
                    type="number"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Tồn kho</label>
                  <input
                    type="number"
                    value={editForm.stock}
                    onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Loại sản phẩm</label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    required
                  >
                    <option value="">Chọn loại sản phẩm</option>
                    <option value="Mô hình">Mô hình</option>
                    <option value="Figrue">Figrue</option>
                    <option value="Poster">Poster</option>
                    <option value="Phụ kiện">Phụ kiện</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Mô tả</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Mô tả sản phẩm..."
                    rows={2}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Ảnh sản phẩm</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      const formData = new FormData();
                      formData.append('file', file);
                      try {
                        const res = await apiClient.post('/upload/product-image', formData);
                        const imageUrl = res.data?.data?.url;
                        setEditForm((prev) => ({ ...prev, image: imageUrl }));
                      } catch (err) {
                        alert('Lỗi upload ảnh: ' + (err.response?.data?.message || err.message));
                      }
                    }}
                  />
                  {editForm.image && (
                    <img src={editForm.image} alt="preview" style={{ maxWidth: 120, marginTop: 8 }} />
                  )}
                </div>
                {/* Đã xóa trường Champion trong modal sửa */}
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button className="btn-primary" type="submit">Lưu</button>
                <button className="btn-secondary" type="button" onClick={closeEditModal}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  const renderOrders = () => (
    <div className="content-section">
      <div className="section-header">
        <h2>📦 Quản lý Đơn hàng</h2>
        <button className="export-btn">⬇️ Xuất dữ liệu</button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card success">
          <div className="stat-icon">✓</div>
          <div className="stat-content">
            <div className="stat-number">{stats.completedOrders}</div>
            <div className="stat-label">Đã hoàn thành</div>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">⏱</div>
          <div className="stat-content">
            <div className="stat-number">{stats.pendingOrders}</div>
            <div className="stat-label">Đang xử lý</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-number">{stats.totalOrders}</div>
            <div className="stat-label">Tổng đơn hôm nay</div>
          </div>
        </div>
        <div className="stat-card info">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <div className="stat-number">{stats.totalRevenue.toLocaleString()}₫</div>
            <div className="stat-label">Tổng doanh thu</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <input
          type="date"
          value={orderFilter.startDate}
          onChange={(e) => setOrderFilter({ ...orderFilter, startDate: e.target.value })}
          placeholder="Từ ngày"
        />
        <input
          type="date"
          value={orderFilter.endDate}
          onChange={(e) => setOrderFilter({ ...orderFilter, endDate: e.target.value })}
          placeholder="Đến ngày"
        />
        <button className="filter-btn" onClick={handleOrderFilter}>🔍 Lọc</button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading">Đang tải...</div>
      ) : (
        <div className="orders-table">
          <div className="table-header">
            <div>Ngày & Giờ</div>
            <div>Khách hàng</div>
            <div>Sản phẩm</div>
            <div>Trạng thái</div>
          </div>
          {orders.map((order) => (
            <div key={order._id} className="table-row">
              <div className="cell-date">
                📅 {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                <br />
                <small>{new Date(order.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</small>
              </div>
              <div className="cell-customer">
                <div className="avatar">{order.user?.name?.charAt(0) || 'A'}</div>
                <div>
                  <div className="name">{order.user?.role === 'admin' ? 'admin' : order.user?.name || 'Ẩn danh'}</div>
                  <small>{order.user?.email}</small>
                </div>
              </div>
              <div className="cell-products">
                <div className="product-count">
                  {order.items?.length || 0}/{order.items?.reduce((sum, i) => sum + i.quantity, 0)} sản phẩm
                </div>
              </div>
              <div className="cell-status">
                <select
                  defaultValue={order.status}
                  onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                  className={`status-select status-${order.status}`}
                >
                  <option value="pending">⏱ Chờ xác nhận</option>
                  <option value="confirmed">✔️ Đã xác nhận</option>
                  <option value="shipping">🚚 Đang giao</option>
                  <option value="delivered">✓ Đã giao</option>
                  <option value="cancelled">✕ Đã hủy</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderUsers = () => (
    <div className="content-section">
      <div className="section-header">
        <h2>👥 Quản lý Người dùng</h2>
      </div>

      <form className="admin-form" onSubmit={handleCreateUser} style={{ marginBottom: 24 }}>
        <div className="form-grid">
          <div className="form-group">
            <label>Tên</label>
            <input value={newUserForm.name} onChange={e => setNewUserForm({ ...newUserForm, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={newUserForm.email} onChange={e => setNewUserForm({ ...newUserForm, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Mật khẩu</label>
            <input type="password" value={newUserForm.password} onChange={e => setNewUserForm({ ...newUserForm, password: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Phân quyền</label>
            <select value={newUserForm.role} onChange={e => setNewUserForm({ ...newUserForm, role: e.target.value })} required>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <button className="btn-primary" type="submit">➕ Tạo tài khoản</button>
        {userMessage && <div className="alert alert-success">{userMessage}</div>}
        {userError && <div className="alert alert-error">{userError}</div>}
      </form>

      {loading ? (
        <div className="loading">Đang tải...</div>
      ) : (
        <div className="users-table">
          <div className="table-header">
            <div>Người dùng</div>
            <div>Email</div>
            <div>Phân quyền</div>
            <div>Trạng thái</div>
            <div>Hành động</div>
          </div>
          {users.map((u) => (
            <div key={u._id} className="table-row">
              <div className="cell-user">
                <div className="avatar">{u.name?.charAt(0)}</div>
                <div className="name">{u.name}</div>
              </div>
              <div>{u.email}</div>
              <div>
                <span className={`badge ${u.role === 'admin' ? 'badge-info' : 'badge-default'}`}>{u.role}</span>
              </div>
              <div>
                <span className={`badge ${u.isLocked ? 'badge-danger' : 'badge-success'}`}>
                  {u.isLocked ? '🔒 Khóa' : '✓ Hoạt động'}
                </span>
              </div>
              <div className='abc'>
                <button className="action-btn edit" onClick={() => openEditUserRoleModal(u)}>
                  🛡️ Sửa quyền
                </button>
                <button className={`action-btn ${u.isLocked ? 'unlock' : 'lock'}`} onClick={() => handleLockUser(u._id, !u.isLocked)}>
                  {u.isLocked ? '🔓 Mở khóa' : '🔒 Khóa'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Phân quyền tài khoản</h3>
            <form className="admin-form" onSubmit={handleUpdateUserRole}>
              <div className="form-group">
                <label>Phân quyền</label>
                <select value={editUserRole} onChange={e => setEditUserRole(e.target.value)} required>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button className="btn-primary" type="submit">Lưu</button>
                <button className="btn-secondary" type="button" onClick={closeEditUserRoleModal}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  // Modal sửa voucher
  const [editVoucher, setEditVoucher] = useState(null);
  const [editVoucherForm, setEditVoucherForm] = useState({ discountValue: '', maxUses: '', expiryDate: '', description: '' });
  const openEditVoucherModal = (voucher) => {
    setEditVoucher(voucher);
    setEditVoucherForm({
      discountValue: voucher.discountValue || '',
      maxUses: voucher.maxUses || '',
      expiryDate: voucher.expiryDate ? voucher.expiryDate.slice(0, 10) : '',
      description: voucher.description || '',
    });
  };
  const closeEditVoucherModal = () => {
    setEditVoucher(null);
    setEditVoucherForm({ discountValue: '', maxUses: '', expiryDate: '', description: '' });
  };
  const handleEditVoucher = async (e) => {
    e.preventDefault();
    try {
      await voucherAPI.updateAdmin(editVoucher._id, {
        discountValue: Number(editVoucherForm.discountValue),
        maxUses: Number(editVoucherForm.maxUses),
        expiryDate: editVoucherForm.expiryDate,
        description: editVoucherForm.description,
      });
      setMessage('Cập nhật voucher thành công');
      closeEditVoucherModal();
      loadTab('vouchers');
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật voucher thất bại');
    }
  };
  const renderVouchers = () => (
    <div className="content-section">
      <div className="section-header">
        <h2>🎟️ Quản lý Voucher</h2>
      </div>

      <form className="admin-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Mã voucher</label>
            <input 
              value={voucherForm.code} 
              onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value })}
              placeholder="VOU2025..."
            />
          </div>
          <div className="form-group">
            <label>Loại giảm</label>
            <select 
              value={voucherForm.discountType} 
              onChange={(e) => setVoucherForm({ ...voucherForm, discountType: e.target.value })}
            >
              <option value="percentage">Phần trăm (%)</option>
              <option value="fixed">Cố định (₫)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Giá trị giảm</label>
            <input 
              type="number" 
              value={voucherForm.discountValue} 
              onChange={(e) => setVoucherForm({ ...voucherForm, discountValue: e.target.value })}
              min="0"
              placeholder="0"
            />
          </div>
          <div className="form-group">
            <label>Số lượt tối đa</label>
            <input 
              type="number" 
              value={voucherForm.maxUses} 
              onChange={(e) => setVoucherForm({ ...voucherForm, maxUses: e.target.value })}
              min="1"
              placeholder="100"
            />
          </div>
          <div className="form-group">
            <label>Đơn tối thiểu (₫)</label>
            <input 
              type="number" 
              value={voucherForm.minOrderAmount} 
              onChange={(e) => setVoucherForm({ ...voucherForm, minOrderAmount: e.target.value })}
              min="0"
              placeholder="0"
            />
          </div>
          <div className="form-group">
            <label>Hạn sử dụng</label>
            <input 
              type="date" 
              value={voucherForm.expiryDate} 
              onChange={(e) => setVoucherForm({ ...voucherForm, expiryDate: e.target.value })}
            />
          </div>
        </div>
        <button className="btn-primary" type="button" onClick={handleVoucherSubmit}>
          ➕ Tạo voucher
        </button>
      </form>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Danh sách voucher</h3>
      {loading ? (
        <div className="loading">Đang tải...</div>
      ) : (
        <div className="vouchers-table">
          <div className="table-header">
            <div>Mã voucher</div>
            <div>Loại</div>
            <div>Giá trị</div>
            <div>Số lượt</div>
            <div>Hạn dùng</div>
            <div>Hành động</div>
          </div>
          {vouchers.map((v) => (
            <div key={v._id} className="table-row" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr' }}>
              <div className="voucher-code">{v.code}</div>
              <div>{v.discountType === 'percentage' ? '%' : '₫'}</div>
              <div className="cell-price">{v.discountValue}</div>
              <div>{v.maxUses}</div>
              <div>{new Date(v.expiryDate).toLocaleDateString('vi-VN')}</div>
              <div>
                <button className="action-btn edit" onClick={() => openEditVoucherModal(v)}>
                  ✏️ Sửa
                </button>
                <button className="action-btn delete" onClick={() => handleDeleteVoucher(v._id)}>
                  🗑️ Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal sửa voucher */}
      {editVoucher && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Chỉnh sửa voucher</h3>
            <form className="admin-form" onSubmit={handleEditVoucher}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Giá trị giảm</label>
                  <input
                    type="number"
                    value={editVoucherForm.discountValue}
                    onChange={e => setEditVoucherForm({ ...editVoucherForm, discountValue: e.target.value })}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Số lượt tối đa</label>
                  <input
                    type="number"
                    value={editVoucherForm.maxUses}
                    onChange={e => setEditVoucherForm({ ...editVoucherForm, maxUses: e.target.value })}
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Hạn sử dụng</label>
                  <input
                    type="date"
                    value={editVoucherForm.expiryDate}
                    onChange={e => setEditVoucherForm({ ...editVoucherForm, expiryDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Mô tả</label>
                  <input
                    value={editVoucherForm.description}
                    onChange={e => setEditVoucherForm({ ...editVoucherForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button className="btn-primary" type="submit">Lưu</button>
                <button className="btn-secondary" type="button" onClick={closeEditVoucherModal}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  // Modal sửa phí vận chuyển
  const [editShipping, setEditShipping] = useState(null);
  const [editShippingForm, setEditShippingForm] = useState({ province: '', district: '', baseFee: '', perKgFee: '', estimatedDays: '', isDelivered: false });
  const openEditShippingModal = (shipping) => {
    setEditShipping(shipping);
    setEditShippingForm({
      province: shipping.province || '',
      district: shipping.district || '',
      baseFee: shipping.baseFee || '',
      perKgFee: shipping.perKgFee || '',
      estimatedDays: shipping.estimatedDays || '',
      isDelivered: shipping.isDelivered || false,
    });
  };
  const closeEditShippingModal = () => {
    setEditShipping(null);
    setEditShippingForm({ province: '', district: '', baseFee: '', perKgFee: '', estimatedDays: '', isDelivered: false });
  };
  const handleEditShipping = async (e) => {
    e.preventDefault();
    try {
      await shippingAPI.updateAdmin(editShipping._id, {
        province: editShippingForm.province,
        district: editShippingForm.district,
        baseFee: Number(editShippingForm.baseFee),
        perKgFee: Number(editShippingForm.perKgFee),
        estimatedDays: Number(editShippingForm.estimatedDays),
        isDelivered: Boolean(editShippingForm.isDelivered),
      });
      setMessage('Cập nhật phí vận chuyển thành công');
      closeEditShippingModal();
      loadTab('shipping');
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật phí vận chuyển thất bại');
    }
  };
  const handleDeleteShipping = async (id) => {
    if (!window.confirm('Xóa phí vận chuyển này?')) return;
    try {
      await shippingAPI.deleteAdmin(id);
      setMessage('Đã xóa phí vận chuyển');
      loadTab('shipping');
    } catch (err) {
      setError(err.response?.data?.message || 'Xóa phí vận chuyển thất bại');
    }
  };
  const renderShipping = () => (
    <div className="content-section">
      <div className="section-header">
        <h2>🚚 Quản lý Phí vận chuyển</h2>
      </div>

      <form className="admin-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Tỉnh/Thành phố</label>
            <input 
              value={shippingForm.province} 
              onChange={(e) => setShippingForm({ ...shippingForm, province: e.target.value })}
              placeholder="TP. Hồ Chí Minh"
            />
          </div>
          <div className="form-group">
            <label>Quận/Huyện</label>
            <input 
              value={shippingForm.district} 
              onChange={(e) => setShippingForm({ ...shippingForm, district: e.target.value })}
              placeholder="Quận 1"
            />
          </div>
          <div className="form-group">
            <label>Phí cơ bản (₫)</label>
            <input 
              type="number" 
              value={shippingForm.baseFee} 
              onChange={(e) => setShippingForm({ ...shippingForm, baseFee: e.target.value })}
              min="0"
              placeholder="30000"
            />
          </div>
          <div className="form-group">
            <label>Phí / kg (₫)</label>
            <input 
              type="number" 
              value={shippingForm.perKgFee} 
              onChange={(e) => setShippingForm({ ...shippingForm, perKgFee: e.target.value })}
              min="0"
              placeholder="5000"
            />
          </div>
          <div className="form-group">
            <label>Ngày giao dự kiến</label>
            <input 
              type="number" 
              value={shippingForm.estimatedDays} 
              onChange={(e) => setShippingForm({ ...shippingForm, estimatedDays: e.target.value })}
              min="1"
              placeholder="3"
            />
          </div>
        </div>
        <button className="btn-primary" type="button" onClick={handleShippingSubmit}>
          ➕ Thêm phí vận chuyển
        </button>
      </form>

      <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Danh sách phí vận chuyển</h3>
      {loading ? (
        <div className="loading">Đang tải...</div>
      ) : (
        <div className="shipping-table">
          <div className="table-header">
            <div>Tỉnh/Thành</div>
            <div>Quận/Huyện</div>
            <div>Phí cơ bản</div>
            <div>Phí / kg</div>
            <div>Ngày giao</div>
            <div>Trạng thái</div>
            <div>Hành động</div>
          </div>
          {shippings.map((s) => (
            <div key={s._id} className="table-row" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr 1fr' }}>
              <div>{s.province}</div>
              <div>{s.district}</div>
              <div className="cell-price">{s.baseFee?.toLocaleString()}₫</div>
              <div className="cell-price">{s.perKgFee?.toLocaleString()}₫</div>
              <div>{s.estimatedDays} ngày</div>
              <div>
                <span className={`badge ${s.isDelivered ? 'badge-success' : 'badge-warning'}`}>
                  {s.isDelivered ? 'Đã giao xong' : 'Đang giao'}
                </span>
              </div>
              <div>
                <button className="action-btn edit" onClick={() => openEditShippingModal(s)}>
                  ✏️ Sửa
                </button>
                {s.isDelivered && (
                  <button className="action-btn delete" onClick={() => handleDeleteShipping(s._id)}>
                    🗑️ Xóa
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal sửa phí vận chuyển */}
      {editShipping && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Chỉnh sửa phí vận chuyển</h3>
            <form className="admin-form" onSubmit={handleEditShipping}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Tỉnh/Thành phố</label>
                  <input
                    value={editShippingForm.province}
                    onChange={e => setEditShippingForm({ ...editShippingForm, province: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Quận/Huyện</label>
                  <input
                    value={editShippingForm.district}
                    onChange={e => setEditShippingForm({ ...editShippingForm, district: e.target.value })}
                    required
                  />
                  </div>
                <div className="form-group">
                  <label>Phí cơ bản (₫)</label>
                  <input
                    type="number"
                    value={editShippingForm.baseFee}
                    onChange={e => setEditShippingForm({ ...editShippingForm, baseFee: e.target.value })}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phí / kg (₫)</label>
                  <input
                    type="number"
                    value={editShippingForm.perKgFee}
                    onChange={e => setEditShippingForm({ ...editShippingForm, perKgFee: e.target.value })}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Ngày giao dự kiến</label>
                  <input
                    type="number"
                    value={editShippingForm.estimatedDays}
                    onChange={e => setEditShippingForm({ ...editShippingForm, estimatedDays: e.target.value })}
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Trạng thái giao hàng</label>
                  <select
                    value={editShippingForm.isDelivered ? 'true' : 'false'}
                    onChange={e => setEditShippingForm({ ...editShippingForm, isDelivered: e.target.value === 'true' })}
                  >
                    <option value="false">Đang giao</option>
                    <option value="true">Đã giao xong</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button className="btn-primary" type="submit">Lưu</button>
                <button className="btn-secondary" type="button" onClick={closeEditShippingModal}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h3>🎮 LOL Admin</h3>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? '✕' : '☰'}
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${tab === 'orders' ? 'active' : ''}`}
            onClick={() => setTab('orders')}
          >
            📦 Đơn hàng
          </button>
          <button
            className={`nav-item ${tab === 'products' ? 'active' : ''}`}
            onClick={() => setTab('products')}
          >
            🎯 Sản phẩm
          </button>
          <button
            className={`nav-item ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            👥 Người dùng
          </button>
          <button
            className={`nav-item ${tab === 'vouchers' ? 'active' : ''}`}
            onClick={() => setTab('vouchers')}
          >
            🎟️ Voucher
          </button>
          <button
            className={`nav-item ${tab === 'shipping' ? 'active' : ''}`}
            onClick={() => setTab('shipping')}
          >
            🚚 Vận chuyển
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div className="header-left">
            <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              ☰
            </button>
            <h1>Bảng điều khiển</h1>
          </div>
          <div className="header-right">
            <span className="user-info">👤 Quản trị viên</span>
          </div>
        </header>

        {/* Alerts */}
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Content */}
        {tab === 'orders' && renderOrders()}
        {tab === 'products' && renderProducts()}
        {tab === 'users' && renderUsers()}
        {tab === 'vouchers' && renderVouchers()}
        {tab === 'shipping' && renderShipping()}
      </main>
    </div>
  );
}
# 📊 So Sánh Trước-Sau: Chức Năng Giỏ Hàng

## 1️⃣ API Service (api.js)

### ❌ TRƯỚC (Sai)
```javascript
export const cartAPI = {
  get: () =>
    axios.get(`${API_BASE}/carts`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
  add: (data) =>
    axios.post(`${API_BASE}/carts`, data, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
  update: (productId, data) =>
    axios.put(`${API_BASE}/carts/${productId}`, data, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
  remove: (productId) =>
    axios.delete(`${API_BASE}/carts/${productId}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
};
```

**Vấn đề:**
- ❌ Thiếu userId trong URL
- ❌ Endpoint không khớp với backend
- ❌ GET /carts → Backend không biết user nào
- ❌ POST /carts → Backend yêu cầu /carts/{userId}/add

---

### ✅ SAU (Đúng)
```javascript
export const cartAPI = {
  get: (userId) =>
    axios.get(`${API_BASE}/carts/${userId}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
  add: (userId, data) =>
    axios.post(`${API_BASE}/carts/${userId}/add`, data, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
  update: (userId, productId, data) =>
    axios.put(`${API_BASE}/carts/${userId}/item/${productId}`, data, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
  remove: (userId, productId) =>
    axios.delete(`${API_BASE}/carts/${userId}/item/${productId}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
  clear: (userId) =>
    axios.delete(`${API_BASE}/carts/${userId}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }),
};
```

**Cải thiện:**
- ✅ Tất cả method chấp nhận userId
- ✅ URL khớp với backend endpoints
- ✅ Thêm method clear() cho xóa toàn bộ giỏ
- ✅ Hỗ trợ đầy đủ CRUD operations

---

## 2️⃣ Add to Cart Handler (App.jsx)

### ❌ TRƯỚC (Sai)
```javascript
const handleAddToCart = async (productId, productName, price) => {
  if (!user) {
    setShowLoginModal(true);
    return;
  }
  try {
    await cartAPI.add({ productId, quantity: 1 });
    alert('✅ Đã thêm vào giỏ hàng');
  } catch (err) {
    alert('❌ Lỗi: ' + err.response?.data?.message);
  }
};
```

**Vấn đề:**
- ❌ Không chấp nhận quantity parameter
- ❌ Quantity luôn = 1 (cứng)
- ❌ Không truyền user._id cho cartAPI
- ❌ Không xử lý tường minh lỗi
- ❌ Thông báo không hiển thị chi tiết

---

### ✅ SAU (Đúng)
```javascript
const handleAddToCart = async (productId, productName, price, quantity = 1) => {
  if (!user) {
    setShowLoginModal(true);
    return;
  }
  try {
    await cartAPI.add(user._id, { productId, quantity });  // ← Truyền user._id + quantity
    alert(`✅ Đã thêm ${quantity} ${productName} vào giỏ hàng`);  // ← Thông báo chi tiết
  } catch (err) {
    console.error('Add to cart error:', err);  // ← Log lỗi
    alert('❌ Lỗi: ' + (err.response?.data?.message || 'Không thể thêm vào giỏ hàng'));
  }
};
```

**Cải thiện:**
- ✅ Chấp nhận quantity (mặc định = 1)
- ✅ Truyền user._id cho API
- ✅ Thông báo hiển thị số lượng: "Đã thêm 2 sản phẩm..."
- ✅ Log lỗi để debug
- ✅ Fallback message nếu backend không trả message

---

## 3️⃣ Cart Page - Khởi Tạo (CartPage.jsx)

### ❌ TRƯỚC (Sai)
```javascript
export default function CartPage({ onCheckout, onNavigate }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);

  useEffect(() => {
    fetchCart();  // ← Gọi mà không biết là user nào
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const { data } = await cartAPI.get();  // ← Không truyền userId
      const items = data.data.items || [];
      setCart(items);
      setSelectedItems(items.map(item => item.productId));  // ← Có thể là object
    } catch (err) {
      console.error('Lỗi khi lấy giỏ hàng:', err);
    } finally {
      setLoading(false);
    }
  };
```

**Vấn đề:**
- ❌ Không lấy user từ localStorage
- ❌ fetchCart() không biết là user nào
- ❌ Không xử lý productId là object vs string
- ❌ Gọi API ngay khi component mount (có thể user chưa load)

---

### ✅ SAU (Đúng)
```javascript
import { getUser } from '../utils/auth';

export default function CartPage({ onCheckout, onNavigate }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const user = getUser();  // ← Lấy user từ localStorage

  useEffect(() => {
    if (user) {  // ← Chỉ fetch nếu có user
      fetchCart();
    }
  }, [user]);  // ← Dep array có user

  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await cartAPI.get(user._id);  // ← Truyền user._id
      const items = data.data.items || [];
      setCart(items);
      // ← Xử lý productId là object
      setSelectedItems(items.map(item => item.productId._id || item.productId));
    } catch (err) {
      console.error('Lỗi khi lấy giỏ hàng:', err);
    } finally {
      setLoading(false);
    }
  };
```

**Cải thiện:**
- ✅ Import và lấy user từ localStorage
- ✅ Dependency array có user để refetch khi user thay đổi
- ✅ Kiểm tra user tồn tại trước khi fetch
- ✅ Truyền user._id cho cartAPI.get()
- ✅ Xử lý productId có thể là object hoặc string

---

## 4️⃣ Cart Page - Update Quantity

### ❌ TRƯỚC (Sai)
```javascript
const handleUpdateQuantity = async (productId, newQty) => {
  if (newQty < 1) {
    handleRemoveItem(productId);
    return;
  }
  try {
    await cartAPI.update(productId, { quantity: newQty });  // ← Thiếu userId
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: newQty } : item  // ← Sai so sánh
      )
    );
  } catch (err) {
    alert('Lỗi khi cập nhật giỏ hàng');  // ← Không có chi tiết
  }
};
```

**Vấn đề:**
- ❌ Không truyền user._id
- ❌ So sánh sai: item.productId (object) !== productId (string)
- ❌ Thông báo lỗi không chi tiết

---

### ✅ SAU (Đúng)
```javascript
const handleUpdateQuantity = async (productId, newQty) => {
  if (!user) return;
  if (newQty < 1) {
    handleRemoveItem(productId);
    return;
  }
  try {
    await cartAPI.update(user._id, productId, { quantity: newQty });  // ← Truyền user._id
    setCart((prev) =>
      prev.map((item) => {
        const itemProductId = item.productId._id || item.productId;  // ← Xử lý đúng
        return itemProductId === productId ? { ...item, quantity: newQty } : item;
      })
    );
  } catch (err) {
    console.error('Update cart error:', err);
    alert('Lỗi khi cập nhật giỏ hàng: ' + (err.response?.data?.message || err.message));
  }
};
```

**Cải thiện:**
- ✅ Truyền user._id như tham số đầu tiên
- ✅ Xử lý productId correct: `item.productId._id || item.productId`
- ✅ Thông báo lỗi chi tiết
- ✅ Kiểm tra user tồn tại

---

## 5️⃣ Cart Page - Remove Item

### ❌ TRƯỚC (Sai)
```javascript
const handleRemoveItem = async (productId) => {
  if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
  try {
    await cartAPI.remove(productId);  // ← Thiếu userId
    setCart((prev) => prev.filter((item) => item.productId !== productId));  // ← Sai so sánh
    setSelectedItems((prev) => prev.filter(id => id !== productId));
  } catch (err) {
    alert('Lỗi khi xóa sản phẩm');
  }
};
```

**Vấn đề:**
- ❌ Không truyền user._id
- ❌ So sánh sai: item.productId (object) !== productId (string)

---

### ✅ SAU (Đúng)
```javascript
const handleRemoveItem = async (productId) => {
  if (!user) return;
  if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
  try {
    await cartAPI.remove(user._id, productId);  // ← Truyền user._id
    setCart((prev) => prev.filter((item) => {
      const itemProductId = item.productId._id || item.productId;  // ← Xử lý đúng
      return itemProductId !== productId;
    }));
    setSelectedItems((prev) => prev.filter(id => id !== productId));
  } catch (err) {
    console.error('Remove item error:', err);
    alert('Lỗi khi xóa sản phẩm: ' + (err.response?.data?.message || err.message));
  }
};
```

**Cải thiện:**
- ✅ Truyền user._id
- ✅ So sánh productId correct
- ✅ Thông báo lỗi chi tiết
- ✅ Kiểm tra user tồn tại

---

## 📊 API Endpoint Mapping

### ❌ TRƯỚC (Sai)
```
Frontend                  Backend Endpoint        Status
────────────────────────────────────────────────────────
GET /carts              ← /api/carts/{userId}     ❌ Sai
POST /carts             ← /api/carts/{userId}/add ❌ Sai
PUT /carts/:productId   ← /api/carts/{userId}/item/:productId ❌ Sai
DEL /carts/:productId   ← /api/carts/{userId}/item/:productId ❌ Sai
```

### ✅ SAU (Đúng)
```
Frontend                              Backend Endpoint              Status
────────────────────────────────────────────────────────────────────────────
GET /carts/{userId}                ← /api/carts/{userId}           ✅ Đúng
POST /carts/{userId}/add           ← /api/carts/{userId}/add       ✅ Đúng
PUT /carts/{userId}/item/:productId ← /api/carts/{userId}/item/:productId ✅ Đúng
DEL /carts/{userId}/item/:productId ← /api/carts/{userId}/item/:productId ✅ Đúng
DEL /carts/{userId}                ← /api/carts/{userId}           ✅ Đúng (Mới)
```

---

## 🔄 Request/Response Format

### Add to Cart Request
```javascript
// ✅ SAU (Đúng)
POST /api/carts/{userId}/add
{
  "productId": "507f1f77bcf86cd799439011",
  "quantity": 2
}
```

### Add to Cart Response
```javascript
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439010",
    "items": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "productId": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "LOL Figure",
          "image": "...",
          "category": "Figure",
          "price": 250000
        },
        "quantity": 2,
        "price": 250000
      }
    ],
    "totalItems": 2,
    "totalPrice": 500000
  },
  "message": "Product added to cart"
}
```

---

## ✨ Tóm Tắt Thay Đổi

| Aspect | Trước | Sau | Impact |
|--------|-------|-----|--------|
| **API Endpoint** | GET /carts | GET /carts/{userId} | 🔴 Critical - Không hoạt động |
| **UserId** | ❌ Không truyền | ✅ Truyền lúc nào | 🔴 Critical - 404 Error |
| **Quantity Support** | ❌ Cứng = 1 | ✅ Parameter động | 🟡 Important - Hạn chế |
| **Product ID Handling** | ❌ Không xử lý object | ✅ Xử lý object/string | 🟡 Important - Update fail |
| **Error Handling** | ⚠️ Generic | ✅ Chi tiết | 🟢 Nice to have |
| **User Session** | ❌ Không lấy | ✅ localStorage | 🔴 Critical |

---

## 🎯 Kết Quả Kiểm Tra

```
[✅] CartAPI methods chấp nhận userId
[✅] Endpoints khớp với backend
[✅] Quantity parameter hỗ trợ
[✅] Error handling cải thiện
[✅] ProductId xử lý đúng (object/string)
[✅] User session quản lý đúng
[✅] Thông báo thân thiện
[✅] Console logging để debug
```

# 🔧 Chức Năng Giỏ Hàng (Add to Cart) - Báo Cáo Sửa Chữa

## 📋 Tóm Tắt Vấn Đề
Frontend chưa kết nối đúng với Backend cho chức năng **thêm giỏ hàng**. Các API endpoint được gọi không chính xác, thiếu `userId`, và không hỗ trợ thay đổi số lượng.

---

## 🔍 Các Vấn Đề Tìm Được

### 1. **API Endpoint Mismatch (Không Khớp)**
- **Backend yêu cầu**: `POST /carts/{userId}/add` với payload `{productId, quantity}`
- **Frontend gọi**: `POST /carts` (thiếu userId)
- **Kết quả**: API call thất bại

### 2. **CartAPI Service Không Có UserId**
```javascript
// ❌ CŨ (sai)
export const cartAPI = {
  get: () => axios.get(`${API_BASE}/carts`, ...),
  add: (data) => axios.post(`${API_BASE}/carts`, data, ...),
  update: (productId, data) => axios.put(`${API_BASE}/carts/${productId}`, ...),
  remove: (productId) => axios.delete(`${API_BASE}/carts/${productId}`, ...),
};
```

### 3. **HandleAddToCart Không Hỗ Trợ Quantity**
- ProductsPage và Quick View Modal có thể truyền quantity
- Nhưng App.jsx `handleAddToCart` chỉ nhận `productId, productName, price`
- Quantity luôn được set cứng = 1

### 4. **CartPage Không Lấy UserId Từ Session**
- CartPage không có `user` state nên không thể truyền userId
- Không thể gọi API cart operations

---

## ✅ Các Sửa Chữa Thực Hiện

### **1. Sửa CartAPI Service** ✏️ `FE/src/services/api.js`
```javascript
// ✅ MỚI (đúng)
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

**Thay đổi:**
- ✅ Tất cả method đều nhận `userId` làm tham số đầu tiên
- ✅ URL được xây dựng đúng theo backend: `/carts/{userId}/add`, `/carts/{userId}/item/{productId}`
- ✅ Thêm method `clear()` để xóa toàn bộ giỏ hàng

---

### **2. Cập Nhật HandleAddToCart** ✏️ `FE/src/App.jsx`
```javascript
// ✅ MỚI (đúng)
const handleAddToCart = async (productId, productName, price, quantity = 1) => {
  if (!user) {
    setShowLoginModal(true);
    return;
  }
  try {
    await cartAPI.add(user._id, { productId, quantity });
    alert(`✅ Đã thêm ${quantity} ${productName} vào giỏ hàng`);
  } catch (err) {
    console.error('Add to cart error:', err);
    alert('❌ Lỗi: ' + (err.response?.data?.message || 'Không thể thêm vào giỏ hàng'));
  }
};
```

**Thay đổi:**
- ✅ Thêm tham số `quantity = 1` (mặc định là 1 nếu không truyền)
- ✅ Truyền `user._id` làm tham số đầu tiên cho `cartAPI.add()`
- ✅ Cải thiện thông báo lỗi với `err.response?.data?.message`
- ✅ Thông báo thành công hiển thị số lượng: `Đã thêm 2 sản phẩm...`

---

### **3. Cập Nhật CartPage** ✏️ `FE/src/pages/CartPage.jsx`
```javascript
// ✅ Thêm import
import { getUser } from '../utils/auth';

export default function CartPage({ onCheckout, onNavigate }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const user = getUser();  // ✅ LẤY USER TỪ LOCALSTORAGE

  useEffect(() => {
    if (user) {  // ✅ CHỈ FETCH NẾU CÓ USER
      fetchCart();
    }
  }, [user]);

  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await cartAPI.get(user._id);  // ✅ TRUYỀN USER_ID
      const items = data.data.items || [];
      setCart(items);
      setSelectedItems(items.map(item => item.productId._id || item.productId));
    } catch (err) {
      console.error('Lỗi khi lấy giỏ hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId, newQty) => {
    if (!user) return;
    if (newQty < 1) {
      handleRemoveItem(productId);
      return;
    }
    try {
      await cartAPI.update(user._id, productId, { quantity: newQty });  // ✅ TRUYỀN USER_ID
      setCart((prev) =>
        prev.map((item) => {
          const itemProductId = item.productId._id || item.productId;
          return itemProductId === productId ? { ...item, quantity: newQty } : item;
        })
      );
    } catch (err) {
      console.error('Update cart error:', err);
      alert('Lỗi khi cập nhật giỏ hàng: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleRemoveItem = async (productId) => {
    if (!user) return;
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
    try {
      await cartAPI.remove(user._id, productId);  // ✅ TRUYỀN USER_ID
      setCart((prev) => prev.filter((item) => {
        const itemProductId = item.productId._id || item.productId;
        return itemProductId !== productId;
      }));
      setSelectedItems((prev) => prev.filter(id => id !== productId));
    } catch (err) {
      console.error('Remove item error:', err);
      alert('Lỗi khi xóa sản phẩm: ' + (err.response?.data?.message || err.message));
    }
  };

  // ✅ Helper function xử lý productId có thể là string hoặc object
  const getProductId = (productIdField) => {
    return productIdField._id || productIdField;
  };

  const getProductDetails = (productIdField) => {
    return typeof productIdField === 'object' ? productIdField : { _id: productIdField };
  };
```

**Thay đổi:**
- ✅ Lấy `user` từ localStorage bằng `getUser()`
- ✅ Tất cả API calls đều truyền `user._id` làm tham số đầu tiên
- ✅ Xử lý `productId` có thể là string hoặc object (từ backend populate)
- ✅ Cải thiện error handling với thông báo chi tiết
- ✅ Only fetch cart khi user đăng nhập

---

### **4. Loại Bỏ Import Không Cần** ✏️ `FE/src/pages/ProfilePage.jsx`
```javascript
// ❌ CŨ
import { cartAPI } from '../services/api';

// ✅ MỚI
// (Đã xóa - không sử dụng)
```

---

## 🔄 Luồng Dữ Liệu - Sau Sửa

```
ProductsPage (Click "Thêm vào giỏ" hoặc "Xem nhanh")
    ↓
handleAddToCart(productId, productName, price, quantity)  [App.jsx]
    ↓
cartAPI.add(user._id, { productId, quantity })  [CartAPI]
    ↓
POST /api/carts/{userId}/add
    ↓
Backend: Cart Controller (addItem)
    ↓
✅ Response: { data: cart, message: "Product added to cart" }
    ↓
Frontend: alert("✅ Đã thêm 2 sản phẩm vào giỏ hàng")
```

---

## 📊 API Endpoints - Backend vs Frontend

| Chức Năng | Backend Endpoint | Frontend Call | Trạng Thái |
|----------|------------------|---------------|-----------|
| Thêm Giỏ | POST /carts/{userId}/add | cartAPI.add(userId, data) | ✅ Sửa |
| Lấy Giỏ | GET /carts/{userId} | cartAPI.get(userId) | ✅ Sửa |
| Cập Nhật | PUT /carts/{userId}/item/{productId} | cartAPI.update(userId, productId, data) | ✅ Sửa |
| Xóa Item | DELETE /carts/{userId}/item/{productId} | cartAPI.remove(userId, productId) | ✅ Sửa |
| Xóa Giỏ | DELETE /carts/{userId} | cartAPI.clear(userId) | ✅ Thêm |

---

## 🧪 Test Cases - Kiểm Tra Các Tình Huống

### Test 1: Thêm Giỏ từ ProductsPage
```
1. Đăng nhập (có user)
2. Click "Thêm vào giỏ" trên sản phẩm
3. Kiểm tra:
   ✅ Console: không có lỗi
   ✅ Alert: "✅ Đã thêm 1 sản phẩm vào giỏ hàng"
   ✅ Network tab: POST /carts/{userId}/add được gọi
   ✅ Response: { data: { items: [...], totalItems, totalPrice }, message: "..." }
```

### Test 2: Thêm Giỏ từ Quick View Modal (với quantity)
```
1. Đăng nhập
2. Click "Xem nhanh" trên sản phẩm
3. Tăng số lượng lên 3
4. Click "Thêm vào giỏ"
5. Kiểm tra:
   ✅ Alert: "✅ Đã thêm 3 sản phẩm vào giỏ hàng"
   ✅ Request payload: { productId: "...", quantity: 3 }
```

### Test 3: Cập Nhật Số Lượng trong CartPage
```
1. Vào giỏ hàng (sản phẩm đã có)
2. Click + để tăng số lượng
3. Kiểm tra:
   ✅ PUT /carts/{userId}/item/{productId} được gọi
   ✅ Request: { quantity: 2 }
   ✅ Giỏ update thành công
```

### Test 4: Xóa Sản Phẩm từ CartPage
```
1. Vào giỏ hàng
2. Click icon xóa trên sản phẩm
3. Confirm xóa
4. Kiểm tra:
   ✅ DELETE /carts/{userId}/item/{productId} được gọi
   ✅ Sản phẩm bị xóa khỏi UI
```

### Test 5: Lấy Giỏ Hàng khi Mở CartPage
```
1. Đăng nhập và thêm sản phẩm
2. Vào CartPage
3. Kiểm tra:
   ✅ GET /carts/{userId} được gọi
   ✅ Danh sách sản phẩm hiển thị đúng
   ✅ Tổng tiền tính đúng
```

---

## ⚠️ Lưu Ý Quan Trọng

### Backend Response Format
Backend trả về cart items với `productId` là **object đã populate**:
```javascript
{
  data: {
    items: [
      {
        _id: "...",
        productId: {  // ← Object (populated)
          _id: "product123",
          name: "LOL Figure",
          image: "...",
          category: "...",
          ...
        },
        quantity: 2,
        price: 250000
      }
    ],
    totalItems: 2,
    totalPrice: 500000
  }
}
```

**Frontend phải xử lý:**
```javascript
// Lấy ID từ object
const productId = item.productId._id || item.productId;

// Lấy chi tiết sản phẩm
const productDetails = typeof item.productId === 'object' 
  ? item.productId 
  : { _id: item.productId };
```

---

## 📝 Files Đã Sửa

1. **FE/src/services/api.js**
   - ✏️ Cập nhật cartAPI methods để chấp nhận userId
   - ✨ Thêm method clear()

2. **FE/src/App.jsx**
   - ✏️ Cập nhật handleAddToCart để chấp nhận quantity
   - ✏️ Truyền user._id cho cartAPI.add()

3. **FE/src/pages/CartPage.jsx**
   - ✏️ Import getUser() từ auth utils
   - ✏️ Lấy user từ localStorage
   - ✏️ Truyền user._id cho tất cả cartAPI calls
   - ✏️ Xử lý productId là object hoặc string
   - ✏️ Cải thiện error handling

4. **FE/src/pages/ProfilePage.jsx**
   - ✏️ Loại bỏ import cartAPI không sử dụng

---

## 🎯 Kết Quả

✅ **Chức năng thêm giỏ hàng** giờ đã kết nối đúng với backend
✅ **Hỗ trợ thay đổi số lượng** từ Quick View Modal
✅ **Error handling** cải thiện với thông báo chi tiết
✅ **Tất cả cart operations** (get, add, update, remove) đều sửa

---

## 🚀 Bước Tiếp Theo

Kiểm tra các chức năng khác:
- [ ] Checkout functionality
- [ ] Order creation
- [ ] Voucher/discount application
- [ ] Profile page
- [ ] Admin dashboard

# 🧪 Hướng Dẫn Kiểm Tra Chức Năng Giỏ Hàng

## 📋 Prerequisite

1. **Backend đang chạy**: `npm run dev` trong thư mục `BE`
2. **Frontend đang chạy**: `npm run dev` trong thư mục `FE`
3. **Đăng nhập thành công** vào hệ thống
4. **Mở Developer Tools**: F12 → Console + Network tab

---

## ✅ Test 1: Thêm Sản Phẩm Từ ProductsPage

### Bước 1: Điều Hướng và Chuẩn Bị
```
1. Trang chủ → Click "Khám Phá Ngay"
2. Hoặc vào trang Products trực tiếp
3. Đảm bảo đã đăng nhập (user tồn tại)
```

### Bước 2: Thêm Sản Phẩm
```
1. Chọn một sản phẩm bất kỳ
2. Click nút "Thêm vào giỏ" (cart icon + text)
3. Quan sát:
   ✅ Popup alert: "✅ Đã thêm 1 [Tên sản phẩm] vào giỏ hàng"
   ✅ Console: Không có error
   ✅ Network tab: POST /api/carts/{userId}/add thành công (status 200)
```

### Bước 3: Kiểm Tra Network Request
```
Network Tab > POST /api/carts/{userId}/add
├─ Request Headers:
│  ├─ Authorization: Bearer [token]
│  └─ Content-Type: application/json
├─ Request Body:
│  ├─ productId: "507f1f77bcf86cd799439011"
│  └─ quantity: 1
└─ Response:
   ├─ Status: 200 ✅
   ├─ data.items: [{ productId, quantity, price }, ...]
   ├─ data.totalItems: 1
   └─ data.totalPrice: 250000
```

### Bước 4: Kiểm Tra Console
```
Console > Không nên có lỗi
✅ Thêm sản phẩm thành công
✅ Network request hoàn thành
```

---

## ✅ Test 2: Thêm Sản Phẩm Từ Quick View Modal (Với Quantity)

### Bước 1: Mở Quick View
```
1. ProductsPage
2. Click nút "Xem nhanh" (eye icon) trên sản phẩm
3. Modal mở hiển thị chi tiết sản phẩm
```

### Bước 2: Điều Chỉnh Số Lượng
```
1. Tìm phần "Số lượng:" trong modal
2. Click nút "+" để tăng lên 3
3. Hoặc nhập trực tiếp: 3
```

### Bước 3: Thêm Vào Giỏ
```
1. Click nút "Thêm vào giỏ" (xanh dương)
2. Quan sát:
   ✅ Modal đóng
   ✅ Popup alert: "✅ Đã thêm 3 [Tên sản phẩm] vào giỏ hàng"
   ✅ Network tab: POST request gửi đi
```

### Bước 4: Kiểm Tra Network Request
```
Network Tab > POST /api/carts/{userId}/add
├─ Request Body:
│  ├─ productId: "507f1f77bcf86cd799439011"
│  └─ quantity: 3  ← PHẢI là 3
└─ Response:
   ├─ data.totalItems: 3 hoặc 4 (nếu đã có từ Test 1)
   └─ data.totalPrice: 750000 hoặc 1000000
```

---

## ✅ Test 3: Xem Giỏ Hàng

### Bước 1: Vào Trang Giỏ Hàng
```
1. Header → Click icon giỏ hàng hoặc "Giỏ Hàng"
2. Hoặc ProductsPage → "Tiếp tục mua sắm" button
3. Trang CartPage mở
```

### Bước 2: Kiểm Tra Dữ Liệu Giỏ
```
1. Quan sát Network tab:
   ✅ GET /api/carts/{userId} được gọi
   ✅ Status 200
   ✅ Response trả về danh sách items

2. Quan sát UI:
   ✅ Danh sách sản phẩm từ Test 1 + Test 2 hiển thị
   ✅ Số lượng tính đúng
   ✅ Tổng tiền tính đúng
   ✅ Checkbox để chọn sản phẩm
```

### Bước 3: Console Check
```
Console:
✅ Không có error về getUser()
✅ Không có error về API calls
```

---

## ✅ Test 4: Cập Nhật Số Lượng Trong Giỏ

### Bước 1: Chuẩn Bị
```
1. Đã vào CartPage (Test 3)
2. Có ít nhất 1 sản phẩm trong giỏ
```

### Bước 2: Tăng Số Lượng
```
1. Tìm sản phẩm từ Test 1 (quantity = 1)
2. Click nút "+" bên cạnh số lượng
3. Quan sát:
   ✅ Network tab: PUT /api/carts/{userId}/item/{productId}
   ✅ Request body: { quantity: 2 }
   ✅ Status 200
   ✅ UI cập nhật: quantity = 2
```

### Bước 3: Kiểm Tra Network
```
Network Tab > PUT /api/carts/{userId}/item/{productId}
├─ Request Body:
│  └─ quantity: 2
└─ Response:
   ├─ Status: 200 ✅
   ├─ data.items[0].quantity: 2 ✅
   └─ data.totalPrice: [cập nhật]
```

### Bước 4: Giảm Số Lượng
```
1. Click nút "-" để giảm về 1
2. Kiểm tra:
   ✅ PUT request gửi với quantity: 1
   ✅ UI cập nhật lại
```

---

## ✅ Test 5: Xóa Sản Phẩm Từ Giỏ

### Bước 1: Chuẩn Bị
```
1. CartPage có sản phẩm
2. Tìm nút xóa (trash icon)
```

### Bước 2: Xóa Sản Phẩm
```
1. Click trash icon trên sản phẩm
2. Confirm popup: "Bạn có chắc muốn xóa sản phẩm này?"
3. Click OK
```

### Bước 3: Kiểm Tra Network
```
Network Tab > DELETE /api/carts/{userId}/item/{productId}
├─ Status: 200 ✅
└─ Response:
   ├─ data.items: [các item khác]
   └─ data.totalPrice: [cập nhật]
```

### Bước 4: Kiểm Tra UI
```
✅ Sản phẩm bị xóa khỏi danh sách
✅ Tổng số sản phẩm giảm
✅ Tổng tiền cập nhật
✅ Không có error trong console
```

---

## ✅ Test 6: Chọn/Bỏ Chọn Sản Phẩm

### Bước 1: Chuẩn Bị
```
1. CartPage có 2-3 sản phẩm
2. Tìm phần "Chọn tất cả" ở đầu danh sách
```

### Bước 2: Chọn Tất Cả
```
1. Click checkbox "Chọn tất cả"
2. Quan sát:
   ✅ Tất cả checkbox đều checked
   ✅ Button "Xóa đã chọn (3)" hiển thị
   ✅ Trang "Thanh Toán (3)" cập nhật số
```

### Bước 3: Bỏ Chọn Một Sản Phẩm
```
1. Uncheck một sản phẩm
2. Quan sát:
   ✅ Checkbox "Chọn tất cả" trở thành unchecked
   ✅ "Thanh Toán (2)" cập nhật
   ✅ Tóm tắt đơn hàng chỉ tính sản phẩm được chọn
```

---

## ✅ Test 7: Error Handling - Khi Chưa Đăng Nhập

### Bước 1: Logout
```
1. Profile → Logout
2. Hoặc Clear localStorage token
```

### Bước 2: Thêm Sản Phẩm
```
1. Vào Products
2. Click "Thêm vào giỏ"
3. Quan sát:
   ✅ Modal Login mở (không phải alert)
   ✅ Không có network request
   ✅ Không có error console
```

### Bước 3: Vào Giỏ Hàng Chưa Đăng Nhập
```
1. Vào CartPage trực tiếp (URL)
2. Quan sát:
   ✅ Giỏ hàng trống (không có dữ liệu)
   ✅ Không có error network
   ✅ Message "Giỏ hàng trống" hiển thị
```

---

## ✅ Test 8: Thêm Sản Phẩm Giống Lần Trước

### Bước 1: Thêm Sản Phẩm A (quantity 1)
```
1. ProductsPage
2. Thêm sản phẩm "Figure A"
3. Alert: "Đã thêm 1 sản phẩm"
```

### Bước 2: Thêm Sản Phẩm A Lần 2 (quantity 2)
```
1. Click "Xem nhanh" sản phẩm "Figure A"
2. Tăng quantity lên 2
3. Click "Thêm vào giỏ"
4. Alert: "Đã thêm 2 sản phẩm"
```

### Bước 3: Kiểm Tra Giỏ
```
1. Vào CartPage
2. Quan sát sản phẩm "Figure A":
   ✅ Không thêm 2 dòng mới
   ✅ Quantity cộng dồn: 1 + 2 = 3
   ✅ Backend xử lý thêm vào item cũ (existingItem)
```

---

## 📊 Checklist Kiểm Tra Tổng

### API Layer ✅
```
[✅] cartAPI.get(userId)
[✅] cartAPI.add(userId, data)
[✅] cartAPI.update(userId, productId, data)
[✅] cartAPI.remove(userId, productId)
[✅] cartAPI.clear(userId)
[✅] Tất cả endpoints khớp backend
```

### App.jsx ✅
```
[✅] handleAddToCart chấp nhận quantity
[✅] Truyền user._id cho cartAPI.add()
[✅] Alert hiển thị đúng số lượng
[✅] Error handling hoạt động
```

### CartPage.jsx ✅
```
[✅] getUser() lấy user từ localStorage
[✅] Dependency array có [user]
[✅] Fetch cart khi user thay đổi
[✅] handleUpdateQuantity truyền userId
[✅] handleRemoveItem truyền userId
[✅] ProductId xử lý object/string
[✅] Error messages chi tiết
```

### UI/UX ✅
```
[✅] Alert popup thân thiện
[✅] Loading spinner hiển thị
[✅] Empty cart message
[✅] Quantity selector hoạt động
[✅] Checkbox selection hoạt động
[✅] Number format (currency)
```

### Network ✅
```
[✅] Request headers có Authorization
[✅] User ID trong URL
[✅] Request body format đúng
[✅] Response status 200
[✅] Error status 400/404/500 handled
```

---

## 🐛 Troubleshooting

### Problem: "GET /api/carts 404"
```
❌ Nguyên nhân: Không truyền userId
✅ Fix: Đảm bảo cartAPI.get(user._id)
```

### Problem: "Product added nhưng giỏ trống"
```
❌ Nguyên nhân: ProductId so sánh sai (object vs string)
✅ Fix: Sử dụng getProductId() helper
```

### Problem: "Cannot read property '_id' of undefined"
```
❌ Nguyên nhân: user chưa load từ localStorage
✅ Fix: Kiểm tra if (user) trước khi dùng
```

### Problem: "UpdateQuantity không hoạt động"
```
❌ Nguyên nhân: Thiếu userId trong cartAPI.update()
✅ Fix: Truyền user._id làm tham số đầu
```

### Problem: "Backend trả object productId, UI show undefined"
```
❌ Nguyên nhân: Code chỉ xử lý string productId
✅ Fix: Sử dụng getProductDetails(item.productId)
```

---

## 📝 Debug Commands

### Kiểm Tra User
```javascript
// Chrome Console
const user = localStorage.getItem('user');
console.log(JSON.parse(user));
// Output: { _id, name, email, ... }
```

### Kiểm Tra Token
```javascript
const token = localStorage.getItem('token');
console.log(token); // Có giá trị không?
```

### Test API Manually
```javascript
// Fetch cart
fetch('http://localhost:2004/api/carts/{userId}', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
})
.then(r => r.json())
.then(d => console.log(d));
```

### Test Add to Cart
```javascript
fetch('http://localhost:2004/api/carts/{userId}/add', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  },
  body: JSON.stringify({
    productId: '507f1f77bcf86cd799439011',
    quantity: 2
  })
})
.then(r => r.json())
.then(d => console.log(d));
```

---

## ✨ Test Status Summary

```
Sau hoàn tất tất cả test cases:
✅ Test 1: Add from ProductsPage    - PASS/FAIL
✅ Test 2: Add from Quick View      - PASS/FAIL
✅ Test 3: View Cart                - PASS/FAIL
✅ Test 4: Update Quantity          - PASS/FAIL
✅ Test 5: Remove Item              - PASS/FAIL
✅ Test 6: Select/Deselect          - PASS/FAIL
✅ Test 7: Error Handling           - PASS/FAIL
✅ Test 8: Duplicate Product        - PASS/FAIL

Overall: PASS ✅ hoặc FAIL ❌
```

// Lưu access token
export const setToken = (token) => {
  if (token && token !== 'undefined' && token !== 'null') {
    localStorage.setItem('token', token);
  } else {
    console.warn('Attempted to set invalid token:', token);
    localStorage.removeItem('token');
  }
};

// Lấy access token
export const getToken = () => {
  return localStorage.getItem('token');
};

// Xóa access token (logout)
export const removeToken = () => {
  localStorage.removeItem('token');
};

// Lưu refresh token
export const setRefreshToken = (token) => {
  if (token && token !== 'undefined' && token !== 'null') {
    localStorage.setItem('refreshToken', token);
  } else {
    console.warn('Attempted to set invalid refresh token:', token);
    localStorage.removeItem('refreshToken');
  }
};

// Lấy refresh token
export const getRefreshToken = () => {
  return localStorage.getItem('refreshToken');
};

// Xóa refresh token (logout)
export const removeRefreshToken = () => {
  localStorage.removeItem('refreshToken');
};

// Lưu user
export const setUser = (user) => {
  if (user && typeof user === 'object') {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    console.warn('Attempted to set invalid user:', user);
    localStorage.removeItem('user');
  }
};

// Lấy user
export const getUser = () => {
  try {
    const user = localStorage.getItem('user');
    // Kiểm tra null, undefined, hoặc chuỗi "undefined"
    if (!user || user === 'undefined' || user === 'null') {
      return null;
    }
    return JSON.parse(user);
  } catch (err) {
    console.error('Error parsing user from localStorage:', err);
    // Nếu parse fail, xóa dữ liệu lỗi
    localStorage.removeItem('user');
    return null;
  }
};

// Xóa user
export const removeUser = () => {
  localStorage.removeItem('user');
};

// Kiểm tra đã login chưa
export const isLoggedIn = () => {
  return !!getToken();
};

// Xóa toàn bộ auth data (dùng khi logout hoặc có lỗi)
export const clearAuth = () => {
  removeToken();
  removeRefreshToken();
  removeUser();
};

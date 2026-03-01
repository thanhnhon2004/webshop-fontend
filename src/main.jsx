import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
console.log("BASE URL:", import.meta.env.VITE_BASE_URL);
// Cleanup localStorage khi app khởi động
// Xóa bất kỳ dữ liệu invalid nào
const cleanupLocalStorage = () => {
  try {
    const keys = ['token', 'refreshToken', 'user'];
    keys.forEach(key => {
      const value = localStorage.getItem(key);
      if (value === 'undefined' || value === 'null') {
        console.warn(`Cleaning invalid ${key} from localStorage:`, value);
        localStorage.removeItem(key);
      }
    });
    
    // Validate user JSON
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'undefined' && userStr !== 'null') {
      try {
        JSON.parse(userStr);
      } catch (e) {
        console.warn('Invalid user JSON, removing:', userStr);
        localStorage.removeItem('user');
      }
    }
  } catch (err) {
    console.error('Error during localStorage cleanup:', err);
  }
};

// Run cleanup before rendering
cleanupLocalStorage();

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

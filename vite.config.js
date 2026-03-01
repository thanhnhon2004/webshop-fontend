import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
   server: {
    proxy: {
      '/api': 'http://localhost:2004', // Đảm bảo đúng port backend
    },
  },
});

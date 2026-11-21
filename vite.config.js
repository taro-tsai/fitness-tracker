import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/fitness-tracker/',
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // 開放同 Wi-Fi 區域網路存取 (手機可連線)
    port: 3000,
    allowedHosts: true, // 允許任何 Tunnel 網址連入
    open: true
  },
  preview: {
    host: true,
    port: 3000,
    allowedHosts: true // 允許任何 Tunnel 網址連入
  }
});

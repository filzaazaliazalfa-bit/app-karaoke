// ==========================================
// 📁 File: vite.config.js
// ✅ Versi HTTPS lokal + bisa diakses dari HP
// ==========================================
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // memungkinkan akses via IP LAN dari HP
    https: {
      key: fs.readFileSync(path.resolve(__dirname, 'localhost-key.pem')),
      cert: fs.readFileSync(path.resolve(__dirname, 'localhost.pem')),
    },
    port: 5173,
  },
});

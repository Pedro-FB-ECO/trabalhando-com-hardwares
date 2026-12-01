
import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/trabalhando-com-hardwares/',
  plugins: [
    react(),
    legacy()
  ]
});

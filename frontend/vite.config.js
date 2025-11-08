import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // eslint-disable-next-line no-undef
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173, // frontend React sur 5173
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // backend sur 3000
        changeOrigin: true,
      },
    },
  },
})

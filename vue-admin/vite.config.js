import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 8078,
    open: true,
    proxy: {
      // '/api/auth': {
      //   target: 'http://localhost:8080',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/products': {
      //   target: 'http://localhost:8082',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/user': {
      //   target: 'http://localhost:8083',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/address': {
      //   target: 'http://localhost:8084',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/cart': {
      //   target: 'http://localhost:8085',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/orders': {
      //   target: 'http://localhost:8086',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/favorite': {
      //   target: 'http://localhost:8087',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/payment': {
      //   target: 'http://localhost:8089',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
      // '/api/reviews': {
      //   target: 'http://localhost:8088',
      //   changeOrigin: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // },
        '/api': {
         target: 'http://localhost:8079',
         changeOrigin: true,
         rewrite: (path) => path.replace(/^\/api/, '')
       },
    }
  }
})


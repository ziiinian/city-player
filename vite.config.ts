import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import tsconfigPaths from 'vite-tsconfig-paths'

// 自定义插件：添加 Trae 徽章
function traeBadgePlugin() {
  return {
    name: 'trae-badge',
    transformIndexHtml(html: string) {
      return html.replace(
        '<head>',
        `<head>
  <meta name="generator" content="Trae AI" />
  <meta name="trae-version" content="1.0.0" />`
      )
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths(),
    traeBadgePlugin()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // 代码分割优化
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['lucide-react', 'framer-motion'],
          forms: ['react-hook-form', '@hookform/resolvers', 'zod'],
          utils: ['date-fns', 'clsx', 'tailwind-merge']
        }
      }
    },
    // 压缩优化 - 使用esbuild（更快）
    minify: 'esbuild',
    // 资源优化
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1000
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:3002',
        changeOrigin: true
      }
    }
  }
})

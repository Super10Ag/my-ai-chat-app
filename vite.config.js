import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  // ========== server 配置（让手机能访问） ==========
  server: {
    host: true,   // 允许局域网访问
    port: 5173    // 端口号
  },
  // ========== 部署路径配置 ==========
  base: '/',      // 根目录部署，不要改
  // ==================================================
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
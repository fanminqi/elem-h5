import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import vueJsx from '@vitejs/plugin-vue-jsx'
// 111import Components from 'unplugin-vue-components/vite'
// 111import { VantResolver } from 'unplugin-vue-components/resolvers'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    // 111Components({
    // 111resolvers: [VantResolver()],
    // }),111这里注释的111是使用unplugin-vue-components插件自动按需导入vant组件库 无需手动写 import 和注册，直接在模板中使用组件即可自动导入。
    vueJsx(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  //配置请求代理
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:8000', //mock server地址
      '/imgs': 'http://localhost:8000',
    },
  },
})

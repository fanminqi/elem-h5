import TabsView from '../views/tabs/TabsView.vue'
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/tabs/home/HomeView.vue'
import OrderView from '../views/tabs/order/OrderView.vue'
import MeView from '../views/tabs/me/MeView.vue'
import type { RouteRecordRaw } from 'vue-router'
import LoginView from '@/views/login/LoginView.vue'
import ShopView from '@/views/shop/ShopView.vue'
import GoodsView from '@/views/goods/GoodsView.vue'
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/tabs/home',
  },
  {
    path: '/tabs',
    name: 'tabs',
    component: TabsView,
    children: [
      { name: 'home', path: 'home', component: HomeView },
      { name: 'order', path: 'order', component: OrderView },
      { name: 'me', path: 'me', component: MeView },
    ],
  },
  {
    name: 'login',
    path: '/login',
    component: LoginView,
  },
  {
    name: 'shop',
    path: '/shop/:id',
    component: ShopView,
  },
  {
    name: 'goods',
    path: '/goods/:id',
    component: GoodsView,
  },
]

// 创建路由实例（TS 会自动推断其类型为 Router）
const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 正确导出（确保无默认导出缺失）
export default router

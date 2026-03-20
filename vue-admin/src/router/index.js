import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/login/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('../views/user/User.vue'),
    meta: { title: '用户管理', requiresAuth: true }
  },
  {
    path: '/product',
    name: 'Product',
    component: () => import('../views/product/Product.vue'),
    meta: { title: '商品管理', requiresAuth: true }
  },
  {
    path: '/order',
    name: 'Order',
    component: () => import('../views/order/Order.vue'),
    meta: { title: '订单管理', requiresAuth: true }
  },
  {
    path: '/review',
    name: 'Review',
    component: () => import('../views/review/Review.vue'),
    meta: { title: '评论管理', requiresAuth: true }
  },
  {
    path: '/webSocket',
    name: 'WebSocket',
    component: () => import('../views/webSocket/WebSocket.vue'),
    meta: { title: '客服服务', requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫必须放在router实例创建之后
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('token')
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else {
    next()
  }
})

export default router
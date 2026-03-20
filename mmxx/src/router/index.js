import { createRouter, createWebHistory } from 'vue-router'
import { isAuthenticated } from '../utils/authUtils'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/Home.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/auth/Register.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/user/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/products',
    name: 'Products',
    component: () => import('../views/products/ProductList.vue')
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('../views/products/ProductDetail.vue')
  },
  {
    path: '/product/:id/reviews',
    name: 'ProductReviews',
    component: () => import('../views/products/ProductReviews.vue')
  },
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('../views/shopping/Cart.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orderconfirm',
    name: 'OrderConfirm',
    component: () => import('../views/order/OrderConfirm.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/order/:id',
    name: 'OrderDetail',
    component: () => import('../views/order/OrderDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orderpayment',
    name: 'OrderPayment',
    component: () => import('../views/order/OrderPayment.vue'),
    meta: { requiresAuth: true }

  },
  {
    path: '/orderlist',
    name: 'OrderList',
    component: () => import('../views/order/OrderList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/reviews',
    name: 'Reviews',
    component: () => import('../views/user/Reviews.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/address',
    name: 'Address',
    component: () => import('../views/user/Address.vue')
  },
  {
    path: '/favorites',
    name: 'Favorites',
    component: () => import('../views/user/Favorites.vue'),
    meta: { requiresAuth: true }
  },
  // 支付相关路由
  {
    path: '/payment/:orderNo',
    name: 'Payment',
    component: () => import('../views/payment/PaymentPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/payment/records',
    name: 'PaymentRecords',
    component: () => import('../views/payment/PaymentRecordsPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/payment/result',
    name: 'PaymentResult',
    component: () => import('../views/payment/PaymentResultPage.vue'),
    meta: { requiresAuth: true }
  },
    {
    path: '/webSocket',
    name: 'WebSocket',
    component: () => import('../views/webSocket/webSocket.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const isAuth = isAuthenticated()

  if (requiresAuth && !isAuth) {
    next('/login')
  } else {
    next()
  }
})

export default router
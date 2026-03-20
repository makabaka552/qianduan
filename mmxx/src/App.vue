<script setup>
import { useRouter, useRoute } from "vue-router";
import { ref, watch } from "vue";
import { isAuthenticated, logout } from "./utils/authUtils";

const router = useRouter();
const route = useRoute();

// 检查用户是否已登录
const isAuthenticatedRef = ref(isAuthenticated());

// 监听路由变化
watch(route, () => {
  isAuthenticatedRef.value = isAuthenticated();
});

// 处理登出逻辑
const handleLogout = () => {
  logout(() => {
    isAuthenticatedRef.value = false;
    router.push("/home");
  });
};
</script>

<template>
  <!-- 应用主容器 -->
  <div class="app-container">
    <!-- 顶部导航栏：包含logo、主导航菜单和用户操作区 -->
    <header class="header">
      <div class="header-content">
        <!-- Logo区域 -->
        <div class="logo-container">
          <h3>ELEGANCE</h3>
        </div>

        <!-- 主导航菜单：包含首页、商品分类、购物车和个人中心，用户操作区：登录和注册入口 -->
        <nav class="main-nav">
          <div class="nav-links">
            <router-link to="/home" class="nav-item">首页</router-link>
            <router-link to="/products" class="nav-item">商品分类</router-link>
            <router-link to="/cart" class="nav-item">购物车</router-link>
            <router-link
              to="/profile"
              class="nav-item"
              v-if="isAuthenticatedRef"
              >个人中心</router-link
            >
          </div>
          <div class="user-actions">
            <router-link
              to="/login"
              class="action-item"
              v-if="!isAuthenticatedRef"
              >登录</router-link
            >
            <router-link
              to="/register"
              class="action-item"
              v-if="!isAuthenticatedRef"
              >注册</router-link
            >
            <router-link
              to="/home"
              class="action-item"
              v-if="isAuthenticatedRef"
              @click.prevent="handleLogout"
              >登出</router-link
            >
          </div>
        </nav>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <router-view />
    </main>

    <!-- 底部区域 -->
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-links">
          <div class="footer-section">
            <h4>关于我们</h4>
            <ul>
              <li><a href="#">公司简介</a></li>
              <li><a href="#">企业文化</a></li>
              <li><a href="#">发展历程</a></li>
              <li><a href="#">联系我们</a></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>购物指南</h4>
            <ul>
              <li><a href="#">购物流程</a></li>
              <li><a href="#">会员介绍</a></li>
              <li><a href="#">常见问题</a></li>
              <li><a href="#">联系客服</a></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>配送方式</h4>
            <ul>
              <li><a href="#">上门自提</a></li>
              <li><a href="#">211限时达</a></li>
              <li><a href="#">配送服务查询</a></li>
              <li><a href="#">配送费收取标准</a></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>支付方式</h4>
            <ul>
              <li><a href="#">货到付款</a></li>
              <li><a href="#">在线支付</a></li>
              <li><a href="#">分期付款</a></li>
              <li><a href="#">公司转账</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="copyright">
        <p>
          © 2023 ELEGANCE 服装商城. All Rights
          Reserved.商铺地址:福建省宁德市新能源科技有限公司
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* 应用主容器样式：弹性布局 */
.app-container {
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  font-family: "Helvetica Neue", Arial, sans-serif;
  color: #333;
  background-color: #f9f9f9;
}

/* 顶部导航栏样式 */
.header {
  background-color: #fff9f9;
  box-shadow: 0 2px 10px rgba(255, 107, 107, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  padding: 0;
  height: 70px;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 20px;
}

/* Logo标题样式 */
.logo-container {
  flex: 0 0 auto;
}

.logo-container h3 {
  margin: 0;
  color: var(--primary-color);
  font-size: 1.8rem;
  font-weight: 500;
  letter-spacing: 2px;
}

/* 主导航菜单样式 */
.main-nav {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  margin-left: 50px;
}

.nav-links {
  display: flex;
  gap: 25px;
}

.user-actions {
  display: flex;
  gap: 15px;
}

/* 导航链接样式 */
.nav-item {
  color: var(--text-light);
  text-decoration: none;
  font-weight: 400;
  font-size: 15px;
  transition: all 0.2s;
  padding: 8px 12px;
  position: relative;
}

.nav-item:after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 2px;
  background-color: var(--primary-color);
  transition: width 0.3s;
}

.nav-item:hover:after,
.nav-item.router-link-active:after {
  width: 70%;
}

.nav-item:hover,
.nav-item.router-link-active {
  color: var(--primary-color);
}

/* 操作按钮样式 */
.action-item {
  color: var(--primary-color);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
  padding: 8px 18px;
  border-radius: 20px;
  border: 1px solid var(--primary-color);
}

.action-item:hover {
  background-color: var(--primary-color);
  color: white;
}

/* 主要内容区域样式 */
.main-content {
  flex: 1;
}

/* 内容容器样式 */
.content-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 20px;
}

/* 底部页脚样式 */
.footer {
  background-color: var(--bg-light);
  border-top: 1px solid var(--border-color);
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px 20px;
}

.footer-links {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  margin-bottom: 30px;
}

.footer-section {
  flex: 0 0 calc(25% - 20px);
  min-width: 200px;
  margin-bottom: 20px;
}

.footer-section h4 {
  font-size: 16px;
  color: var(--text-color);
  margin-bottom: 15px;
  font-weight: 500;
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-section li {
  margin-bottom: 8px;
}

.footer-section a {
  display: block;
  color: var(--text-light);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.footer-section a:hover {
  color: var(--primary-color);
}

.copyright {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #eee;
  color: #999;
  font-size: 13px;
}

@media (max-width: 768px) {
  .nav-links {
    gap: 15px;
  }

  .footer-section {
    flex: 0 0 100%;
  }
}
.customer-service-btn {
  position: fixed;
  right: 20px;
  bottom: 80px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #409eff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  z-index: 9999;
  transition: all 0.3s;
}

.customer-service-btn:hover {
  transform: scale(1.1);
  background: #66b1ff;
}

.customer-service-btn img {
  width: 30px;
  height: 30px;
}
</style>

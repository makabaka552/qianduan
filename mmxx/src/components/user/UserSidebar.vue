<template>
  <div class="user-sidebar">
    <!-- 用户信息头部 -->
    <div class="user-header">
      <div class="user-avatar">
        <img src="/src/assets/images/2.jpg" alt="用户头像">
      </div>
      <h3 class="user-nickname">不想熬夜加班写代码</h3>
    </div>

    <!-- 导航菜单 -->
    <div class="menu-group">
      <div class="menu-title">
        <span class="menu-icon order-icon">📦</span>
        <span>订单中心</span>
      </div>
      <div class="menu-items">
        <router-link to="/orderlist" class="menu-item" :class="{ active: activeMenu === 'orderlist' }">我的订单</router-link>
        <router-link to="/reviews" class="menu-item" :class="{ active: activeMenu === 'reviews' }">评价晒单</router-link>
        <router-link to="/phone-orders" class="menu-item" :class="{ active: activeMenu === 'phone-orders' }">话费充值订单</router-link>
        <router-link to="/trade-in-orders" class="menu-item" :class="{ active: activeMenu === 'trade-in-orders' }">以旧换新订单</router-link>
      </div>
    </div>

    <div class="menu-group">
      <div class="menu-title">
        <span class="menu-icon profile-icon">👤</span>
        <span>个人中心</span>
      </div>
      <div class="menu-items">
        <router-link to="/notifications" class="menu-item" :class="{ active: activeMenu === 'notifications' }">消息通知</router-link>
        <router-link to="/purchase-qualifications" class="menu-item" :class="{ active: activeMenu === 'purchase-qualifications' }">购买资格</router-link>
        <router-link to="/cash-account" class="menu-item" :class="{ active: activeMenu === 'cash-account' }">现金账户</router-link>
      </div>
    </div>

    <div class="menu-group">
      <div class="menu-title">
        <span class="menu-icon address-icon" style="color: #FF1493;">📍</span>
        <span>收货地址</span>
      </div>
      <div class="menu-items">
        <router-link to="/address" class="menu-item" :class="{ active: activeMenu === 'address' }">收货地址</router-link>
      </div>
    </div>

    <div class="menu-group">
      <div class="menu-title">
        <span class="menu-icon coupon-icon" style="color: #FFB800;">🎫</span>
        <span>优惠券</span>
      </div>
      <div class="menu-items">
        <router-link to="/coupons" class="menu-item" :class="{ active: activeMenu === 'coupons' }">优惠券</router-link>
      </div>
    </div>

    <div class="menu-group">
      <div class="menu-title">
        <span class="menu-icon redpack-icon" style="color: #FF4D4F;">🧧</span>
        <span>红包</span>
      </div>
      <div class="menu-items">
        <router-link to="/red-packets" class="menu-item" :class="{ active: activeMenu === 'red-packets' }">红包</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  activeMenu: {
    type: String,
    default: ''
  }
});
</script>

<style scoped>
/* 用户侧边栏 */
.user-sidebar {
  width: 240px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.user-header {
  padding: 30px 0 20px;
  text-align: left;
  background-color: #fff;
  border-bottom: 1px solid #f0f0f0;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  padding-left: 20px;
}

.user-avatar {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  margin: 0 0 15px 0;
  overflow: hidden;
  border: 3px solid #f5f5f5;
  background-color: #fff;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  position: relative;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.user-nickname {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 10px 0 0;
  padding: 0;
  line-height: 1.4;
  display: block;
  max-width: 90%;
  margin-left: 0;
  margin-right: auto;
  text-align: left;
}

/* 菜单组 */
.menu-group {
  margin-bottom: 5px;
}

.menu-title {
  padding: 15px 20px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
}

.menu-icon {
  font-size: 18px;
  color: #666;
}

.order-icon {
  color: #FF9800;
}

.profile-icon {
  color: #673AB7;
}

.address-icon {
  color: #E91E63;
}

.coupon-icon {
  color: #FF5722;
}

.redpack-icon {
  color: #FF4D4F;
}

.menu-items {
  padding: 0;
}

.menu-item {
  display: block;
  padding: 12px 20px 12px 48px;
  color: #666;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s;
  text-align: left;
}

.menu-item:hover {
  color: #1a73e8;
  background-color: #f5f5f5;
}

.menu-item.active {
  color: #1a73e8;
  background-color: #f0f7ff;
}
</style>
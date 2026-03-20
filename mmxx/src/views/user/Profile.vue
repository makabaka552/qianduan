<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import userService from "../../services/userService";
import addressService from "../../services/addressService";
import orderService from "../../services/orderService";

const router = useRouter();

const userProfile = ref({
  username: "", // 动态获取
  phone: "",
  avatar: "/src/assets/images/2.jpg",
});

const menuItems = ref([
  {
    id: 1,
    name: "订单中心",
    icon: "📦",
    color: "#FF9800",
    path: "/orderlist"
  },
  {
    id: 2,
    name: "收货地址",
    icon: "📍",
    color: "#E91E63",
    path: "/address"
  },
  {
    id: 3,
    name: "客服服务",
    icon: "📞",
    color: "#FF4D4F",
    path: "/webSocket"
  },
  {
    id: 4,
    name: "我的收藏",
    icon: "♥",
    color: "red",
    path: "/favorites"
  },
]);

const orders = ref([]);

const addressList = ref([]);

const fetchOrders = async () => {
  try {
    const token = localStorage.getItem("token");
    if (token) {
      const response = await orderService.getOrders();
      console.log("订单数据:", response);
      orders.value = response.filter((order) => order.status === "UNPAID");
    }
  } catch (error) {
    console.error("获取订单数据失败:", error);
  }
};

const navigateTo = (path) => {
  router.push({
    path: path
  });
};

onMounted(async () => {
  const token = localStorage.getItem("token");
  if (token) {
    try {
      // 获取当前用户信息
      const userData = await userService.getCurrentUser();
      userProfile.value.username = userData.username;
      userProfile.value.phone = userData.phone || "未绑定";

      // 获取地址列表
      addressList.value = await addressService.getAddresses();

      // 获取待处理订单
      await fetchOrders();
    } catch (error) {
      console.error("获取用户数据失败:", error);
    }
  }
});
</script>

<template>
  <div class="profile-container">
    <!-- 面包屑导航 -->
    <div class="breadcrumb">
      <router-link to="/" class="breadcrumb-link">首页</router-link>
      <span class="breadcrumb-separator">/</span>
      <span class="breadcrumb-current">个人中心</span>
    </div>

    <div class="profile-content-wrapper">
      <div class="profile-sidebar">
        <div class="user-brief">
          <img :src="userProfile.avatar" alt="用户头像" class="avatar" />
          <h3>{{ userProfile.username }}</h3>
        </div>
        <div class="menu-list">
          <div v-for="item in menuItems" :key="item.id" class="menu-group">
            <div class="menu-group-title">
              <span class="menu-icon" :style="{ color: item.color }">
                {{ item.icon }}
              </span>
              {{ item.name }}
            </div>
            <div v-if="item.items" class="submenu-list">
              <div
                v-for="subItem in item.items"
                :key="subItem.name"
                class="submenu-item"
                @click="navigateTo(subItem.path)"
              >
                {{ subItem.name }}
              </div>
            </div>
            <div v-else class="menu-item" @click="navigateTo(item.path)">
              {{ item.name }}
            </div>
          </div>
        </div>
      </div>

      <div class="profile-content">
        <div class="profile-header">
          <div class="user-info">
            <p><strong>账户安全：</strong>较高</p>
            <p><strong>绑定手机：</strong>{{ userProfile.phone }}</p>
          </div>
        </div>

        <div class="profile-section">
          <h3>待处理订单</h3>
          <div class="orders-list">
            <div v-if="orders.length > 0">
              <div
                v-for="order in orders"
                :key="order.id"
                class="order-item"
                @click="navigateTo('/orderlist')"
              >
                <div class="order-info">
                  <span>订单号：{{ order.orderNo }}</span>
                  <span>下单时间：{{ order.createdTime }}</span>
                  <span>状态：{{ order.status }}</span>
                  <span class="order-total"
                    >总金额：¥{{ order.totalAmount }}</span
                  >
                </div>
              </div>
            </div>
            <div v-else class="empty-state">
              <p>暂未有待处理订单</p>
            </div>
          </div>
        </div>

        <div class="profile-section">
          <h3>常用收货地址</h3>
          <div class="address-list">
            <div
              v-for="address in addressList"
              :key="address.id"
              class="address-item"
            >
              <div class="address-info">
                <div class="address-header">
                  <span class="name">{{ address.name }}</span>
                  <span class="phone">{{ address.phone }}</span>
                  <span v-if="address.isDefault" class="default-tag">默认</span>
                </div>
                <div class="address-detail">{{ address.address }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

/* 面包屑导航 */
.breadcrumb {
  padding: 10px 0;
  font-size: 14px;
  color: #666;
  background-color: #f5f5f5;
}

.breadcrumb-link {
  color: #666;
  text-decoration: none;
  transition: color 0.2s;
}

.breadcrumb-link:hover {
  color: #1a73e8;
}

.breadcrumb-separator {
  margin: 0 8px;
  color: #999;
}

.breadcrumb-current {
  color: #333;
}

/* 内容包装器 */
.profile-content-wrapper {
  display: flex;
  gap: 20px;
}

.profile-sidebar {
  width: 240px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.user-brief {
  padding: 30px 0 20px;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
}

.avatar {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  margin: 0 auto 15px;
  border: 3px solid #f5f5f5;
  background-color: #fff;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  object-fit: cover;
  display: block;
}

.user-brief h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 10px 0 0;
  padding: 0;
  line-height: 1.4;
  text-align: center;
}

.menu-list {
  padding: 10px 0;
}

.menu-group {
  margin-bottom: 5px;
}

.menu-group-title {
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
}

.submenu-list {
  padding: 5px 0;
}

.submenu-item,
.menu-item {
  display: block;
  padding: 12px 20px 12px 48px;
  color: #666;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s;
  cursor: pointer;
  text-align: left;
}

.submenu-item:hover,
.menu-item:hover {
  color: #1a73e8;
  background-color: #f5f5f5;
}

.profile-content {
  flex: 1;
}

.profile-header {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.user-info p {
  margin: 10px 0;
  color: #666;
  font-size: 14px;
}

.profile-section {
  background: #fff;
  border-radius: 8px;
  padding: 25px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.profile-section h3 {
  font-size: 22px;
  font-weight: 500;
  color: #333;
  margin: 0 0 25px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.orders-list,
.address-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 5px;
}

/* 添加滚动条样式 */
.orders-list::-webkit-scrollbar,
.address-list::-webkit-scrollbar {
  width: 6px;
}

.orders-list::-webkit-scrollbar-track,
.address-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.orders-list::-webkit-scrollbar-thumb,
.address-list::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 10px;
}

.orders-list::-webkit-scrollbar-thumb:hover,
.address-list::-webkit-scrollbar-thumb:hover {
  background: #999;
}

.order-item,
.address-item {
  position: relative;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.2s;
  background-color: #fff;
  margin-bottom: 15px;
}

.order-item {
  position: relative;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.2s;
  background-color: #fff;
  margin-bottom: 15px;
  cursor: pointer;
}

.order-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border-color: #1a73e8;
}

.address-item {
  position: relative;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.2s;
  background-color: #fff;
  margin-bottom: 15px;
}

.address-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.address-item.is-default {
  border-color: #1a73e8;
  box-shadow: 0 0 0 1px #1a73e8;
}

.order-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #666;
  font-size: 14px;
}

.address-info {
  display: flex;
  flex-direction: column;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.name {
  font-weight: 600;
  font-size: 16px;
  margin-right: 12px;
  color: #333;
}

.phone {
  color: #666;
}

.default-tag {
  margin-left: auto;
  background-color: #1a73e8;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.address-detail {
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.order-total {
  color: #1a73e8;
  font-weight: bold;
}

.user-info-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #409eff;
  background: #fff;
}

.user-name {
  font-size: 1.15rem;
  font-weight: 600;
  color: #222;
}

/* 为菜单图标添加彩色样式 */
.menu-items {
  padding: 0;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 30px;
  color: #909399;
  font-size: 14px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px dashed #e4e7ed;
  margin: 10px 0;
}

.empty-state p {
  margin: 0;
  line-height: 1.5;
}

/* 更新菜单组样式与选中样式 */
.menu-group {
  margin-bottom: 5px;
}

.submenu-item.active,
.menu-item.active {
  color: #1a73e8;
  background-color: #f0f7ff;
}

.order-icon {
  color: #ff9800;
}

.profile-icon {
  color: #673ab7;
}

.address-icon {
  color: #e91e63;
}

.coupon-icon {
  color: #ff5722;
}

.redpack-icon {
  color: #ff4d4f;
}

/* 媒体查询，针对不同屏幕尺寸调整滚动区域 */
@media screen and (max-width: 768px) {
  .orders-list,
  .address-list {
    max-height: 250px;
  }

  .profile-content-wrapper {
    flex-direction: column;
  }

  .profile-sidebar {
    width: 100%;
  }
}

@media screen and (max-width: 480px) {
  .orders-list,
  .address-list {
    max-height: 200px;
  }

  .order-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}
</style>
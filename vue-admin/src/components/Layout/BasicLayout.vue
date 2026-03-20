<template>
  <div class="layout-container">
    <el-container>
      <el-aside :width="sidebarCollapsed ? '64px' : 'var(--sidebar-width)'">
        <div class="logo">
          <img src="../../assets/logo.svg" alt="Logo" />
          <span v-if="!sidebarCollapsed">后台管理系统</span>
        </div>
        <el-menu
          router
          :default-active="activeMenu"
          :collapse="sidebarCollapsed"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="var(--primary-color)"
          unique-opened
        >
          <el-menu-item index="/user">
            <el-icon><User /></el-icon>
            <template #title>用户管理</template>
          </el-menu-item>
          <el-menu-item index="/product">
            <el-icon><Goods /></el-icon>
            <template #title>商品管理</template>
          </el-menu-item>
          <el-menu-item index="/order">
            <el-icon><List /></el-icon>
            <template #title>订单管理</template>
          </el-menu-item>
          <el-menu-item index="/review">
            <el-icon><ChatDotRound /></el-icon>
            <template #title>评论管理</template>
          </el-menu-item>
                    <el-menu-item index="/webSocket">
            <el-icon><Web-socket /></el-icon>
            <template #title>评论管理</template>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header :height="'var(--header-height)'">
          <div class="header-left">
            <el-icon class="toggle-sidebar" @click="toggleSidebar">
              <component :is="sidebarCollapsed ? 'Expand' : 'Fold'" />
            </el-icon>
            <breadcrumb />
          </div>
          <div class="header-right">
            <el-dropdown>
              <span class="el-dropdown-link">
                管理员 <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>
        <el-main>
          <slot></slot>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { User, Goods, List, ArrowDown, Expand, Fold, ChatDotRound } from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();

// 侧边栏折叠状态
const sidebarCollapsed = ref(false);

// 切换侧边栏折叠状态
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path;
});

// 面包屑导航组件
const breadcrumb = () => {
  return null; // 可以在这里实现一个面包屑导航
};

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('token');
  router.push('/login');
};
</script>

<style scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
}

.el-aside {
  background-color: #304156;
  color: #fff;
  transition: width 0.3s;
  overflow: hidden;
}

.logo {
  height: var(--header-height);
  display: flex;
  align-items: center;
  padding-left: 20px;
  color: #fff;
  background-color: #2b3649;
  overflow: hidden;
}

.logo img {
  width: 30px;
  height: 30px;
  margin-right: 10px;
}

.el-header {
  background-color: #fff;
  color: var(--text-regular);
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-color);
  padding: 0 20px;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
}

.toggle-sidebar {
  font-size: 20px;
  cursor: pointer;
  margin-right: 15px;
}

.el-dropdown-link {
  cursor: pointer;
  display: flex;
  align-items: center;
  color: var(--text-regular);
}

.el-main {
  background-color: var(--background-color);
  padding: 0;
  overflow-y: auto;
  height: calc(100vh - var(--header-height));
}

/* 适配深色主题 */
@media (prefers-color-scheme: dark) {
  .el-header {
    background-color: #1e1e1e;
    border-bottom-color: #3e3e3e;
  }
  
  .el-main {
    background-color: #141414;
  }
  
  .el-dropdown-link {
    color: #e5eaf3;
  }
}
</style> 
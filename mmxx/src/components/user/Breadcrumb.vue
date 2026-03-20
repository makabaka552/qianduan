<template>
  <div class="breadcrumb">
    <router-link to="/" class="breadcrumb-link">首页</router-link>
    <span class="breadcrumb-separator">/</span>
    <span class="breadcrumb-current">{{ current }}</span>
  </div>
</template>

<script setup>
defineProps({
  current: {
    type: String,
    required: true
  }
});
</script>

<style scoped>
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
</style>
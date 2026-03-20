<script setup>
import { defineProps } from 'vue'
import { RouterLink } from 'vue-router'

// 定义组件属性
const props = defineProps({
  // 链接前的文本
  text: {
    type: String,
    default: ''
  },
  // 链接文本
  linkText: {
    type: String,
    required: true
  },
  // 链接目标路径
  to: {
    type: String,
    required: true
  }
})
</script>

<template>
  <div class="auth-link">
    <p>{{ text }} <router-link :to="to">{{ linkText }}</router-link></p>
  </div>
</template>

<style scoped>
.auth-link {
  text-align: center;
  margin-top: 20px;
}

.auth-link p {
  color: #666;
  font-size: 14px;
}

.auth-link a {
  color: #409eff;
  text-decoration: none;
  transition: color 0.3s;
}

.auth-link a:hover {
  color: #66b1ff;
}
</style>
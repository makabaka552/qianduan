<script setup>
import { defineProps } from 'vue'

// 定义组件属性
defineProps({
  // 错误信息内容
  message: String,
  // 是否显示背景
  showBackground: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <!-- 错误信息组件 -->
  <div v-if="message" :class="['error-message', {'with-bg': showBackground}]">
    {{ message }}
  </div>
</template>

<style scoped>
/* 错误信息基本样式 */
.error-message {
  color: #f56c6c;
  text-align: center;
  margin-top: 10px;
  font-size: 12px;
}

/* 带背景的错误信息样式 */
.with-bg {
  padding: 8px;
  background-color: #fef0f0;
  border-radius: 4px;
  margin-bottom: 15px;
}
</style>
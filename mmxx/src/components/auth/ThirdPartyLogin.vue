<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  platforms: {
    type: Array,
    default: () => ['wechat', 'alipay', 'apple']
  },
  title: {
    type: String,
    default: '其他登录方式'
  },
  showDivider: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['login'])

const handleThirdPartyLogin = (platform) => {
  emit('login', platform)
}
</script>

<template>
  <div class="third-party-login">
    <div v-if="showDivider" class="divider">
      <span>{{ title }}</span>
    </div>
    <p v-else>{{ title }}</p>
    <div class="third-party-buttons">
      <button 
        v-for="platform in platforms" 
        :key="platform"
        @click="handleThirdPartyLogin(platform)" 
        :class="['third-party-btn', platform]" 
        type="button"
      >
        <i class="iconfont" :class="platform"></i>
        <span v-if="showDivider">{{ platform }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.third-party-login {
  margin-top: 30px;
  text-align: center;
}

.third-party-login p {
  color: #909399;
  margin-bottom: 15px;
}

.third-party-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.third-party-btn {
  padding: 10px 20px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  color: #606266;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.3s;
}

.third-party-btn:hover {
  background: #f5f7fa;
}

.divider {
  display: flex;
  align-items: center;
  margin: 20px 0;
  color: #909399;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #dcdfe6;
}

.divider span {
  padding: 0 15px;
}
</style>
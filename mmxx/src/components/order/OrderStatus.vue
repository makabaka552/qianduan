<!-- 订单状态组件 -->
<template>
  <div class="order-status">
    <div class="status-icon" :class="status.toLowerCase()">
      {{ getStatusIcon(status) }}
    </div>
    <h3>{{ getStatusText(status) }}</h3>
    <slot></slot>
  </div>
</template>

<script setup>
import { getStatusText, getStatusIcon } from '../../utils/orderUtils'

defineProps({
  status: {
    type: String,
    required: true
  }
})
</script>

<style scoped>
.order-status {
  text-align: center;
  margin-bottom: 40px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.status-icon {
  font-size: 56px;
  margin-bottom: 20px;
  animation: fadeIn 0.5s ease;
}

.status-icon.pending {
  color: #e6a23c;
}

.status-icon.success {
  color: #67c23a;
}

.status-icon.failed, .status-icon.cancelled {
  color: #f56c6c;
}

.status-icon.shipped {
  color: #409eff;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
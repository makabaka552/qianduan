<!-- 订单商品列表组件 -->
<template>
  <div class="items-list">
    <div v-for="item in items" :key="item.id" class="item">
      <div class="item-image-wrapper">
        <img :src="item.imageUrl || item.image" :alt="item.name || item.productName" class="item-image">
      </div>
      <div class="item-info">
        <h4>{{ item.name || item.productName }}</h4>
        <div class="item-price-info">
          <span class="item-price">{{ formatCurrency(item.price) }}</span>
          <span class="item-quantity">x{{ item.quantity }}</span>
          <span class="item-subtotal">{{ formatCurrency(item.price * item.quantity) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatCurrency } from '../../utils/numberUtils'

defineProps({
  items: {
    type: Array,
    required: true
  }
})
</script>

<style scoped>
.items-list {
  margin: 20px 0;
}

.item {
  display: flex;
  padding: 15px 0;
  border-bottom: 1px solid #ebeef5;
}

.item:last-child {
  border-bottom: none;
}

.item-image-wrapper {
  width: 80px;
  height: 80px;
  margin-right: 15px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.item-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.item-info h4 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #303133;
}

.item-price-info {
  display: flex;
  align-items: center;
  color: #606266;
}

.item-price {
  color: #f56c6c;
  margin-right: 15px;
}

.item-quantity {
  margin-right: 15px;
}

.item-subtotal {
  margin-left: auto;
  font-weight: 500;
  color: #f56c6c;
}
</style>
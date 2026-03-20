<template>
  <div class="product-tags">
    <span v-if="isOnSale(product)" class="tag sale">特惠</span>
    <span v-if="isNew(product)" class="tag new">新品</span>
    <span v-if="hasMaterial(product, 'cotton')" class="tag cotton">棉质</span>
    <span v-if="hasMaterial(product, 'linen')" class="tag linen">亚麻</span>
    <slot></slot> <!-- 允许添加自定义标签 -->
  </div>
</template>

<script setup>
import { isNew, isOnSale, hasMaterial } from '../../utils/productUtils';

// 定义props
const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});
</script>

<style scoped>
.product-tags {
  display: flex;
  gap: 5px;
  margin-top: 5px;
  flex-wrap: wrap;
}

.tag {
  display: inline-block;
  padding: 2px 6px;
  font-size: 12px;
  border-radius: var(--radius-sm, 4px);
  margin-bottom: 3px;
}

.tag.sale {
  background-color: var(--accent-color, #ff6000);
  color: white;
}

.tag.new {
  background-color: var(--primary-color, #1a73e8);
  color: white;
}

.tag.cotton {
  background-color: var(--success-color, #52c41a);
  color: white;
}

.tag.linen {
  background-color: var(--info-color, #1890ff);
  color: white;
}
</style>
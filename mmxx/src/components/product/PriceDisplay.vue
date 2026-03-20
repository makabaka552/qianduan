<template>
  <div class="price-container">
    <div class="product-price">{{ formatPrice(product.price) }}元</div>
    <div v-if="hasDiscount(product)" class="original-price">
      ¥{{ product.originalPrice }}
      <span class="discount-tag">{{ calculateDiscount(product) }}折</span>
    </div>
  </div>
</template>

<script setup>
import { hasDiscount, calculateDiscount } from '../../utils/productUtils';

// 定义props
const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

// 格式化价格
const formatPrice = (price) => {
  return typeof price === 'number' ? price.toFixed(2) : price;
};
</script>

<style scoped>
.price-container {
  margin-bottom: 10px;
}

.product-price {
  font-size: 16px;
  font-weight: bold;
  color: var(--primary-color, #1a73e8);
}

.original-price {
  font-size: 13px;
  color: var(--text-lighter, #999);
  text-decoration: line-through;
  margin-top: 2px;
  display: flex;
  align-items: center;
}

.discount-tag {
  background-color: var(--accent-color, #ff6000);
  color: white;
  padding: 1px 4px;
  border-radius: var(--radius-sm, 4px);
  margin-left: 5px;
  font-size: 12px;
  text-decoration: none;
  display: inline-block;
}
</style>
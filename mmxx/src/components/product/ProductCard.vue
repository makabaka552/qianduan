<template>
  <div class="product-card" @click="handleClick">
    <div class="product-image">
      <img :src="product.imageUrl" :alt="product.name" />
    </div>
    <div class="product-name">{{ product.name }}</div>
    <div class="product-price">{{ product.price }}元</div>
    <div v-if="hasDiscount(product)" class="original-price">
      ¥{{ product.originalPrice }}
      <span class="discount-tag">{{ calculateDiscount(product) }}折</span>
    </div>
    <div class="product-tags">
      <span v-if="isOnSale(product)" class="tag sale">特惠</span>
      <span v-if="isNew(product)" class="tag new">新品</span>
      <span v-if="hasMaterial(product, 'cotton')" class="tag cotton">棉质</span>
      <span v-if="hasMaterial(product, 'linen')" class="tag linen">亚麻</span>
    </div>
  </div>
</template>

<script setup>
import { hasDiscount, calculateDiscount, isNew, isOnSale, hasMaterial } from '../../utils/productUtils';

// 定义props
const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

// 定义事件
const emit = defineEmits(['click']);

// 点击处理函数
const handleClick = () => {
  emit('click', props.product.id);
};
</script>

<style scoped>
.product-card {
  background-color: #fff;
  border-radius: var(--radius-lg, 8px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
  position: relative;
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.product-image {
  height: 200px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.product-name {
  padding: 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color, #333);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  padding: 0 10px;
  font-size: 16px;
  font-weight: bold;
  color: var(--primary-color, #1a73e8);
}

.original-price {
  padding: 0 10px;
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

.product-tags {
  padding: 0 10px 10px;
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
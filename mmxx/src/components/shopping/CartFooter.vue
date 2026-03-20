<template>
  <div class="cart-footer">
    <div class="footer-left">
      <button class="continue-shopping" @click="continueShopping">继续购物</button>
      <div class="selected-count">已选择 <span class="count-num">{{ selectedCount }}</span> 件</div>
    </div>
    <div class="footer-right">
      <div class="total-price">
        合计: <span class="price-amount">¥{{ totalPrice.toFixed(2) }}</span>
      </div>
      <button class="checkout-button" @click="checkout" :disabled="selectedCount === 0">
        去结算
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CartFooter',
  props: {
    selectedCount: {
      type: Number,
      required: true
    },
    totalPrice: {
      type: Number,
      required: true
    }
  },
  emits: ['continue-shopping', 'checkout'],
  methods: {
    continueShopping() {
      this.$emit('continue-shopping')
    },
    checkout() {
      this.$emit('checkout')
    }
  }
}
</script>

<style scoped>
/* 购物车底部 */
.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  background-color: #fff;
  border-top: 1px solid #eee;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.02);
}

.footer-left {
  display: flex;
  align-items: center;
}

.continue-shopping {
  background: none;
  border: 1px solid #e0e0e0;
  color: #666;
  cursor: pointer;
  margin-right: 20px;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
}

.continue-shopping:hover {
  color: #1a73e8;
  border-color: #1a73e8;
  background-color: rgba(26, 115, 232, 0.05);
}

.selected-count {
  font-size: 14px;
  color: #666;
  background-color: #f5f7fa;
  padding: 6px 12px;
  border-radius: 6px;
}

.count-num {
  font-weight: 600;
  color: #1a73e8;
}

.footer-right {
  display: flex;
  align-items: center;
}

.total-price {
  font-size: 16px;
  margin-right: 30px;
  color: #666;
}

.price-amount {
  font-size: 26px;
  font-weight: 500;
  color: #1a73e8;
}

.checkout-button {
  width: 180px;
  height: 48px;
  background-color: #1a73e8;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(26, 115, 232, 0.2);
}

.checkout-button:hover:not(:disabled) {
  background-color: #0d62d0;
  box-shadow: 0 4px 8px rgba(26, 115, 232, 0.3);
  transform: translateY(-1px);
}

.checkout-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  box-shadow: none;
}
</style>
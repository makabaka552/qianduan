<template>
  <div class="shopping-cart">
    <!-- 顶部标题 -->
    <CartHeader />

    <!-- 购物车商品列表 -->
    <CartItemsList 
      :cartItems="cartItems" 
      :selectedItems="selectedItems" 
      :selectAll="selectAll"
      :serviceOptions="serviceOptions"
      @toggle-select-all="toggleSelectAll"
      @update-selection="updateSelection"
      @decrease-quantity="decreaseQuantity"
      @increase-quantity="increaseQuantity"
      @validate-quantity="validateQuantity"
      @remove-item="removeItem"
    />

    <!-- 购物车底部结算栏 -->
    <CartFooter 
      :selectedCount="selectedCount" 
      :totalPrice="totalPrice"
      @continue-shopping="continueShopping"
      @checkout="checkout"
    />

    <!-- 提示弹窗 -->
    <div v-if="showToast" class="toast-message">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script>
import { useCart } from './composables/useCart'
import CartHeader from '@/components/shopping/CartHeader.vue'
import CartItemsList from '@/components/shopping/CartItemsList.vue'
import CartFooter from '@/components/shopping/CartFooter.vue'

export default {
  name: 'Cart',
  components: {
    CartHeader,
    CartItemsList,
    CartFooter
  },
  setup() {
    const {
      // 状态
      cartItems,
      selectAll,
      showToast,
      toastMessage,

      // 计算属性
      selectedItems,
      selectedCount,
      totalPrice,
      totalItems,

      // 方法
      showToastMessage,
      toggleSelectAll,
      updateSelection,
      fetchCartItems,
      validateQuantity,
      updateQuantity,
      decreaseQuantity,
      increaseQuantity,
      removeItem,
      continueShopping,
      checkout
    } = useCart()

    return {
      // 状态
      cartItems,
      selectAll,
      showToast,
      toastMessage,

      // 计算属性
      selectedItems,
      selectedCount,
      totalPrice,
      totalItems,

      // 方法
      showToastMessage,
      toggleSelectAll,
      updateSelection,
      fetchCartItems,
      validateQuantity,
      updateQuantity,
      decreaseQuantity,
      increaseQuantity,
      removeItem,
      continueShopping,
      checkout
    }
  },


  data() {
    return {
      serviceOptions: [
        { name: '延长保修服务', price: 99, type: '保修服务', discount: 20 },
        { name: '意外保障服务', price: 59, type: '保障服务' }
      ]
    }
  },
  mounted() {
    // 组件挂载时获取购物车数据
    this.fetchCartItems()
  }
}
</script>

<style scoped>
.shopping-cart {
  max-width: 1200px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  color: #333;
  background-color: #f9f9f9;
  min-height: 100vh;
  padding: 20px 0 50px;
}

/* 提示弹窗 */
.toast-message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.75);
  color: white;
  padding: 15px 30px;
  border-radius: 8px;
  z-index: 9999;
  font-size: 16px;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: fadeInOut 1.5s;
}

@keyframes fadeInOut {
  0% { opacity: 0; }
  20% { opacity: 1; }
  80% { opacity: 1; }
  100% { opacity: 0; }
}

/* 提示弹窗 */
.toast-message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.75);
  color: white;
  padding: 15px 30px;
  border-radius: 8px;
  z-index: 9999;
  font-size: 16px;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: fadeInOut 1.5s;
}

@keyframes fadeInOut {
  0% { opacity: 0; }
  20% { opacity: 1; }
  80% { opacity: 1; }
  100% { opacity: 0; }
}
</style>
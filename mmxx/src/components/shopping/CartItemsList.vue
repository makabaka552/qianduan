<template>
  <div>
    <!-- 购物车为空时显示 -->
    <div v-if="!cartItems.length" class="empty-cart">
      <div class="empty-cart-content">
        <p class="empty-cart-message">购物车还是空的</p>
        <p class="empty-cart-desc">去挑选喜欢的商品吧！</p>
        <router-link to="/products" class="go-shopping-button">去购物</router-link>
      </div>
    </div>

    <!-- 购物车有商品时显示 -->
    <div v-else class="cart-content">
      <!-- 表头 -->
      <div class="cart-table-header">
        <div class="column select-all">
          <label class="checkbox-container">
            <input type="checkbox" :checked="selectAll" @change="toggleSelectAll">
            <span class="checkmark"></span>
          </label>
          <span>全选</span>
        </div>
        <div class="column product-info">商品信息</div>
        <div class="column unit-price">单价</div>
        <div class="column quantity">数量</div>
        <div class="column subtotal">小计</div>
        <div class="column operations">操作</div>
      </div>

      <!-- 购物车商品列表 -->
      <div class="cart-items">
        <div v-for="item in cartItems" :key="item.id" class="cart-item">
          <div class="column select-all">
            <label class="checkbox-container">
              <input type="checkbox" :checked="item.selected" @change="() => updateSelection(item)">
              <span class="checkmark"></span>
            </label>
          </div>
          <div class="column product-info">
            <div class="product-image">
              <img :src="item.image" :alt="item.name">
            </div>
            <div class="product-details">
              <div class="product-name">{{ item.name }}</div>
              <div class="product-specs" v-if="item.size || item.style">
                <span v-if="item.size" class="spec-tag">{{ item.size }}</span>
                <span v-if="item.style" class="spec-tag">{{ item.style }}</span>
              </div>
            </div>
          </div>
          <div class="column unit-price">¥{{ item.price }}</div>
          <div class="column quantity">
            <div class="quantity-control">
              <button 
                class="quantity-button decrease" 
                @click="decreaseQuantity(item)"
                :disabled="item.quantity <= 1"
              >−</button>
              <input 
                type="text" 
                :value="item.quantity" 
                class="quantity-input"
                @input="e => validateQuantity({...item, quantity: e.target.value})"
              >
              <button 
                class="quantity-button increase" 
                @click="increaseQuantity(item)"
                :disabled="item.quantity >= item.stock"
              >+</button>
            </div>
          </div>
          <div class="column subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</div>
          <div class="column operations">
            <button class="delete-button" @click="removeItem(item)" title="删除商品">×</button>
          </div>
        </div>

        <!-- 附加服务项目 -->
        <div v-if="selectedItems.length > 0" class="service-items">
          <div v-for="(service, index) in serviceOptions" :key="index" class="service-item">
            <div class="service-add">
              <span class="plus-icon">+</span>
            </div>
            <div class="service-info">
              {{ service.name }} {{ service.price }}元{{ service.discount ? `(已省${service.discount}元)` : '' }}
            </div>
            <div class="service-link">
              <a href="javascript:void(0)">了解{{ service.type }}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CartItemsList',
  props: {
    cartItems: {
      type: Array,
      required: true
    },
    selectedItems: {
      type: Array,
      required: true
    },
    selectAll: {
      type: Boolean,
      required: true
    },
    serviceOptions: {
      type: Array,
      default: () => []
    }
  },
  emits: ['toggle-select-all', 'update-selection', 'decrease-quantity', 'increase-quantity', 'validate-quantity', 'remove-item'],
  methods: {
    toggleSelectAll() {
      this.$emit('toggle-select-all')
    },
    updateSelection(item) {
      this.$emit('update-selection', item)
    },
    decreaseQuantity(item) {
      this.$emit('decrease-quantity', item)
    },
    increaseQuantity(item) {
      this.$emit('increase-quantity', item)
    },
    validateQuantity(item) {
      this.$emit('validate-quantity', item)
    },
    removeItem(item) {
      this.$emit('remove-item', item)
    }
  }
}
</script>

<style scoped>
/* 空购物车样式 */
.empty-cart {
  background-color: #fff;
  border-radius: 8px;
  padding: 80px 0;
  text-align: center;
  margin-top: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.empty-cart-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-cart-message {
  font-size: 22px;
  color: #333;
  margin: 5px 0;
  font-weight: 500;
}

.empty-cart-desc {
  font-size: 16px;
  color: #666;
  margin: 10px 0 30px;
}

.go-shopping-button {
  display: inline-block;
  padding: 12px 36px;
  background-color: #1a73e8;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.2s;
  box-shadow: 0 2px 5px rgba(26, 115, 232, 0.2);
}

.go-shopping-button:hover {
  background-color: #0d62d0;
  box-shadow: 0 4px 8px rgba(26, 115, 232, 0.3);
  transform: translateY(-1px);
}

/* 购物车内容 */
.cart-content {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  margin-top: 20px;
  overflow: hidden;
}

/* 表头 */
.cart-table-header {
  display: flex;
  align-items: center;
  height: 60px;
  background-color: #f5f7fa;
  padding: 0 20px;
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

/* 列宽设置 */
.column {
  padding: 0 15px;
}

.select-all {
  width: 100px;
  display: flex;
  align-items: center;
}

.product-info {
  flex: 1;
  display: flex;
  align-items: center;
}

.unit-price {
  width: 120px;
  text-align: center;
}

.quantity {
  width: 140px;
  text-align: center;
}

.subtotal {
  width: 120px;
  text-align: center;
  font-weight: bold;
  color: #1a73e8;
}

.operations {
  width: 80px;
  text-align: center;
}

/* 自定义复选框样式 */
.checkbox-container {
  display: inline-block;
  position: relative;
  padding-left: 28px;
  cursor: pointer;
  user-select: none;
}

.checkbox-container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.checkmark {
  position: absolute;
  top: 0;
  left: 0;
  height: 18px;
  width: 18px;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  transition: all 0.2s;
}

.checkbox-container:hover input ~ .checkmark {
  border-color: #aaa;
}

.checkbox-container input:checked ~ .checkmark {
  background-color: #1a73e8;
  border-color: #1a73e8;
}

.checkmark:after {
  content: "";
  position: absolute;
  display: none;
}

.checkbox-container input:checked ~ .checkmark:after {
  display: block;
}

.checkbox-container .checkmark:after {
  left: 6px;
  top: 2px;
  width: 4px;
  height: 9px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

/* 购物车商品项 */
.cart-item {
  display: flex;
  align-items: center;
  padding: 25px 20px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.cart-item:hover {
  background-color: #f9f9fa;
}

.product-image {
  width: 100px;
  height: 100px;
  margin-right: 15px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f5f7fa;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s;
}

.product-image img:hover {
  transform: scale(1.05);
}

.product-details {
  display: flex;
  flex-direction: column;
  max-width: 300px;
}

.product-name {
  font-size: 15px;
  margin-bottom: 8px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.spec-tag {
  font-size: 13px;
  color: #888;
  padding: 2px 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  display: inline-block;
}

/* 数量控制 */
.quantity-control {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 110px;
  height: 32px;
  border: 1px solid #e0e0e0;
  border-radius: 24px;
  overflow: hidden;
  background-color: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  padding: 0;
}

.quantity-button {
  width: 32px;
  height: 32px;
  background-color: #fff;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  outline: none;
}

.quantity-button.decrease {
  border-right: 1px solid #f0f0f0;
}

.quantity-button.increase {
  border-left: 1px solid #f0f0f0;
  background-color: #f9f9f9;
  border-top-right-radius: 24px;
  border-bottom-right-radius: 24px;
}

.quantity-button:hover:not(:disabled) {
  background-color: #f5f5f5;
}

.quantity-button.increase:hover:not(:disabled) {
  background-color: #eaeaea;
}

.quantity-button:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.quantity-input {
  width: 46px;
  height: 32px;
  border: none;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  padding: 0;
  outline: none;
}

.quantity-input:focus {
  outline: none;
}

/* 删除按钮 */
.delete-button {
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f7fa;
  font-size: 18px;
  color: #999;
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.delete-button:hover {
  color: #fff;
  background-color: #ff4d4f;
  transform: scale(1.05);
}

/* 服务项目 */
.service-items {
  padding: 0 20px;
}

.service-item {
  display: flex;
  align-items: center;
  padding: 18px 15px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #f9f9fa;
  margin: 0 10px 10px;
  border-radius: 6px;
}

.service-add {
  width: 90px;
  display: flex;
  align-items: center;
}

.plus-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  background-color: #1a73e8;
  color: white;
  border-radius: 50%;
  font-size: 14px;
  margin-left: 25px;
  box-shadow: 0 2px 4px rgba(26, 115, 232, 0.2);
}

.service-info {
  flex: 1;
  font-size: 14px;
  color: #666;
}

.service-link {
  width: 120px;
  text-align: right;
}

.service-link a {
  color: #1a73e8;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.service-link a:hover {
  color: #0d62d0;
}
</style>
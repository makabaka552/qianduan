<template>
  <div class="cart-header">
    <div class="cart-logo">
      <img src="/src/assets/images/00.jpg" alt="Logo" class="logo-image">
      <h1>我的购物车</h1>
    </div>
    <div class="cart-tips">温馨提示: 产品是否购买成功，以最终下单为准哦，请尽快结算</div>
  </div>
</template>

<script>
export default {
  name: 'CartHeader'
}
</script>

<style scoped>
/* 购物车头部 */
.cart-header {
  display: flex;
  align-items: center;
  padding: 25px 30px;
  background-color: #fff;
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
}

.cart-logo {
  display: flex;
  align-items: center;
  margin-right: 30px;
}

.logo-image {
  width: 48px;
  height: 48px;
  object-fit: contain;
  border-radius: 8px;
}

.cart-logo h1 {
  font-size: 24px;
  font-weight: 500;
  margin: 0 0 0 15px;
  color: #333;
}

.cart-tips {
  color: #999;
  font-size: 14px;
  flex: 1;
  padding-left: 15px;
  border-left: 1px solid #eee;
}
</style>
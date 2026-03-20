<!--订单确认页面-->
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import addressService from '../../services/addressService'
import orderService from '../../services/orderService'
import cartService from '../../services/cartService'

const router = useRouter()

// 订单信息
const orderInfo = ref({
  orderNo: '', // 订单编号
  items: [], // 订单商品
  totalAmount: 0, // 总金额
  address: null, // 收货地址
  paymentMethod: null, // 支付方式
  createTime: '' // 创建时间
})

const addressList = ref([])
const defaultAddress = ref(null)

// 新增地址相关
const showAddAddress = ref(false)
const newAddress = ref({
  name: '',
  phone: '',
  address: '',
  isDefault: false
})

// 修改地址相关
const showEditAddress = ref(false)
const editingAddress = ref({
  id: '',
  name: '',
  phone: '',
  address: '',
  isDefault: false
})

// 获取所有地址
const fetchAddresses = async () => {
  const addresses = await addressService.getAddresses()
  addressList.value = addresses
  defaultAddress.value = addressList.value.find(addr => addr.isDefault)
  if (defaultAddress.value) {
    orderInfo.value.address = defaultAddress.value
  }
}

// 设为默认
const setDefault = async (id) => {
  await addressService.setDefaultAddress(id)
  await fetchAddresses()
  // 选中后自动赋值
  const addr = addressList.value.find(addr => addr.id === id)
  if (addr) {
    orderInfo.value.address = addr
  }
}

// 支付方式列表
const paymentMethods = ref([
  { id: 'alipay', name: '支付宝', icon: '💰' },
  { id: 'wechat', name: '微信支付', icon: '💳' },
  { id: 'card', name: '银行卡', icon: '🏦' }
])

// 选择支付方式
const selectPaymentMethod = (method) => {
  orderInfo.value.paymentMethod = method
}

// 提交订单
const submitOrder = async () => {
  if (!orderInfo.value.address) {
    alert('请选择收货地址')
    return
  }
  if (!orderInfo.value.paymentMethod) {
    alert('请选择支付方式')
    return
  }

  try {
    // 检查商品数据的完整性
    const invalidItems = orderInfo.value.items.filter(item => !item.productId && !item.id)
    if (invalidItems.length > 0) {
      alert('商品数据不完整，请刷新页面重试')
      return
    }

    const items = orderInfo.value.items.map(item => ({
      productId: item.productId || item.id, // 确保使用正确的商品ID
      productName: item.name,
      quantity: item.quantity,
      price: item.price,
      image: item.imageUrl || item.image,
      variantId: item.variantId // 添加变体ID
    }))

    const orderPayload = {
      orderNo: orderInfo.value.orderNo,
      totalAmount: orderInfo.value.totalAmount,
      status: 'UNPAID',
      items: items,
      addressId: orderInfo.value.address.id,
      paymentMethod: orderInfo.value.paymentMethod.id,
    }

    const res = await orderService.createOrder(orderPayload)

    // 清空购物车中已购买的商品
    try {
      const selectedItemIds = orderInfo.value.items.map(item => item.id)
      await cartService.clearCart(selectedItemIds)
    } catch (error) {
      // 清空购物车失败不影响主流程
    }

    // 将完整的支付方式信息存储到本地
    localStorage.setItem('selectedPayment', JSON.stringify(orderInfo.value.paymentMethod))

    // 确保res.data存在且包含必要的属性
    const orderNo = res.data?.orderNo || orderInfo.value.orderNo
    const orderId = res.data?.id || ''

    // 保存订单金额到localStorage，供支付页面使用
    localStorage.setItem('orderAmount', orderInfo.value.totalAmount)

    router.push({
      path: '/orderpayment',
      query: {
        orderNo: orderNo,
        orderId: orderId
      }
    })
  } catch (error) {
    alert('下单失败：' + (error.response?.data?.message || error.message))
  }
}

// 保存新地址
const saveNewAddress = async () => {
  try {
    // 表单验证
    if (!newAddress.value.name) {
      alert('请输入收货人姓名')
      return
    }
    if (!newAddress.value.phone) {
      alert('请输入手机号码')
      return
    }
    if (!newAddress.value.address) {
      alert('请输入详细地址')
      return
    }

    await addressService.createAddress({
      name: newAddress.value.name,
      phone: newAddress.value.phone,
      address: newAddress.value.address,
      isDefault: newAddress.value.isDefault
    })

    // 添加成功后刷新地址列表
    await fetchAddresses()
    showAddAddress.value = false

    // 重置表单
    newAddress.value = {
      name: '',
      phone: '',
      address: '',
      isDefault: false
    }
  } catch (error) {
    alert('添加地址失败：' + (error.response?.data?.message || error.message))
  }
}

// 修改添加地址的触发方式
const handleAddAddress = () => {
  showAddAddress.value = true
}

// 打开修改地址弹窗
const handleEditAddress = (addr, event) => {
  event.stopPropagation() // 阻止事件冒泡，避免触发选择地址
  editingAddress.value = { ...addr }
  showEditAddress.value = true
}

// 保存修改后的地址
const saveEditAddress = async () => {
  try {
    // 表单验证
    if (!editingAddress.value.name) {
      alert('请输入收货人姓名')
      return
    }
    if (!editingAddress.value.phone) {
      alert('请输入手机号码')
      return
    }
    if (!editingAddress.value.address) {
      alert('请输入详细地址')
      return
    }

    await addressService.updateAddress(editingAddress.value.id, {
      name: editingAddress.value.name,
      phone: editingAddress.value.phone,
      address: editingAddress.value.address,
      isDefault: editingAddress.value.isDefault
    })

    // 修改成功后刷新地址列表
    await fetchAddresses()
    showEditAddress.value = false
  } catch (error) {
    alert('修改地址失败：' + (error.response?.data?.message || error.message))
  }
}

// 初始化订单数据
onMounted(async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    // 检查是否有立即购买的商品信息
    const buyNowProductStr = localStorage.getItem('buyNowProduct')
    if (buyNowProductStr) {
      const buyNowProduct = JSON.parse(buyNowProductStr)
      orderInfo.value.items = [{
        productId: buyNowProduct.productId,
        name: buyNowProduct.name,
        quantity: buyNowProduct.quantity,
        price: buyNowProduct.price,
        imageUrl: buyNowProduct.imageUrl,
        variantId: buyNowProduct.variantId // 确保添加变体ID
      }]
      orderInfo.value.totalAmount = orderInfo.value.items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      )
      orderInfo.value.orderNo = 'ORDER' + Date.now()
      orderInfo.value.createTime = new Date().toLocaleString()
      // 清除立即购买的商品信息
      localStorage.removeItem('buyNowProduct')
    } else {
      // 获取URL中的商品ID参数
      const selectedItemIds = router.currentRoute.value.query.items

      // 从后端获取购物车数据
      const cartItems = await cartService.getCart()

      // 如果URL中有指定商品ID，则只选择这些商品
      if (selectedItemIds) {
        const selectedIds = selectedItemIds.split(',')
        // 过滤出选中的商品
        orderInfo.value.items = cartItems
          .filter(item => selectedIds.includes(String(item.id)))
          .map(item => ({
            ...item,
            productId: item.productId || item.id, // 确保商品ID的一致性
            variantId: item.variantId // 确保变体ID被传递
          }))
      } else {
        // 如果没有指定商品ID，则使用所有购物车商品（不应该走到这个分支）
        orderInfo.value.items = cartItems.map(item => ({
          ...item,
          productId: item.productId || item.id,
          variantId: item.variantId // 确保变体ID被传递
        }))
      }

      // 计算总金额
      orderInfo.value.totalAmount = orderInfo.value.items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      )

      orderInfo.value.orderNo = 'ORDER' + Date.now()
      orderInfo.value.createTime = new Date().toLocaleString()
    }

    // 获取地址信息
    await fetchAddresses()
  } catch (error) {
    alert('获取购物车数据失败，请重试')
  }
})
</script>

<template>
  <div class="order-confirm-new">
    <!-- 收货地址 -->
    <div class="section-title">收货地址</div>
    <div class="address-section-new">
      <div class="address-container">
        <!-- 遍历所有地址卡片 -->
        <div v-for="addr in addressList" :key="addr.id" class="address-card"
          :class="{ selected: orderInfo.address && orderInfo.address.id === addr.id }"
          @click="orderInfo.address = addr">
          <div class="address-info">
            <div class="name">{{ addr.name }}</div>
            <div class="phone">{{ addr.phone }}</div>
            <div class="address-detail">{{ addr.address }}</div>
          </div>
          <div class="edit-btn" @click="(e) => handleEditAddress(addr, e)">
            修改
          </div>
        </div>
        <!-- 添加新地址卡片 -->
        <div class="address-card add-new" @click="handleAddAddress">
          <div class="add-icon">
            <span class="plus">+</span>
            <span class="add-text">添加新地址</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 商品列表 -->
    <div class="goods-section">
      <div class="section-title">商品信息</div>
      <div class="goods-list">
        <div class="goods-item" v-for="item in orderInfo.items" :key="item.id">
          <img :src="item.imageUrl || item.image" class="goods-img" />
          <div class="goods-info">
            <div class="goods-name">{{ item.name }}</div>
            <div class="goods-subtotal">小计：{{ (item.price * item.quantity).toFixed(2) }}元</div>
          </div>
          <div class="goods-quantity">x{{ item.quantity }}</div>
        </div>
      </div>
    </div>

    <!-- 发票 -->
    <div class="invoice-section section-item">
      <span class="label">发票</span>
      <div class="value">
        <span>数电普通发票</span>
        <span>个人</span>
        <span>商品明细</span>
        <span class="modify">修改 ></span>
      </div>
    </div>

    <!-- 优惠券/礼品卡 -->
    <div class="coupon-section section-item">
      <span class="label">使用优惠券</span>
      <span class="value">无可用</span>
    </div>
    <div class="gift-card-section section-item">
      <span class="label">使用礼品卡</span>
      <span class="value">-</span>
    </div>

    <!-- 支付方式卡片 -->
    <div class="section-card">
      <div class="card-header">
        <div class="section-title">支付方式</div>
        <div class="section-subtitle">请选择支付方式</div>
      </div>
      <div class="pay-methods">
        <div v-for="method in paymentMethods" :key="method.id" class="pay-method"
          :class="{ selected: orderInfo.paymentMethod && orderInfo.paymentMethod.id === method.id }"
          @click="selectPaymentMethod(method)">
          <span class="icon">{{ method.icon }}</span>
          <span class="method-name">{{ method.name }}</span>
        </div>
      </div>
    </div>

    <!-- 底部操作卡片 -->
    <div class="section-card order-action-card">
      <div class="order-summary">
        <div class="summary-left">
          <span class="item-count">共 {{orderInfo.items.reduce((sum, item) => sum + item.quantity, 0)}} 件商品</span>
        </div>
        <div class="summary-right">
          <span class="total-label">合计：</span>
          <span class="total-price">{{ orderInfo.totalAmount.toFixed(2) }}元</span>
        </div>
      </div>
      <div class="divider"></div>
      <div class="bottom-actions">
        <button class="back-btn" @click="router.back()">返回购物车</button>
        <button class="submit-btn" @click="submitOrder">立即下单</button>
      </div>
    </div>

    <!-- 新增地址弹窗 -->
    <div v-if="showAddAddress" class="address-form-mask">
      <div class="address-form-dialog">
        <h3 class="form-title">添加新地址</h3>
        <div class="address-form">
          <div class="form-item">
            <label>收货人</label>
            <input v-model="newAddress.name" type="text" placeholder="请输入收货人姓名">
          </div>
          <div class="form-item">
            <label>手机号码</label>
            <input v-model="newAddress.phone" type="tel" placeholder="请输入手机号码">
          </div>
          <div class="form-item">
            <label>详细地址</label>
            <textarea v-model="newAddress.address" placeholder="请输入详细地址，如街道、门牌号等"></textarea>
          </div>
          <div class="form-item checkbox">
            <label>
              <input type="checkbox" v-model="newAddress.isDefault">
              设为默认收货地址
            </label>
          </div>
        </div>
        <div class="form-btns">
          <button class="cancel-btn" @click="showAddAddress = false">取消</button>
          <button class="submit-btn" @click="saveNewAddress">保存</button>
        </div>
      </div>
    </div>

    <!-- 修改地址弹窗 -->
    <div v-if="showEditAddress" class="address-form-mask">
      <div class="address-form-dialog">
        <h3 class="form-title">修改收货地址</h3>
        <div class="address-form">
          <div class="form-item">
            <label>收货人</label>
            <input v-model="editingAddress.name" type="text" placeholder="请输入收货人姓名">
          </div>
          <div class="form-item">
            <label>手机号码</label>
            <input v-model="editingAddress.phone" type="tel" placeholder="请输入手机号码">
          </div>
          <div class="form-item">
            <label>详细地址</label>
            <textarea v-model="editingAddress.address" placeholder="请输入详细地址，如街道、门牌号等"></textarea>
          </div>
          <div class="form-item checkbox">
            <label>
              <input type="checkbox" v-model="editingAddress.isDefault">
              设为默认收货地址
            </label>
          </div>
        </div>
        <div class="form-btns">
          <button class="cancel-btn" @click="showEditAddress = false">取消</button>
          <button class="submit-btn" @click="saveEditAddress">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-confirm-new {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
  padding-bottom: 100px;
}

.section-title {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
}

.address-section-new {
  margin-bottom: 30px;
}

.address-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  padding: 20px 0;
}

.address-card {
  width: 340px;
  min-height: 140px;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.address-card:hover {
  border-color: #ff6700;
  box-shadow: 0 2px 12px rgba(255, 103, 0, 0.1);
}

.address-card.selected {
  border: 2px solid #ff6700;
  background: #fff7f0;
}

.address-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.address-info .name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.address-info .phone {
  color: #666;
}

.address-info .address-detail {
  color: #666;
  line-height: 1.5;
}

.edit-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 4px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  color: #666;
  font-size: 14px;
  transition: all 0.3s;
}

.edit-btn:hover {
  border-color: #ff6700;
  color: #ff6700;
}

.address-card.add-new {
  display: flex;
  align-items: center;
  justify-content: center;
  border-style: dashed;
}

.add-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #666;
}

.add-icon .plus {
  font-size: 24px;
  color: #ff6700;
}

.add-icon .add-text {
  font-size: 14px;
}

.goods-section {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
  padding: 24px;
}

.goods-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.goods-item {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.goods-img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  margin-right: 20px;
}

.goods-info {
  flex: 1;
}

.goods-name {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.goods-subtotal {
  font-size: 16px;
  color: #ff6700;
  font-weight: 500;
}

.goods-quantity {
  font-size: 16px;
  color: #666;
  margin-left: 20px;
}

.section-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #fff;
  margin-bottom: 1px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.label {
  color: #333;
}

.value {
  color: #666;
}

.modify {
  color: #ff6700;
  margin-left: 15px;
  cursor: pointer;
}

.order-summary {
  margin-bottom: 20px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 20px;
  color: #666;
}

.total-price {
  color: #ff6700;
  font-size: 20px;
  font-weight: bold;
}

.bottom-actions {
  display: flex;
  justify-content: flex-end;
  gap: 20px;
}

.back-btn {
  padding: 12px 36px;
  border: 1.5px solid #ddd;
  background: #fff;
  color: #666;
  font-size: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.back-btn:hover {
  border-color: #ff6700;
  color: #ff6700;
}

.submit-btn {
  padding: 12px 48px;
  background: #ff6700;
  color: #fff;
  font-size: 18px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.submit-btn:hover {
  background: #f25807;
}

/* 地址选择弹窗样式 */
.address-form-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.address-form-dialog {
  width: 500px;
  background: #fff;
  border-radius: 8px;
  padding: 24px;
}

.form-title {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.select-list {
  max-height: 400px;
  overflow-y: auto;
}

.select-item {
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.select-item:hover,
.select-item.selected {
  border-color: #ff6700;
  background: #fff7f0;
}

.select-item .name-phone {
  margin-bottom: 8px;
}

.select-item .name {
  font-weight: 500;
  margin-right: 12px;
}

.select-item .phone {
  color: #666;
}

.select-item .address-detail {
  color: #666;
  font-size: 14px;
}

.default-tag {
  display: inline-block;
  padding: 2px 6px;
  background: #ff6700;
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
  margin-left: 8px;
}

.form-btns {
  margin-top: 20px;
  text-align: center;
}

.cancel-btn {
  padding: 8px 24px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  border-color: #ff6700;
  color: #ff6700;
}

.address-form {
  margin-bottom: 24px;
}

.form-item {
  margin-bottom: 16px;
}

.form-item label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-size: 14px;
}

.form-item input[type="text"],
.form-item input[type="tel"],
.form-item textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s;
}

.form-item input:focus,
.form-item textarea:focus {
  border-color: #ff6700;
  outline: none;
  box-shadow: 0 0 0 2px rgba(255, 103, 0, 0.1);
}

.form-item textarea {
  height: 80px;
  resize: vertical;
}

.form-item.checkbox {
  display: flex;
  align-items: center;
}

.form-item.checkbox label {
  margin-bottom: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-item.checkbox input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.form-btns {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.form-btns .submit-btn {
  padding: 8px 24px;
  background: #ff6700;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.form-btns .submit-btn:hover {
  background: #f25807;
}

.form-btns .cancel-btn {
  padding: 8px 24px;
  border: 1px solid #ddd;
  background: #fff;
  color: #666;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.form-btns .cancel-btn:hover {
  border-color: #ff6700;
  color: #ff6700;
}

.section-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
  padding: 24px;
  transition: all 0.3s ease;
}

.section-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.card-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.section-subtitle {
  font-size: 14px;
  color: #999;
}

.pay-methods {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.pay-method {
  flex: 1;
  min-width: 160px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  border: 1.5px solid #eee;
  border-radius: 8px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pay-method .icon {
  font-size: 24px;
}

.method-name {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.pay-method.selected {
  border-color: #ff6700;
  background: #fff7f0;
}

.pay-method:hover {
  border-color: #ff6700;
  transform: translateY(-1px);
}

.order-action-card {
  background: #fff;
  margin-bottom: 40px;
}

.order-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.summary-left {
  display: flex;
  align-items: center;
}

.item-count {
  font-size: 15px;
  color: #666;
}

.summary-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.total-label {
  font-size: 15px;
  color: #666;
}

.total-price {
  font-size: 24px;
  font-weight: 600;
  color: #ff6700;
}

.divider {
  height: 1px;
  background: #f0f0f0;
  margin: 20px 0;
}

.bottom-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  padding-top: 20px;
}

.back-btn {
  padding: 12px 32px;
  border: 1.5px solid #ddd;
  background: #fff;
  color: #666;
  font-size: 15px;
  font-weight: 500;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.back-btn:hover {
  border-color: #ff6700;
  color: #ff6700;
  background: #fff7f0;
}

.submit-btn {
  padding: 12px 40px;
  background: #ff6700;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.submit-btn:hover {
  background: #f25807;
  transform: translateY(-1px);
}
</style>